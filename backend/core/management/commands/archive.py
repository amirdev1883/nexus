"""Versioned logical backups of every application model and immutable upload."""

import hashlib
import json
import os
import uuid
from datetime import UTC, datetime
from pathlib import Path

from cryptography.fernet import Fernet
from django.apps import apps
from django.conf import settings
from django.core import serializers
from django.core.management.base import BaseCommand, CommandError
from django.core.management.color import no_style
from django.db import connection, transaction
from django.db.migrations.recorder import MigrationRecorder

from core.models import Audit, Owner, Receipt, Upload


def models():
    return [
        m
        for m in apps.get_models()
        if m._meta.app_label not in ("sessions", "auth", "contenttypes")
    ]


def fingerprint(data):
    return hashlib.sha256(data).hexdigest()


def schema():
    return sorted(
        "/".join(k) for k in MigrationRecorder(connection).applied_migrations()
    )


def save(folder: Path, key: bytes | None):
    cipher = Fernet(key) if key else None
    folder.mkdir(mode=0o700, parents=False, exist_ok=False)

    def write(name, data):
        with (folder / name).open("xb") as out:
            out.write(cipher.encrypt(data) if cipher else data)

    with transaction.atomic():
        with connection.cursor() as cur:
            cur.execute("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ")
        if not Owner.objects.exists():
            raise CommandError("Initialize the owner before backing up or updating.")
        owner = Owner.objects.get()
        inventory = {}
        for model in models():
            if not key and model in (Owner, Audit, Receipt):
                continue
            data = serializers.serialize("json", model.objects.order_by("pk")).encode()
            name = model._meta.label_lower + ".json"
            inventory[name] = fingerprint(data)
            write(name, data)
        for f in Upload.objects.all():
            data = (settings.MEDIA_ROOT / str(f.id)).read_bytes()
            if fingerprint(data) != f.digest:
                raise CommandError("Damaged source file")
            write(str(f.id), data)
        meta = dict(
            format=1,
            encrypted=bool(key),
            models=inventory,
            migrations=schema(),
            release=os.getenv("NEXUS_RELEASE", "development"),
            profile=dict(
                zone=owner.zone,
                boundary=str(owner.boundary),
                preferences=owner.preferences,
            ),
        )
        write("manifest", json.dumps(meta).encode())


def load(folder: Path, key: bytes | None, mode: str):
    cipher = Fernet(key) if key else None

    def read(name):
        path = folder / name
        if path.is_symlink():
            raise CommandError("Invalid archive path")
        data = path.read_bytes()
        return cipher.decrypt(data) if cipher else data

    meta = json.loads(read("manifest"))
    if (
        meta["format"] != 1
        or meta["encrypted"] != bool(key)
        or meta["migrations"] != schema()
    ):
        raise CommandError("Use the matching release and archive type.")
    rows = []
    files = []
    expected = {}
    for model in models():
        if not key and model in (Owner, Audit, Receipt):
            continue
        name = model._meta.label_lower + ".json"
        data = read(name)
        if fingerprint(data) != meta["models"][name]:
            raise CommandError("Damaged data")
        for item in serializers.deserialize("json", data):
            obj = item.object
            if type(obj) is not model:
                raise CommandError("Unexpected record")
            if model == Upload:
                if fingerprint(read(str(obj.pk))) != obj.digest:
                    raise CommandError("Damaged upload")
                files.append(obj)
            rows.append(item)
        expected[name] = True
    if set(expected) != set(meta["models"]):
        raise CommandError("Unexpected model inventory")
    if mode == "verify":
        return
    if settings.ENV not in ("recovery", "test"):
        raise CommandError("Only restore into a new recovery installation.")
    with transaction.atomic():
        if any(
            m.objects.exists()
            for m in models()
            if key or m not in (Owner, Audit, Receipt)
        ) or any(p.name != ".storage" for p in settings.MEDIA_ROOT.iterdir()):
            raise CommandError("Target must be empty")
        if not key:
            if Owner.objects.count() != 1:
                raise CommandError("Initialize a new recovery owner first")
            Owner.objects.update(
                **{k: meta["profile"][k] for k in ("zone", "boundary", "preferences")}
            )
        for row in rows:
            row.save(force_insert=True)
        connection.check_constraints()
        if Owner.objects.count() != 1:
            raise CommandError("Expected one owner")
        if mode == "preview":
            transaction.set_rollback(True)
            return
        with connection.cursor() as cur:
            for sql in connection.ops.sequence_reset_sql(no_style(), models()):
                cur.execute(sql)
        for f in files:
            data = read(str(f.pk))
            if fingerprint(data) != f.digest:
                raise CommandError("Changed archive")
            with (settings.MEDIA_ROOT / str(f.pk)).open("xb") as out:
                out.write(data)


def backup():
    now = datetime.now(UTC)
    key = os.environ["NEXUS_RECOVERY_KEY"].encode()
    root = settings.BACKUPS
    name = now.strftime("%Y%m%d-%H%M%S-") + uuid.uuid4().hex[:8]
    draft = root / ("partial-" + name)
    save(draft, key)
    load(draft, key, "verify")
    draft.rename(root / name)
    return name


class Command(BaseCommand):
    def add_arguments(self, parser):
        parser.add_argument(
            "mode",
            choices=[
                "backup",
                "verify",
                "restore",
                "export",
                "preview",
                "import",
                "due",
            ],
        )
        parser.add_argument("path", nargs="?")

    def handle(self, mode, path, **opts):
        if mode == "due":
            owner = Owner.objects.first()
            if not owner:
                return
            hours = owner.preferences.get("backupHours", 24)
            last = max(
                (
                    d.stat().st_mtime
                    for d in settings.BACKUPS.glob("????????-??????-????????")
                    if (d / "manifest").is_file()
                ),
                default=0,
            )
            if datetime.now(UTC).timestamp() - last < 3600 * (
                hours if hours in (6, 12, 24) else 24
            ):
                return
        if mode in ("backup", "due"):
            return backup()
        if not path:
            raise CommandError("Supply a directory name")
        if Path(path).name != path or path in (".", ".."):
            raise CommandError("Invalid directory")
        folder = settings.BACKUPS / path
        if mode == "export":
            if Owner.objects.filter(preferences__allowPlainExport=False).exists():
                raise CommandError("Plaintext export is disabled in Settings.")
            save(folder, None)
        else:
            load(
                folder,
                os.environ["NEXUS_RECOVERY_KEY"].encode()
                if mode in ("verify", "restore")
                else None,
                mode,
            )
        return "OK"
