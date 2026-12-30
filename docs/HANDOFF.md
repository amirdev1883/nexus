# Engineering handoff

## Pre-Phase 10 review order

The reviewed baseline is [#13](https://github.com/amirdev1883/nexus/pull/13) at 2d3881a. These reviews are cumulative. After each parent lands, check the next base, diff and checks against main before manual merge. A PR still targeting another development branch can merge into that branch instead of main. Preserve shared history. Check the live PR state before resuming work.

| Review | Branch | Changes | Engineering commits |
| --- | --- | --- | --- |
| [#14](https://github.com/amirdev1883/nexus/pull/14) | audit/remaining-requirements | Baseline audit and Phase 10 design boundary | 20a22e4, 3723658 |
| [#15](https://github.com/amirdev1883/nexus/pull/15) | fix/core-workflows | Planning, restoration controls and smaller reads | 7b34050 |
| [#16](https://github.com/amirdev1883/nexus/pull/16) | fix/learning-workflows | Learning evidence, mentor context and two nullable additions | 32355dc |
| [#17](https://github.com/amirdev1883/nexus/pull/17) | improvement/desktop-experience | Desktop views, scenes and interactions | df48fbb |
| [Final review](https://github.com/amirdev1883/nexus/compare/improvement/desktop-experience...test/comprehensive-acceptance) | test/comprehensive-acceptance | Icon packaging, upgrade and archive checks, assessment paging, submission history and award sources | d99f113, f84ab28, 62f1e52 |

Read the [audit](REQUIREMENTS_AUDIT.md), [test results](TEST_RESULTS.md), [database changes](DATABASE.md), [limits](KNOWN_ISSUES.md) and [owner review](ACCEPTANCE.md). Use the [existing installation runbook](DEPLOYMENT.md) only after review. Keep the original release and its matching backup. Do not deploy a stack branch, run fixtures against owner data, or activate an external provider.

The earlier [#12](https://github.com/amirdev1883/nexus/pull/12) at 7389e02 and the subsequent learning evidence follow-up in #13 are already on main. No older branch needs reopening.

## Historical branch dependencies

| Order | Review | Branch | Application commit |
| --- | --- | --- | --- |
| 1 | [#2](https://github.com/amirdev1883/nexus/pull/2) | fix/phase-0-checkout | e55a4db |
| 2 | [#3](https://github.com/amirdev1883/nexus/pull/3) | feature/phase-1-foundation | 570023b |
| 3 | [#4](https://github.com/amirdev1883/nexus/pull/4) | feature/phase-2-productivity | 5305a1b |
| 4 | [#5](https://github.com/amirdev1883/nexus/pull/5) | feature/phase-3-knowledge | 058e46a |
| 5 | [#6](https://github.com/amirdev1883/nexus/pull/6) | feature/phase-4-revision | ad1911c |
| 6 | [#7](https://github.com/amirdev1883/nexus/pull/7) | feature/phase-5-coaching | 39c3dd4 |
| 7 | [#8](https://github.com/amirdev1883/nexus/pull/8) | feature/phase-6-insights | 555492f |
| 8 | [#9](https://github.com/amirdev1883/nexus/pull/9) | feature/phase-7-modules | 89c3042 |
| 9 | [#10](https://github.com/amirdev1883/nexus/pull/10) | feature/phase-8-experience | 0c2849c |
| 10 | [#12](https://github.com/amirdev1883/nexus/pull/12) | feature/phase-9-readiness | f0f35fd, 7d0b979, 02898d4, 1af7668, bf9dc51 |

## Resume safely

1. Check Git status, branch tips, open PRs and Actions. Never assume the stack has landed. Branch from the latest reviewed work.
2. Reproduce with the temporary test instructions in [the test guide](../tests/README.md). Keep the ordinary owner installation untouched. The test fixture is intentionally incapable of populating a production installation.
3. The 1,000-attempt measurement and first paging pass are complete. If large histories remain slow, profile server aggregation and the saved collection first. Compare old bookmarks, source versions, dated credits, submission scores, corrections and mastery before changing a query. Add a historical upgrade regression for any change to their meaning. Keep [Phase 10](PHASE_10_READINESS.md) design-only until separately authorized.
4. Keep external requests disabled until separately configured. A new adapter must pass the cost, usage, permission and response validation suite. Do not assume live provider compatibility.
5. Repeat the [acceptance review](ACCEPTANCE.md) for the intended release. Record real results, remaining limitations and changed data contracts.
