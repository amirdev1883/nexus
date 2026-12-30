# Delivery roadmap

## Current gate before Phase 10

The [refinement audit](REQUIREMENTS_AUDIT.md) and [isolated tests](TEST_RESULTS.md) cover the Phase 0–9 candidate based on PR #13. Review the [stack](HANDOFF.md), apply the [existing installation procedure](DEPLOYMENT.md) only after approval, and keep personal acceptance and optional provider checks independent. [Phase 10 readiness](PHASE_10_READINESS.md) documents a proposed design. No administrative tool execution is enabled.


The [product specification](PROJECT_SPEC.md) preserves the full feature
inventory. This roadmap sets the delivery order. A phase closes when its
working outcomes and tests are demonstrated. Verify security, accessibility,
data preservation, recovery and documentation throughout development.

Review the [implementation ledger](TASKS.md), [acceptance checklist](ACCEPTANCE.md) and [handoff](HANDOFF.md) before treating a release gate as met.

## Phase 0 — Governance and architecture

Merged in PR #1. Define product decisions, code ownership, privacy and recovery
policy, contributor workflow, repository structure, configuration example and
repository checks. No runnable services or product features.

**Exit** · The public specification is complete and generalized, documentation
links resolve, safe defaults and ignore rules pass checks, and the changes
are submitted for review.

## Phase 1 — Operational foundation

Authorized. Establish Django, DRF and PostgreSQL with the
owner model in the first auth migration. Add isolated Compose environments
and private file storage. Deliver login, logout, owner recovery, timezone and
reset preferences, the React/TypeScript/Vite shell and the
[visual foundation](../frontend/README.md). Document exact setup and upgrades.

Implement automated backup, isolated restore verification, baseline versioned
export/import, migration tests and application CI. Keep AI spending off.

**Exit** · Using synthetic data, prove owner-only access, loopback binding,
preferences and file persistence across container replacement, a historical
upgrade, an export round trip and recovery of a populated database plus files.
Verify failed restores cannot affect the original. No personal use before
the [data policy](DATA_POLICY.md) gates pass.

## Phase 2 — Daily productivity MVP

Build dated plans from editable routines, required and optional items,
daily progress, goals, checklist roadmaps, quick reports, corrections and
history. Show today's priorities and real progress on the dashboard.

**Exit** · Complete a day, change its routine without changing future days,
record external progress once even after a retry, promote a side goal and
recover previous days across a reset. The first daily-use release works
without AI.

## Phase 3 — Knowledge library

Build subjects, parts, notes and preserved materials, starting with text.
Introduce safe extraction and asynchronous work as needed. Add the provider
boundary, privacy and spending controls before paid generation. Preserve
summary edits and source versions.

**Exit** · Add a source, generate and edit a summary, retain old versions,
recover originals and handle an unavailable provider without lost content.

## Phase 4 — Intelligent learning MVP

Build revision, optional pre-review recall checks, fresh scoped quizzes,
persistent attempts, objective grading, inline More Explanation, saved
questions, disputes, results, mastery evidence and scheduling. Extend to
additional question types with tested grading rules.

**Exit** · Resume an attempt after refresh, review mistakes, retain bookmarked
content after source changes and distinguish delayed recall from fresh review.

## Phase 5 — Mentor and automated coaching

Add permission-scoped conversations, streaming, inspectable memory, period
reports and owner-approved recommendations. Move the spending controls
originally listed with coaching to the first provider operation in Phase 3.

**Exit** · Recover a missed reporting period after laptop sleep without
duplicate reports. Show recorded measurements even when AI fails.

## Phase 6 — Analytics and motivation

Add traceable trends, assessment coverage, heatmaps, XP, levels, achievements
and rest-aware streaks as evidence accumulates.

**Exit** · Trace every metric to its source and computation version. Verify
that retries cannot multiply awards and that rewards can be disabled.

## Phase 7 — Optional domains

Add calendar, CTF progress, news, reminders and integrations independently
when useful. Reuse existing activity and goal history.

**Exit** · Verify each complete workflow, source attribution where applicable
and preservation when a feature is disabled.

## Phase 8 — Advanced visuals

Introduce interactive roadmaps and optional 3D elements after measuring
laptop performance. Retain accessible 2D alternatives and reduced motion.

**Exit** · Complete all essential tasks without WebGL or animations.

## Phase 9 — Readiness review

Rehearse installation, upgrade, rollback and recovery with a representative
long-lived dataset. Review security, accessibility, performance, operating
instructions and end-to-end coverage. This consolidates the original final
checklist. Core safeguards start in Phase 1.

**Exit** · Demonstrate the full recovery procedure and document remaining
limitations. Mobile and remote access require a separate scope decision.
