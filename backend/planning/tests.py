from datetime import datetime, time

from django.test import TestCase

from core.models import Owner

from .models import Goal, Task
from .service import personal_date, snapshot, write


class Planner(TestCase):
    def test_boundaries(self):
        o = Owner(boundary=time(2, 30))
        for stamp, d in [
            ("2026-03-08T06:59Z", 7),
            ("2026-03-08T07:00Z", 8),
            ("2026-11-01T06:01Z", 1),
        ]:
            if d == 1:
                o.boundary = time(1, 30)
            self.assertEqual(personal_date(o, datetime.fromisoformat(stamp)).day, d)

    def test_history(self):
        o = Owner.objects.create(username="sample", boundary=time(4))
        r = write(o, dict(kind="routine", title="Daily", lines="Read|10\n?Extra"))
        write(o, dict(kind="apply", routine=r["id"]))
        write(o, dict(kind="routine", id=r["id"], version=1, lines="Changed"))
        t = Task.objects.get(optional=False)
        self.assertEqual(t.title, "Read")
        a = write(o, dict(kind="report", task=t.id))
        self.assertEqual(snapshot(o)["days"][0]["progress"], 100)
        write(o, dict(kind="correct", id=a["id"], version=1))
        self.assertEqual(snapshot(o)["days"][0]["progress"], 0)
        write(o, dict(kind="goal", title="One"))
        write(o, dict(kind="goal", title="Two", main=True))
        self.assertEqual(Goal.objects.get(main=True).title, "Two")

    def test_rewards_follow_corrections(self):
        from core.insights import aggregate

        o = Owner.objects.create(username="synthetic", boundary=time(4))
        t = write(o, dict(kind="task", title="Practice"))
        a = write(o, dict(kind="report", task=t["id"]))
        self.assertEqual(aggregate(o)["xp"], 10)
        self.assertEqual(aggregate(o)["xp"], 10)
        self.client.force_login(o)
        stats = self.client.get("/api/v1/insights?view=achievements").json()
        self.assertEqual(stats["rewards"][0]["xp"], 10)
        self.assertNotIn("parts", stats)
        self.assertEqual(len([a for a in stats["awards"] if a["sources"]]), 5)
        self.assertFalse(
            any(
                "sources" in a
                for a in self.client.get("/api/v1/insights?view=week").json()["awards"]
            )
        )
        write(o, dict(kind="correct", id=a["id"], version=1))
        self.assertEqual(aggregate(o)["xp"], 0)
        updated = self.client.get("/api/v1/insights?view=achievements").json()
        self.assertFalse(updated["rewards"])
        self.assertFalse(any(a["sources"] for a in updated["awards"]))

    def test_import_reminder_and_protected_steps(self):
        from unittest.mock import patch
        from zoneinfo import ZoneInfo

        from rest_framework.exceptions import ValidationError

        from core.insights import aggregate

        from .models import Step
        from .service import today

        owner = Owner.objects.create(username="demo", boundary=time(4))
        day = today(owner)
        g = write(owner, dict(kind="goal", title="Reading"))
        write(
            owner,
            dict(kind="roadmap", id=g["id"], version=1, lines="Outline\nFirst chapter"),
        )
        first, second = Step.objects.order_by("position")
        write(owner, dict(kind="step", id=second.pk, version=1, prerequisite=first.pk))
        with self.assertRaises(ValidationError):
            write(owner, dict(kind="step", id=first.pk, version=1, archived=True))
        self.assertTrue(snapshot(owner)["steps"][1]["blocked"])
        write(owner, dict(kind="report", step=first.pk))
        self.assertEqual(snapshot(owner)["goals"][0]["progress"], 50)
        write(owner, dict(kind="task", title="Read", reminder=30, deadline="18:00"))
        with patch(
            "core.insights.now",
            return_value=datetime.combine(day.date, time(17, 35), ZoneInfo(owner.zone)),
        ):
            self.assertIn("Due 18:00 · Read", aggregate(owner)["reminders"])

    def test_minutes_keep_subject_attribution(self):
        from core.insights import aggregate
        from knowledge.models import Subject

        owner = Owner.objects.create(username="student")
        subject = Subject.objects.create(title="Physics")
        report = write(
            owner, dict(kind="report", title="Waves", subject=subject.pk, minutes=15)
        )
        Subject.objects.update(title="Science", archived=True)
        state = snapshot(owner)
        self.assertEqual(state["subjects"], [])
        recorded = aggregate(owner)["days"][-1]["work"][0]
        self.assertEqual(recorded["subject_title"], "Physics")
        self.assertEqual(recorded["subject_id"], subject.id)
        self.assertEqual(recorded["minutes"], 15)
        write(owner, dict(kind="correct", id=report["id"], version=1))
        self.assertEqual(aggregate(owner)["days"][-1]["work"], [])

    def test_required_rounding_and_stale_completion(self):
        from core.http import Conflict
        from core.insights import aggregate

        o = Owner.objects.create(username="example")
        first = write(o, dict(kind="task", title="First", weight=999))
        second = write(o, dict(kind="task", title="Second", weight=1))
        write(o, dict(kind="report", task=first["id"]))
        self.assertEqual(snapshot(o)["days"][0]["progress"], 99)
        self.assertEqual(aggregate(o)["xp"], 0)
        write(o, dict(kind="task", id=second["id"], version=1, title="Replaced title"))
        with self.assertRaises(Conflict):
            write(o, dict(kind="report", task=second["id"], targetVersion=1))
        write(o, dict(kind="report", task=second["id"], targetVersion=2))
        self.assertEqual(aggregate(o)["xp"], 10)

    def test_schedule_conflict_on_restore(self):
        from rest_framework.exceptions import ValidationError

        from .models import Routine

        o = Owner.objects.create(username="planner")
        template = dict(kind="routine", title="Study", days="12345", lines="Read|30")
        original = write(o, template.copy())
        write(o, dict(kind="routine", id=original["id"], version=1, archived=True))
        write(o, {**template, "title": "Alternative"})
        with self.assertRaises(ValidationError):
            write(o, dict(kind="routine", id=original["id"], version=2, archived=False))
        self.assertEqual(Routine.objects.filter(archived=False).count(), 1)

    def test_paged_history_and_home(self):
        from datetime import timedelta

        from .models import Activity, Day
        from .service import today

        o = Owner.objects.create(username="history")
        d = today(o)
        for i in range(1, 36):
            past = Day.objects.create(
                date=d.date - timedelta(days=i), zone=o.zone, reset=o.boundary
            )
            Activity.objects.create(day=past, title=f"Day {i}", minutes=3)
        self.client.force_login(o)

        def view(query):
            return self.client.get("/api/v1/planning/dashboard?view=" + query).json()

        front = view("home")
        self.assertEqual(len(front["activities"]), 4)
        self.assertLessEqual(len(front["days"]), 5)
        self.assertTrue(view("history")["has_more"])
        self.assertEqual(len(view("history&offset=30")["page_days"]), 6)
        self.assertEqual(len(view("history&term=Day%2035")["activities"]), 1)
        self.assertEqual(
            view("history&on=" + str(past.date))["activities"][0]["title"], "Day 35"
        )
        Task.objects.create(day=past, title="Original title")
        self.assertEqual(
            view("history&term=Original")["tasks"][0]["title"], "Original title"
        )
        week = self.client.get("/api/v1/insights?view=week").json()
        self.assertEqual(len(week["days"]), 7)
        self.assertNotIn("work", week["days"][0])
