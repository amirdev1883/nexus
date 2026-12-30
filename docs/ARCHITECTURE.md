# Architecture

## Desktop refinement

The React shell keeps route fragments local and loads learning, Markdown, coaching, optional workspaces and 3D separately. Global search resolves IDs and recorded dates through authenticated domain views. Settings distinguish sidebar layout from pausing background activity. Scheduled reports can catch up when resumed. Feed pause retains subscriptions. An AI pause rejects new requests and is checked before reserving costs. Pausing cannot retract requests already in flight. Backups run independently of these controls.

The [desktop review](DESKTOP_REVIEW.md) shows the SVG indicators and optional demand-rendered roadmap. Grade and reward derivations remain on the server. Badge counts use later correct attempts, hard items and improving recall. They add no XP.


This document records accepted boundaries and the reasons for them. See the [delivery status](DEVELOPMENT_STATUS.md) and [test results](TEST_RESULTS.md) for current evidence.

## System boundary

One installation serves one owner on one Ubuntu laptop. The browser accesses
a loopback origin. Compose runs one application backend and PostgreSQL.
The production web entry point serves the built React application and
routes API requests to Django. A development Vite server must also stay local.

| Layer | Responsibility | Reason |
| --- | --- | --- |
| React, TypeScript, Vite | Laptop UI, accessible interactions and server state queries | Keep the interface replaceable |
| Django and Django REST Framework | Authentication, validation, business operations and API | One transaction boundary and one upgrade path |
| PostgreSQL | Authoritative records, history, relationships and job outcomes | Preserve meaning across sessions and releases |
| Private persistent file storage | Original uploads and preserved file versions | Keep originals independent of generated summaries and images |
| Docker Compose | Isolated services and explicit storage attachments | Recreate the application without replacing data |
| Worker and backup | Queue consumption, reporting, public feeds and independent daily backups | One codebase and private database, separate recovery key |

Do not introduce microservices, a separate AI server, a plugin runtime or a
vector database without a concrete limitation and a documented decision.
The initial release has no dependency on a hosted control plane. All
outbound provider calls must pass the [AI policy](AI_INTEGRATION.md).
Remote hosting and mobile access are outside the current scope.

## Module ownership

These are logical boundaries. Create Django apps incrementally. Several
screens can share a module.

| Owner | Writes and rules | Consumers |
| --- | --- | --- |
| Accounts and preferences | Single identity, profile, session settings, timezone, reset time, layout | All private workflows |
| Planning | Routine templates, dated plans, optional status and completion | Dashboard, calendar, reports |
| Goals and activity | Main/side roles, roadmaps, progress corrections and external activity | Planning links, CTF, analytics |
| Knowledge | Subjects, parts, original materials, summaries and versions | Revision, assessments |
| Assessments | Attempts, immutable questions, answers, grade revisions, saved questions, disputes | Revision, analytics |
| Revision | Review history, evidence eligibility, mastery, recall and scheduling | Dashboard, coaching |
| AI integration | Provider adapters, budgets, generation metadata and validation | Knowledge, assessments, coaching, news |
| Coaching | Conversations, editable memory, reports and proposals | Dashboard, mentor |
| Optional domains | Calendar commitments, news sources, CTF records and reward ledger | Their own views, dashboard and analytics |
| Operations | Job execution history, export manifests, audit and backup status | Maintenance and diagnostics |

The dashboard and analytics read the owning modules. Recompute totals from
facts or rebuildable projections. Avoid maintaining competing task lists,
scores and activity totals. Keep the dashboard layout in preferences.

## Dependency rules

1. HTTP handlers authorize the owner, validate input and call an application
   operation. Keep writes and invariants with the owning module.
2. Use explicit module calls for cross-domain work. Model real relationships
   with database constraints. Avoid implicit chains of signals.
3. Commit related changes together. Trigger external side effects only after
   commit. Persist important pending work so recovery can identify missed jobs.
4. Workers must tolerate retries. Never hold a database transaction open
   while waiting for a provider. A queue or cache can be rebuilt.
5. Disabling a feature hides its actions and stops its jobs. Historical
   references, exports and stored records must remain valid.
6. The client displays backend results and keeps only transient UI state
   locally. Preserve ordinary workflows with effects and AI disabled.

## Two important workflows

**Quick report.** Resolve the personal day and selected roadmap item. In one
transaction record the activity, apply any defined progress change once and
return the updated goal. A free-form activity without a reliable mapping
records effort only. A correction preserves the original event. Completion
alone never counts as assessment evidence.

**Revision.** Offer a separate delayed recall check, then show an existing
summary version. A completed review scopes a fresh quiz to that part unless
the owner opts into combined practice. Save the attempt before showing it.
Grade objective answers locally. Review, correction and bookmarking survive
model changes. Optional AI analysis can finish independently.

## Decision maintenance

Update this document with the reason, consequences, affected contracts and
recovery implications of architectural changes. Keep the [database](DATABASE.md),
[API](API.md), [design guide](../frontend/README.md) and
[deployment guide](DEPLOYMENT.md) consistent. Use the [data policy](DATA_POLICY.md)
as the acceptance test for replacing a component.


## Evidence across modules

Planning reads active subject identifiers and snapshots their labels on
activity reports. Revision owns grade projection by personal day. Coaching
and insights use this same projection. Period reports retain their measurements
at creation while insights recalculate after corrections. Optional news
briefs reference fetched articles. They never replace source records.

## Runtime decisions

Gunicorn and WhiteNoise serve the compiled UI and session API. A single
Django worker claims PostgreSQL job rows using row locks. It checks missed
periods at minute intervals. No broker is needed for the current workload.
The backup process uses the same image but has its own encryption key mount
via environment configuration. The web and worker containers cannot mount
backup storage. PDF and DOCX text extraction runs in a time and memory bounded
subprocess, synchronously during source registration.

Hash routes, React state, native dialogs, custom CSS and SVG keep the basic
client small. The browser loads React Three Fiber and Three.js only for
visible, enabled 3D scenes. Motion, search and scheduling use browser or
Django facilities. The optional libraries in section 4 of the specification
are candidates, not dependency requirements. Sidebar visibility is a
presentation preference. Disabling subscriptions and external AI is separate.
