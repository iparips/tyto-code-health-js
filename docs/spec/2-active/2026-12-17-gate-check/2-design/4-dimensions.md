---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment Design: The Dimensions

Seven dimensions, in the order the requirements list them and the output shows them. Each row has a setting id, the repo's value, the recommended value, a comparison and, where absent or looser, a recommendation.

## Table of Contents

1. [The Comparisons](#the-comparisons)
2. [The Settings](#the-settings)
3. [How Each Row Is Judged](#how-each-row-is-judged)
4. [Recommendations](#recommendations)
5. [The gates Setting](#the-gates-setting)
6. [Reading The Workflows](#reading-the-workflows)

## The Comparisons

matches, stricter, looser, differs, absent, left out. Only ESLint rows read stricter or differs. Every absent or looser row carries a recommendation; the others carry none.

## The Settings

| Dimension, id              | Setting ids                                                                                      | Read from                              |
| -------------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------- |
| Dependencies, dependencies | eslint, typescript-eslint, coverage-provider, fallow, fallow-type-aware                          | the repo's devDependencies             |
| Scripts, scripts           | typecheck, test:coverage, lint, lint:fallow, build, verify, and verify-runs-<gate> for each gate | the repo's scripts                     |
| ESLint, eslint             | any rule id                                                                                      | [3-eslint-rules.md](3-eslint-rules.md) |
| Coverage, coverage         | coverage-gate                                                                                    | the files test:coverage runs           |
| Config files, config-files | fallow-config, report-config                                                                     | the repo root                          |
| Bun, bun                   | package-manager                                                                                  | packageManager                         |
| CI, ci                     | <gate>-step for each gate, setup-bun-from-pin, report-step                                       | .github/workflows/*.yml and *.yaml     |

The gates are typecheck, test:coverage, lint, lint:fallow and build, GATE_SCRIPTS in gates-setting.mjs. Format is no gate: docs/quality-gates.md says it checks nothing.

## How Each Row Is Judged

Dependencies

- eslint, typescript-eslint: present in devDependencies matches, else absent. A package in dependencies alone reads absent, as the requirements say.
- coverage-provider: @vitest/coverage-v8 or @vitest/coverage-istanbul present matches.
- fallow, fallow-type-aware: the version string equal to the fallow this package's package.json depends on, 3.57.0 at 0.1.0, matches. Any other version reads looser, since the gate and the report then run different fallows. Missing reads absent.

Scripts

- Each named script present matches, its command shown beside the docs/quality-gates.md one.
- verify-runs-<gate>: verify's command holds `bun run <gate>` followed by the end, a space, `&`, `;`, `|` or `)`. So `bun run lint:fallow` does not count as running lint.

Coverage

- coverage-gate matches when a file test:coverage names, ending .mjs, .js, .cjs or .ts and present at the root, holds the text CoverageGate.listGaps. The repo cell names that file.

Config files

- fallow-config: .fallowrc.json or .fallowrc.jsonc at the root. report-config: report.config.mjs at the root.

Bun

- package-manager: `bun@` and an exact version, such as bun@1.3.13, matches. `bun@` with a range or tag reads looser. Anything else or nothing reads absent.

CI, over every step of every job of every workflow

- <gate>-step: a step whose run holds the gate's command and no other gate's matches, each command matched as verify-runs-<gate> matches it, so `bun run lint:fallow` holds no lint. The gate only in a step with another gate reads looser. Nowhere reads absent. `bun run verify` counts for no gate.
- setup-bun-from-pin: a step using oven-sh/setup-bun with `bun-version-file: package.json` matches; setup-bun configured otherwise reads looser.
- report-step: a step whose run holds `bun run report` or `tyto-code-health`.

## Recommendations

Each check class writes its own, from the text of docs/quality-gates.md. Two examples:

- `Add a step running bun run lint to the build job, as samples/build.yml does.`
- `Pin fallow at 3.57.0 in devDependencies, the version tyto-code-health runs.`

A dimension whose rows are all absent, or which has no rows, recommends its adoption step instead of one line per row. A bare repo then reads as the Adopting It list: `Copy samples/build.yml to .github/workflows/build.yml.`

## The gates Setting

`gates` maps a key to a reason. A key is a dimension id, or `<dimension id>/<setting id>`, split at the first slash, since rule ids hold slashes.

- GatesSetting.findProblems (assessment, new) checks a plain object, each key a dimension, or a dimension and one of its setting ids, and each reason a non-empty string. An eslint key accepts any non-empty rule id: the rule list needs ESLint loaded, and ReportConfig.findProblems (runner) is synchronous and runs before every report.
- GatesSetting.markLeftOut (assessment, new) turns every row a key covers to left out with the reason, and drops its recommendation. A dimension key marks the dimension itself left out.
- An eslint key that matched no row adds a note to the ESLint dimension: `gates names eslint/no-restricted-import, which the recommended config does not set.`

The problems:

```text
gates must be an object of dimension or setting to reason
unknown gates key builds; a key is a dimension, dependencies, scripts, eslint, coverage, config-files, bun or ci, or dimension/setting
gates ci needs a reason, as a non-empty string
```

## Reading The Workflows

RepoFacts.read (assessment, new) parses each workflow with the yaml package, ISC-licensed with no dependencies of its own, added to dependencies at ^2.9.1. It keeps `{ run, uses, with }` for each step of each job. A file that fails to parse adds a note naming it and the parser's first line, and contributes no steps.

A line scan, the alternative, can find `bun run lint` but not which step holds it. A `run: |` block spans lines, and the CI rows judge steps: deleting the Lint step must show lint-step absent, while lint:fallow's step still matches. The cost is one small runtime dependency for every consumer.
