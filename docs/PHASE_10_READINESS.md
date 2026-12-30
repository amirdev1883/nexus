# Conversational administration readiness

## Current checkpoint

The planning service now checks target versions on task or step completion and routine application. The profile and dated records have independent version boundaries. Historical views accept filters and exact assessment IDs. New round submissions and dated award sources can explain a result without granting authority to change it. A week response is too broad for many model requests and some planning reads create a day. Build explicit, read-only preview projections before connecting tools.

The calendar and materials switches bound the context of existing mentor requests. They grant no permission for tools. Pausing work does not recall a dispatched provider request. The [recovery rehearsal](TEST_RESULTS.md) covers existing data only. A later agent will need its own pending-proposal quarantine and replay tests.


Phase 10 is a design boundary only. No assistant can perform administrative actions in this release.

## What can be reused

| Area | Existing code and constraints |
| --- | --- |
| Identity | core/views.py and config/settings.py provide one authenticated session, CSRF and a versioned owner. Local access still requires authorization. |
| Domain operations | planning, knowledge, revision, coaching and extras each expose a write service. Use the responsible service for validation and corrections. Never offer direct model or SQL access. |
| Idempotency | core/http.py operation locks the owner, binds a receipt UUID to path and body, and commits the result and audit together. locked checks record versions. Direct service calls alone do not supply this boundary. |
| Evidence | planning/service.py, revision/evidence.py and core/insights.py assemble scoped facts. Some reads materialize a personal day. Provide a side-effect-free read projection for previews. |
| AI | knowledge/ai.py enforces permissions, configured prices, reservations, validation and provider choice. Its JSON is untrusted. coaching/service.py selects context and proposes optional tasks. No provider permission authorizes writes. |
| UI | main.tsx owns the authenticated shell, ui.tsx refreshes per-view snapshots and api.ts adds CSRF and request IDs. Keep confirmations in trusted React components outside generated Markdown. |

## Proposed tool boundary

Start with read-only day and goal queries bounded by date and count. Request only allowed fields. Treat documents, chat, article content and generated arguments as untrusted. Never forward whole snapshots. An eventual first write could propose a new optional task or record a specific completion. Exclude shell access, arbitrary URLs, arbitrary ORM lookup, file paths, credentials, migrations, deployments, access settings, backups, imports, deletion, billing changes and automatic AI spending.

1. Parse a named, versioned schema with deny-by-default permissions and strict field and size limits. Distinguish external sharing, cost authorization and permission to change records.
2. Resolve opaque target IDs locally, show ambiguous matches and require selection. Render a preview with old and proposed fields, date, affected dependencies, expected versions and possible costs. Preview must never call a mutating service.
3. Obtain explicit owner confirmation bound to the exact canonical payload, session, expiry, resource versions and intended personal date. An edited plan, elapsed boundary, sign-out or changed permission invalidates it. Text from a model or document cannot confirm a change.
4. In one short transaction lock the owner and targets in stable order, recheck permissions, versions, invariants and date, consume a unique confirmation once, apply the domain command and save a receipt and minimal audit. Retry with the same key returns the recorded outcome. A changed payload conflicts. Reject the entire batch on failure. Defer worker dispatch until commit and keep provider I/O outside locks.
5. Return an authoritative diff and fresh state. Distinguish proposed, rejected, pending, applied, failed and unknown. Never infer success from generated text. Reconcile a lost response by receipt before retrying.

## Gaps before enabling writes

Current Audit stores a coarse action and Receipt stores a result. Neither captures approval, affected versions or a safe inverse. Add a bounded action record with correlation ID, owner, timestamps, state, target IDs, version transitions and minimal protected change evidence. Keep private content out of operational logs. Existing activity corrections and archive commands are useful inverses. Recheck versions and dependent work before applying an inverse. A corrected grade is another grade revision. External disclosures and paid calls cannot be undone. Do not advertise generic rollback.

Extract a shared authenticated command executor before adding another transport. Give the client stable conflict codes and a receipt lookup. Add dry-run tests, prompt-injection fixtures, cross-tab conflicts, permissions revoked between preview and execution, duplicate confirmations, power loss, timezone changes and restore with pending requests. Recovery must quarantine pending actions. Require manual review of the action catalog and synthetic restoration evidence before activation.
