# API design

The initial design uses a same-origin REST API under `/api/v1/` served by
Django REST Framework. See the authenticated `/api/v1/schema` for live paths. Use POST for domain writes with a unique UUID Idempotency-Key, the current record version for updates and an X-CSRFToken from the nexus_csrf cookie. File upload and session routes use CSRF without a receipt. Preferences are returned by auth/session and saved with POST preferences.

## Intended operations

Paths are relative to the version prefix. Introduce each group alongside
its workflow.

| Phase | Example operation | Contract |
| --- | --- | --- |
| 1 | POST auth/login, POST auth/logout, GET auth/session | Establish, revoke and inspect the current owner session |
| 1 | GET/PATCH preferences | Read and update timezone, reset time and presentation settings |
| 2 | GET dashboard | Read owner-scoped totals, current goal, priorities and empty states |
| 2 | GET daily-plans/today, PATCH daily-plans/{id} | Resolve the personal date and edit a dated snapshot |
| 2 | POST activities | Record a completion or quick report and return authoritative progress |
| 2 | POST activities/{id}/corrections | Preserve the original entry and apply an auditable correction |
| 2 | GET goals, POST goals/{id}/promote | Read shared goal records or change the main role atomically |
| 3 | POST materials, POST summaries, GET jobs/{id} | Preserve originals and observe processing or generation status |
| 4 | POST quiz-attempts, GET quiz-attempts/{id} | Start or resume a persisted assessment |
| 4 | POST quiz-attempts/{id}/answers | Accept a response and return allowed feedback |
| 4 | POST saved-questions | Bookmark the precise historical question |
| 5 | GET reports, POST recommendations/{id}/accept | Read measured outcomes and approve proposals |

## Security and representation

- Use Django sessions, secure cookie settings appropriate to the deployment,
  CSRF checks including login, throttled authentication and no public signup.
  Authorize every private operation and file read. Resolve the owner from
  the session. Never accept an arbitrary owner ID as authorization.
- Use JSON with consistent field names, stable identifiers, UTC timestamps
  with offsets and distinct calendar dates. Validate inputs on the server.
  Paginate history and apply explicit filters and deterministic ordering.
- Return a stable error code, safe message and optional field errors.
  Avoid raw exceptions, credentials, prompts and source text in diagnostics.
  Distinguish validation failures, denied access, missing records, conflicts,
  throttling and unavailable integrations.
- Do not expose answer keys or explanations before submission. Withhold
  unrevealed answers even when resuming a bookmarked question.

## Mutations and retries

Use a record version for updates. Reject stale edits with a conflict response
and enough information for the client to reload and reconcile. This includes
two tabs on the same laptop. Return the resulting resource and recalculated
values after a successful operation.

For retryable creates, bind an idempotency key to the owner, operation and
request content. An identical retry returns the original outcome. Reject a
changed payload reusing the key. Enforce domain uniqueness independently.
A lost response must not produce duplicate completions, answers or charges.

Long-running work should return an accepted status and a durable job ID.
Expose queued, running, succeeded and failed states, with safe retry guidance.
Keep polling available before introducing mentor streaming. Preserve completed
results independently of client connectivity.

Prefer additive contract changes. Test current callers, document deprecations
and version incompatible changes. See [database invariants](DATABASE.md)
and [AI failure handling](AI_INTEGRATION.md).

## Planning

GET `planning/dashboard` returns dated progress, roadmap steps, routines and
completion history. POST `planning/change` with kind task, routine, apply,
rest, goal, step, report or correct. Include today, and id and version when
editing a record. Repeating weekday digits start at 1 for Monday. In a
routine line, prefix optional titles with ? and append |minutes.

## Library

GET knowledge/library returns subjects, parts, material, revision snapshots
and recent AI job metadata. POST knowledge/change with kind subject, part,
source, summary or edit. POST uploads as multipart file before adding a file
source. A queued generation returns its durable job identifier.

## Revision

GET revision/history returns per-part scores, due times and attempts. POST
revision/change with kind quiz, recall, answer, bookmark, more, practice,
grade, dispute, resolve, explain or analysis. Objective grades use exact
sets, with normalized accepted text for blanks. Mastery is the mean of up
to five recent graded non-practice attempts. Retention uses recall sessions
after a 24 hour interval. Both exclude unresolved questions. These are
preliminary estimates. Grades are retained as revisions.

GET coaching/workspace returns the private chat, memory, period results,
proposals and usage. POST coaching/change accepts ask, memory, forget,
coach and decision. Accepting creates one optional task for today.

GET insights returns daily evidence, study trends, awards and totals.
XP v1 counts daily completion (10), up to five completed roadmap tasks
(5 each), and one non-practice assessment per summary per day (10 plus
5 for 80% and 5 for recall). Cap at 75. Rest days preserve streaks.
Corrections recalculate awards from source records.

GET extras/workspace returns local commitments, alerts, CTF log, source
catalog and articles. POST extras/change with event, challenge, feed,
article or news. Feed subscriptions are disabled initially. Public source
requests are restricted to the catalog and production installations.
