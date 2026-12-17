---
created: 2026-12-17
updated: 2026-12-17
---

# Design: Extracting The Code Health Report

## Table of Contents

1. [Goal](#goal)
2. [What The Design Rests On](#what-the-design-rests-on)
3. [Behaviour Change](#behaviour-change)
4. [Behaviour Sequence](#behaviour-sequence)
5. [Topic Files](#topic-files)
6. [Out Of Scope](#out-of-scope)
7. [References](#references)

## Goal

Move obsidian-tyto's scripts/code-health-report, with its whole history, to the root of tyto-code-health-js as the package tyto-code-health, released as bare git tags. Tyto then installs 0.1.0 from GitHub, and its report comes out as it does today.

The package's code moves unchanged, apart from the bin's file name and the three output strings D6 renames. The work is history, configuration, release tooling and docs.

## What The Design Rests On

Each checked 2026-12-17, against obsidian-tyto at eda4293, whose 36ea5c5 took the judge out of the package.

- History: 16 commits before 0966e10 touch scripts/report-page and scripts/report.mjs; 0966e10 is the 17th. A git filter-repo dry run in a scratch clone gives 39 commits: those 16, the 22 from 0966e10 on, and one Tyto merge that touched both sides. Its final tree matches Tyto's scripts/code-health-report byte for byte.
- ESLint: eslint --print-config on a package file shows eslint-plugin-obsidianmd's recommended set alone, but as the plugin applies it to tooling. Its TOOLING_FILES list holds `**/scripts/**` (dist/lib/index.js lines 323-330), which leaves out the rules for code running in Obsidian and adds Node's globals.
- At a repo root, outside any scripts folder, the same set reports 57 warnings on this code: obsidianmd/no-nodejs-modules 27, no-undef 22, obsidianmd/prefer-window-timers 3, obsidianmd/prefer-active-doc 5. [3-package-and-gate.md](3-package-and-gate.md) says how the config restores Tyto's view; the built config matches Tyto's effective rules and globals on a runner file, a page file and a test file.
- Tool paths: runner/tool-paths.mjs lines 14-17 resolve fallow from the package's own install, and ESLint and Vitest from the repo root.
- Bun 1.3.13, a real install of a private package from a git tag: it installed, and its prepare and postinstall scripts were blocked ("Blocked 2 postinstalls"). No build script ran. The files field was ignored: tests/ came along.
- Tests: under Vitest's default node environment, 8 tests in details-pane and status-line fail with "document is not defined". Under happy-dom, as Tyto runs them, all 281 tests in 30 files pass.
- Bundle: two builds of report-page/page/main.mjs with the same Bun are identical. The build does not depend on its folder: a build elsewhere matched byte for byte, with no absolute paths.
- This repo's staged .gitignore ignores dist (line 93), which would leave dist/page.js out of every tag.

## Behaviour Change

| Concern                                | Today                                                   | New                                                                  |
| -------------------------------------- | ------------------------------------------------------- | -------------------------------------------------------------------- |
| Where the code lives                   | obsidian-tyto scripts/code-health-report, a workspace   | this repo's root                                                     |
| Package and bin                        | code-health-report, bin/code-health-report.mjs          | tyto-code-health, bin/tyto-code-health.mjs                           |
| Tyto's dependency                      | "code-health-report": "workspace:*"                     | "tyto-code-health": "github:iparips/tyto-code-health-js#0.1.0"       |
| Page bundle                            | gitignored, built by every bun run report               | committed; the gate fails when it differs from a fresh build         |
| CoverageGate (tyto-code-health) import | code-health-report/coverage-gate                        | tyto-code-health/coverage-gate                                       |
| Checks on this code                    | Tyto's bun run verify: Vitest, ESLint, prettier         | this repo's bun run verify: the same three plus the bundle check; CI |
| Release                                | none                                                    | version:minor, bare tag, notes session, gh release create            |
| History                                | in Tyto                                                 | 39 filtered Tyto commits, then this repo's own                       |
| Name in its output                     | "by code-health-report", "reinstall code-health-report" | "by tyto-code-health", "reinstall tyto-code-health" (D6)             |
| Tyto's report output                   | priorities.md, summary.txt, index.html                  | the same, apart from dates, timings and the D6 line                  |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Dev as Maintainer [Developer]
    participant Tyto as bun run report [obsidian-tyto]
    participant Bump as version-bump.mjs [tyto-code-health-js]
    participant Git as git [tyto-code-health-js Checkout]
    participant Claude as claude [Claude Code]
    participant Hub as GitHub [tyto-code-health-js]
    participant Bun as bun install [Consumer Repo]

    alt "Today"
        Dev->>Tyto: bun run report
        Tyto->>Tyto: bun build dist/page.js
        Note over Tyto: a workspace package, its bundle rebuilt on every run
        Tyto->>Tyto: bun scripts/code-health-report/bin/code-health-report.mjs
    else "Proposed"
        rect rgba(46, 160, 67, 0.35)
        Dev->>Git: bun run verify
        Note over Git: tests, lint, format, then dist/page.js against a fresh build
        Dev->>Bump: bun run version:minor
        Bump->>Hub: gh release list
        Hub-->>Bump: tag names
        Bump->>Git: commit package.json, tag 0.1.0
        alt "First release"
            Note over Bump: no released tag and no earlier tag
            Bump->>Claude: claude prompt for a first release
        else "Later release"
            Bump->>Claude: claude prompt for the range since the last released tag
        end
        Claude-->>Dev: docs/release-notes/0.1.0.md
        Dev->>Git: commit the notes
        Dev->>Hub: git push origin main --tags
        Dev->>Hub: gh release create 0.1.0 --notes-file
        Bun->>Hub: fetch github:iparips/tyto-code-health-js#0.1.0
        Hub-->>Bun: the tagged tree, dist/page.js included
        Note over Bun: no lifecycle script runs, and private true still installs
        end
    end
```

Green: calls the change adds.

## Topic Files

- [3-package-and-gate.md](3-package-and-gate.md) - package.json, the gate's configs, .gitignore, CI, README, AGENTS.md
- [4-release.md](4-release.md) - version-bump.mjs, the notes prompt, docs/releasing.md
- [5-tyto.md](5-tyto.md) - every change in obsidian-tyto, with replacement text
- [6-unit-tests.md](6-unit-tests.md) - the existing suite, the D6 cases, and why version-bump.mjs gains no test
- [7-tasks.md](7-tasks.md) - the build order, the history join first
- [8-decisions.md](8-decisions.md) - D6, and the assumptions

## Out Of Scope

- Tyto's own version-bump.mjs and its first-release wording: only this repo's copy changes.
- The code-health-report artefact name in Tyto's .github/workflows/build.yml line 153, and the line naming it in Tyto's report doc: it names a CI download, not the package.
- A .gitattributes export-ignore to keep tests out of a consumer's install.
- Running the report on this repo's own code.

## References

- [Requirements](../1-requirements/1-requirements.md), [acceptance criteria](../1-requirements/2-acceptance-criteria.md), [requirements decisions](../1-requirements/decisions/1-index.md)
- obsidian-tyto scripts/code-health-report/package.json lines 1-47 - name, bin, exports, scripts
- obsidian-tyto eslint.config.mjs line 65, .gitignore line 24, package.json lines 7-9, 25 and 38
- obsidian-tyto node_modules/eslint-plugin-obsidianmd/dist/lib/index.js lines 283-330 and 580-588 - the runtime rules and the tooling exemption
- obsidian-tyto vite.config.mts lines 13-17 - the test include, happy-dom and timeouts
- obsidian-tyto version-bump.mjs lines 29-42, 73-90 and 105; docs/developer/2-releasing.md
- tyto-code-health-js .gitignore line 93
