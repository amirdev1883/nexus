from datetime import datetime

from django.test import TestCase

from core.http import Conflict
from core.models import Owner
from planning.models import Task

from .models import Recommendation, Report
from .service import tick, write


class Reports(TestCase):
    def test_catchup(self):
        o = Owner.objects.create(
            username="demo", date_joined=datetime.fromisoformat("2026-11-28T12:00Z")
        )
        end = datetime.fromisoformat("2026-12-02T15:00Z")
        tick(end)
        tick(end)
        self.assertEqual(Report.objects.count(), 6)
        self.assertEqual(Report.objects.filter(period="Daily").count(), 4)
        proposal = Recommendation.objects.create(
            report=Report.objects.first(), title="Practice"
        )
        self.assertFalse(Task.objects.exists())
        o.refresh_from_db()
        cmd = dict(kind="decision", id=proposal.id, version=1, decision="Accept")
        write(o, cmd)
        with self.assertRaises(Conflict):
            write(o, cmd)
        self.assertTrue(Task.objects.get().optional)

    def test_mentor_is_opt_in(self):
        import os
        from unittest.mock import patch

        from knowledge.ai import run_one
        from knowledge.tests import fixture, usage

        from .models import Memory, Message

        o = Owner.objects.create(username="demo")
        Memory.objects.create(text="private context")
        with (
            patch.dict(os.environ, fixture),
            patch(
                "knowledge.ai.stream",
                return_value=({"text": "Synthetic response"}, usage),
            ) as stream,
        ):
            write(o, dict(kind="ask", text="Explain"))
            run_one()
            self.assertNotIn("private context", str(stream.call_args))
            self.assertEqual(Message.objects.last().text, "Synthetic response")

    def test_long_sleep_is_bounded(self):
        Owner.objects.create(
            username="sample", date_joined=datetime.fromisoformat("2026-09-20T14:00Z")
        )
        end = datetime.fromisoformat("2026-11-01T15:00Z")
        tick(end)
        self.assertEqual(Report.objects.filter(period="Daily").count(), 31)
        tick(end)
        self.assertEqual(Report.objects.filter(period="Daily").count(), 42)
        self.assertEqual(Report.objects.filter(period="Monthly").count(), 2)
