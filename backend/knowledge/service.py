from pathlib import Path
from zipfile import ZipFile

from django.conf import settings

from core.domain import require, save
from core.models import Upload

from . import ai
from .models import Part, Source, Subject, Summary


def extract(f):
    path = settings.MEDIA_ROOT / str(f.pk)
    ext = Path(f.name).suffix.lower()
    if ext == ".pdf":
        from pypdf import PdfReader

        return "\n".join(
            f"Page {i + 1}\n{p.extract_text()}"
            for i, p in enumerate(PdfReader(path).pages)
        )
    if ext == ".docx":
        from docx import Document

        with ZipFile(path) as archive:
            if sum(x.file_size for x in archive.infolist()) > 30000000:
                raise ValueError
        return "\n".join(p.text for p in Document(str(path)).paragraphs)
    if ext in (".png", ".jpg", ".jpeg"):
        return ""
    return path.read_text()


def write(o, d):
    k = d["kind"]
    if k == "subject":
        return save(Subject, d, "title note archived color position")
    if k == "part":
        return save(
            Part,
            d,
            "title note archived position" + ("" if d.get("id") else " subject"),
        )
    part = Part.objects.get(pk=d["part"], archived=False)
    if k == "source":
        require(
            not d.get("id") and (d.get("upload") or d.get("text", "").strip()),
            "Add text or an original file.",
        )
        status = "ready"
        if d.get("upload"):
            file = Upload.objects.get(pk=d["upload"])
            try:
                content = extract(file)
                if len(content) > 2000000:
                    raise ValueError
                d["text"] = (
                    (d.get("text", "") + "\n" + content).strip().replace("\x00", "")
                )
                if not d["text"]:
                    status = "Original saved. Supply a text transcript."
            except Exception:
                status = "Original saved. Extraction failed. Add plain text separately."
        return save(Source, d, "title text upload", part=part, status=status)
    ids = [str(x.pk) for x in part.source_set.exclude(text="")]
    if k == "summary":
        require(bool(ids), "Add readable material first.")
        return ai.queue("summary", part=str(part.pk), sources=ids)
    require(k == "edit" and d["text"].strip(), "A summary cannot be empty.")
    base = part.summary_set.get(pk=d["base"]) if d.get("base") else None
    diagram = [s.strip() for s in d.get("diagram", "").splitlines() if s.strip()]
    return {
        "id": Summary.objects.create(
            part=part,
            sources=base.sources if base else ids,
            origin="Owner",
            text=d["text"],
            diagram=diagram,
        ).pk
    }


def summarize(job):
    args = job.args
    sources = Source.objects.filter(part_id=args["part"], id__in=args["sources"])
    chunks = [
        {"id": str(s.id), "offset": i, "text": s.text[i : i + 14000]}
        for s in sources
        for i in range(0, len(s.text), 14000)
    ]
    if len(chunks) > 12:
        raise ai.Unavailable(
            "Split this part into smaller topics (12 sections maximum)."
        )
    schema = ai.obj(
        text=ai.text, diagram={"type": "array", "items": ai.text, "maxItems": 10}
    )

    def build(data):
        return ai.generate(
            job,
            "Explain learning objectives, definitions, examples, common errors and a revision sheet. Cite source IDs. Separate supplemental explanation. Optionally give a meaningful sequence of short diagram labels.",
            data,
            schema,
        )

    if len(chunks) > 1:
        chunks = [{"id": c["id"], "text": build(c)["text"]} for c in chunks]
    result = build(chunks)
    Summary.objects.create(
        part_id=args["part"],
        sources=args["sources"],
        origin="AI · " + job.model[:130],
        **result,
    )
