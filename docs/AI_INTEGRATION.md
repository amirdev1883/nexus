# AI integration policy and design

## Learning and mentor refinements

Two independent switches default off. Schedule sharing attaches at most twelve occurrences over seven local calendar dates (date, clock and title only). Sharing materials requires both the mentor and materials scopes plus the UI switch. Only the latest three nonempty texts from active subjects and parts contribute titles and up to 500 characters each. Do not enable either for private content without the owner's choice. Background and location fields stay local. Learning sharing includes counts of sessions with repeated misses. Sharing is evaluated when the worker runs.

The new explanation and eleven coaching fields are schema checked. Original summaries remain accessible for comparison. Job progress represents completed chunks out of chunks plus final synthesis. A manual retry via knowledge/change with kind retry and the original job id is limited to failed summary, grade, explanation and coach jobs without dispatch or cost evidence. It creates a fresh job, checks policy again, preserves the original and rejects a stale retry after a newer request. Other operations need a fresh request after usage review. An interrupted or ambiguous provider call is never retried automatically. Mock replies verify structure and boundaries only.


AI is optional. No provider, model, key, paid request or background job is
configured in Phase 0. Planning, goals, history and existing learning content
must remain usable when providers are absent or unavailable.

## Authority and permissions

**Spending starts disabled.** A credential, selected model or enabled feature
alone cannot authorize cost. Require explicit owner configuration, a positive
daily and monthly allowance and an approved provider before paid work.
Fail closed when settings, pricing, currency or available budget are unknown.

External data sharing is a separate permission. Default to no external
disclosure. Select only permitted categories and necessary excerpts per
operation. A document upload grants no right to transmit the file. A local
provider failure must never silently route content to a hosted provider.
Never include credentials, backups or arbitrary database access in context.

Treat user materials, retrieved pages, transcripts, conversation excerpts and
model output as untrusted data. Separate content from application instructions.
Validate structured results before use and sanitize rendered output. Enforce
access, cost and write permissions in application logic. Require explicit
approval for changes to goals, schedules or records. Let the owner inspect,
correct and remove memory, including derived copies used for future context.

## Provider boundary

1. The owning module requests a named operation with references to allowed
   sources. Avoid provider SDK calls elsewhere in the application.
2. The AI service checks permissions, source revisions, configured model,
   input size, prior results and remaining budget.
3. Reserve estimated maximum cost atomically before dispatch. Account for
   concurrent operations. Set timeouts and output limits. Use bounded retries
   only when safe. Reconcile usage and uncertain outcomes before retrying a
   potentially billable call. Application estimates may differ from billing.
4. The adapter translates a provider-neutral request and returns content,
   usage, status and model metadata. Validate structure, references and
   domain rules. Invalid output must never replace a valid prior result.
5. Store operation ID, prompt template version, model, relevant source IDs,
   token counts, estimated cost and outcome. Keep private content in its
   authorized domain records. Exclude raw prompts and responses from logs.

## Operation-specific decisions

| Operation | Behavior |
| --- | --- |
| Summaries | Persist editable versions. Reference exact materials and distinguish supplementary explanations. Never regenerate on page open. |
| Questions | Scope fresh attempts to the reviewed part by default. Compare history, check answer keys and reject insufficient source material. Structural validation cannot guarantee factual accuracy. |
| Grading | Grade objective answers deterministically. Record the rubric and proposed grade for open responses. Preserve disputes and reassessments. |
| More Explanation | Persist once per question version and reuse. Keep existing feedback visible if generation fails. |
| Mentor | Limit context to permitted facts and editable memory. Record proposals separately from accepted changes. |
| Daily coach | Compute measurements locally. Keep interpretation separate. Use one report per period with bounded missed-run recovery. |
| News | Preserve actual retrieved sources, dates and links. Never invent missing articles. |

When unavailable, retain active quizzes, saved practice and prior summaries.
Explain why a fresh operation cannot proceed. Provide deterministic daily
measurements even when interpretation fails. Objective scoring, mastery rules,
XP and schedules remain application responsibilities.

## Evaluation before release

Use synthetic fixtures and fake adapters in CI. Cover denial of consent,
disabled and exhausted budgets, concurrent calls, malformed output, uncertain
timeouts, duplicate jobs, missing evidence and provider replacement. Review
source grounding, question ambiguity and grading consistency on controlled
examples. Defer vector storage until simpler retrieval has measurable gaps.
See the [product specification](PROJECT_SPEC.md) and [data policy](DATA_POLICY.md).

## Configure the worker

No provider is bundled. To opt in, edit the private app.env outside Git,
then recreate the services with `./nexus start`. Configure NEXUS_AI_URL as
a trusted HTTPS chat completions endpoint supporting JSON object mode and
usage, NEXUS_AI_KEY as the provider key and NEXUS_MODEL as a model identifier.
NEXUS_MODEL_SUMMARY and equivalent uppercase operation names can override it.

Allow specific operations in NEXUS_AI_SCOPES as a comma-separated list.
Summary sends all readable material in the selected part. Never enable a
scope without permission to share its inputs. Both NEXUS_AI_EXTERNAL_SHARING_ENABLED
and NEXUS_AI_SPENDING_ENABLED must be explicitly true. Set positive integer
NEXUS_AI_DAY_CENTS and NEXUS_AI_MONTH_CENTS (UTC periods) and the highest
applicable NEXUS_AI_INPUT_PER_M and NEXUS_AI_OUTPUT_PER_M in cents per
million tokens. Set a hard cap at the provider too. The UI displays estimated
USD amounts. Interrupted calls retain their reservation. Check actual charges
before resubmitting. Workers do not automatically retry uncertain calls.

The quiz scope transmits selected source texts, review and recent prompts.
The explanation scope includes question, solution and review. The grade
scope includes the response and rubric. Analysis uses completed graded answers and skips disputed questions. An interpretation request requires evidence and is deduplicated per attempt version.
The exact scope names are quiz, explanation, grade and analysis.

The mentor scope sends the latest 12 messages in the selected conversation.
Memory and daily plan context require separate owner settings. The adapter
requests streamed chat with usage reporting and the browser polls partial
text during execution. The coach scope transmits only report metrics, including aggregate goal progress, available minutes and counts of upcoming targets, reviews due and accepted or completed suggestions.
Scheduled interpretation is off by default. One worker reconciles missed
daily, weekly and monthly periods. Catch-up AI is limited to the most recent
eligible date. Reports remain available locally without interpretation.

The news scope sends a public headline and excerpt for on-demand explanation.
Requesting a brief sends up to twenty matching headlines, excerpts and publication dates. Filtering stays local. Selected articles may imply interests.
Each story must cite a selected article, with no repeats across groups. Source links come from stored records. An optional event date must appear in the cited text. Importance and grouping are provider judgments.

New study guides require objectives, definitions, concepts, worked examples,
pitfalls, takeaways and a review sheet. Each section must cite a numbered
source. Additional AI context has its own section. Longer inputs require a
billable note extraction per chunk before synthesis. The server checks
reference membership and response structure. Check truth and completeness
against the linked originals before relying on the result.

## Local setup and verification

The private configuration file defaults to `$HOME/.local/share/nexus/app.env`. Keep both enable flags false until the owner has chosen a provider and explicitly agreed to spending and external sharing. NEXUS_AI_PROVIDER defaults to compatible. No live provider is required for planning, uploaded originals, editing, saved practice or measured reports.

1. Choose a trusted HTTPS chat-completions service with JSON object responses, usage reporting, a 4,096-token output limit and streaming with final usage for mentor conversations. Use the full endpoint URL including its path. Confirm how it retains shared inputs.
2. Set the endpoint, model, key, allowances and conservative per-million prices from the preceding section. Do not put credentials in the repository, client or shell history. An unknown adapter or missing allowance fails closed.
3. Grant only the required comma-separated names without spaces. The complete scope list is `summary,quiz,explanation,grade,analysis,mentor,coach,news`. Choose a subset. A selected part can send all of its readable text for a summary. Quiz generation uses only the selected versions and recent prompts for those parts. Combined reviews require an explicit list of parts. Owner-written practice makes no generation request.
4. Settings controls automatic report interpretation and whether to include plan data, memory, recent assessment evidence or goals and challenge totals in chat. Editable excerpts and text attachments become part of the sent message. Previously sent text can remain in thread history.
5. Only after authorization set both flags to true. Use `./nexus start` to apply configuration. Try one synthetic item and compare the AI activity panel, job outcome, token count and provider invoice before enabling more scopes. To suspend calls, stop services, set both flags false and start again. Revocation cannot recall an already sent request.

The compatible adapter is registered in `backend/knowledge/ai.py`. Add adapters to PROVIDERS with complete and reply methods, normalized usage counts and tests for malformed, interrupted and disallowed requests. Keep reservation and reconciliation outside the transport. No code automatically tries a second provider.
