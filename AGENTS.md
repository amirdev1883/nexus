# Working on NEXUS

These instructions apply to the entire repository. Respect the owner's task
boundary and any stricter applicable instructions. Stop and ask if a requested
change would risk data loss or requires authority the owner has reserved.

## Before editing

1. Inspect the current branch, working tree, recent history and relevant files.
   Preserve unrelated local work. Do not reset, stash or overwrite it.
2. Read the [README](README.md), [contribution rules](CONTRIBUTING.md),
   [roadmap](docs/ROADMAP.md), [architecture](docs/ARCHITECTURE.md) and
   [data policy](docs/DATA_POLICY.md). Read the relevant parts of the
   [product specification](docs/PROJECT_SPEC.md) and affected module guides.
3. Check the current decisions at the top of the specification before using
   any later feature list. The specification describes the long-term vision.
   Work only on the requested increment. Surface conflicting requirements.
4. Start a dedicated task branch from the intended base or continue the
   designated feature branch. Identify affected workflows, stored records,
   compatibility requirements and tests before changing behavior.

## Engineering conventions

- Keep one Django and DRF modular monolith, one authoritative PostgreSQL
  database and a React, TypeScript and Vite client. Docker Compose manages
  local services. Introduce extra services only for a demonstrated need.
- Put business invariants and calculations in the owning backend module.
  Use explicit operations for writes and transactions for related changes.
  Keep serializers, views, components and task wrappers small.
- Use descriptive names, type annotations at Python boundaries and strict
  TypeScript. Keep dependencies minimal. Review and lock new dependencies
  when manifests exist. Follow the repository's configured formatters.
- Keep server records authoritative. Keep presentation and animation
  independent of business logic. Support keyboard use, reduced motion,
  readable contrast and complete 2D workflows.
- Preserve existing features, identifiers, contracts and historical meaning.
  Check callers, imports, older data and saved user preferences before
  refactoring. Do not remove functionality to silence a failing test.
- Keep schedules, names, progress and other personal values configurable.
  Never seed an existing installation with example records.

## Adding or changing a module

1. Check whether an existing module already owns the concept. Document the
   new responsibility, dependencies and operations in the architecture.
2. Define ownership, validation, authorization, persistence, archive behavior
   and what happens if the module is disabled. Avoid circular dependencies
   and direct writes into another module's records.
3. Deliver a complete workflow with error and empty states. Add routes and
   navigation only when functional. Avoid speculative tables and plugins.
4. Cover the behavior in tests. Document compatibility, data impact,
   migration steps and failure recovery. Keep optional dependencies optional.

## Data and security boundaries

- Personal data must survive upgrades, redesigns, redeployments and module
  changes. Never reset, flush, truncate, reseed, overwrite or delete production
  data as an automatic step or troubleshooting shortcut. Never remove
  persistent volumes. Keep originals, historical versions and corrections.
- Use isolated development and test databases, files, credentials and Compose
  projects. Use synthetic fixtures only. Never use production for tests.
- Read the [database guide](docs/DATABASE.md) before schema work. Inspect
  generated migrations. Prefer additive changes, a restartable backfill and
  verification. Do not rewrite applied migrations or silently discard fields.
  Test upgrades with representative historical fixtures. Document backup,
  rollback compatibility and restoration before proposing deployment.
- A potentially destructive operation requires an explanation of affected
  data, a verified recovery path and explicit owner approval before proceeding.
  A PR or routine deployment authorization does not grant that approval.
- Bind published application ports to loopback by default. Keep the database
  private. Require owner authentication, CSRF checks on browser writes and
  server-side authorization. Treat documents and generated content as untrusted.
- Do not read or disclose production secrets, private files or backups for
  development. Keep real values out of Git, browser bundles, logs, prompts,
  CI artifacts, screenshots and PRs. Use the [AI policy](docs/AI_INTEGRATION.md)
  for every provider call. Spending and external disclosure require separate
  explicit configuration.

## Verification and documentation

- Run `python3 tests/check_repository.py` and check the complete diff. Run
  applicable format, type, unit, integration, migration, UI and end-to-end
  checks as tooling becomes available. See the [test guide](tests/README.md).
- Add regression coverage for bug fixes. Test ordinary use, authorization,
  invalid input and relevant failure paths. Include retry and time-boundary
  cases when applicable. Use fake providers in ordinary CI.
- Update the affected guides, API contract, database notes, environment
  example, roadmap and changelog alongside changes. Record consequential
  decisions and reasons. Keep instructions runnable at the current phase.
- Report what changed, checks actually run, failures, skipped checks and why,
  risks, recovery needs and remaining limitations. Never present mockups,
  unrun tests or unavailable integrations as working features.

## Git and GitHub

- Never commit or push directly to main, master, production or any protected
  branch. Keep changes focused. Review staged content for private information.
- Use pull requests with the review information in [CONTRIBUTING.md](CONTRIBUTING.md).
  Never approve or merge a PR or enable auto-merge. The owner reviews and merges.
- Never force-push or rewrite shared history. Never delete repositories,
  branches, tags or releases without explicit authorization.
- Never change visibility, permissions, credentials, secrets or security
  settings without explicit authorization. Use least privilege. Keep merge
  and production deployment separate.
