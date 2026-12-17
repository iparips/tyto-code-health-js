# The Recommended Quality Gates

The report ranks what to fix; the gates stop a change that makes things worse. This is obsidian-tyto's setup: every check with a pass or fail fails the build, and the report runs beside the build without blocking it.

## Adopting It

1. Run `tyto-code-health --assess-settings`, and read settings-assessment.md in the output folder. Its recommendations are the steps below that the repo has not taken yet.
2. Adopt the recommended ESLint config first, per [eslint-config.md](eslint-config.md).
3. Add fallow and fallow-type-aware as dev dependencies, at the version this package depends on. The repo then has its own `fallow` bin, and the gate and the report run the same fallow.
4. Copy samples/.fallowrc.jsonc to the repo root, and samples/coverage-gate.mjs to scripts/coverage-gate.mjs.
5. Add the scripts below to package.json.
6. Pin Bun in package.json's packageManager, as `"packageManager": "bun@1.3.13"`.
7. Copy samples/build.yml to .github/workflows/build.yml, and add the repo's release steps to its build job.
8. Run `bun run verify`. Fix what it reports rather than loosening a rule: a gate is only worth what it refuses.

## Assessing A Repo

`tyto-code-health --assess-settings` checks each gate is wired, and never runs one. A wired gate can still fail: run `bun run verify` for that.

Each setting reads as one of these.

| Comparison | Meaning                                                                               |
| ---------- | ------------------------------------------------------------------------------------- |
| matches    | the repo sets what samples/ and this page recommend                                   |
| stricter   | an ESLint limit set lower, or a rule on that the sample turns off                     |
| looser     | an ESLint rule off, down to warn or set higher; anything else weaker than recommended |
| differs    | an ESLint option that is neither, such as the package-boundary regex                  |
| absent     | missing                                                                               |
| left out   | missing on purpose, with the reason recorded in report.config.mjs                     |

A repo records what it leaves out in report.config.mjs, as `gates: { ci: 'built on GitLab', 'eslint/no-restricted-imports': 'no src packages' }`. The keys are the dimensions dependencies, scripts, eslint, coverage, config-files, bun and ci, or a dimension and one of the settings settings-assessment.md names in it.

The ESLint rows compare what ESLint resolves, not the config files: one source .ts file, one .tsx file and one test file of the repo's, each beside what samples/eslint.config.mjs sets for a file of that kind. The repo's own ESLint resolves both sides.

## The Scripts

```json
{
  "typecheck": "tsc --noEmit",
  "test:coverage": "vitest run --coverage --no-watch && bun scripts/coverage-gate.mjs",
  "lint": "eslint . --max-warnings 0",
  "lint:fallow": "fallow --skip dupes --coverage coverage/coverage-final.json --quiet && fallow dupes --fail-on-issues --quiet && fallow security --fail-on-issues --quiet",
  "format": "prettier --write . --log-level warn",
  "build": "<the repo's bundle command, and nothing else>",
  "verify": "bun run typecheck && bun run test:coverage && bun run lint && bun run lint:fallow && bun run format && bun run build",
  "report": "bun node_modules/tyto-code-health/bin/tyto-code-health.mjs"
}
```

`verify` is the one command a person or an agent runs before pushing. `build` only bundles, so CI can run each check as its own step and still call the same scripts.

## What Each Gate Fails On

| Script        | Fails on                                                                                        |
| ------------- | ----------------------------------------------------------------------------------------------- |
| typecheck     | any TypeScript error                                                                            |
| test:coverage | a failing test; a function no test runs; a file under 80 percent of lines                       |
| lint          | any ESLint error or warning                                                                     |
| lint:fallow   | an error-severity fallow finding, such as an unused export; any duplication or security finding |
| format        | nothing: it rewrites files, so it stays out of CI                                               |

- The coverage gate calls CoverageGate.listGaps (tyto-code-health), the code the page uses. A gap the gate fails on is one the page lists, and the reverse.
- fallow's warn-severity findings, such as a private type leak, print without failing. Its `--coverage` flag turns the CRAP estimate into a measured score, which is why lint:fallow runs after test:coverage.
- samples/.fallowrc.jsonc sets fallow's function-size limit past any function's length, since ESLint owns length and knows a describe block from a function. It reports findings only under src, so root configs feed the module graph without being flagged.

## The CI Layout

samples/build.yml runs two jobs: build, the gates, and report, the code health report.

The build job

- Runs one step per check, so a red run names the failed check in the job list rather than in the log.
- Leaves format out. `prettier --write` passes whatever it finds, so it checks nothing in CI. Add a `prettier --check .` step to gate formatting.
- Installs Bun from package.json's packageManager. Every run then bundles with the same Bun: a different Bun can emit a different bundle, and a directory that rebuilds a release from source reads that as an asset changed after building.

The report job

- Checks out full history, which the churn windows and hotspots count back through.
- Reports on the branch's changes on a pull request, with `--base origin/main`, and on the whole repo on a push.
- Puts priorities.md on the run's summary page, and uploads reports/ as an artifact.
- Skips a draft pull request, and runs again on ready_for_review.
- Fails only when a tool fails, never on findings. Leave it out of a ruleset's required checks; require build.

## What It Costs

- The build job's steps repeat verify's list, so a check added to one must be added to the other.
- A pinned Bun moves only when someone raises it. Raise it on purpose, and rebuild in the same commit.
- A repo adopting the gates late meets every existing finding at once. open-or-create-file-obsidian-plugin's first run listed 7 fallow errors and 50 coverage gaps, mostly untested files.
