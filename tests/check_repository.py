"""Offline checks for the current NEXUS repository, using Python and Git."""

import re
import subprocess
import unittest
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
DOCS = (
    "README.md",
    "AGENTS.md",
    "CHANGELOG.md",
    "CONTRIBUTING.md",
    "docs/PROJECT_SPEC.md",
    "docs/ARCHITECTURE.md",
    "docs/DATA_POLICY.md",
    "docs/DATABASE.md",
    "docs/API.md",
    "docs/AI_INTEGRATION.md",
    "docs/DEPLOYMENT.md",
    "docs/ROADMAP.md",
    "backend/README.md",
    "frontend/README.md",
    "infra/README.md",
    "tests/README.md",
    "docs/ACCEPTANCE.md",
    "docs/TASKS.md",
    "docs/REQUIREMENTS_AUDIT.md",
    "docs/DESKTOP_REVIEW.md",
    "docs/PHASE_10_READINESS.md",
    "docs/TEST_RESULTS.md",
    "docs/KNOWN_ISSUES.md",
    "docs/DECISIONS.md",
    "docs/HANDOFF.md",
    "docs/DEVELOPMENT_STATUS.md",
)


def read(relative_path: str) -> str:
    return (ROOT / relative_path).read_text(encoding="utf-8")


class RepositoryChecks(unittest.TestCase):
    def test_documentation_and_relative_links(self):
        for name in DOCS:
            with self.subTest(document=name):
                body = read(name)
                self.assertTrue(body.startswith("# ") and "\n\n" in body.strip())
                for link in re.findall(r"\]\(([^)\s]+)\)", body):
                    url = urlsplit(link)
                    if url.scheme or not url.path:
                        continue
                    target = (ROOT / name).parent / unquote(url.path)
                    self.assertTrue(target.resolve().is_relative_to(ROOT), link)
                    self.assertTrue(target.is_file(), f"Missing target: {link}")

    def test_ledger_retains_product_requirements(self):
        spec = read("docs/PROJECT_SPEC.md").split("## Current decisions", 1)[1]
        ledger = read("docs/TASKS.md").split("## Current decisions", 1)[1]
        self.assertEqual(
            re.findall(r"^## .*$", spec, re.MULTILINE),
            re.findall(r"^## .*$", ledger, re.MULTILINE),
        )
        remaining = " ".join(spec.split())
        entries = re.findall(r"^- \[[ x]\] (.+)$", ledger, re.MULTILINE)
        self.assertGreaterEqual(len(entries), 1116)
        self.assertEqual(len(entries), len(re.findall(r"^- ", ledger, re.MULTILINE)))
        for entry in entries:
            _, match, remaining = remaining.partition(entry)
            self.assertTrue(
                match,
                f"Ledger entry missing or out of order in the specification: {entry}",
            )

    def test_audit_matches_baseline_and_open_items(self):
        ledger = read("docs/TASKS.md").splitlines()
        audit = read("docs/REQUIREMENTS_AUDIT.md")
        ids = re.findall(r"^\| NX-(\d+) \| (\d+) \| (.+?) \| ", audit, re.MULTILINE)
        self.assertEqual(len(ids), 177)
        self.assertEqual(len({i for i, _, _ in ids}), len(ids))
        indexed = {(section, text) for _, section, text in ids}
        verified = set(
            re.findall(r"^\| NX-(\d+) .*?\| Verified · ", audit, re.MULTILINE)
        )
        completed = {(section, text) for key, section, text in ids if key in verified}
        statements = set()
        section = "0"
        for line in ledger:
            if match := re.match(r"^## (\d+)\. ", line):
                section = match[1]
            if line.startswith(("- [x]", "- [ ]")):
                pair = (section, line[6:])
                statements.add(pair)
                if pair in indexed:
                    self.assertEqual(line.startswith("- [x]"), pair in completed, pair)
                if line.startswith("- [ ]"):
                    self.assertIn(pair, indexed)
        self.assertFalse(indexed - statements)
        checked = sum(line.startswith("- [x]") for line in ledger)
        pending = sum(line.startswith("- [ ]") for line in ledger)
        self.assertIn(
            f"{checked:,} checked statements and {pending:,} open statements",
            read("docs/DEVELOPMENT_STATUS.md"),
        )

    def test_product_section_sequence(self):
        sections = re.findall(
            r"^## (\d+)\. ", read("docs/PROJECT_SPEC.md"), re.MULTILINE
        )
        self.assertEqual(list(map(int, sections)), list(range(1, 42)))

    def test_example_settings(self):
        expected = {
            "NEXUS_ENV": "development",
            "NEXUS_BIND_HOST": "127.0.0.1",
            "NEXUS_TIMEZONE": "America/Toronto",
            "NEXUS_DAILY_RESET_TIME": "04:00",
            "NEXUS_AI_SPENDING_ENABLED": "false",
            "NEXUS_AI_EXTERNAL_SHARING_ENABLED": "false",
            "NEXUS_DB_STORAGE": "",
            "NEXUS_MEDIA_STORAGE": "",
            "NEXUS_BACKUP_STORAGE": "",
            "DJANGO_SECRET_KEY": "",
            "POSTGRES_PASSWORD": "",
        }
        seen = set()
        for number, line in enumerate(read(".env.example").splitlines(), 1):
            if not line.strip() or line.lstrip().startswith("#"):
                continue
            key, sep, value = line.partition("=")
            # Do not echo unexpected values into public CI logs.
            if not sep or key in seen or expected.get(key) != value:
                self.fail(f"Unexpected or duplicate setting on line {number}")
            seen.add(key)
        self.assertEqual(seen, set(expected))
        guide = read("docs/DEPLOYMENT.md")
        for key in expected:
            self.assertIn(key, guide)

    def test_ignore_rules(self):
        private = {
            ".env",
            ".env.production",
            "frontend/.env.local",
            "infra/prod.env",
            "secrets/provider",
            "credentials.json",
            "local.key",
            ".aws/credentials",
            "data/postgres/PG_VERSION",
            "pgdata/base/1",
            "media/source.pdf",
            "uploads/document.txt",
            "backups/archive.tar",
            "database.dump",
            "exports/notes.json",
            "backend/db.sqlite3",
            "backend/local_settings.py",
            "backend/__pycache__/app.pyc",
            "frontend/node_modules/react/index.js",
            "frontend/dist/index.html",
            "compose.override.yaml",
        }
        public = {
            ".env.example",
            "backend/uv.lock",
            "frontend/package-lock.json",
            "backend/planning/migrations/0001_initial.py",
            *DOCS,
        }
        result = subprocess.run(
            ["git", "check-ignore", "--no-index", "--stdin"],
            check=False,
            cwd=ROOT,
            text=True,
            capture_output=True,
            input="\n".join(sorted(private | public)) + "\n",
        )
        self.assertIn(result.returncode, (0, 1), result.stderr)
        self.assertEqual(set(result.stdout.splitlines()), private)

    def test_no_tracked_ignored_files(self):
        paths = subprocess.check_output(
            [
                "git",
                "ls-files",
                "--cached",
                "--ignored",
                "--exclude-per-directory=.gitignore",
            ],
            cwd=ROOT,
        )
        if paths:
            self.fail(
                "Tracked files match repository ignore rules. Review the index privately."
            )


if __name__ == "__main__":
    unittest.main(verbosity=2)
