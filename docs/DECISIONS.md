# Decisions

## History, graphics and review gates · 2026-12-30

- Compute totals across eligible records before selecting the 25-entry quiz index or 30-day history. Keep exact record links and a separate saved collection. Measure server work separately from transferred bytes. Avoid caching private responses across owner changes.
- Record the evidence known when a round ended. Later corrections affect current scores. Do not infer missing old submission scores or treat pending marks as zero. Preserve the original grade revisions.
- Use layered SVG for legible indicators and actual links for statistics. Reserve optional WebGL for spatial navigation and mentor presence. Prefer an interaction-driven map, capped frame rates and complete keyboard workflows. Omit continuous decorative particles and spinning trophies. Review the [measurements](TEST_RESULTS.md).
- Keep automated checks, subjective [owner acceptance](ACCEPTANCE.md) and live-provider evaluation separate. Stable audit IDs refer to the original baseline regardless of later improvements.


## Learning evidence · 2026-12-30

A configurable rolling average remains distinct from the raw grade and delayed recall. Report help, difficulty, missed sessions, coverage and consistency alongside mastery so a self-report never changes credit. Preserve original versions and measured period totals. Do not infer an owner's availability from a personal profile. Mentor calendar and material disclosure are separately opt-in. Use plain text and local markup for educational diagrams. No executable diagram interpreter or external image fetch.


- Fetch the public event ref into a repository matching the digest length.
  Check the resulting revision against the event before executing source.
  The original checkout treated the 64-character pull revision as an unknown ref.
- Use stacked branches and manual owner merges. Never change access settings
  to work around publishing errors.

## Phase 1

Use a repeatable-read logical snapshot with immutable original files and encrypted manifest. Restore only to a new isolated root. Credentials stay out of portable exports.

## Phase 2

A dated plan is materialized on first access. Unmapped reports log effort without altering goal progress.

## Phase 3

Keep original file bytes and extract supported text. One PostgreSQL queue and Compose worker for generation.

## Phase 4

Exclude practice and disputed items from mastery. Recall requires a delay. Grade revisions are append-only.

## Phase 5

Use a single scheduling loop and unique report keys. Reserve costs against execution time. Poll streamed messages in the client.

## Phase 6

Compute capped XP from traceable facts to avoid duplicate awards and allow corrections without an independent balance.

## Phase 7

Use a fixed trusted feed catalog. Keep CTF as a manual activity log with optional goal associations.

## Phase 8

Lazy loading, an error boundary and visibility tracking preserve the ordinary 2D workflows.

## Phase 9

- Use a dedicated database owner on new installations. Recheck the existing data directory before normal starts. Expose backup storage and the recovery key only to the backup process.
- Keep the PostgreSQL scheduler for this single-owner workload. Reconcile up to 31 personal days per pass. Commit the daily and any matching weekly or monthly reports together. Suppress automatic paid retries.
- Bound PDF and DOCX parsing in a subprocess. Keep text and file bytes independent of generation. Use a pasted HTTPS citation without downloading an arbitrary address.
- A quiz time target is advisory. Matching earns credit for each correctly paired label. Adaptive difficulty chooses Easy below 60, Hard at 85 and above, and Medium otherwise. An unanswered extension leaves completed evidence visible.
- UI preferences and reminder thresholds remain editable through the application. Provider credentials, price ceilings and permissions remain in private files. Personal configuration never belongs in a Git commit.

- Insights v2 groups grades by recorded round dates and part. This fixes moving an earlier day’s XP during an extension. Recalculate on read, retain old report snapshots and separate cumulative mastery from daily evidence.
- Compare seven complete daily reports before and after following advice. Mark missing periods as insufficient data. Do not attribute changes to the advice.

- Keep summaries as editable Markdown with stable numbered references to the selected materials. Store reading briefs separately to preserve every original article and existing per-article explanations.

- Preserve the subject title with each linked activity. Use the identifier to group time across renames and retain the label used on the original record.

- Delayed recall uses each part’s latest graded non-practice evidence, including secondary parts of a combined review. Analysis requests carry the attempt version and skip disputed questions. Analytics links open the underlying assessment.
