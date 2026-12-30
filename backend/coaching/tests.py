from datetime import datetime

from django.test import TestCase

from core.http import Conflict
from core.models import Owner
from planning.models import Task

from .models import Recommendation, Report
from .service import REPORT_SECTIONS, tick, write


class Reports(TestCase):
    def test_pause_background_without_discarding_history(self):
        import os
        from unittest.mock import patch

        from rest_framework.exceptions import ValidationError

        from extras.models import Feed
        from extras.service import refresh
        from knowledge.ai import queue, run_one
        from knowledge.models import Job, Part, Source, Subject
        from knowledge.tests import fixture

        o = Owner.objects.create(
            username="learner", date_joined=datetime.fromisoformat("2026-11-28T12:00Z")
        )
        end = datetime.fromisoformat("2026-12-02T15:00Z")
        Feed.objects.create(title="The Verge", enabled=True)
        with patch.dict(os.environ, fixture):
            part = Part.objects.create(
                title="Chapter", subject=Subject.objects.create(title="Example")
            )
            source = Source.objects.create(part=part, title="Text", text="Synthetic")
            queue("summary", part=str(part.id), sources=[str(source.id)])
            o.preferences = dict(pauseAI=True, pauseFeeds=True, pauseReports=True)
            o.save()
            with (
                self.settings(ENV="production"),
                patch("extras.service.httpx.stream") as transport,
            ):
                refresh()
                transport.assert_not_called()
            with self.assertRaises(ValidationError):
                queue("mentor", message="blocked")
            tick(end)
            self.assertFalse(Report.objects.exists())
            with patch("knowledge.ai.adapter") as adapter:
                run_one()
                adapter.assert_not_called()
            self.assertEqual(Job.objects.get().state, "failed")
            self.assertIn("paused", Job.objects.get().error)
            o.preferences = {}
            o.save()
            tick(end)
            self.assertTrue(Report.objects.exists())
            self.assertTrue(Feed.objects.get().enabled)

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
        from datetime import time, timedelta

        from extras.models import Event
        from knowledge.models import Part, Source, Subject
        from planning.service import personal_date

        p = Part.objects.create(
            subject=Subject.objects.create(title="Math"), title="Test"
        )
        Source.objects.create(
            part=p,
            title="Local guide",
            text="Synthetic source" + "x" * 500 + "hidden tail",
        )
        Event.objects.create(
            title="Class commitment",
            date=personal_date(o) - timedelta(days=1),
            clock=time(10),
            repeat="Daily",
            note="Private notes",
        )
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
            self.assertNotIn("Class commitment", str(stream.call_args))
            self.assertNotIn("Synthetic source", str(stream.call_args))
            o.preferences = {"shareSchedule": True, "shareMaterials": True}
            o.save()
            write(o, dict(kind="ask", text="Check"))
            run_one()
            self.assertEqual(stream.call_count, 1)
            with patch.dict(os.environ, NEXUS_AI_SCOPES="mentor,materials"):
                write(o, dict(kind="ask", text="Check again"))
                run_one()
            self.assertIn("Class commitment", str(stream.call_args))
            self.assertIn("Synthetic source", str(stream.call_args))
            for excluded in ("Private notes", "private context", "hidden tail"):
                self.assertNotIn(excluded, str(stream.call_args))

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

    def test_interpretation_and_follow_up(self):
        import os
        from datetime import timedelta
        from unittest.mock import patch

        from django.utils.timezone import now

        from knowledge.ai import run_one
        from knowledge.models import Job
        from knowledge.tests import fixture, usage
        from planning.models import Activity, Goal
        from planning.service import personal_date

        from .service import metrics, snapshot

        owner = Owner.objects.create(
            username="learner", preferences={"studyMinutes": 45}
        )
        Goal.objects.create(title="Confidential", main=True, manual=60)
        Goal.objects.create(title="Other", manual=30)
        date = personal_date(owner)
        report = Report.objects.create(
            period="Weekly",
            start=date - timedelta(days=6),
            end=date,
            metrics=metrics(owner, date, date),
        )
        self.assertEqual(report.metrics["At report creation · main goal %"], 60)
        self.assertEqual(report.metrics["At report creation · side goals mean %"], 30)
        self.assertEqual(
            report.metrics["At report creation · daily minutes available"], 45
        )
        with (
            patch.dict(os.environ, fixture),
            patch(
                "knowledge.ai.adapter",
                return_value=({"tasks": ["missing text"]}, usage),
            ) as adapter,
        ):
            write(owner, dict(kind="coach", report=str(report.id)))
            run_one()
            self.assertEqual(Job.objects.last().state, "failed")
            self.assertFalse(Recommendation.objects.exists())
            self.assertNotIn("Confidential", str(adapter.call_args))
            adapter.return_value = (
                {
                    **dict.fromkeys(REPORT_SECTIONS, "Insufficient evidence"),
                    "tasks": ["Try a review"],
                },
                usage,
            )
            write(owner, dict(kind="coach", report=str(report.id)))
            run_one()
        report.refresh_from_db()
        for label in REPORT_SECTIONS.values():
            self.assertIn(label, report.interpretation)
        proposal = Recommendation.objects.get()
        write(
            owner, dict(kind="decision", id=proposal.id, version=1, decision="Accept")
        )
        task = Task.objects.get()
        activity = Activity.objects.create(day=task.day, task=task, title=task.title)
        self.assertEqual(metrics(owner, date, date)["Recommendations followed"], 1)
        self.assertIsNone(snapshot()["proposals"][0]["change"])
        for i in range(-7, 8):
            day = date + timedelta(days=i)
            Report.objects.create(
                period="Daily",
                start=day,
                end=day,
                metrics={
                    "Logged minutes": 10 if i < 0 else 20,
                    "Quiz %": 80 if i > 0 else None,
                },
            )
        change = snapshot()["proposals"][0]["change"]
        self.assertEqual(change["before"]["minutes"], 70)
        self.assertIsNone(change["before"]["quiz"])
        self.assertEqual(change["after"]["minutes"], 140)
        self.assertEqual(change["after"]["quiz"], 80)
        activity.corrected = now()
        activity.save()
        self.assertFalse(snapshot()["proposals"][0]["done"])
