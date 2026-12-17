---
created: 2026-12-17
updated: 2026-12-17
---

# Build Prompt: Gate Assessment

Starts the build session in /Users/ilya/Code/tyto-code-health-js. Run it with new-agent-tab.

```text
Build the spec in docs/spec/2-active/2026-12-17-gate-check, in the repo at /Users/ilya/Code/tyto-code-health-js: tyto-code-health --assess-settings and the gates setting in report.config.mjs.

Read up front: index.md, 1-requirements/1-requirements.md, 2-design/2-design.md, 2-design/10-tasks.md and 2-design/11-decisions.md. Then read each design file and unit-tests file as the commit in 10-tasks.md that needs it comes up: 3-eslint-rules.md and 8-interfaces-eslint-rules.md at step 5, 9-docs.md at the steps that change a doc.

This repo's conventions are in AGENTS.md; the gate is bun run verify.

Verify before trusting, all read 2026-12-17:
- The assessment branch goes after bin/tyto-code-health.mjs line 36, the config-problem exit, and before line 37.
- runner/tests/run-arguments.test.mjs compares whole parsed objects at lines 6, 10, 18, 32 and 40, and the unknown-argument text at line 48.
- samples/eslint.config.mjs line 11 reads `${import.meta.dirname}/src`. Keep the parentheses in the replacement: Prettier keeps them only while the chain follows.

End to end, once step 7 is in: copy the samples into a scratch TypeScript repo with a src folder, per docs/quality-gates.md, install the package from this checkout, and run tyto-code-health --assess-settings. Every row should match. Then raise max-lines to 200 and check the source .ts row reads looser. Delete the scratch repo afterwards.

Load the sdd skill and run its Build workflow.
```
