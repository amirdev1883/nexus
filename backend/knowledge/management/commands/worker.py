import time

from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import close_old_connections

from knowledge.ai import run_one


class Command(BaseCommand):
    def handle(self, **opts):
        if settings.ENV == "recovery":
            return
        from coaching.service import tick

        last = 0
        while True:
            close_old_connections()
            if time.monotonic() - last > 60:
                tick()
                from extras.service import refresh

                refresh()
                last = time.monotonic()
            if not run_one():
                time.sleep(3)
