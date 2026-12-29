import os
from unittest.mock import patch

from django.test import TestCase

from core.http import Conflict
from core.models import Owner
from knowledge.ai import run_one
from knowledge.models import Job, Part, Subject, Summary
from knowledge.tests import fixture, usage

from .models import Grade, Item
from .service import snapshot, write


class Learning(TestCase):
    @patch.dict(os.environ, fixture)
    def test_assessment(self):
        o = Owner.objects.create(username="demo")
        s = Summary.objects.create(
            part=Part.objects.create(
                subject=Subject.objects.create(title="Math"), title="Arithmetic"
            ),
            text="Two halves form a whole.",
            origin="Owner",
        )
        data = dict(
            kind="quiz", summary=str(s.pk), type="single", difficulty="Easy", count=1
        )
        write(o, data)
        q = dict(
            prompt="Two halves equal?",
            kind="single",
            options=["one", "two"],
            solution=["one"],
            explanation="One whole",
        )
        with patch("knowledge.ai.adapter", return_value=({"questions": [q]}, usage)):
            run_one()
            write(o, data)
            run_one()
            self.assertEqual(Item.objects.count(), 1)
            self.assertEqual(Job.objects.last().state, "failed")
        self.assertNotIn("solution", snapshot()["attempts"][0]["items"][0]["question"])
        i = Item.objects.get()
        answer = dict(kind="answer", id=i.id, version=1, response=["one"])
        write(o, answer)
        with self.assertRaises(Conflict):
            write(o, answer)
        self.assertEqual(snapshot()["parts"][0]["mastery"], 100)
        write(o, dict(kind="dispute", id=i.id, version=2, reason="Check"))
        self.assertIsNone(snapshot()["parts"][0]["mastery"])
        write(o, dict(kind="resolve", id=i.id, version=3, points=50, reason="Review"))
        self.assertEqual(Grade.objects.count(), 2)
        self.assertEqual(snapshot()["parts"][0]["mastery"], 50)
        self.assertIsNone(snapshot()["parts"][0]["retention"])
