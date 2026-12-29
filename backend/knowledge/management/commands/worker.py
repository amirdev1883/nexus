import time

from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import close_old_connections

from knowledge.ai import run_one


class Command(BaseCommand):
    def handle(self, **opts):
        if settings.ENV == "recovery":
            return
        while True:
            close_old_connections()
            if not run_one():
                time.sleep(3)
