import calendar
import html
from datetime import UTC, datetime, timedelta
from io import BytesIO
from urllib.parse import urlparse
from zoneinfo import ZoneInfo

import feedparser
import httpx
from django.conf import settings
from django.db.models import F
from django.utils.html import strip_tags
from django.utils.timezone import now

from core.domain import require, rows, save
from core.http import locked
from knowledge import ai
from knowledge.models import Job
from planning.models import Goal, Step

from .models import Article, Challenge, Event, Feed, NewsBrief

FEEDS = {
    "BleepingComputer": ("Cybersecurity", "https://www.bleepingcomputer.com/feed/"),
    "Ars Technica": ("Technology", "https://feeds.arstechnica.com/arstechnica/index"),
    "The Verge": ("Technology", "https://www.theverge.com/rss/index.xml"),
}


def write(owner, d):
    k = d["kind"]
    if k == "event":
        return save(Event, d, "title date clock note repeat remind archived")
    if k == "challenge":
        return save(
            Challenge,
            d,
            "title date category platform difficulty assistance minutes note goal archived",
        )
    if k == "feed":
        require(d["title"] in FEEDS, "Unsupported feed")
        f = locked(Feed, d) if d.get("id") else Feed(title=d["title"])
        f.enabled = not f.enabled
        f.save()
        return
    if k == "brief":
        selected = d["articles"]
        require(
            isinstance(selected, list)
            and 1 <= len(selected) <= 20
            and Article.objects.filter(id__in=selected).count() == len(selected),
            "Choose one to twenty distinct articles.",
        )
        return ai.queue(
            "news",
            articles=sorted(selected),
            limit=min(
                10, max(1, int(owner.preferences.get("readingMinutes", 10)) // 2)
            ),
        )
    if k == "news":
        a = Article.objects.get(pk=d["article"])
        if not a.insight:
            return ai.queue("news", article=str(a.pk))
        return
    require(k == "article" and d.get("id"), "Choose an article")
    article = locked(Article, d)
    # Metadata from a public feed can be incomplete. Only edit owner flags.
    fields = [key for key in ("saved", "read") if key in d]
    require(
        fields and all(isinstance(d[key], bool) for key in fields), "Set read or saved."
    )
    for field in fields:
        setattr(article, field, d[field])
    article.save(update_fields=[*fields, "version"])
    return {"id": article.id}


def ingest(f, raw):
    category = FEEDS[f.title][0]
    parsed = feedparser.parse(BytesIO(raw))
    if not parsed.entries:
        raise ValueError
    for e in parsed.entries[:40]:
        link = e.get("link", "")
        if (
            urlparse(link).scheme != "https"
            or not urlparse(link).hostname
            or len(link) > 1500
        ):
            continue
        title = html.unescape(strip_tags(e.get("title", "")))[:500]
        if not title or Article.objects.filter(title__iexact=title).exists():
            continue
        published = (
            datetime.fromtimestamp(calendar.timegm(e.published_parsed), UTC)
            if e.get("published_parsed")
            else None
        )
        Article.objects.get_or_create(
            link=link,
            defaults=dict(
                category=category,
                title=title,
                feed=f,
                published=published,
                excerpt=html.unescape(strip_tags(e.get("summary", "")))[:600],
            ),
        )


def refresh():
    from core.models import Owner

    if (
        settings.ENV != "production"
        or Owner.objects.filter(preferences__pauseFeeds=True).exists()
    ):
        return
    for feed in Feed.objects.filter(enabled=True):
        if feed.checked and feed.checked > now() - timedelta(hours=6):
            continue
        status = "Updated"
        try:
            with httpx.stream(
                "GET", FEEDS[feed.title][1], timeout=10, trust_env=False
            ) as res:
                res.raise_for_status()
                data = bytearray()
                for chunk in res.iter_bytes():
                    data.extend(chunk)
                    if len(data) > 3000000:
                        raise ValueError
            ingest(feed, bytes(data))
        except Exception:
            status = "Refresh failed. Last saved articles are still available."
        Feed.objects.filter(pk=feed.pk).update(checked=now(), status=status)


def evidenced_date(value: str, passage: str) -> bool:
    import re

    day = datetime.strptime(value, "%Y-%m-%d")
    forms = [value]
    for month in [day.strftime("%b"), day.strftime("%B")]:
        for n in {str(day.day), day.strftime("%d")}:
            forms.extend([f"{month} {n}, {day.year}", f"{n} {month} {day.year}"])
    return any(
        re.search(r"\b" + re.escape(form) + r"\b", passage, re.I) for form in forms
    )


def brief(job):
    articles = list(Article.objects.filter(pk__in=job.args["articles"]).order_by("id"))
    source = {
        str(i): dict(
            title=a.title,
            excerpt=a.excerpt,
            published=a.published.date().isoformat() if a.published else None,
        )
        for i, a in enumerate(articles, 1)
    }
    if not source:
        raise ai.Unavailable("No articles in the selection.")
    story = ai.obj(
        summary={"type": "string", "minLength": 1, "maxLength": 750},
        relevance={"type": "string", "minLength": 1, "maxLength": 500},
        priority={"enum": ["High", "Medium"]},
        sources={
            "type": "array",
            "items": {"enum": list(source)},
            "uniqueItems": True,
            "minItems": 1,
        },
        event_date={
            "type": ["null", "string"],
            "pattern": "^[0-9]{4}-[0-9]{2}-[0-9]{2}$",
        },
    )
    result = ai.generate(
        job,
        "Select only important developments from these public news excerpts. Combine duplicate coverage into one story, cite its numbered sources and use each source at most once. "
        "Exclude clickbait and unsupported claims. Return an empty list if needed. Explain significance and uncertainty. "
        "Give the event date in ISO format only when explicitly stated as YYYY-MM-DD or with an English month name, day and year in a title or excerpt, otherwise null. Publication dates do not establish event dates.",
        source,
        ai.obj(
            stories={"type": "array", "items": story, "maxItems": job.args["limit"]}
        ),
    )
    seen = set()
    stories = []
    for item in result["stories"]:
        refs = item["sources"]
        if seen.intersection(refs):
            raise ai.Unavailable(
                "Duplicate coverage in the response. No brief was saved."
            )
        seen.update(refs)
        if item["event_date"]:
            value = item["event_date"]
            if not any(
                evidenced_date(value, source[i]["title"])
                or evidenced_date(value, source[i]["excerpt"])
                for i in refs
            ):
                raise ai.Unavailable(
                    "An event date was missing from the cited excerpts."
                )
        stories.append(
            {**item, "sources": [str(articles[int(i) - 1].pk) for i in refs]}
        )
    NewsBrief.objects.create(
        stories=sorted(stories, key=lambda s: s["priority"]), model=job.model
    )


def news(job):
    if "articles" in job.args:
        return brief(job)
    a = Article.objects.get(pk=job.args["article"])
    if a.insight:
        return
    result = ai.generate(
        job,
        "Explain why this public report matters. Identify missing evidence. Give a short summary without adding unsupported facts.",
        [a.title, a.excerpt],
        ai.obj(text=ai.text),
    )
    a.insight = result["text"]
    a.save(update_fields=["insight"])


def occurs(event, date):
    return event.date <= date and (
        event.date == date
        or event.repeat == "Daily"
        or event.repeat == "Weekly"
        and date.weekday() == event.date.weekday()
        or event.repeat == "Monthly"
        and date.day == event.date.day
    )


def reminders(o, instant=None):
    zone = ZoneInfo(o.zone)
    t = (instant or now()).astimezone(zone)
    result = []
    for e in Event.objects.filter(archived=False):
        for day in (t.date(), t.date() + timedelta(days=1)):
            when = datetime.combine(day, e.clock, zone)
            if occurs(e, day) and when - timedelta(
                minutes=e.remind
            ) <= t <= when + timedelta(minutes=30):
                result.append(f"{e.clock:%H:%M} · {e.title}")
    return result


def snapshot(o):
    events = rows(Event.objects.filter(archived=False))
    milestones = rows(Step.objects.filter(archived=False, target__isnull=False))
    return dict(
        today=now().astimezone(ZoneInfo(o.zone)).date(),
        events=events,
        archived_events=rows(Event.objects.filter(archived=True)),
        archived_challenges=rows(Challenge.objects.filter(archived=True)),
        milestones=milestones,
        reminders=reminders(o),
        challenges=rows(Challenge.objects.filter(archived=False).order_by("-date")),
        goals=rows(Goal),
        feeds=rows(Feed),
        briefs=rows(NewsBrief.objects.order_by("-created")[:10]),
        jobs=rows(Job.objects.filter(kind="news").order_by("-created")[:10], "args"),
        catalog=list(FEEDS),
        articles=rows(
            Article.objects.order_by("category", F("published").desc(nulls_last=True))
        ),
    )
