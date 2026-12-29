import subprocess
import sys
from pathlib import Path

from django.conf import settings

from core.domain import require, save
from core.models import Upload

from . import ai
from .models import Part, Source, Subject, Summary


def extract(f):
    path = settings.MEDIA_ROOT / str(f.pk)
    ext = Path(f.name).suffix.lower()
    if ext in (".pdf", ".docx"):
        result = subprocess.run(
            [
                sys.executable,
                "-I",
                str(Path(__file__).with_name("extract.py")),
                str(path),
                ext,
            ],
            check=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            stdin=subprocess.DEVNULL,
            env={"LANG": "C.UTF-8"},
            timeout=12,
        )
        return result.stdout.decode()
    if ext in (".png", ".jpg", ".jpeg"):
        return ""
    return path.read_text()


def write(o, d):
    k = d["kind"]
    if k == "subject":
        return save(Subject, d, "title note archived color position icon")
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
        if d.get("reference"):
            from django.core.validators import URLValidator

            URLValidator(schemes=["https"])(d["reference"])
            d["text"] = d.get("text", "") + "\n\nSource · " + d["reference"]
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
        return ai.queue(
            "summary",
            part=str(part.pk),
            sources=ids,
            focus=str(d.get("focus", ""))[:500],
        )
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
            "Write an educational Markdown summary with learning objectives, definitions, terminology, annotated examples, applications, comparisons, common errors, misconceptions, takeaways and a revision sheet. Cite source IDs and separate supplementary explanations. Give short editable flowchart labels only when helpful. Address the optional learning request in the user data.",
            dict(material=data, learning_request=args.get("focus", "")),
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
