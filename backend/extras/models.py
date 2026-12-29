from django.db import models as m

from core.models import Record
from planning.models import Goal


class Event(Record):
    title = m.CharField(max_length=150)
    date = m.DateField()
    clock = m.TimeField()
    note = m.TextField(blank=True)
    repeat = m.CharField(
        max_length=15,
        choices=[(s, s) for s in ("Once", "Daily", "Weekly", "Monthly")],
        default="Once",
    )
    remind = m.PositiveIntegerField(default=15)
    archived = m.BooleanField(default=False)


class Challenge(Record):
    title = m.CharField(max_length=150)
    date = m.DateField()
    category = m.CharField(max_length=80)
    platform = m.CharField(max_length=120)
    difficulty = m.CharField(max_length=50)
    assistance = m.CharField(
        max_length=30, choices=[(s, s) for s in ("Independent", "Hints", "Guided")]
    )
    minutes = m.PositiveIntegerField()
    note = m.TextField(blank=True)
    goal = m.ForeignKey(Goal, on_delete=m.PROTECT, null=True, blank=True)
    archived = m.BooleanField(default=False)


class Feed(Record):
    title = m.CharField(max_length=80, unique=True)
    enabled = m.BooleanField(default=False)
    checked = m.DateTimeField(null=True)
    status = m.CharField(max_length=100, blank=True)


class Article(Record):
    feed = m.ForeignKey(Feed, on_delete=m.PROTECT)
    link = m.URLField(max_length=1500, unique=True)
    title = m.CharField(max_length=500)
    category = m.CharField(max_length=20)
    published = m.DateTimeField(null=True)
    excerpt = m.TextField()
    insight = m.TextField(blank=True)
    saved = m.BooleanField(default=False)
    read = m.BooleanField(default=False)


class NewsBrief(Record):
    """An immutable grouping of selected public feed records."""

    stories = m.JSONField()
    model = m.CharField(max_length=150)
