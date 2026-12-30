"""Seed a clean test project or check its recovered learning history. Use manage.py shell."""

from datetime import timedelta
from time import perf_counter

from coaching.models import Memory
from core.insights import aggregate
from core.models import Owner
from django.conf import settings
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import Client
from django.utils.timezone import now
from extras.models import Article, Event, Feed, NewsBrief
from knowledge.models import Part, Source, Subject, Summary
from planning.models import Activity, Day, Goal, Step, Task
from planning.service import today
from revision.models import Attempt, Grade, Item, Question

if settings.ENV not in ("test", "recovery"):
    raise RuntimeError("Use only an isolated recovery exercise")

content = b"Each set has one or more elements."
client = Client(HTTP_HOST="127.0.0.1")

if settings.ENV == "test" and not Owner.objects.exists():
    user = Owner.objects.create_user("demo", password="fixture")
    client.force_login(user)
    day = today(user)
    prior = [
        Day(date=day.date - timedelta(days=i), zone=user.zone, reset=user.boundary)
        for i in range(1, 366)
    ]
    Day.objects.bulk_create(prior)
    tasks = [
        Task(title=label, day=d, minutes=m)
        for d in [day, *prior]
        for label, m in (
            ("Recall practice", 25),
            ("Read the next chapter", 40),
            ("Summarize key definitions", 15),
            ("Plan tomorrow", 10),
        )
    ]
    Task.objects.bulk_create(tasks)
    Activity.objects.bulk_create(
        [
            Activity(day=t.day, task=t, title=t.title, minutes=t.minutes)
            for i, t in enumerate(tasks)
            if i % 4 < (2 if i < 4 else 1 + ((i // 4) % 4))
        ]
    )
    g = Goal.objects.create(
        title="Discrete mathematics", main=True, note="Foundations of reasoning"
    )
    for i, title in enumerate(
        ["Logic and proofs", "Sets and relations", "Functions", "Combinatorics"]
    ):
        step = Step.objects.create(goal=g, title=title, position=i + 1)
        if i == 0:
            Activity.objects.create(day=day, goal=g, step=step, title=title, minutes=20)
    Activity.objects.create(day=day, title="Revised entry", corrected=now())
    part = Part.objects.create(
        title="Sets", subject=Subject.objects.create(title="Mathematics")
    )
    upload = client.post(
        "/api/v1/uploads", {"file": SimpleUploadedFile("notes.txt", content)}
    ).json()
    source = Source.objects.create(
        part=part, upload_id=upload["id"], title="Draft notes", text=content.decode()
    )
    for version in [
        "An initial definition.",
        "## Set membership\nA set can also be empty.",
    ]:
        summary = Summary.objects.create(
            part=part, text=version, sources=[str(source.pk)], origin="Owner"
        )
    attempt = Attempt.objects.create(
        summary=summary,
        finished=now(),
        study_date=day.date,
        zone=day.zone,
        boundary=day.reset,
    )
    q = Question.objects.create(
        summary=summary,
        prompt="Can a set be empty?",
        options=["Yes", "No"],
        solution=["Yes"],
        kind="boolean",
        difficulty="Easy",
        explanation="The empty set has no elements.",
        saved=True,
        bookmarked=now(),
    )
    item = Item.objects.create(
        attempt=attempt, question=q, response=["Yes"], answered=now()
    )
    Grade.objects.create(item=item, points=100, origin="Exact v1", reason=q.explanation)
    Event.objects.create(date=day.date, title="Reading group", clock="19:00")
    Memory.objects.create(text="Prefer short examples")
    session = Activity.objects.filter(corrected=None).first()
    session.subject = summary.part.subject
    session.subject_title = session.subject.title
    session.save()
    article = Article.objects.create(
        feed=Feed.objects.create(title="The Verge"),
        title="Science",
        link="https://example.org/science",
        category="Technology",
        excerpt="Public sample",
    )
    NewsBrief.objects.create(
        model="fixture",
        stories=[
            {
                "summary": "Example",
                "relevance": "Study",
                "sources": [str(article.id)],
                "priority": "High",
                "event_date": None,
            }
        ],
    )

user = Owner.objects.get()
assert user.username == "demo" and user.check_password("fixture")
assert client.login(username=user.username, password="fixture")
assert Task.objects.count() == 1464 and Day.objects.count() >= 366
assert Activity.objects.filter(corrected__isnull=False).count() == 1
assert Activity.objects.get(subject__isnull=False).subject.title == "Mathematics"
assert Grade.objects.get().item.question.saved
assert Grade.objects.get().item.assistance is None
assert Activity.objects.count() == 916
assert Item.objects.count() == 1 and Source.objects.count() == 1
assert Step.objects.count() == 4 and Goal.objects.get().main
assert Grade.objects.get().points == 100 and Summary.objects.count() == 2
source = Source.objects.get()
assert str(source.pk) in Grade.objects.get().item.question.summary.sources
assert Memory.objects.get().text == "Prefer short examples"
assert NewsBrief.objects.get().stories[0]["sources"] == [str(Article.objects.get().pk)]
assert Event.objects.get().title == "Reading group"
url = f"/api/v1/uploads/{source.upload_id}"
assert Client(HTTP_HOST="127.0.0.1").get(url).status_code == 403
assert b"".join(client.get(url).streaming_content) == content
start = perf_counter()
result = aggregate(user)
assert result["mastery"] == 100 and result["xp"] > 0
print(
    f"Verified historical records, permissions and original bytes. Aggregation {(perf_counter() - start) * 1000:.1f} ms."
)
