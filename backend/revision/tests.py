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
            original_day = attempt.study_date - timedelta(days=1)
            attempt.rounds[0]["date"] = original_day.isoformat()
            attempt.study_date = original_day
            attempt.save()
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
            from coaching.service import metrics

            report = metrics(o, original_day, original_day)
            self.assertEqual(report["Quiz %"], 33)
            self.assertEqual(report["Incorrect or partial answers"], 1)
            days = {d["date"]: d for d in aggregate(o)["days"]}
            self.assertEqual(days[original_day]["xp"], 10)
            self.assertEqual(days[original_day + timedelta(days=1)]["xp"], 15)
            self.assertEqual(aggregate(o)["xp"], 25)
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

    @patch.dict(os.environ, fixture)
    def test_comprehensive_session_has_separate_evidence(self):
        from rest_framework.exceptions import ValidationError

        from .models import Attempt

        o = Owner.objects.create(username="student")

        def topic(title):
            return Summary.objects.create(
                part=Part.objects.create(
                    subject=Subject.objects.create(title=title), title="Lesson"
                ),
                text=title,
                origin="Owner",
            )

        first, second, excluded = map(topic, ["Arithmetic", "English", "Private notes"])
        data = dict(
            kind="combined",
            summary=str(first.id),
            additional=[str(second.id)],
            count=2,
            type="single",
            difficulty="Medium",
        )
        with self.assertRaises(ValidationError):
            write(o, {**data, "additional": [str(first.id)]})
        questions = [
            dict(
                version=str(s.id),
                kind="single",
                options=["a", "b"],
                solution=["a"],
                prompt=s.text,
                explanation="Example",
            )
            for s in (first, second)
        ]
        with patch(
            "knowledge.ai.adapter", return_value=({"questions": questions}, usage)
        ) as provider:
            write(o, data)
            run_one()
            self.assertNotIn(excluded.text, str(provider.call_args))
            self.assertEqual(Item.objects.count(), 2)
            for item in Item.objects.select_related("question"):
                write(
                    o,
                    dict(
                        kind="answer",
                        id=item.id,
                        version=item.version,
                        response=["a" if item.question.summary_id == first.pk else "b"],
                    ),
                )
            study = snapshot()
            from core.insights import aggregate

            self.assertEqual(aggregate(o)["xp"], 25)
            self.assertEqual(study["attempts"][0]["score"], 50)
            mastery = {p["subject"]: p["mastery"] for p in study["parts"]}
            self.assertEqual(
                mastery, {"Arithmetic": 100, "English": 0, "Private notes": None}
            )
            attempt = Attempt.objects.get()
            provider.return_value = (
                {
                    "questions": [
                        dict(q, prompt=q["prompt"] + " again", version=str(first.id))
                        for q in questions
                    ]
                },
                usage,
            )
            write(
                o,
                {
                    **data,
                    "kind": "more",
                    "id": str(attempt.pk),
                    "version": attempt.version,
                },
            )
            run_one()
            self.assertEqual(Job.objects.last().state, "failed")
            self.assertEqual(Item.objects.count(), 2)
            self.assertEqual(snapshot()["attempts"][0]["score"], 50)

            from datetime import timedelta

            from django.utils.timezone import now

            recall = dict(
                kind="recall",
                summary=str(second.pk),
                count=1,
                difficulty="Easy",
                type="single",
            )
            with self.assertRaises(ValidationError):
                write(o, recall)
            Attempt.objects.update(finished=now() - timedelta(days=2))
            write(o, recall)
            self.assertEqual(Job.objects.last().state, "queued")

    def test_local_question_is_practice_only(self):
        o = Owner.objects.create(username="reader")
        s = Summary.objects.create(
            part=Part.objects.create(
                subject=Subject.objects.create(title="Math"), title="Numbers"
            ),
            text="Sets",
            origin="Owner",
        )
        write(
            o,
            dict(
                kind="author",
                summary=str(s.pk),
                prompt="What is one plus one?",
                answer="two",
                explanation="Count twice.",
            ),
        )
        item = Item.objects.get()
        write(
            o, dict(kind="answer", id=item.id, version=item.version, response=[" TWO "])
        )
        self.assertEqual(snapshot()["attempts"][0]["score"], 100)
        self.assertIsNone(snapshot()["parts"][0]["mastery"])
        self.assertFalse(Job.objects.exists())
        from datetime import timedelta

        from django.utils.timezone import now
        from rest_framework.exceptions import ValidationError

        from .models import Attempt

        Attempt.objects.update(finished=now() - timedelta(days=2))
        with patch.dict(os.environ, fixture), self.assertRaises(ValidationError):
            write(
                o,
                dict(
                    kind="recall",
                    summary=str(s.pk),
                    difficulty="Easy",
                    count=1,
                    type="single",
                ),
            )

    @patch.dict(os.environ, {**fixture, "NEXUS_AI_SCOPES": "analysis"})
    def test_analysis_uses_graded_evidence_once(self):
        from django.utils.timezone import now
        from rest_framework.exceptions import ValidationError

        from .models import Attempt, Question

        owner = Owner.objects.create(username="tester")
        part = Part.objects.create(
            subject=Subject.objects.create(title="Physics"), title="Light"
        )
        summary = Summary.objects.create(
            part=part, text="Private study notes", origin="Owner"
        )
        attempt = Attempt.objects.create(summary=summary, finished=now())
        question = Question.objects.create(
            summary=summary,
            kind="open",
            difficulty="Medium",
            prompt="Describe refraction",
            solution=["Speed changes"],
        )
        item = Item.objects.create(
            question=question, attempt=attempt, response=["Partial"], answered=now()
        )
        request = dict(kind="analysis", attempt=attempt.id)
        with self.assertRaises(ValidationError):
            write(owner, request)
        Grade.objects.create(item=item, points=50, reason="Review", origin="Owner")
        with patch(
            "knowledge.ai.adapter", return_value=({"text": "Review refraction"}, usage)
        ) as mock:
            write(owner, request)
            write(owner, request)
            run_one()
            attempt.refresh_from_db()
            self.assertEqual(attempt.feedback, "Review refraction")
            self.assertIn("Describe refraction", str(mock.call_args))
            self.assertNotIn("Private study notes", str(mock.call_args))
            with self.assertRaises(ValidationError):
                write(owner, request)
            self.assertEqual(Job.objects.count(), 1)
