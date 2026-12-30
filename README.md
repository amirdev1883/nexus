# NEXUS

A private, self-hosted workspace for daily planning, learning and knowledge
retention. Each installation belongs to one owner. The public repository
contains the application, design and development rules. Personal records stay
on the owner's machine.

**Under development** · See [development status](docs/DEVELOPMENT_STATUS.md)
and [known issues](docs/KNOWN_ISSUES.md) before using personal data.

**Already installed?** Follow the [upgrade procedure](docs/DEPLOYMENT.md) after reviewing the [branch order](docs/HANDOFF.md). Keep your existing installation root, port and account. Review the [desktop comparisons](docs/DESKTOP_REVIEW.md) and [verification record](docs/TEST_RESULTS.md) first.

**First installation only.** From a clean reviewed checkout on Ubuntu with Docker Engine, Compose v2+
and Python 3, run `./nexus install`, `./nexus owner`, then `./nexus start`.
Open [NEXUS on localhost](http://127.0.0.1:8787). Use `./nexus stop` to stop
services without deleting data. Read the [runbook](docs/DEPLOYMENT.md)
before installation. Do an isolated restore drill before relying on backups.

## What you can do

- Plan a day around changing availability and a configurable reset time.
- Track progress through an external learning path with a quick report.
- Preserve source materials and review versioned summaries with linked originals.
- Write practice questions offline, combine selected parts, save explanations and measure
  delayed recall separately from immediate quiz performance.
- Request optional AI guidance and group selected public headlines into reading briefs.

The initial target is **one Ubuntu laptop**. Published application ports
default to loopback only. The initial timezone is America/Toronto. Paid AI
is disabled until explicitly configured. Mobile and remote access are out
of scope.

See the [release checklist and screenshots](docs/ACCEPTANCE.md) and [stacked branch order](docs/HANDOFF.md).

See the [requirements audit](docs/REQUIREMENTS_AUDIT.md) and [Phase 10 readiness review](docs/PHASE_10_READINESS.md).

## Start here

| Document | Read it to understand |
| --- | --- |
| [Project specification](docs/PROJECT_SPEC.md) | Full product vision, owner workflows and current scope |
| [Roadmap](docs/ROADMAP.md) | Phase boundaries, dependencies and acceptance criteria |
| [Architecture](docs/ARCHITECTURE.md) | Module ownership and design decisions |
| [Data policy](docs/DATA_POLICY.md) | Mandatory protections, migrations and recovery |
| [Database](docs/DATABASE.md) | Records, constraints and historical evidence |
| [API](docs/API.md) | HTTP interactions and conflict handling |
| [AI integration](docs/AI_INTEGRATION.md) | Provider boundary, permissions, budgets and failure behavior |
| [Deployment](docs/DEPLOYMENT.md) | Local topology, persistent storage and operational checks |
| [Agent instructions](AGENTS.md) | Mandatory working rules for coding agents |
| [Contributing](CONTRIBUTING.md) | Development workflow and review requirements |
| [Changelog](CHANGELOG.md) | Changes delivered to date |

## Repository layout

| Directory | Purpose |
| --- | --- |
| [backend/](backend/README.md) | Django and Django REST Framework modules |
| [frontend/](frontend/README.md) | React, TypeScript and Vite UI and visual design system |
| [infra/](infra/README.md) | Docker Compose and operations configuration |
| [docs/](docs/PROJECT_SPEC.md) | Product, engineering and operating decisions |
| [tests/](tests/README.md) | Repository checks and cross-module recovery tests |

## Validate the current repository

From the repository root on Ubuntu with Git and Python 3.10+ available, run
`python3 tests/check_repository.py`. This checks documentation and configuration
safeguards using only the standard library and Git. See the
[test guide](tests/README.md) for scope and limitations. The
[environment example](.env.example) documents intended settings. It is safe
to leave it untouched.

## License

License selection is pending. No software license has been added.
