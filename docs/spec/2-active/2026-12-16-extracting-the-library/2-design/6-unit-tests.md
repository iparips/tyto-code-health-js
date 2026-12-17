---
created: 2026-12-17
updated: 2026-12-17
---

# Unit Tests

The package's suite moves with it and runs as it ran in Tyto. Only the methods D6 touches gain or change a case.

## The Moved Suite

The 40 files matching `**/tests/*.test.mjs`, 384 tests, run under vitest.config.mjs with happy-dom. Before deleting the package from Tyto, the build runs `bunx vitest run scripts/code-health-report` there and records the count; this repo's bun run test must match it. A lower count means the include missed a file, and failures under "document is not defined" mean the environment is wrong.

Paths below are this repo's.

## PrioritiesMarkdown.render (tyto-code-health)

Tests in report-page/tests/priorities-markdown.test.mjs.

```text
generated line = "Generated {generatedOn} by tyto-code-health."
```

```text
any report data
  renders the generated line naming tyto-code-health
```

The existing case "renders the generated line naming code-health-report" is renamed and its expected string changed. No other case moves.

## ToolChecks.checkTool (tyto-code-health)

Tests in runner/tests/report-doctor.test.mjs, through ReportDoctor (tyto-code-health), as the file tests every check. Under D6: the fallow entry of the TOOLS table in runner/tool-checks.mjs names tyto-code-health.

```text
tool path null and a step needs it -> fail, "not installed {home}", fix "{fix} in report.config.mjs"
fallow: home "with tyto-code-health", fix "reinstall tyto-code-health"
```

```text
fallow not installed and a fallow step on
  fails naming fallow as not installed with tyto-code-health
  gives the fix "reinstall tyto-code-health in report.config.mjs"
```

A new case: no test covers fallow missing today. It sits in describe('examine'), beside the eslint-missing case at line 173, built with the file's examine helper.

## ToolChecks.checkTypeAware (tyto-code-health)

Tests in runner/tests/report-doctor.test.mjs, under ReportDoctor.renderSetupLines (tyto-code-health).

```text
fallowTypeAware path null -> warn, fix "reinstall tyto-code-health"
```

```text
eslint and fallow-type-aware both missing
  writes one line per warn and fail, each with its fix
```

The existing case keeps its name. Its expected third line reads "Fix: reinstall tyto-code-health."

## version-bump.mjs Gains No Test

Its changes are two deletions, a git add argument, a range default and the prompt's text. The script runs at the top level, with git, gh and claude as side effects, so a unit test would first need it rebuilt as a class with those injected. That is new code the requirements do not ask for. Cutting 0.1.0 runs every changed line: the first-release range, the prompt, and the package.json-only commit, which git show 0.1.0 --stat confirms.
