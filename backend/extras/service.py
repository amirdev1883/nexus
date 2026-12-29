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
from planning.models import Goal, Step

from .models import Article, Challenge, Event, Feed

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
    if k == "news":
        a = Article.objects.get(pk=d["article"])
        if not a.insight:
            return ai.queue("news", article=str(a.pk))
        return
    require(k == "article" and d.get("id"), "Choose an article")
    return save(Article, d, "saved read")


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
    if settings.ENV != "production":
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


def news(job):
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
        milestones=milestones,
        reminders=reminders(o),
        challenges=rows(Challenge.objects.filter(archived=False).order_by("-date")),
        goals=rows(Goal.objects.filter(archived=False)),
        feeds=rows(Feed),
        catalog=list(FEEDS),
        articles=rows(
            Article.objects.order_by("category", F("published").desc(nulls_last=True))
        ),
    )
