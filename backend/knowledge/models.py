from django.db import models as m

from core.models import Record, Upload


class Subject(Record):
    title = m.CharField(max_length=180)
    note = m.TextField(blank=True)
    icon = m.CharField(max_length=12, blank=True, default="")
    color = m.CharField(max_length=12, default="#608cff")
    position = m.PositiveIntegerField(default=1)
    archived = m.BooleanField(default=False)


class Part(Record):
    subject = m.ForeignKey(Subject, on_delete=m.PROTECT)
    title = m.CharField(max_length=180)
    note = m.TextField(blank=True)
    position = m.PositiveIntegerField(default=1)
    archived = m.BooleanField(default=False)


class Source(Record):
    part = m.ForeignKey(Part, on_delete=m.PROTECT)
    title = m.CharField(max_length=180)
    text = m.TextField(blank=True)
    upload = m.ForeignKey(Upload, on_delete=m.PROTECT, blank=True, null=True)
    status = m.CharField(max_length=100, default="ready")


class Summary(Record):
    part = m.ForeignKey(Part, on_delete=m.PROTECT)
    text = m.TextField()
    sources = m.JSONField(default=list)
    diagram = m.JSONField(default=list)
    origin = m.CharField(max_length=150)


class Job(Record):
    kind = m.CharField(max_length=40)
    args = m.JSONField()
    state = m.CharField(max_length=24, default="queued")
    error = m.CharField(max_length=240, blank=True)
    started = m.DateTimeField(null=True)
    model = m.CharField(max_length=150, blank=True)
    tokens = m.PositiveIntegerField(default=0)
    micros = m.BigIntegerField(default=0)
    template = m.PositiveIntegerField(default=1)
    progress = m.PositiveSmallIntegerField(null=True, blank=True)
