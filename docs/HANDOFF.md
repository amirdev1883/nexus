# Engineering handoff

## Learning checkpoint

Review #14 then #15 before the learning changes. Two nullable fields need the [database upgrade procedure](DATABASE.md). Run the historical upgrade and isolated recovery drills with the desktop changes before accepting a release.


## Core refinement checkpoint

Review audit #14 before the dependent core workflow changes. No schema change. Test only in disposable roots. The installed copy remains separate. Continue learning evidence and desktop verification using the [audit](REQUIREMENTS_AUDIT.md).


Current work starts on `audit/remaining-requirements` at reviewed base 2d3881a. PR #13 is merged. See [audit](REQUIREMENTS_AUDIT.md). The verified first readiness checkpoint is 74c6fe4. Review the [status](DEVELOPMENT_STATUS.md), [decisions](DECISIONS.md), [tests](TEST_RESULTS.md), [issues](KNOWN_ISSUES.md) and [ledger](TASKS.md) together.

## Current review order

The previous main at 7389e02 includes [PR #12](https://github.com/amirdev1883/nexus/pull/12) and matches the Phase 9 checkpoint. That follow-up has since merged in [PR #13](https://github.com/amirdev1883/nexus/pull/13). The first follow-up commits cover on-demand documents (a4f1069), combined and offline revision (e9a5be0), dated evidence and coaching (53bceac), study guides and reading briefs (9180c13), subject minutes (1b62de9), component checks (f4ae7fd) and recall eligibility (a65ca89). No previous PR needs to be reopened or merged again. Check the current remote base and CI before manual review. Deployment is separate.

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
3. Start with the outstanding items in [known issues](KNOWN_ISSUES.md). Add a migration regression for any meaning-changing revision to mastery or rewards. Multi-day extensions now preserve daily evidence. Extend the existing regression when changing credit or spacing. For larger histories start with revision/history. Measure the outline against 1,000 synthetic attempts, paginate attempt items separately from aggregate evidence, and preserve access to old bookmarks and exact assessment links. Verify the original payload contract and historical totals under corrections.
4. Keep external requests disabled until separately configured. A new adapter must pass the cost, usage, permission and response validation suite. Do not assume live provider compatibility.
5. Repeat the [acceptance review](ACCEPTANCE.md) for the intended release. Record real results, remaining limitations and changed data contracts.
