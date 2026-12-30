from django.db import models as m

from core.models import Record
from knowledge.models import Summary


class Attempt(Record):
    summary = m.ForeignKey(Summary, on_delete=m.PROTECT)
    mode = m.CharField(max_length=20, default="review")
    finished = m.DateTimeField(null=True)
    study_date = m.DateField(null=True)
    zone = m.CharField(max_length=100, null=True)
    boundary = m.TimeField(null=True)
    minutes = m.PositiveSmallIntegerField(default=0)
    rounds = m.JSONField(default=list, blank=True)
    feedback = m.TextField(blank=True)


class Question(Record):
    summary = m.ForeignKey(Summary, on_delete=m.PROTECT)
    prompt = m.TextField()
    kind = m.CharField(max_length=32)
    difficulty = m.CharField(max_length=32)
    options = m.JSONField(default=list)
    solution = m.JSONField()
    explanation = m.TextField()
    detail = m.TextField(blank=True)
    saved = m.BooleanField(default=False)
    bookmarked = m.DateTimeField(null=True)
    note = m.TextField(blank=True)
    collection = m.CharField(max_length=120, blank=True)
    disputed = m.BooleanField(default=False)


class Item(Record):
    attempt = m.ForeignKey(Attempt, on_delete=m.PROTECT)
    question = m.ForeignKey(Question, on_delete=m.PROTECT)
    batch = m.PositiveIntegerField(default=1)
    response = m.JSONField(null=True)
    answered = m.DateTimeField(null=True)
    assistance = m.CharField(max_length=12, null=True, blank=True)

    class Meta(Record.Meta):
        constraints = [
            m.UniqueConstraint(
                fields=["attempt", "question"], name="unique_attempt_question"
            )
        ]


class Grade(Record):
    item = m.ForeignKey(Item, on_delete=m.PROTECT)
    points = m.PositiveSmallIntegerField()
    reason = m.TextField()
    origin = m.CharField(max_length=50)

    class Meta(Record.Meta):
        constraints = [
            m.CheckConstraint(condition=m.Q(points__lte=100), name="valid_grade")
        ]


class Dispute(Record):
    item = m.ForeignKey(Item, on_delete=m.PROTECT)
    reason = m.TextField()
    resolved = m.DateTimeField(null=True)
