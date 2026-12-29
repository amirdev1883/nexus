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

    @patch.dict(os.environ, fixture)
    def test_matching_and_rounds(self):
        from datetime import timedelta

        from django.utils.timezone import now

        from .models import Attempt

        o = Owner.objects.create(username="student")
        s = Summary.objects.create(
            part=Part.objects.create(
                subject=Subject.objects.create(title="Math"), title="Squares"
            ),
            text="Square the number",
            origin="Owner",
        )
        question = dict(
            kind="matching",
            prompt="Match the first three squares",
            options=["1", "2", "3"],
            solution=["1", "4", "9"],
            explanation="Multiply by itself.",
        )
        base = dict(
            summary=str(s.pk),
            type="matching",
            count=1,
            difficulty="Adaptive",
            minutes=2,
        )
        with patch(
            "knowledge.ai.adapter", return_value=({"questions": [question]}, usage)
        ):
            write(o, dict(kind="quiz", **base))
            run_one()
            item = Item.objects.get()
            self.assertEqual(item.question.difficulty, "Medium")
            self.assertNotIn(
                "solution", snapshot()["attempts"][0]["items"][0]["question"]
            )
            write(
                o, dict(kind="answer", id=item.id, version=1, response=["1", "9", "4"])
            )
            self.assertEqual(Grade.objects.get().points, 33)
            attempt = Attempt.objects.get()
            self.assertEqual(attempt.rounds[0]["minutes"], 2)
            self.assertEqual(attempt.zone, o.zone)
            question["prompt"] = "Which number is each root of?"
            write(o, dict(kind="more", id=attempt.pk, version=attempt.version, **base))
            run_one()
            second = Item.objects.get(batch=2)
            self.assertIsNone(snapshot()["attempts"][0]["finished"])
            self.assertEqual(snapshot()["parts"][0]["mastery"], 33)
            from core.insights import aggregate

            self.assertEqual(aggregate(o)["xp"], 10)
            self.assertEqual(second.question.difficulty, "Easy")
            write(
                o,
                dict(
                    kind="answer",
                    id=second.id,
                    version=1,
                    response=question["solution"],
                ),
            )
            self.assertEqual(len(Attempt.objects.get().rounds), 2)
            self.assertEqual(snapshot()["attempts"][0]["score"], 66)
            Attempt.objects.update(finished=now() - timedelta(days=2))
            question["prompt"] = "Match roots to squares"
            write(o, dict(kind="recall", **base))
            run_one()
            item = Item.objects.last()
            write(
                o,
                dict(
                    kind="answer", id=item.pk, version=1, response=question["solution"]
                ),
            )
            self.assertEqual(snapshot()["parts"][0]["retention"], 100)

    @patch.dict(os.environ, fixture)
    def test_open_grading_explanation_and_saved_practice(self):
        from .models import Attempt, Question

        o = Owner.objects.create(username="student")
        s = Summary.objects.create(
            part=Part.objects.create(
                subject=Subject.objects.create(title="Math"), title="Proofs"
            ),
            text="Proof techniques",
            origin="Owner",
        )
        q = Question.objects.create(
            summary=s,
            prompt="Describe induction",
            kind="open",
            solution=["Base case and step"],
            explanation="Prove the base and the inductive step.",
            difficulty="Medium",
        )
        i = Item.objects.create(attempt=Attempt.objects.create(summary=s), question=q)
        write(
            o,
            dict(
                kind="answer", id=i.pk, version=1, response=["Start with a base case"]
            ),
        )
        with patch(
            "knowledge.ai.adapter",
            return_value=({"points": 50, "reason": "Missing step"}, usage),
        ) as provider:
            run_one()
            self.assertEqual(snapshot()["attempts"][0]["score"], 50)
            provider.return_value = ({"text": "Explain both steps."}, usage)
            for _ in range(2):
                write(o, dict(kind="explain", id=i.pk, version=2))
            run_one()
            self.assertEqual(provider.call_count, 2)
            q.refresh_from_db()
            self.assertTrue(q.detail)
            write(o, dict(kind="bookmark", id=q.pk, version=q.version, saved=True))
            write(o, dict(kind="practice", questions=[str(q.pk)]))
            self.assertEqual(snapshot()["attempts"][0]["mode"], "practice")
            self.assertEqual(snapshot()["parts"][0]["count"], 1)
