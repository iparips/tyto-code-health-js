---
created: 2026-12-17
updated: 2026-12-17
---

# Build Prompt: Extracting The Code Health Report

Starts the build in a fresh session. The block is the whole prompt.

```text
Build the spec in docs/spec/3-archived/2026-12-16-extracting-the-library, in the repo at /Users/ilya/Code/tyto-code-health-js. It moves obsidian-tyto's scripts/code-health-report here with its history, as the tyto-code-health package, and then moves obsidian-tyto (/Users/ilya/Code/obsidian-tyto) onto its 0.1.0 tag.

Read up front: index.md, 1-requirements/1-requirements.md, 1-requirements/2-acceptance-criteria.md, then 2-design/2-design.md, 2-design/7-tasks.md and 2-design/8-decisions.md. Read each other design file just before the task step that names it: 3-package-and-gate.md for steps 2 to 5, 6-unit-tests.md for step 3, 4-release.md for step 6, 5-tyto.md for step 8.

Conventions: this repo's AGENTS.md; obsidian-tyto's AGENTS.md for the Tyto commit.

Verify before trusting, as the spec was read on 2026-12-17:
- obsidian-tyto's main is still at 354d9d1, with no newer commit touching scripts/code-health-report, scripts/report-page or scripts/report.mjs. A newer one raises the expected count of 38 filtered commits.
- The Tyto line numbers 5-tyto.md cites: package.json 7-9, 25 and 38, eslint.config.mjs 65, .gitignore 24, scripts/coverage-gate.mjs 4, and the doc lines.
- The three D6 strings sit at report-page/priorities-markdown.mjs line 23 and runner/tool-checks.mjs lines 6 and 69.
- git filter-repo is on PATH before step 1.

Step 7 is the user's: they create the GitHub repo, push and release 0.1.0. Stop there and ask; do not push.

End-to-end, once Tyto is on the tag: compare Tyto's fresh reports/priorities.md and summary.txt with the baseline kept before step 1, and judge every differing line against the allowance in 2-design/7-tasks.md step 8.

Load the sdd skill and run its Build workflow.
```
