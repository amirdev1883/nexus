"""Run with manage.py shell in a disposable test installation only."""

from core.models import Owner
from django.conf import settings
from extras.models import Article, Feed, NewsBrief
from knowledge.models import Part, Subject, Summary
from revision.models import Attempt, Item, Question

if settings.ENV != "test":
    raise RuntimeError("Synthetic test environment required.")
if not Owner.objects.exists():
    Owner.objects.create_user("demo", password="fixture")
article = Article.objects.create(
    feed=Feed.objects.create(title="The Verge"),
    title="A new telescope",
    link="https://example.org/observatory",
    excerpt="Public sample",
    category="Technology",
)
NewsBrief.objects.create(
    model="Synthetic test",
    stories=[
        {
            "summary": "Observatory opens",
            "relevance": "Research",
            "priority": "High",
            "sources": [str(article.id)],
            "event_date": None,
        }
    ],
)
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
