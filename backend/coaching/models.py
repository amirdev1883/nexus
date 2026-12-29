from django.db import models as m

from core.models import Record


class Thread(Record):
    title = m.CharField(max_length=150)


class Message(Record):
    thread = m.ForeignKey(Thread, on_delete=m.PROTECT)
    text = m.TextField()
    role = m.CharField(max_length=12)
    partial = m.BooleanField(default=False)


class Memory(Record):
    text = m.TextField(max_length=1000)


class Report(Record):
    period = m.CharField(max_length=12)
    start = m.DateField()
    end = m.DateField()
    metrics = m.JSONField()
    interpretation = m.TextField(blank=True)

    class Meta(Record.Meta):
        constraints = [
            m.UniqueConstraint(fields=["period", "start"], name="one_report")
        ]


class Recommendation(Record):
    report = m.ForeignKey(Report, on_delete=m.PROTECT)
    title = m.CharField(max_length=180)
    decision = m.CharField(max_length=20, default="Proposed")
    task = m.ForeignKey("planning.Task", on_delete=m.PROTECT, null=True)
