# Verification

## Refinement coverage

The offline checks cross-reference the [audit](../docs/REQUIREMENTS_AUDIT.md) and ledger by section and original statement. They also verify that the checked and remaining counts match the status guide. Browser tests exercise both state changes and links back to records. The quiz workflow opens XP history and the exact graded attempt. The roadmap test uses keyboard activation, checks WebGL focus when available, and keeps the 2D action available with reduced motion.

CI updates a populated synthetic root and runs the [recovery fixture](recovery_fixture.py) before and after the update and after encrypted restoration. It also compares the published SVG with the source file. See the [verification log](../docs/TEST_RESULTS.md) for the distinct cross-release upgrade, import, zoom, empty workspace and high-volume checks performed outside CI.


From the repository root run `python3 tests/check_repository.py` with
Python 3.10+ and Git. No installation, credentials, network or services
are required. The [CI workflow](../.github/workflows/repository.yml) runs
the same checks on pull requests and pushes to main using read-only
repository access.

## Current scope

- Required guides have titles and their simple inline relative file links
  resolve inside the checkout. External URLs and heading anchors are outside
  the check.
- The specification retains its ordered sections 1 through 41.
- The environment example uses reviewed defaults and blank private values.
  Each key is mentioned in the deployment guide.
- Representative private and generated paths are ignored, while the root
  example, documentation, migrations and lockfiles can be tracked.
- No indexed paths match the repository's own ignore rules.

These checks cannot determine whether a guide preserves all requirements
or identify every possible disclosure. Review content, links, staged files
and public commit metadata manually. CI also builds Compose and runs Django tests. The browser suite requires a disposable installation at 127.0.0.1:18947 with the synthetic demo account from frontend/tests. Run npm run e2e in frontend after installing Playwright Chromium.

## Add tests with the owning workflow

Keep local unit and component tests with their modules. Reserve this directory
for repository-wide checks, integration scenarios and end-to-end journeys.

| Feature | Evidence required as it ships |
| --- | --- |
| Foundation | Owner authentication and access denial, CSRF, preferences, laptop layout, fresh and upgraded PostgreSQL, export/import, isolated restore of records and files |
| Planning | Personal-day boundaries, both daylight saving transitions, empty days, optional weights, corrections, duplicate requests and conflicting tabs |
| Knowledge and AI | Safe uploads, preserved versions, denied consent, budget limits, malformed output and provider failure |
| Assessment | No early answer disclosure, persisted attempts, scoring, disputes, retained bookmarks and delayed recall |
| Scheduled work | Missed periods, concurrent retries, duplicate prevention and bounded catch-up |

Use synthetic data, private temporary storage and fake providers. Never use
production credentials, uploads, database copies or a runner on the owner's
production host for public CI. Follow the [data policy](../docs/DATA_POLICY.md)
for owner-controlled recovery drills.

Run `python backend/manage.py shell < tests/browser_fixture.py` once in
the disposable test environment before each browser run. The fixture adds
an unanswered synthetic assessment and an attributed synthetic reading brief. The tests run a loopback server and
use the built assets. CI starts the isolated Compose stack instead. Tests
depend on an unauthenticated browser context and a fresh test database.

## Repeatable isolated checks

Use a clean checkout. The following commands select a new test root. They never share owner files or use the default installation. The Compose test command validates migrations and OpenAPI before running the backend suite.

```bash
export NEXUS_ROOT="$(mktemp -d)/installation" NEXUS_ENV=test NEXUS_PORT=18947
./nexus install
./nexus test
export LOCAL_UID=$(id -u) LOCAL_GID=$(id -g)
export NEXUS_RELEASE=$(cat "$NEXUS_ROOT/release")
export COMPOSE_PROJECT_NAME="nexus-$(printf %s "$NEXUS_ROOT" | sha256sum | cut -c1-12)"
docker compose run --rm -T web python manage.py shell < tests/browser_fixture.py
./nexus start
./nexus health
(cd frontend && npm ci --ignore-scripts && npx playwright install chromium && NEXUS_TEST_COMPOSE=true npm run e2e)
./nexus stop
```

Run the browser suite once per fresh fixture. Each journey makes real changes to the disposable installation. For the separate year-long data drill follow the history and restore step in the [workflow](../.github/workflows/repository.yml). The synthetic loader requires an empty test installation. Recovery verification reads a restored copy and checks linked records and original bytes. Never use the scripts for real owner data.

Run `cd frontend && npm run components` after npm ci to render progress, Markdown and forms without a database or network listener. Run the full browser suite separately for real interactions.
