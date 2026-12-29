# Personal data preservation policy

**Personal data must survive future application changes, redesigns,
redeployments, dependency updates and database migrations.** Replacing
a module, image, provider or checkout must leave the owner's records and
their historical meaning intact. This policy applies to people, coding agents,
CI, deployment tools, maintenance scripts and recovery procedures.

See the [runbook](DEPLOYMENT.md) and [test evidence](TEST_RESULTS.md). Repeat the isolated recovery exercise before relying on a personal installation.

## Non-negotiable rules

- Never automatically reset, delete or overwrite existing production data.
  Never run database flushes, volume removals, destructive initialization,
  demo seeding or replacement imports against production during startup,
  upgrades, tests or troubleshooting.
- Never solve a development problem by editing or dropping live records.
  Stop if the target environment or storage identity is uncertain. Missing
  production storage must cause a visible failure. First installation must
  be an explicit, separate operation.
- Keep the database, files, private configuration and backups outside the
  checkout, build context and application image. Deployment replaces code
  independently. Persistent storage alone cannot recover accidental changes.
- Prefer archival and reversible corrections. Removing an optional module
  preserves its data. Respect explicit owner requests to remove private
  information, including mentor memories. Explain dependent records, exports
  and retained backup copies before any irreversible action.
- Before proposing a destructive operation, identify the affected records,
  safer alternatives, likely loss and recovery steps. Obtain explicit owner
  approval for that specific operation before proceeding. Routine PR approval
  and permission to deploy do not authorize data destruction.

## Environment separation

| Environment | Contents | Isolation requirement |
| --- | --- | --- |
| Development | Synthetic examples and local experiments | Dedicated project, database, storage, keys and ports |
| Test and CI | Disposable synthetic fixtures | Independent database, temporary files, fake providers, no production access |
| Production | Owner's permanent records | Private credentials, explicit persistent mounts, reviewed releases |
| Recovery drill | Protected copy of a recovery set | Owner-controlled, isolated storage, no outbound jobs or production writes |

Never give development, CI or coding agents access to real records for
testing. Use synthetic historical datasets for migration rehearsals. Only
authorized recovery work may use actual backups. Protect recovery copies to
the same standard as production.

## What must survive

| Asset | Preservation rule |
| --- | --- |
| Goals, activities, preferences and plans | Stable IDs, dated instances and corrections |
| Uploaded materials | Original bytes, file metadata, integrity checks and version links |
| Summaries, explanations and reports | Preserve generated and edited versions with provenance |
| Assessments and bookmarks | Preserve question wording, options, grades, disputes and source references |
| Personal time and calculated evidence | Retain personal date, timezone, boundary and relevant algorithm version |
| Conversations and memory | Preserve permitted history and support owner-controlled correction and removal |
| Caches, indexes and temporary extracts | Rebuild from preserved sources where possible |

## Migration and release gates

1. Inspect generated schema operations and transformations. List affected
   relationships, lock and storage costs, compatibility with the previous
   application and whether rollback can retain newer writes.
2. Prefer additive migrations. Expand the schema, backfill in restartable
   steps, verify counts, relationships and values, then switch readers and
   writers. Preserve old representations until separately reviewed. Never
   rewrite applied migration history. Treat lossy casts and cascade changes
   as possible destruction.
3. Test upgrading synthetic data from the previous supported release as well
   as a fresh installation. Exercise historical workflows, exports and
   interrupted backfills. Document a recovery path before rollout.
4. Before significant schema, storage or database-version changes, take a
   coordinated backup and verify it in isolation. Record the release and
   migration identifiers. Block rollout on missing or failed verification.
5. Confirm the intended target, stop conflicting writers as needed, apply
   reviewed increments, then reconcile record counts, relationships, file
   integrity and representative workflows. Stop on unexplained differences.
   Retain the previous release and recovery set through acceptance.

## Backup strategy

Initial operational targets are at most **24 hours of routine data loss**
and **two hours to recover**. These targets require measurement on the laptop.
They are not guarantees. Show the age of the last successful backup and
restore test. Alert on failure, missed runs or inadequate free space.

- Schedule encrypted daily backups independently of the browser and app
  workers. Detect missed runs after sleep or shutdown. Capture an additional
  recovery set before significant changes.
- Use a short write pause across application and workers or an equivalent
  coordinated snapshot. Pair a consistent PostgreSQL logical dump with the
  matching original files. Include the release, migration state, file inventory,
  checksums, timestamp and instructions to restore roles and configuration.
- Store required secrets and recovery keys separately with restrictive
  permissions. Verify that the owner can recover them after laptop loss.
  Keep raw records, keys and file contents out of logs.
- Keep an independent encrypted copy beyond the laptop, such as an offline
  removable drive. Do not require a remote service. A second directory on
  the laptop cannot protect against losing the laptop.
- Proposed retention is 14 daily, 8 weekly and 12 monthly recovery points.
  Confirm capacity and retention with the owner before enabling any pruning.
  Preserve the last verified set and pre-upgrade copies until acceptance.
- Check every set for completeness and integrity. A successful dump or a
  matching checksum alone is insufficient evidence of restoration.

## Restore verification and rollback

Before storing personal data, demonstrate the following with a populated
synthetic installation. Repeat a full isolated restore at least monthly and
before significant migration work. Record the outcome without private payloads.

1. Identify the recovery point, compatible release and required keys. Check the
   manifest and available space. Provision an isolated, empty target with
   separate credentials and mounts. Disable external calls and scheduled jobs.
2. Recreate roles and configuration, restore the database and matching files,
   then verify schema state and every referenced original against the manifest.
3. Start the compatible release locally. Check owner access, record counts,
   relationships, readable files and the available workflows. As features
   arrive, verify dated plans, progress corrections, saved questions, past
   grades and edited summaries. Confirm private routes reject anonymous access.
4. Record elapsed time, backup identity, verification results and discrepancies.
   A failed check blocks recovery acceptance. Preserve the original installation
   and prior good set while investigating.

**Rollback decision.** Stop writes and preserve the failed state. If the
previous application is compatible with the current schema and new writes,
revert only the application release. Otherwise prefer a tested forward fix.
When restoration is required, restore alongside the original, identify and
reconcile changes since the recovery point, explain any potential loss and
obtain explicit owner approval before switching production. Never blindly
restore over live data or assume reversing a migration is lossless.

## Portability

Provide a versioned export with stable IDs, relationships, original files,
metadata and integrity manifest. Exclude secrets. Validate format, paths,
references and checksums before import. Offer a dry run, duplicate and conflict
report, safe interruption and explicit resolution. Preserve both sides of a
conflict until the owner decides. Test round trips on isolated fixtures.
Application exports complement full operational backups.

See [deployment](DEPLOYMENT.md) for runtime boundaries and
[database design](DATABASE.md) for record-level invariants.
