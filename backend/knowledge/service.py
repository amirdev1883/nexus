import subprocess
import sys
from pathlib import Path

from django.conf import settings

from core.domain import require, save
from core.models import Upload

from . import ai
from .models import Job, Part, Source, Subject, Summary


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
    if k == "retry":
        job = Job.objects.select_for_update().get(pk=d["id"])
        require(
            job.state == "failed"
            and job.kind in ("summary", "explanation", "coach", "grade")
            and not job.micros
            and not job.tokens
            and not job.model,
            "Only failed requests that never reached a provider can be retried here.",
        )
        require(
            not Job.objects.filter(
                kind=job.kind, args=job.args, created__gt=job.created
            ).exists(),
            "Use the most recent request.",
        )
        if job.kind == "summary":
            require(
                Part.objects.filter(
                    pk=job.args["part"], archived=False, subject__archived=False
                ).exists(),
                "Restore the part first.",
            )
        return ai.queue(job.kind, **job.args)
    if k == "subject":
        return save(Subject, d, "title note archived color position icon")
    if k == "part":
        if not d.get("id"):
            require(
                Subject.objects.filter(id=d["subject"], archived=False).exists(),
                "Restore the subject first.",
            )
        return save(
            Part,
            d,
            "title note archived position" + ("" if d.get("id") else " subject"),
        )
    part = Part.objects.get(pk=d["part"], archived=False, subject__archived=False)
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
    if not Part.objects.filter(
        pk=args["part"], archived=False, subject__archived=False
    ).exists():
        raise ai.Unavailable("Restore the archived part before generating a summary.")
    chunks = [
        {"id": str(s.id), "offset": i, "text": s.text[i : i + 14000]}
        for s in sources
        for i in range(0, len(s.text), 14000)
    ]
    if len(chunks) > 12:
        raise ai.Unavailable(
            "Split this part into smaller topics (12 sections maximum)."
        )
    if not chunks:
        raise ai.Unavailable("No readable material in this selection.")
    # Keep a stable ordinal per original across chunking and future edits.
    ref = {key: index for index, key in enumerate(args["sources"], 1)}
    for chunk in chunks:
        chunk["source"] = ref[chunk.pop("id")]
    if len(chunks) > 1:
        for index, chunk in enumerate(chunks):
            job.progress = 100 * index // (len(chunks) + 1)
            job.save(update_fields=["progress"])
            chunk["text"] = ai.generate(
                job,
                "Extract concise technical notes from only this section. Preserve definitions, examples and limitations. Add no outside knowledge.",
                chunk,
                ai.obj(text=ai.text),
            )["text"]
    job.progress = 100 * len(chunks) // (len(chunks) + 1) if len(chunks) > 1 else 0
    job.save(update_fields=["progress"])
    reference = {"enum": sorted({c["source"] for c in chunks})}
    lesson = ai.obj(
        text={**ai.text, "pattern": r"\S"},
        sources={
            "type": "array",
            "items": reference,
            "uniqueItems": True,
            "minItems": 1,
        },
    )
    sections = {
        "objectives": "Learning objectives",
        "definitions": "Key definitions and terminology",
        "concepts": "Concepts and explanations",
        "examples": "Worked examples and applications",
        "pitfalls": "Common mistakes and misconceptions",
        "takeaways": "Key takeaways",
        "review": "Quick revision sheet",
    }
    result = ai.generate(
        job,
        "Create an educational Markdown study guide. Ground each section in the supplied sources and cite their numbers in sources. "
        "Explain technical terms precisely. Annotate worked examples and add comparison tables when relevant. "
        "Explicitly acknowledge gaps where material is insufficient. Put all additional explanations or real-world examples beyond the sources only in supplement, otherwise leave it empty. "
        "Give short editable flowchart steps only when helpful. For a decision use one line per branch in the format Condition -> Result. Address the optional learning request.",
        dict(material=chunks, learning_request=args.get("focus", "")),
        ai.obj(
            **dict.fromkeys(sections, lesson),
            supplement={"type": "string", "maxLength": 8000},
            diagram={
                "type": "array",
                "items": {**ai.text, "maxLength": 180},
                "maxItems": 10,
            },
        ),
    )
    blocks = []
    for field, heading in sections.items():
        section = result[field]
        citations = ", ".join(str(i) for i in section["sources"])
        blocks.append(f"## {heading}\n\n{section['text']}\n\n*Material · {citations}*")
    if result["supplement"].strip():
        blocks.append("## Supplementary AI explanation\n\n" + result["supplement"])
    Summary.objects.create(
        part_id=args["part"],
        sources=args["sources"],
        origin="AI · " + job.model[:130],
        text="\n\n".join(blocks),
        diagram=result["diagram"],
    )
