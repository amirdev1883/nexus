# Known issues and verification boundaries

Current after PR #13. The existing owner installation is protected. Never use it for development, testing or recovery rehearsal. The original SHA-256 checkout failure is resolved. PR #12 merged into main at 7389e02. Publication via SSH and PR creation are working. No repository settings changed.

## Before personal adoption

- Review [acceptance](ACCEPTANCE.md). No personal installation, real owner account or private test data was created. The reboot, suspend, off-device recovery and accessibility review on the actual owner's laptop remain acceptance checks.
- Automated browser tests cover principal workflows and all sidebar destinations. They do not exhaust every button, input, color combination, time transition or graphics driver. The WebGL chunk is about 945 kB minified and loads separately when enabled. Keyboard workflows remain available without it.
- Logical restore requires the matching migrations. Large installations need enough RAM to hold the deserialized archive. Encrypted backups have no automatic pruning or off-device transfer. Health reports age and low space. An independent restore history and external alert service are not implemented.
- Existing installations from earlier branches retain their database roles. Use the final installer for new installations. Service accounts, media and backups are isolated by installation. This is local HTTP. There is no MFA, remote hosting, PWA or device synchronization.

## Scope and quality

- AI has one bundled compatible chat transport. Mock providers exercise permissions, budgets, streaming and structured responses. Actual provider support, live grading accuracy, pedagogy, citation quality, latency and billing remain unverified. A missing usage report retains the reservation. Check billing before retrying. No automatic paid retries.
- Inline mentor discussions show the excerpt before sending. Attachments are short plain text. Forgetting memory clears the active record. Earlier conversations, reports, exports and backups can retain copies. The coach receives aggregate measurements. It cannot infer unrecorded commitments or prove that following a proposal caused an outcome.
- Images and scanned pages require supplied transcripts. HTTPS references accompany pasted text. There is no arbitrary URL fetcher, OCR, voice, semantic search or generated image service. Diagrams are editable sequences and condition → result pairs. Long summaries use bounded sections. Large quiz contexts can require a smaller part.
- Fresh generation defaults to one reviewed part with explicit selection for combined reviews of up to five parts. Question comparison normalizes prompts and filters high token overlap. Meaning-level duplication, answer quality and scenario relevance need review. Time targets are advisory. While a new round is open, the previous completed score remains in reports. Completing the extension updates cumulative mastery. Daily credit stays with each round's recorded day. Early attempts without stored personal dates use current settings.
- Historical scores are recalculated from retained grades. XP is a capped, recalculated view. Neither has a separate immutable balance table. Mastery and spacing are simple estimates. Per-hint weighting and long-term causal impact remain open. Subject totals include only explicitly attributed activities. Earlier unlabeled entries remain unassigned.
- One prerequisite per step. Sidebar hiding leaves jobs enabled. Reminders appear in the app. External calendars, OS notifications and third-party learning-platform imports are outside the current implementation. Challenge entries record external practice only.
- News uses three selectable RSS sources with title and link deduplication. The reading target is a preference. Optional briefs prioritize and group up to twenty matching articles per request. Relevance, real-world deduplication and comprehensive coverage need live review. Event dates require explicit ISO or English dates in cited excerpts or titles. Public feed access requires explicit subscription in production.
- History uses 30-day windows. Full analytics and library outlines can still grow large. Bounded PDF and DOCX extraction still runs synchronously during registration. Historical recovery tests cover 366 dated plans, not a prediction of multi-year performance.

Consult [TASKS](TASKS.md) for individual open items including optional candidates, aspirational quality judgments, deferred mobile work and unverified live outcomes.
