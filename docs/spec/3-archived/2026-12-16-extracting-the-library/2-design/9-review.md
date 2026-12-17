---
created: 2026-12-17
updated: 2026-12-17
---

# Review: Design

## Design Review

2026-12-17. The reviewer's verdict was not ready; with every finding fixed, the design is ready to build.

### Des-1: Counts predate a new Tyto commit, and the assumption against it is already false [fixed]

obsidian-tyto 354d9d1 changed the package after the counts were taken: filter-repo now gives 38 commits, the suite 40 files and 384 tests, the package 102 .mjs files. 8-decisions.md assumed no such commit.

Fixed: 2-design.md, 5-tyto.md, 6-unit-tests.md and 7-tasks.md give 354d9d1 and the new counts; the assumption is gone, as step 1 already recounts.

### Des-2: README replacement text misses a Tyto-only line and the new ToC entry [fixed]

README.md line 134 names Tyto's Build issue workflow, and the README's Table of Contents would not list the new first section.

Fixed: 3-package-and-gate.md § README.md rewords line 134's opening and adds Installing It to the ToC.

### Des-3: Renaming after the first install leaves the old name in bun.lock [fixed]

With Bun 1.3.13, bun install, frozen or not, keeps "name": "code-health-report" in bun.lock after package.json is renamed, so step 3's grep claim fails.

Fixed: step 2 sets package.json's name before its first install; step 3 keeps the bin, the bin's comment and D6.

### Des-4: Step 2's gate reformats spec files without saying what happens to them [fixed]

bun run verify runs prettier --write, and Prettier with Tyto's .prettierrc flags eight spec files.

Fixed: 7-tasks.md step 2 commits the reformatted spec files with that step, as Tyto formats its own specs.

### Des-5: The doctor's fallow fix is quoted without its suffix [fixed]

ToolChecks.checkTool (tyto-code-health) appends " in report.config.mjs" (runner/tool-checks.mjs line 51), so the fix reads "reinstall tyto-code-health in report.config.mjs".

Fixed: D6's problem statement and the new case in 6-unit-tests.md quote the full string. The reviewer would have parked the odd wording; it is unchanged code, outside the requirements' scope, so no decision was raised.

### Des-6: Requirements assumptions already checked are still listed [fixed]

decisions/1-index.md kept both Bun assumptions, marked confirmed, and the claim that the package imports nothing from Tyto, which the reviewer checked: every non-relative import is minimatch, node:* or vitest.

Fixed: all three removed; the github: tarball path stays as an assumption in 8-decisions.md.

### Des-7: The design's assumptions miss the Linux bundle and keep a checkable one [fixed]

The CI bundle check rests on Bun bundling the same on Linux as on macOS, which no one checked. The ubuntu Node assumption is settled by Tyto's build.yml, which runs these tests on ubuntu-latest without setup-node.

Fixed: 8-decisions.md swaps the Node assumption for the Linux bundle one, with its fallback.

### Des-8: index.md omits three requirements decision files [fixed]

index.md listed only decisions/1-index.md.

Fixed: 2-release.md, 3-naming.md and 4-scope-and-gate.md are linked.

### Des-9: Text-generation and naming breaches [fixed]

Two sentences over 35 words, misaligned tables in three files, backticks in a table, ReportDoctor, renderSetupLines and CoverageGate without class or system, and three files with six or more h2s and no ToC.

Fixed: sentences split, tables realigned, backticks dropped, names qualified, ToCs added.

### Des-10: Three references are off [fixed]

The eslint-missing case starts at report-doctor.test.mjs line 173, not near 179. Tyto's package.json is 47 lines, not 45. Tyto's dist/page.js now equals a fresh build, so "stale" was wrong.

Fixed: all three corrected; the stale claim gives way to the reviewer's finding that the bundle does not depend on its folder.
