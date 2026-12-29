import os
from getpass import getpass
from zoneinfo import ZoneInfo

from django.contrib.auth.password_validation import validate_password
from django.core.management.base import BaseCommand, CommandError

from core.models import Owner


class Command(BaseCommand):
    def handle(self, **opts):
        if Owner.objects.exists():
            raise CommandError("Owner exists. Use changepassword for recovery.")
        name = input("Owner username: ").strip()
        user = Owner(
            username=name,
            zone=os.getenv("NEXUS_TIMEZONE", "America/Toronto"),
            boundary=os.getenv("NEXUS_DAILY_RESET_TIME", "04:00"),
        )
        ZoneInfo(user.zone)
        if user.boundary.count(":") != 1:
            raise CommandError("Set an initial reset time using HH:MM.")
        password = getpass("Password: ")
        validate_password(password, user)
        if password != getpass("Repeat password: "):
            raise CommandError("Passwords differ")
        user.set_password(password)
        user.full_clean()
        user.save(force_insert=True)
