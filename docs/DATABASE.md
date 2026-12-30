# Database design

## Round history

New round JSON stores the graded mean algorithm, known score, graded and total counts, local timezone and day boundary, and mastery window at submission. A later grade, dispute, correction or settings change can alter current results. It never backfills the submission snapshot. Older rounds remain readable. Historical rolling estimates use the active window. This is additive metadata in an existing column.


## Additive learning evidence migrations

`knowledge.0003_job_progress` and `revision.0004_answer_assistance` each add one nullable field. No backfill, default credit, or record replacement. Older rows retain NULL. Apply through the reviewed update workflow with a verified pre-upgrade backup. Keep the old release and its archive together. Restoration and portable import compare migration sets exactly. For rollback, recover the matching release into a separate unused root. Never reverse these columns on a populated installation. Preserve newer writes for reconciliation.


PostgreSQL is the authoritative database. The migration history in each Django module is authoritative. The following logical model groups related concepts. Follow the [data policy](DATA_POLICY.md) before any change.

## Entities and relationships

| Introduce with | Primary relationships and constraints |
| --- | --- |
| Foundation | A Django owner identity has one profile and preferences. Choose the user model before the first auth migration. Enforce at most one owner and explicit initialization. |
| Planning | A routine has ordered template items. A dated plan owns independently editable activity snapshots with requirement, weight, order and duration. Preserve completions and corrections. |
| Goals | A goal has a role, status and calculation method. A roadmap contains typed, ordered parent-child items and prerequisites. Reject cycles and invalid cross-roadmap links. |
| Activity | Store external reports and study time once, optionally linked to a planned activity and roadmap item. Retrying a report has one effect. |
| Knowledge | Subject → part → materials → immutable material versions. Store internal file references, size, checksum and processing state. Link derived chunks to source locations. |
| Summaries | One logical summary has generated and edited versions. Each version references the source revisions used. |
| Assessment | A review references the material studied. An attempt owns rounds with ordered question versions, options, answers and grade revisions. A bookmark references the stable question version. |
| Revision | Preserve review dates, delayed recall evidence, schedule changes, disputes and versioned mastery estimates. |
| AI and coaching | Separate requests, usage, reports, recommendations, editable memory and conversation history. One report per owner, type and intended period. |
| Optional modules | Use separate calendar events, news sources and articles, CTF records, rewards and achievement records. Link to shared goals and activities where appropriate. |

## Reference and history rules

- Use stable public IDs for portable records, explicit foreign keys and
  relational constraints. Index common lookups by personal date, parent,
  status and creation time. Reserve JSON for bounded metadata or snapshots.
- Keep current settings editable. Snapshot facts that give historical
  records meaning. Changing a template must leave existing days intact.
  Archiving material must leave saved questions readable.
- Use constraints for uniqueness, nonnegative durations, positive weights
  and bounded scores. Use transactions and version checks for competing
  writes. Protect historical relationships against unintended cascade deletion.
- One active main goal at most. Promote a side goal and demote any previous
  main goal atomically, preserving both histories. Count only the defined
  unit of progress. Never count both a parent and its children.
- Preserve one accepted answer per attempt item unless explicitly reopened.
  Record reassessments separately. Exclude unresolved disputes from mastery.
  Keep appended rounds distinguishable from original quiz results.

## Personal days

Record the actual instant in UTC and resolve the personal date with the
owner's IANA timezone (initially America/Toronto) and configurable local
reset time. Preserve the resolved date, timezone and boundary. A settings
change applies prospectively. Do not reassign historical events silently.

Resolve a repeated reset time at its first occurrence and a nonexistent
time at the first valid instant after the gap. Use successive local
boundaries, since a personal day need not be 24 hours long. Test both
daylight saving transitions and the exact boundary. For example, with
a synthetic 04:00 reset, 03:59 belongs to the previous date and 04:00
starts the new one.

Enforce one plan per owner and personal date. Daily progress equals the
completed required weight divided by total required weight, multiplied by
100. Use unit weights when weighting is off. Exclude optional activities
from both terms. With no required activity show an explicit empty or rest
state and exclude it from numeric averages.

## Data evolution

Version calculation rules and distinguish results as originally observed
from later recomputations. Use additive changes and tested backfills.
Document the previous schema, target schema, treatment of older records,
verification queries and rollback compatibility in every migration PR.
See [release gates and recovery](DATA_POLICY.md).

## Implementation map and compatibility

- Core owns the singleton Owner, preference JSON, Upload, Audit and Receipt.
  Authentication sessions expire independently of recoverable owner records.
- Planning stores Routine items as ordered JSON, Day snapshots, Task, Goal,
  Step and Activity. Step leaves drive automatic progress. One direct
  prerequisite and one parent are supported. Corrections retain the activity.
- Knowledge stores Subject, Part, Source, Summary and Job. Summary versions
  reference source IDs. A saved question retains its summary link.
- Revision stores Attempt, Question, Item, Grade and Dispute. Choices are JSON.
  Additional rounds retain their own date, timing and prior feedback. A grade correction
  appends a new grade. Derived mastery, due dates and XP are recomputed.
- Coaching stores Thread, Message, Memory, Report and Recommendation.
  Extras stores Event, Challenge, Feed, Article and NewsBrief. Bookmarks are fields on
  the retained records. Reminders are computed when opening the workspace.

Revision migrations 0002 and 0003 add nullable personal dates, zones and
boundaries plus a zero time target and an empty list for historical rounds.
Older attempts without dates use the current settings as a fallback. No
historical timestamps were guessed during migration. Planning 0002 adds an
optional reminder. Extras 0002 adds an empty NewsBrief table. Existing articles are unchanged. Each brief keeps ordered story groups with original article IDs and the model name. Knowledge 0002 gives earlier subjects an empty icon.
Pre-upgrade archives require the matching migration set. Restore there first,
then upgrade the recovered copy with reviewed forward migrations.

Planning 0003 adds an optional protected subject reference and an original
title to activities. Existing entries remain unassigned. A subject rename or
archive leaves recorded titles and minutes intact. New reports accept only
active subjects. Do not infer a subject from earlier task titles.
