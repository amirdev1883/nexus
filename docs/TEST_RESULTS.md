# Test results

## Pre-Phase 10 candidate · 2026-12-30

All runs used synthetic accounts and isolated storage. The installed owner service was outside the test scope. Tests with a provider used deterministic responses, with live spending and external sharing disabled.

### Application and browser

- At 62f1e52 a new Compose test project passed migration drift checks, schema validation, 38 Django tests on PostgreSQL 17 and all 15 Chromium journeys in 1.2 minutes. After restart the submission snapshot, grade, saved question, memory and challenge persisted. The health probe retried a transient connection reset at startup and then passed. The served icon matched the original SVG. The container allowlist correction is required in addition to the earlier frontend change.
- A separate PostgreSQL 18 run passed 38 tests. Seven repository checks, Ruff, Prettier, shell syntax, four React component checks, TypeScript and a Vite production build passed locally. The entry chunk is 290.98 kB minified and 92.33 kB gzip after the evidence links. A separate optional 945.90 kB graphics chunk still produces a size advisory.
- An extra desktop run caught a missed Ctrl+K after reload. Moving listener registration before paint passed five consecutive focused tests plus the full Compose run. A palette filter, milestone picker, keyboard activation, reduced motion, cross-tab conflicts, a modal accessibility scan and assessment links have repeatable browser regressions. A separate empty workspace passed all 16 destinations with no fabricated ring values. A test-only selector needed to target the accessible Theme combobox. The rerun passed including completion, undo, light theme, WebGL and the 2D fallback.
- The 16-destination matrix passed all six dimensions below after linking badge sources. The changed quiz, analytics and achievements pages passed a final repeat at each size. Native Chromium zoom at 125%, 150% and 200% passed all 16 pages and dialog bounds. No unexpected page, console or HTTP errors in these sweeps. These checks sample controls and accessibility, without claiming exhaustive interaction or assistive-technology coverage.
- A populated 366-day dashboard still transferred 7,038 bytes for the two data responses. Three final samples to the weekly widget were 494, 453 and 450 ms. A day rollover produced a second valid workspace with fewer current tasks. A single Compose sample showed web 119.2 MiB, worker 63.82 MiB, database 44.06 MiB and backup 2.625 MiB. No peak or hardware power claim.
- A 1,000-attempt browser exercise crossed index pages, opened the oldest attempt, reloaded and opened its saved question. The final API repeat confirmed unchanged response sizes below and all 1,000 Scholar sources. The award source view is separate from the compact weekly dashboard. Grade correction tests retained the submission score, timezone, boundary and window. An ungraded response kept its original unknown score after later grading.

### Upgrade, recovery and import

- Upgraded a populated Compose test root from the baseline schema at 3723658 to df48fbb, including knowledge 0003 and revision 0004. Rechecked after restart. A 366-day fixture crossed the reset into a 367th day. The original 1,464 tasks, 916 activities including one correction, four goal steps, two summary versions, saved 100-point assessment, subject attribution, calendar entry, reading brief and memory survived. Original upload bytes, version references, credentials and anonymous access refusal were checked.
- Created and verified an encrypted set, then restored it to a new recovery root with the matching migration set at d99f113. Restore took about 18.7 seconds excluding subsequent service startup. Health, login, source bytes and linked records passed. The historical aggregation samples were 99.6, 56.2 and 94.5 ms in the upgrade, restart and recovery checks. Tests also rejected a wrong key, a damaged archive, a mismatched migration set and an occupied target.
- At 62f1e52 a second encrypted round trip from the browser suite into a new recovery project passed startup, synthetic owner login, saved grade, original submission score, Scholar links, memory and challenge checks. All test stacks were stopped after use.
- Exported a portable plaintext copy to private test storage. Imported into another unused recovery root with a separately initialized owner. Verified the new identity, dated tasks, linked subject, article, saved grade and source bytes. Recovery needs the matching schema. Exports exclude credentials and remain sensitive. No real records, external backups, physical laptop reboot or live AI were tested.


## Long-history checkpoint

One synthetic subject with 1,000 finished, single-question assessments returned 2,669,601 bytes for the existing revision outline. With unchanged grades and mastery the quiz projection returned 7,149 bytes, the review projection 709 bytes, and the saved view 21,387 bytes for ten questions. A 27-attempt automated regression covers crossing the page boundary, exact ID lookup, a bookmark on the oldest attempt, previous score, reward lookup and the prior outline contract. PostgreSQL 18 ran 37 tests. Full server aggregation and all saved questions can still grow with history.


## Desktop checkpoint · 2026-12-30

- 36 Django tests on PostgreSQL 18, four React render checks and a production build passed. The original 13 browser journeys passed with the new desktop. The expanded run found an ambiguous Edit locator in the new test. Targeting the actual button fixed it. Both new journeys and both integrity journeys passed on rerun.
- Reviewed the [screenshots](DESKTOP_REVIEW.md) from 16 destinations. Playwright traversed each at 1280 × 720, 1366 × 768, 1440 × 900, 1920 × 1080, 880 × 680 and 640 × 360. No page overflow. The annual bar series scrolls inside its chart. Chromium in a disposable profile repeated the routes at actual 125%, 150% and 200% zoom from 1280 × 720. Planner dialogs stayed within the viewport. Fixed the favicon 404 and repeated with no unexpected HTTP or console errors.
- Entry JavaScript went from 477.23 to 289.72 kB minified (149.08 to 92.01 kB gzip). Markdown and learning surfaces load on demand. The optional 945.90 kB scene still triggers a build warning. In three seconds at rest the mentor went from 180 to 72 WebGL drawing frames on Balanced and the roadmap from 181 to zero. Counted distinct document timeline timestamps on indexed draw calls after warmup. These are browser samples without hardware power measurements.
- Final 366-day fixture returned 5,559 planning and 1,479 weekly insights bytes. The earlier 4,910-byte checkpoint crossed a day boundary. Final three reloads took 448, 493 and 444 ms through the weekly widget. The baseline sampled earlier at the rings, with a different host load. No latency speedup is claimed. The annual insights response remains about 413 kB for this fixture.


## Learning checkpoint · 2026-12-30

34 Django tests passed on isolated PostgreSQL 18 with no migration drift. Three component tests and six targeted Chromium flows passed. Covered retained tables, branching diagram text, source navigation, archive and restore, self-reported assistance, help and unknown values, repeated job rejection, calendar and material privacy, spending refusal, coaching section validation and dates in excerpts. Provider evidence is deterministic only.


## Core workflow checkpoint · 2026-12-30

Isolated PostgreSQL 18 passed 30 Django tests, including the history window, weights, stale edits, backup intervals and export policy. Chromium passed 13 workflows after correcting a weekly widget that expected full activity arrays on compact responses. Synthetic year dashboard planning and insights JSON fell from 891,878 + 412,697 bytes to 3,686 + 1,224. The weekly response still computes lifetime totals on the server.


Phase 0 · Five repository checks passed locally. GitHub job 162480476576
failed before starting those checks. The replacement validates FETCH_HEAD
against the event revision.
Verified event-ref checkout and all five checks from a fresh SHA-256 clone.

## Phase 1

PR #2 and push passed. Django 2/2, Playwright 1/1, Ruff, client build and OpenAPI validation passed. Fresh test Compose install and update, health and separate recovery startup passed. Synthetic files and DB round trip, refusal of nonempty targets, corruption detection and CSRF verified.

## Phase 2

PR #3 CI passed. Four backend checks including DST transitions, template snapshots, progress, correction and promotion passed. Playwright owner and planning journeys passed. Inspected rendered settings and dashboard.

## Phase 3

Five backend tests including mock provider failures and spending denial. Built frontend and verified library through Chromium. PR #4 CI passed.

## Phase 4

Six backend tests passed including question redaction, rejected duplicate, evidence changes and retained grades. Browser verified submission, bookmark, reload and score. PR #5 CI green.

## Phase 5

Eight PostgreSQL tests passed, including catch-up across a week and month, duplicate prevention, opt-in context, fake streaming output. PR #6 browser CI passed.

## Phase 6

Nine backend tests passed. Chromium visited all visible navigation items and exercised the trend chart without request or page errors. TypeScript build passed.

## Phase 7

Eleven PostgreSQL tests and browser navigation passed. Three public feeds responded with parseable entries, without storing feed items. PR #8 CI passed.

## Phase 8

PR #9 CI passed. Built client and verified keyboard palette, visible WebGL mentor canvas and reduced-motion fallback in Chromium. Inspected screenshot.

## Phase 9

- The SHA-256 checkout replacement and the Phase 1–8 branch stack passed Actions through PR #10. See GitHub for the latest run on each candidate revision.
- Passed six repository checks, whitespace validation, Bash syntax, Ruff, TypeScript and the Vite build. Npm reported zero advisories in the tested lock. Python package dependency checks found no broken requirements. Vite reports a large optional scene chunk, approximately 945 kB minified or 253 kB gzip.
- Passed 19 Django tests with isolated PostgreSQL including owner initialization, CSRF, failed-login throttling, stale writes, retries, corrections, DST, bounded wake recovery, refusal of nonempty recovery targets, invalid archives, document extraction, scoring and adapter isolation. Schema validation and migration drift checks passed.
- Passed nine Chromium journeys on loopback. Navigated all 16 sidebar pages, checked automated WCAG A and AA rules on each default route, tested owner preferences, a compact laptop layout, archive-independent learning workflows, grade persistence, privacy errors, calendar, goals, corrections, challenge entry, mentor memory, WebGL and reduced motion. This covers representative actions. It is not exhaustive assistive-technology or every-control testing.
- Installed Compose from scratch and upgraded an earlier Phase 1 installation. Also upgraded a populated candidate through additive assessment, subject and reminder migrations. Local-only web port publication was observed. No database port was published.
- Rehearsed three encrypted restores to unused roots. The final measured restore command at 02898d4 took 29.7 seconds excluding startup and manual inspection. Checked the recovered owner, 366 dated plans, 1,464 tasks, a corrected activity, original upload bytes, two summary versions, a bookmark, a grade, calendar data and memory. Anonymous file access failed as intended. Aggregation took 90 ms before and 56 ms after that drill. These are individual measurements on synthetic data.
- A separate portable export/import passed the rollback preview and fresh owner initialization. Confirmed the new identity, original bytes, counts and saved grade relationships inside the isolated target.
- No provider charges or private inputs were used. Isolated adapters exercised JSON and streamed responses, validation, cost reservations and an unknown provider. No quality claim is made for live AI. Reboot, physical laptop suspension, external copy recovery, multiple browsers and a professional accessibility audit remain outside this evidence.
- Fresh Compose candidate bf9dc51 passed 19 Django and nine Chromium tests. A service restart retained the graded question, bookmark, mentor memory and challenge record. The backup age was under one hour and only the web port was published on loopback.

## Follow-up after PR #12

Library outline, original access and version tests passed. The outline for a synthetic two-million-character source and a 30,000-character summary stayed below 2 KB. Chromium opened the original, edited the summary and recovered the previous version. The disabled-provider privacy journey passed as well.

All 22 backend tests passed after combined revision and offline practice. Three focused browser journeys passed for offline authoring, quizzes and privacy. Tested rejection of incomplete part coverage and separate evidence per part.

23 Django tests passed including multi-day credit, combined scores, invalid coach responses, follow-up windows and correction handling. Browser results for earned XP and practice exclusions passed.

Validated provider responses against source numbers, rejected unsupported event dates and duplicate article references, and confirmed persistence after permission errors. The first news journey exposed a refresh race after a rejected request. Display failures after refresh and allow toggling read and saved flags even on incomplete feed metadata. Browser retry passed.

The combined backend suite passed 25 tests, including the subject rename and correction regression. OpenAPI validation and the migration drift check passed.

Three React render tests passed for text equivalents, external image suppression and subject options. A populated Phase 9 test installation upgraded to 1b62de9 through extras 0002 and planning 0003. Checked 1,464 tasks, previous unassigned activities, upload references, grade, bookmark, summary versions and mastery. Browser workflows passed for the subject report and its analytics breakdown.

The fresh f4ae7fd Compose build passed all 25 then-current backend tests
and 11 Chromium journeys, including automated accessibility checks on 16
sidebar destinations. Restart retained the grade, bookmark, memory and
challenge. Verified an encrypted archive and restored to an unused
installation in 31.9 seconds excluding final startup and inspection.
The 366-day fixture retained original file bytes, permissions, 1,464 tasks,
subject attribution, a linked news brief, two versions, saved grade, event,
memory and corrected activity. Aggregation took 91.9 ms before and 100.8 ms
after. Separately imported a portable export under a new synthetic owner and
checked the uploaded bytes and linked task, subject, article and grade data.

Follow-up checks passed 26 Django tests including delayed recall eligibility
for secondary subjects, practice exclusion and analysis with isolated responses.
Eleven Chromium journeys passed including opening an assessment from Analytics. A final repeat at a65ca89 also passed all eleven in 45 seconds including malformed fragment recovery, subject attribution and the offline reading workflow. Three React render checks passed. The optional Three.js chunk still triggers the Vite size advisory.

Compose at a65ca89 passed all 26 backend tests, the schema check and migration drift check. All seven gallery routes rendered at 1440 × 960 with no page errors or horizontal overflow. Refreshed dashboard and library screenshots and added the synthetic news brief.

## Refinement baseline at 2d3881a

26 backend checks passed on an isolated PostgreSQL cluster. The synthetic 366-day fixture transferred 891,878 decoded bytes from planning and 412,697 from insights. In three local Chromium reloads the dashboard appeared at 291, 273 and 280 ms. All 16 pages rendered at 1440 × 900 and 880 × 680. The annual chart has its own horizontal scroll region.
