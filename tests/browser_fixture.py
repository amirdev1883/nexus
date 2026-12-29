"""Run with manage.py shell in a disposable test installation only."""

from core.models import Owner
from django.conf import settings
from knowledge.models import Part, Subject, Summary
from revision.models import Attempt, Item, Question

if settings.ENV != "test":
    raise RuntimeError("Synthetic test environment required.")
if not Owner.objects.exists():
    Owner.objects.create_user("demo", password="fixture")
topic = Part.objects.create(
    subject=Subject.objects.create(title="Arithmetic"), title="Halves"
)
s = Summary.objects.create(
    part=topic, text="A half is one of two equal parts.", origin="Test fixture"
)
q = Question.objects.create(
    summary=s,
    prompt="Half of ten.",
    options=["4", "5", "6"],
    solution=["5"],
    explanation="Divide ten by two.",
    difficulty="Easy",
    kind="single",
)
Item.objects.create(attempt=Attempt.objects.create(summary=s), question=q)
