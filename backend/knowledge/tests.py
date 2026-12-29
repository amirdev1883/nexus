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


class Library(TestCase):
    def test_privacy_and_versions(self):
        o = Owner.objects.create(username="sample")
        p = Part.objects.create(
            subject=Subject.objects.create(title="Math"), title="Division"
        )
        Source.objects.create(title="Introduction", part=p, text="Example source")
        args = dict(part=str(p.id), kind="summary")
        with patch.dict(os.environ, {}, clear=True), self.assertRaises(ValidationError):
            write(o, args)
        with (
            patch.dict(os.environ, fixture),
            patch(
                "knowledge.ai.adapter",
                return_value=({"text": "Test", "diagram": []}, usage),
            ) as adapter,
        ):
            write(o, args)
            run_one()
            s = Summary.objects.get()
            write(o, dict(kind="edit", part=p.id, text="Changed", base=s.id))
            self.assertEqual(Summary.objects.count(), 2)
            self.assertEqual(Job.objects.get().tokens, 300)
            adapter.return_value = ({}, usage)
            write(o, args)
            run_one()
            self.assertEqual(Job.objects.last().state, "failed")
            with patch.dict(
                os.environ, NEXUS_AI_DAY_CENTS="1", NEXUS_AI_INPUT_PER_M="100000"
            ):
                write(o, args)
                run_one()
            self.assertEqual(adapter.call_count, 2)
