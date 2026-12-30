import uuid
from pathlib import Path
from tempfile import TemporaryDirectory

from cryptography.fernet import Fernet, InvalidToken
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management.base import CommandError
from django.db import IntegrityError, transaction
from django.test import Client, TestCase, TransactionTestCase

from .management.commands.archive import load, save
from .models import Owner, Upload


class Access(TestCase):
    def setUp(self):
        self.user = Owner.objects.create_user("demo", password="isolated-test-value")
        self.client = Client(enforce_csrf_checks=True)

    def test_failed_login_limit(self):
        c = self.client
        c.get("/api/v1/auth/session")
        for expected in [403] * 6 + [429]:
            r = c.post(
                "/api/v1/auth/login",
                dict(username="demo", password="incorrect"),
                HTTP_X_CSRFTOKEN=c.cookies["nexus_csrf"].value,
            )
            self.assertEqual(r.status_code, expected)

    def test_access(self):
        c = self.client
        self.assertEqual(c.get("/api/v1/uploads/" + str(uuid.uuid4())).status_code, 403)
        data = dict(username="demo", password="isolated-test-value")
        self.assertEqual(c.post("/api/v1/auth/login", data).status_code, 403)
        self.assertEqual(c.get("/api/v1/auth/session").json(), {})
        response = c.post(
            "/api/v1/auth/login", data, HTTP_X_CSRFTOKEN=c.cookies["nexus_csrf"].value
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        data["boundary"] = "03:00"

        def send(key):
            return c.post(
                "/api/v1/preferences",
                data,
                content_type="application/json",
                HTTP_X_CSRFTOKEN=c.cookies["nexus_csrf"].value,
                HTTP_IDEMPOTENCY_KEY=str(key),
            )

        data["preferences"] = {"reportTime": "11:00+04:00"}
        self.assertEqual(send(uuid.uuid4()).status_code, 400)
        data["preferences"] = {}
        key = uuid.uuid4()
        self.assertEqual(send(key).status_code, 200)
        self.assertEqual(send(key).status_code, 200)
        self.assertEqual(send(uuid.uuid4()).status_code, 409)
        self.assertEqual(c.get("/api/v1/auth/session").json()["boundary"], "03:00")
        with self.assertRaises(IntegrityError), transaction.atomic():
            Owner.objects.create(username="other")


class Recovery(TransactionTestCase):
    def test_roundtrip(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            key = Fernet.generate_key()
            with self.settings(MEDIA_ROOT=root):
                user = Owner.objects.create_user("demo", password="fixture")
                self.client.force_login(user)
                res = self.client.post(
                    "/api/v1/uploads",
                    {"file": SimpleUploadedFile("notes.txt", b"sample text")},
                )
                file = res.json()["id"]
                save(root / "backup", key)
                save(root / "portable", None)
                load(root / "backup", key, "verify")
                self.assertNotIn(b"sample text", (root / "backup" / file).read_bytes())
                self.assertFalse((root / "portable" / "core.owner.json").exists())
                with self.assertRaises(InvalidToken):
                    load(root / "backup", Fernet.generate_key(), "verify")
                from unittest.mock import patch

                with (
                    patch(
                        "core.management.commands.archive.schema",
                        return_value=["future"],
                    ),
                    self.assertRaises(CommandError),
                ):
                    load(root / "backup", key, "verify")
                with self.assertRaises(CommandError):
                    load(root / "backup", key, "restore")
                self.assertEqual(Owner.objects.count(), 1)
            for mode in ["restore", "import"]:
                # This is a disposable test database managed by Django's test runner.
                Upload.objects.all().delete()
                target = root / mode
                target.mkdir()
                with self.settings(MEDIA_ROOT=target):
                    if mode == "restore":
                        Owner.objects.all().delete()
                        load(root / "backup", key, mode)
                        self.assertTrue(Owner.objects.get().check_password("fixture"))
                    else:
                        load(root / "portable", None, "preview")
                        self.assertFalse(Upload.objects.exists())
                        load(root / "portable", None, mode)
                    self.assertEqual((target / file).read_bytes(), b"sample text")
            (root / "backup" / file).write_bytes(b"damaged")
            with self.assertRaises(InvalidToken):
                load(root / "backup", key, "verify")
            self.assertTrue(Upload.objects.exists())


class Bootstrap(TestCase):
    def test_owner_setup(self):
        import secrets
        from unittest.mock import patch

        from django.core.management import call_command

        with (
            patch("builtins.input", return_value="synthetic"),
            patch(
                "core.management.commands.owner.getpass",
                return_value=secrets.token_hex(),
            ),
        ):
            call_command("owner")
            with self.assertRaises(CommandError):
                call_command("owner")
        self.assertEqual(Owner.objects.count(), 1)


class BackupPreferences(TestCase):
    def test_export_permission_and_cadence(self):
        import os
        import time
        from unittest.mock import patch

        from .management.commands.archive import Command

        o = Owner.objects.create(
            username="offline",
            preferences={"allowPlainExport": False, "backupHours": 12},
        )
        with (
            TemporaryDirectory() as tmp,
            self.settings(BACKUPS=Path(tmp)),
            patch("core.management.commands.archive.backup") as perform,
        ):
            with self.assertRaises(CommandError):
                Command().handle("export", "sensitive")
            self.assertFalse((Path(tmp) / "sensitive").exists())
            archive = Path(tmp) / "20261201-000000-bbbbbbbb"
            archive.mkdir()
            (archive / "manifest").touch()
            prior = time.time() - 3600 * 13
            os.utime(archive, (prior, prior))
            Command().handle("due", None)
            perform.assert_called_once()
            o.preferences["backupHours"] = 24
            o.save()
            Command().handle("due", None)
            perform.assert_called_once()


class RewardEvidence(TestCase):
    def test_evidence_not_just_completions(self):
        from .insights import milestones

        def result(end, mark, mode):
            return dict(
                id=end,
                last_finished=end,
                mode=mode,
                items=[
                    dict(
                        question_id=1,
                        answered=end,
                        points=mark,
                        question=dict(difficulty="Hard"),
                    )
                ],
            )

        first = result(1, 20, "review")
        correction = result(2, 100, "practice")
        third = result(3, 90, "review")
        data = dict(
            attempts=[first, correction],
            parts=[
                dict(
                    title="Astronomy",
                    history=[
                        dict(id=5, mode="recall", score=75),
                        dict(id=4, mode="recall", score=60),
                    ],
                )
            ],
        )
        self.assertEqual([v for _, v, _ in milestones(data)], [1, 0, 1])
        sources = {}
        labels = [title for title, _, _ in milestones(data, sources)]
        self.assertEqual(sources[labels[0]][0]["previous"], 1)
        self.assertEqual(sources[labels[0]][0]["attempt"], 2)
        self.assertEqual(sources[labels[2]][0]["previous"], 4)
        self.assertEqual(sources[labels[2]][0]["attempt"], 5)
        data["attempts"].append(third)
        self.assertEqual([v for _, v, _ in milestones(data)], [0, 1, 1])
        current = {}
        milestones(data, current)
        self.assertNotIn(labels[0], current)
        self.assertEqual(current[labels[1]][0]["attempt"], 3)
        third["items"][0]["points"] = None
        self.assertEqual([v for _, v, _ in milestones(data)], [1, 0, 1])
