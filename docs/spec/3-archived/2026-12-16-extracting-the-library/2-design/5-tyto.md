---
created: 2026-12-17
updated: 2026-12-17
---

# Moving Tyto Onto The Package

Paths are obsidian-tyto's, line numbers as of eda4293. Work on main, as Tyto's AGENTS.md § Branching says, and push nothing.

## Code And Config

| File                             | Change                                                                                                      |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| scripts/code-health-report/      | git rm -r                                                                                                   |
| package.json lines 7-9           | the workspaces entry deleted                                                                                |
| package.json line 38             | the code-health-report line goes; bun add -d github:iparips/tyto-code-health-js#0.1.0 adds tyto-code-health |
| package.json line 25             | "report": "bun node_modules/tyto-code-health/bin/tyto-code-health.mjs"                                      |
| package.json line 26             | unchanged: report:branch calls report                                                                       |
| bun.lock                         | rewritten by bun add                                                                                        |
| scripts/coverage-gate.mjs line 4 | import { CoverageGate } from 'tyto-code-health/coverage-gate'                                               |
| eslint.config.mjs line 65        | 'scripts/code-health-report/dist/' deleted                                                                  |
| .gitignore line 24               | scripts/code-health-report/dist/ deleted; the comment on line 22 still covers reports/ and .fallow/         |

What stays:

- report runs the bin by path under plain bun, as today, so the runtime that writes the report does not change. bun run with a bare tyto-code-health would follow the bin's node shebang. The path holds under the hoisted linker and the isolated one alike, since a direct dependency always sits at node_modules/tyto-code-health.
- bunfig.toml keeps the hoisted linker. It came with the workspace, but taking it out changes node_modules for every other dependency.
- vite.config.mts keeps scripts/**/tests/*.test.mjs, for Tyto's own script tests.
- fallow and fallow-type-aware stay in Tyto's devDependencies at 3.57.0, the package's pin, so the hoisted install holds one copy, as today.
- tsconfig.json includes src only, and .fallowrc.jsonc ignores scripts/**, so neither sees the new import.

## docs/developer/3-code-health-report.md

| Line          | New text                                                                                                                                                                                                                                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3             | bun run report runs the code health report, the tyto-code-health package, over Tyto. Its [README](https://github.com/iparips/tyto-code-health-js#readme) says what the report runs, what it writes and how to read the page. This page holds what is Tyto's: how it runs here, and the settings it runs with. |
| 21            | - It runs the installed package's bin under Bun, writing reports/, which git ignores. The page's script comes built in the package.                                                                                                                                                                           |
| 25            | - The report's own tests run in its own repo, tyto-code-health-js.                                                                                                                                                                                                                                            |
| 26            | - bun run report --doctor checks Tyto's setup without running anything.                                                                                                                                                                                                                                       |
| new, after 26 | - package.json pins a release tag, github:iparips/tyto-code-health-js#0.1.0. To take a later release, change the tag and run bun install.                                                                                                                                                                     |
| 41            | the last sentence ends "and ignores scripts/." in place of "and ignores scripts/, which holds the package."                                                                                                                                                                                                   |

Line 54, the code-health-report artefact, stays: it names the CI download.

Tyto's archived specs, CONTRIBUTING.md line 44 and .github/workflows/build.yml stay as written.

## Before Any Of It

Run bun run report on Tyto as it stands, and keep reports/priorities.md and reports/summary.txt outside both repos. The acceptance criteria compare against them.
