import os
from unittest.mock import patch

from django.test import TestCase
from rest_framework.exceptions import ValidationError

from core.models import Owner

from .ai import run_one
from .models import Job, Part, Source, Subject, Summary
from .service import write

fixture = {
    "NEXUS_AI_URL": "https://provider.invalid",
    "NEXUS_AI_KEY": "test",
    "NEXUS_MODEL": "test",
    "NEXUS_AI_SCOPES": "summary,quiz,grade,explanation,mentor,coach",
    "NEXUS_AI_DAY_CENTS": "100",
    "NEXUS_AI_MONTH_CENTS": "200",
    "NEXUS_AI_INPUT_PER_M": "100",
    "NEXUS_AI_OUTPUT_PER_M": "200",
    "NEXUS_AI_EXTERNAL_SHARING_ENABLED": "true",
    "NEXUS_AI_SPENDING_ENABLED": "true",
}
usage = {"prompt_tokens": 100, "completion_tokens": 200}


def sample_guide(text):
    guide = {
        k: dict(text=text, sources=[1])
        for k in "objectives definitions concepts examples pitfalls takeaways review".split()
    }
    return {**guide, "supplement": "Optional example", "diagram": ["Whole", "Halves"]}


class Library(TestCase):
    @patch.dict(os.environ, fixture)
    def test_safe_retry_and_chunk_progress(self):
        o = Owner.objects.create(username="local")
        p = Part.objects.create(
            title="Reading", subject=Subject.objects.create(title="Earth")
        )
        Source.objects.create(title="Record", text="A" * 14500, part=p)
        write(o, dict(kind="summary", part=str(p.id)))
        with patch.dict(os.environ, NEXUS_AI_SPENDING_ENABLED="false"):
            run_one()
            failed = Job.objects.get()
            retry = dict(kind="retry", id=failed.id)
            with self.assertRaises(ValidationError):
                write(o, retry)
        write(o, retry)
        with self.assertRaises(ValidationError):
            write(o, retry)
        progress = []

        def simulate(*args):
            progress.append(Job.objects.last().progress)
            return (
                sample_guide("Example") if len(progress) == 3 else {"text": "Notes"}
            ), usage

        with patch("knowledge.ai.adapter", side_effect=simulate):
            run_one()
        self.assertEqual(progress, [0, 33, 66])
        self.assertEqual(Job.objects.last().progress, 100)
        self.assertEqual(Job.objects.first().state, "failed")
        Job.objects.filter(pk=failed.pk).update(micros=10)
        with self.assertRaises(ValidationError):
            write(o, retry)

    def test_privacy_and_versions(self):
        o = Owner.objects.create(username="sample")
        p = Part.objects.create(
            subject=Subject.objects.create(title="Math"), title="Division"
        )
        Source.objects.create(title="Introduction", part=p, text="Example source")
        args = dict(part=str(p.id), kind="summary")
        with patch.dict(os.environ, {}, clear=True), self.assertRaises(ValidationError):
            write(o, args)
        guide = sample_guide("Half")
        with (
            patch.dict(os.environ, fixture),
            patch(
                "knowledge.ai.adapter",
                return_value=(guide, usage),
            ) as adapter,
        ):
            write(o, args)
            run_one()
            s = Summary.objects.get()
            self.assertIn("Quick revision sheet", s.text)
            self.assertIn("Supplementary AI explanation", s.text)
            self.assertEqual(s.text.count("Material · 1"), 7)
            self.assertEqual(s.diagram, ["Whole", "Halves"])
            write(o, dict(kind="edit", part=p.id, text="Changed", base=s.id))
            self.assertEqual(Summary.objects.count(), 2)
            self.assertEqual(Job.objects.get().tokens, 300)
            adapter.return_value = (
                {**guide, "review": dict(text="Absent", sources=[2])},
                usage,
            )
            write(o, args)
            run_one()
            self.assertEqual(Job.objects.last().state, "failed")
            self.assertEqual(Summary.objects.count(), 2)
            with patch.dict(
                os.environ, NEXUS_AI_DAY_CENTS="1", NEXUS_AI_INPUT_PER_M="100000"
            ):
                write(o, args)
                run_one()
            self.assertEqual(adapter.call_count, 2)

    def test_original_survives_extraction_failure(self):
        from pathlib import Path
        from tempfile import TemporaryDirectory

        from docx import Document

        from core.models import Upload

        o = Owner.objects.create(username="sample")
        p = Part.objects.create(
            subject=Subject.objects.create(title="Science"), title="Weather"
        )
        file = Upload.objects.create(name="example.docx", size=1)
        with TemporaryDirectory() as tmp, self.settings(MEDIA_ROOT=Path(tmp)):
            path = Path(tmp) / str(file.pk)
            doc = Document()
            doc.add_paragraph("Precipitation")
            doc.save(path)
            write(o, dict(kind="source", part=p.id, upload=file.id, title="DOCX"))
            self.assertEqual(Source.objects.get().text, "Precipitation")
            damaged = Upload.objects.create(name="broken.pdf", size=7)
            bad = Path(tmp) / str(damaged.pk)
            bad.write_bytes(b"%PDF-xx")
            write(
                o, dict(kind="source", part=p.id, upload=damaged.id, title="Original")
            )
            self.assertIn("Extraction failed", Source.objects.last().status)
            self.assertEqual(bad.read_bytes(), b"%PDF-xx")

    @patch.dict(os.environ, fixture)
    def test_provider_registry_and_transport(self):
        from unittest.mock import Mock

        import httpx

        from .ai import PROVIDERS, adapter, queue, stream

        Owner.objects.create(username="fresh")
        request = httpx.Request("POST", fixture["NEXUS_AI_URL"])
        response = httpx.Response(
            200,
            request=request,
            json={
                "choices": [{"message": {"content": '{"text":"sample"}'}}],
                "usage": usage,
            },
        )
        with patch("knowledge.ai.httpx.post", return_value=response) as post:
            data, counts = adapter("example", [])
            self.assertEqual(data["text"], "sample")
            self.assertEqual(counts, usage)
            self.assertFalse(post.call_args.kwargs["trust_env"])
        from contextlib import nullcontext

        lines = 'data: {"choices":[{"delta":{"content":"sample"}}]}\n\ndata: {"choices":[],"usage":{"prompt_tokens":100,"completion_tokens":200}}\n\ndata: [DONE]\n\n'
        partial = Mock()
        with patch(
            "knowledge.ai.httpx.stream",
            return_value=nullcontext(httpx.Response(200, request=request, text=lines)),
        ):
            self.assertEqual(
                stream("example", [], partial), ({"text": "sample"}, usage)
            )
            partial.assert_called_once_with("sample")
        p = Part.objects.create(
            subject=Subject.objects.create(title="Math"), title="Sets"
        )
        src = Source.objects.create(part=p, title="Text", text="Notes")
        provider = Mock()
        provider.complete.return_value = (
            sample_guide("Isolated adapter"),
            usage,
        )
        with (
            patch.dict(PROVIDERS, isolated=provider),
            patch.dict(os.environ, NEXUS_AI_PROVIDER="isolated"),
        ):
            queue("summary", part=str(p.pk), sources=[str(src.pk)])
            run_one()
            self.assertIn("Isolated adapter", Summary.objects.get().text)
        with (
            patch.dict(os.environ, NEXUS_AI_PROVIDER="unknown"),
            patch("knowledge.ai.adapter") as fallback,
        ):
            queue("summary", part=str(p.pk), sources=[str(src.pk)])
            run_one()
            fallback.assert_not_called()
            self.assertEqual(Job.objects.last().state, "failed")

    def test_library_outline_and_private_detail(self):
        o = Owner.objects.create(username="test")
        part = Part.objects.create(
            subject=Subject.objects.create(title="Math"), title="Pairs"
        )
        src = Source.objects.create(
            part=part, text="A" * 2000000, title="Long material"
        )
        version = Summary.objects.create(part=part, text="B" * 30000, origin="Owner")
        url = f"/api/v1/knowledge/sources/{src.pk}"
        self.assertEqual(self.client.get(url).status_code, 403)
        self.client.force_login(o)
        catalog = self.client.get("/api/v1/knowledge/library?view=outline")
        self.assertLess(len(catalog.content), 2000)
        self.assertNotIn("text", catalog.json()["sources"][0])
        self.assertEqual(self.client.get(url).json()["text"], src.text)
        self.assertEqual(
            self.client.get(f"/api/v1/knowledge/summaries/{version.pk}").json()["text"],
            version.text,
        )
        self.assertNotIn(
            "text",
            self.client.get("/api/v1/revision/history?view=outline").json()[
                "summaries"
            ][0],
        )
