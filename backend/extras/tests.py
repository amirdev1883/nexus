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

    def test_news(self):
        feed = Feed.objects.create(title="The Verge")
        payload = b'<rss version="2.0"><channel><item><title>Example</title><link>https://example.org/item</link></item><item><title>Missing</title></item></channel></rss>'
        ingest(feed, payload)
        ingest(feed, payload)
        self.assertEqual(Article.objects.count(), 1)
