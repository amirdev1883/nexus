# Engineering handoff

Current branch `feature/phase-9-readiness`. The verified first readiness checkpoint is 74c6fe4. Review the [status](DEVELOPMENT_STATUS.md), [decisions](DECISIONS.md), [tests](TEST_RESULTS.md), [issues](KNOWN_ISSUES.md) and [ledger](TASKS.md) together.

## Current review order

**Review [PR #12](https://github.com/amirdev1883/nexus/pull/12) against main.** The remote main tree at fefb233 after [PR #11](https://github.com/amirdev1883/nexus/pull/11) matches Phase 4 at ad1911c. Earlier stacked reviews landed on parent branches. The Phase 9 branch descends from all eight implementation commits and includes all of Phases 5–9 in one diff against main. No previous PR needs to be reopened or merged again. Check the current remote base and CI before manual review. Deployment is separate.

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
3. Start with the outstanding items in [known issues](KNOWN_ISSUES.md). Add a migration regression for any meaning-changing revision to mastery or rewards. Multi-day extensions now preserve daily evidence. Extend the existing regression when changing credit or spacing. Prioritize pagination for very large histories.
4. Keep external requests disabled until separately configured. A new adapter must pass the cost, usage, permission and response validation suite. Do not assume live provider compatibility.
5. Repeat the [acceptance review](ACCEPTANCE.md) for the intended release. Record real results, remaining limitations and changed data contracts.
