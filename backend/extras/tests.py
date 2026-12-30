from datetime import date, datetime, time

from django.test import TestCase

from core.models import Owner

from .models import Article, Event, Feed
from .service import ingest, reminders


class Extras(TestCase):
    def test_reminders(self):
        o = Owner(zone="America/Toronto")
        Event.objects.create(
            date=date(2026, 12, 1), clock=time(10), repeat="Weekly", title="Study"
        )
        self.assertEqual(
            len(reminders(o, datetime.fromisoformat("2026-12-08T14:55Z"))), 1
        )
        self.assertFalse(reminders(o, datetime.fromisoformat("2026-12-09T14:55Z")))

    def test_date_coverage(self):
        from .service import evidenced_date

        for text in ("On 12 January 2026", "January 12, 2026", "2026-01-12"):
            self.assertTrue(evidenced_date("2026-01-12", text))
        for text in ("1/12/26", "2026-01-121", "January 2026"):
            self.assertFalse(evidenced_date("2026-01-12", text))

    def test_news(self):
        feed = Feed.objects.create(title="The Verge")
        payload = b'<rss version="2.0"><channel><item><title>Example</title><link>https://example.org/item</link></item><item><title>Missing</title></item></channel></rss>'
        ingest(feed, payload)
        ingest(feed, payload)
        self.assertEqual(Article.objects.count(), 1)
        from .service import write

        article = Article.objects.get()
        self.assertFalse(article.excerpt)
        write(Owner(), dict(kind="article", id=article.pk, version=1, saved=True))
        article.refresh_from_db()
        self.assertTrue(article.saved)
        self.assertEqual(article.version, 2)

    def test_brief_requires_scoped_sources(self):
        import os
        from unittest.mock import patch

        from rest_framework.exceptions import ValidationError

        from knowledge.ai import run_one
        from knowledge.models import Job
        from knowledge.tests import fixture, usage

        from .models import NewsBrief
        from .service import write

        owner = Owner.objects.create(
            username="sample", preferences={"interests": "private keyword"}
        )
        feed = Feed.objects.create(title="The Verge")
        items = [
            Article.objects.create(
                feed=feed,
                title="Story " + str(i),
                link=f"https://example.org/{i}",
                category="Technology",
                excerpt="Event on 2026-01-12",
            )
            for i in range(3)
        ]
        command = dict(kind="brief", articles=[str(a.id) for a in items[:2]])
        with patch.dict(os.environ, {}, clear=True), self.assertRaises(ValidationError):
            write(owner, command)
        story = dict(
            summary="Example",
            relevance="Evidence",
            priority="High",
            sources=["1", "2"],
            event_date="2026-01-12",
        )
        with (
            patch.dict(os.environ, {**fixture, "NEXUS_AI_SCOPES": "news"}),
            patch("knowledge.ai.adapter") as provider,
        ):
            for stories in [
                [{**story, "sources": ["3"]}],
                [story, story],
                [{**story, "event_date": "2025-05-01"}],
            ]:
                provider.return_value = ({"stories": stories}, usage)
                write(owner, command)
                run_one()
                self.assertEqual(Job.objects.last().state, "failed")
                self.assertFalse(NewsBrief.objects.exists())
            provider.return_value = ({"stories": [story]}, usage)
            write(owner, command)
            run_one()
            self.assertNotIn("private keyword", str(provider.call_args))
            self.assertNotIn("Story 2", str(provider.call_args))
            self.assertEqual(
                set(NewsBrief.objects.get().stories[0]["sources"]),
                set(command["articles"]),
            )
            self.assertEqual(Article.objects.count(), 3)
