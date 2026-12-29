import uuid

from django.contrib.auth.models import AbstractUser
from django.db import models as m


class Owner(AbstractUser):
    singleton = m.BooleanField(default=True, unique=True, editable=False)
    zone = m.CharField(max_length=100, default="America/Toronto")
    boundary = m.TimeField(default="04:00")
    preferences = m.JSONField(default=dict, blank=True)
    version = m.PositiveIntegerField(default=1)

    class Meta:
        constraints = [
            m.CheckConstraint(condition=m.Q(singleton=True), name="one_owner")
        ]


class Record(m.Model):
    id = m.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    created = m.DateTimeField(auto_now_add=True)
    version = m.PositiveIntegerField(default=1, editable=False)

    class Meta:
        abstract = True
        ordering = ["created", "id"]


class Audit(Record):
    action = m.CharField(max_length=80)


class Receipt(Record):
    digest = m.CharField(max_length=64)
    result = m.JSONField()


class Upload(Record):
    name = m.CharField(max_length=180)
    digest = m.CharField(max_length=64)
    size = m.PositiveIntegerField()
