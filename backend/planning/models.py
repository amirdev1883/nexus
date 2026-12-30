from django.core.exceptions import ValidationError
from django.db import models as m

from core.models import Record


class Entry(Record):
    title = m.CharField(max_length=180)
    note = m.TextField(blank=True)
    archived = m.BooleanField(default=False)

    class Meta(Record.Meta):
        abstract = True


class Routine(Entry):
    days = m.CharField(max_length=7, blank=True)
    items = m.JSONField()


class Day(Record):
    date = m.DateField(unique=True)
    zone = m.CharField(max_length=100)
    reset = m.TimeField()
    rest = m.BooleanField(default=False)
    routine = m.ForeignKey(Routine, on_delete=m.PROTECT, null=True)


class Task(Entry):
    day = m.ForeignKey(Day, on_delete=m.PROTECT)
    optional = m.BooleanField(default=False)
    weight = m.PositiveSmallIntegerField(default=1)
    minutes = m.PositiveIntegerField(default=0)
    priority = m.CharField(max_length=16, default="Normal")
    category = m.CharField(max_length=80, blank=True)
    reminder = m.PositiveSmallIntegerField(null=True, blank=True)
    deadline = m.TimeField(blank=True, null=True)

    def clean(self):
        if not self.weight:
            raise ValidationError("Weight must be positive.")


class Goal(Entry):
    main = m.BooleanField(default=False)
    target = m.DateField(blank=True, null=True)
    manual = m.PositiveSmallIntegerField(null=True, blank=True)

    class Meta(Entry.Meta):
        constraints = [
            m.UniqueConstraint(
                fields=["main"], condition=m.Q(main=True), name="one_main"
            ),
            m.CheckConstraint(condition=m.Q(manual__lte=100), name="manual_percentage"),
        ]


class Step(Entry):
    goal = m.ForeignKey(Goal, on_delete=m.PROTECT)
    parent = m.ForeignKey(
        "self", on_delete=m.PROTECT, blank=True, null=True, related_name="children"
    )
    prerequisite = m.ForeignKey("self", on_delete=m.PROTECT, blank=True, null=True)
    position = m.PositiveIntegerField(default=1)
    target = m.DateField(blank=True, null=True)
    url = m.URLField(blank=True)
    minutes = m.PositiveIntegerField(default=0)

    def clean(self):
        for field in ("parent", "prerequisite"):
            seen = {self.pk}
            node = getattr(self, field)
            while node:
                if (
                    node.pk in seen
                    or node.goal_id != self.goal_id
                    or (node.archived and not self.archived)
                ):
                    raise ValidationError("Roadmap cycle or mismatched goal.")
                seen.add(node.pk)
                node = getattr(node, field)


class Activity(Record):
    subject = m.ForeignKey(
        "knowledge.Subject", on_delete=m.PROTECT, null=True, blank=True
    )
    subject_title = m.CharField(max_length=180, blank=True, default="")
    day = m.ForeignKey(Day, on_delete=m.PROTECT)
    goal = m.ForeignKey(Goal, on_delete=m.PROTECT, null=True, blank=True)
    step = m.ForeignKey(Step, on_delete=m.PROTECT, null=True, blank=True)
    task = m.ForeignKey(Task, on_delete=m.PROTECT, null=True, blank=True)
    title = m.CharField(max_length=180)
    minutes = m.PositiveIntegerField(default=0)
    note = m.TextField(blank=True)
    corrected = m.DateTimeField(null=True, blank=True)

    class Meta(Record.Meta):
        constraints = [
            m.UniqueConstraint(
                fields=[f], condition=m.Q(corrected=None), name="active_" + f
            )
            for f in ("step", "task")
        ]
