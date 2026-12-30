# API design

## Reward and submission evidence

`GET insights?view=achievements` returns level, XP, streak, best day, awards with linked sources, and dated reward history. Each source identifies a date or an assessment, optionally paired with an earlier assessment. A contributing day can include multiple sessions. A part can have multiple delayed assessments. The count of links can differ from the number of points or distinct parts. Weekly responses omit the sources.

In revision history each round exposes a server-computed `current` score. New completions also include an immutable `submitted` record with the then-known score and grading context. An unanswered grade is null. Older rounds omit the snapshot.


## Revision projections

Authenticated GET revision/history keeps the full response and existing outline view. The browser uses three smaller projections. With view=review, return part metrics and summary metadata without attempts. With view=quiz, return one attempt, its previous comparable score, and an index window of up to 25 attempts. Use offset for the window and attempt for an exact ID, including older records outside it. With view=saved, return the latest answered instance of each bookmarked question across all attempts. These projections omit per-part chart history. Mastery is calculated before projection. GET insights?view=reward&attempt=ID returns the sum of that attempt’s awarded points under the existing per-day cap.


## Desktop evidence and worker controls

Daily insights include links to dated assessments and their actual scores. The best day is selected by logged minutes, newest on ties. Correcting an activity removes its contribution. Corrections, hard assessments and recall gains are badges only. Weekly views keep only counts and aggregates. Preferences accept quality (Eco, Balanced, High) and booleans pauseAI, pauseFeeds and pauseReports. All three default to false. Installation-wide sharing and spending gates still apply.


## Dashboard projections

`GET planning/dashboard?view=home` returns today's plan, recent activities and linked steps. Planner and goals use `view=planner` or `view=goals`. Use `view=history&offset=0&term=...` for 30 recorded dates at a time, newest first. Read `page_days` and `has_more`. The current day can appear separately. Filter by one recorded date via on=YYYY-MM-DD. Search covers task and activity titles, subject snapshots and notes. Global search returns opaque IDs, record category and relevant dates for deep links. Only unfiltered snapshots promise complete historical totals. Pass `targetVersion` with a task or step report and routine application to reject stale actions. Changes use the existing idempotency and version protocol.

`GET insights?view=week` returns at most seven recent daily aggregates with session counts, part count and the latest eligible score alongside lifetime XP and mastery. Full insights retain the detailed records. Extras returns separate archived events and challenges.


The application uses a same-origin REST API under `/api/v1/` served by
Django REST Framework. See the authenticated `/api/v1/schema` for live paths. Use POST for domain writes with a unique UUID Idempotency-Key, the current record version for updates and an X-CSRFToken from the nexus_csrf cookie. File upload and session routes use CSRF without a receipt. Preferences are returned by auth/session and saved with POST preferences.

## Current operations

Paths are relative to the version prefix. The application uses resource snapshots and explicit domain commands. The generated schema lists endpoints and methods. The command payloads are documented here and in the owning module tests.

| Read | Write | Purpose |
| --- | --- | --- |
| GET auth/session | POST auth/login, auth/logout, preferences | Identity, session and settings |
| GET uploads/{uuid} | POST uploads | Private, attachment-only file transfer |
| GET planning/dashboard | POST planning/change | Personal day, routine, roadmap, completion and correction |
| GET knowledge/library | POST knowledge/change | Parts, sources, versions and generation |
| GET revision/history | POST revision/change | Assessments, bookmarks, disputes and grades |
| GET coaching/workspace | POST coaching/change | Chat, memory, period reports and proposals |
| GET extras/workspace | POST extras/change | Events, challenges, articles and subscriptions |
| GET insights | POST search | Evidence, awards and private title lookup |

Search accepts a term as JSON and has no mutation or receipt. GET /health is outside the version prefix and publicly returns only service readiness. There is no public signup. GET auth/session issues the CSRF cookie even for anonymous visitors. Invalid logins record a payload-free audit event. Six failures within one minute block further attempts across workers.

## Security and representation

- Use Django sessions, secure cookie settings appropriate to the deployment,
  CSRF checks including login, throttled authentication and no public signup.
  Authorize every private operation and file read. Resolve the owner from
  the session. Never accept an arbitrary owner ID as authorization.
- Use JSON with consistent field names, stable identifiers, UTC timestamps
  with offsets and distinct calendar dates. Validate inputs on the server.
  Current historical snapshots are unpaginated. Add server pagination before large-scale use.
- Return a stable error code, safe message and optional field errors.
  Avoid raw exceptions, credentials, prompts and source text in diagnostics.
  Distinguish validation failures, denied access, missing records, conflicts,
  throttling and unavailable integrations.
- Do not expose answer keys or explanations before submission. Withhold
  unrevealed answers even when resuming a bookmarked question.

## Mutations and retries

Use a record version for updates. Reject stale edits with a conflict response
and enough information for the client to reload and reconcile. This includes
two tabs on the same laptop. After a successful operation the client refreshes its snapshot.

For retryable creates, bind an idempotency key to the owner, operation and
request content. An identical retry returns the original outcome. Reject a
changed payload reusing the key. Enforce domain uniqueness independently.
A lost response must not produce duplicate completions, answers or charges.

Queued operations return a durable job ID. Poll the relevant snapshot for queued, running, complete, uncertain or failed status. Preserve completed
results independently of client connectivity.

Prefer additive contract changes. Test current callers, document deprecations
and version incompatible changes. See [database invariants](DATABASE.md)
and [AI failure handling](AI_INTEGRATION.md).

## Planning

GET `planning/dashboard` returns dated progress, roadmap steps, routines and
completion history. POST `planning/change` with kind task, routine, apply,
rest, goal, step, roadmap, report or correct. Include today, and id and version when
editing a record. Repeating weekday digits start at 1 for Monday. In a
routine line, prefix optional titles with ? and append |minutes.

## Library

GET knowledge/library returns subjects, parts, material, revision snapshots
and recent AI job metadata. POST knowledge/change with kind subject, part,
source, summary or edit. POST uploads as multipart file before adding a file
source. A queued generation returns its durable job identifier.

## Revision

GET revision/history returns per-part scores, due times and attempts. POST
revision/change with kind quiz, combined, author, recall, answer, bookmark, more, practice,
grade, dispute, resolve, explain or analysis. Objective grades use exact
sets, with normalized accepted text for blanks. Rolling mastery v1 averages the last 3, 5 (default) or 10 completed graded non-practice attempts per part according to preferences.masteryWindow. Changing it updates the derived series. Each answer accepts optional assistance (Independent, Hints, Guided). Missing values stay unknown. Difficulty, missed sessions and assistance are context, never bonus points. Consistency counts scores of at least 80% within the window. Bands start at 0, 60, 80 and 95. Unassessed parts have no percentage. Retention uses recall sessions
after a 24 hour interval. The recall_after timestamp follows the latest graded, non-practice assessment of the part, including combined sessions. Both exclude unresolved questions. These are
preliminary estimates. Grades are retained as revisions.

Use combined with a summary and an additional list of one to four explicit
summary IDs from distinct parts. Extra rounds reuse that selection. Every
part must occur in the returned batch. Only its own grades contribute to
each part's mastery. Use author with summary, prompt, answer, explanation
and optional newline-separated alternatives including the correct answer
for a private offline practice item. Practice cannot earn mastery or XP.

GET coaching/workspace returns the private chat, memory, period results,
proposals and usage. POST coaching/change accepts ask, memory, forget,
coach and decision. Accepting creates one optional task for today.

GET insights returns daily evidence, study trends, awards and totals.
XP v2 counts daily completion (10), up to five completed roadmap tasks
(5 each), and one non-practice assessment per part per day (10 plus
5 for 80% and 5 for recall). Cap at 75. Rest days preserve streaks.
Corrections recalculate awards from source records. Use the first graded
attempt per part by completion time on each recorded personal day. Same-day
extensions contribute to its score. Later-day rounds keep their own day.
In combined assessments the score threshold applies per part. Award points
reflect the daily cap in allocation order. Practice contributes no score or XP
to insights. Mastery remains cumulative across rounds of one attempt.

Preferences accept studyMinutes from 0 to 1,440. Zero means unspecified.
New reports separate interval totals from goal, study-time and review
context at report creation. A completed proposal can include change with
before and after totals from seven daily reports on each side of completion.
Exclude the day of completion. Only assessed days enter the quiz mean.
Missing windows yield null. No causal effect is implied.

GET extras/workspace returns local commitments, alerts, CTF log, source
catalog and articles. POST extras/change with event, challenge, feed,
article or news. Feed subscriptions are disabled initially. Public source
requests are restricted to the catalog and production installations.

## Reading large materials

Use `GET knowledge/library?view=outline` for source and summary metadata and `GET revision/history?view=outline` to omit the summary bodies. Retrieve one original extract or one version with `GET knowledge/sources/{uuid}` or `GET knowledge/summaries/{uuid}`. These endpoints are private. The original unparameterized endpoints remain available. Opening an older version never requests new generation.

Each summary detail also has a references list of source numbers, IDs and
titles for on-demand reading. Older versions retain their original text.

POST extras/change with kind brief and articles containing 1–20 distinct
article IDs requests optional prioritization under the news permission.
GET extras/workspace returns the latest ten briefs and news job statuses.
The story limit is half the daily reading target in minutes rounded down,
capped at ten. This is a reading estimate.

The planning snapshot includes active subject IDs and titles. A report can
include subject. The server retains the subject ID and the title at logging.
The analytics breakdown groups uncorrected minutes by identifier within
the selected dates and goal. Entries with no subject have a separate total.
