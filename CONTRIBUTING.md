# Contributing to NEXUS

Start with the [current scope](docs/PROJECT_SPEC.md), [roadmap](docs/ROADMAP.md)
and [data policy](docs/DATA_POLICY.md). AI coding agents must also follow
[AGENTS.md](AGENTS.md). License selection remains pending.

## Workflow

1. Pick a focused task. Describe the workflow or rule it changes and the
   behavior that must remain intact.
2. Create a dedicated branch from the intended base. Keep unrelated formatting,
   dependency changes and experiments separate.
3. Use only synthetic records and isolated tooling. Keep private configurations
   outside the checkout. Never publish real notes, screenshots, schedules,
   credentials, raw logs or database samples.
4. Update the relevant documentation and [changelog](CHANGELOG.md).
   Run `python3 tests/check_repository.py` from the repository root and
   `git diff --check`. Include relevant feature tests as they become available.
5. Stage only intended files. Inspect `git diff --cached` and run
   `git diff --cached --check`. Confirm new files and commit metadata are
   safe to publish. Commit and push the task branch.
6. Open a pull request for manual owner review. Address feedback with new
   commits. Merging and deployment are independent owner decisions.

Never commit or push directly to main, master, production or protected branches.
Do not force-push, rewrite shared history, approve or merge PRs, or enable
auto-merge. Deletion of repositories, branches, tags or releases, and changes
to permissions, visibility, credentials, security settings or secrets require
explicit owner authorization.

## Pull request checklist

- What changes for the owner? What was deliberately left out?
- Which requirements, decisions, modules or dependencies changed?
- What checks ran and what were their results? What remains unverified?
- Are there changes to data, migrations, exports, backups or rollback safety?
- What are the privacy, security and operational risks?
- Which documentation or configuration examples changed?

Explain any data-loss risk before proceeding. Obtain separate explicit approval
for destructive changes. See the [recovery policy](docs/DATA_POLICY.md).
Use a private channel with the maintainer for sensitive reports. Keep personal
data and identifying logs out of public issues.
