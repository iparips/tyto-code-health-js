---
created: 2026-12-16
updated: 2026-12-16
---

# Design Prompt: Extracting The Code Health Report

Starts the design session in /Users/ilya/Code/tyto-code-health-js. Run it with new-agent-tab.

```text
Design the spec in docs/spec/3-archived/2026-12-16-extracting-the-library, in the repo at /Users/ilya/Code/tyto-code-health-js. This is design only: write no production code, and change nothing in this repo or in /Users/ilya/Code/obsidian-tyto outside the spec folder.

Read, in order: index.md, 1-requirements/1-requirements.md, 1-requirements/2-acceptance-criteria.md, 1-requirements/decisions/1-index.md and the three decision files, then 1-requirements/3-review.md. D1 to D5 are settled: design them, do not reopen them.

The change: obsidian-tyto's workspace package scripts/code-health-report moves into this repo with its whole history, becomes the tyto-code-health package installed from a git tag, gains Tyto's versioning and release flow, and Tyto moves onto the 0.1.0 tag with its report unchanged.

Load the sdd skill and run its Write Design workflow, which ends with the design review and the build handover. This repo's conventions are in AGENTS.md; it has no code yet. Of design-format.md, drop Logging and New interfaces: the code moves unchanged and adds no class. Keep the behaviour sequence for the release flow, from bump to a consumer's install.

Verify before trusting, all read 2026-12-16 in obsidian-tyto:
- The package became a folder at 0966e10, with 17 earlier commits under scripts/report-page and scripts/report.mjs.
- Only eslint-plugin-obsidianmd's recommended set lints the package (eslint.config.mjs lines 146-180).
- fallow resolves from the package's own install, ESLint and Vitest from the repo root (runner/tool-paths.mjs lines 14-17).
- The two Bun assumptions in decisions/1-index.md: a git install runs no build script, and private: true still installs. The reviewer could not test them; settle both with a real install before the design depends on them.

The decision with teeth is D2: the whole history moves. This repo will already hold the spec commit, so the design must say how the filtered Tyto history and this repo's own commits join, and in what order the build runs it.

Secondary: version-bump.mjs and the releasing doc, adapted per the requirements; the release notes prompt reworded.

Plan the unit tests against the package's existing tests, scripts/code-health-report/**/tests/*.test.mjs, and against any test version-bump.mjs gains for the changed steps.

If the spec is wrong, report it and fix the spec rather than designing around it.
```
