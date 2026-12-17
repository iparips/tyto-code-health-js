---
created: 2026-12-17
updated: 2026-12-17
---

# Design Prompt: Gate Assessment

Starts the design session in /Users/ilya/Code/tyto-code-health-js. Run it with new-agent-tab.

```text
Design the spec in docs/spec/2-active/2026-12-17-gate-check, in the repo at /Users/ilya/Code/tyto-code-health-js. This is design only: write no production code, and change nothing outside the spec folder.

Read, in order: index.md, 1-requirements/1-requirements.md, 1-requirements/2-acceptance-criteria.md, 1-requirements/decisions/1-index.md and the four decision files, then 1-requirements/3-review.md. D1 to D8 are settled: design them, do not reopen them.

The change: a new flag, tyto-code-health --assess-settings, assesses a TypeScript repo against the recommended quality gates, dimension by dimension, each setting beside the recommended one. It writes the full assessment to settings-assessment.md in outDir, prints a count per dimension and the file's path, and always exits 0. report.config.mjs gains a gates setting recording what a repo leaves out on purpose.

Load the sdd skill and run its Write Design workflow, which ends with the design review and the build handover. This repo's conventions are in CLAUDE.md and AGENTS.md; the gate is bun run verify. Of design-format.md, drop Logging: the bin prints to stdout and logs nothing.

Verify before trusting, all read 2026-12-17:
- ReportConfig.findProblems (runner) rejects an unknown key, runner/report-config.mjs line 67, and the bin exits on any config problem, bin/tyto-code-health.mjs line 36.
- RunArguments (runner) knows only --doctor and --base, runner/run-arguments.mjs lines 1 and 19.
- The requirements reviewer ran ESLint.calculateConfigForFile (ESLint) under ESLint 9.39.5 and 10.16.0, in about a second.

The decision with teeth is D7: every rule ESLint resolves from samples/eslint.config.mjs, beside the repo's. The sample cannot load from node_modules as it stands: it reads the src folder beside itself (line 11) and imports test-files.mjs from its own folder. The design must say how the recommended side is resolved against the repo's own files, and from which ESLint install.

Secondary: reading GitHub Actions workflows needs a YAML reader this package does not have; weigh a dependency against reading the steps another way. Then the docs section in docs/quality-gates.md and the README.

Plan the unit tests against runner/tests/report-doctor.test.mjs, report-config.test.mjs, run-arguments.test.mjs and setup-facts.test.mjs.

If the spec is wrong, report it and fix the spec rather than designing around it.
```
