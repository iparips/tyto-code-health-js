---
created: 2026-12-17
updated: 2026-12-17
---

# Test Coverage: Check Classes

## PackageJsonChecks (assessment, new)

### examineDependencies, examineBun

```text
examineDependencies(facts)
  [y] eslint, typescript-eslint in devDependencies -> matches, else absent
  [y] a package in dependencies alone -> absent
  [y] coverage-v8 or coverage-istanbul -> matches
  [y] fallow at the package's version -> matches; another -> looser
  [i] fallow missing -> absent, through the no-package.json test
examineBun(facts)
  [y] bun@ and an exact version -> matches
  [y] bun@ and a tag -> looser
  [y] anything else -> absent
```

- package-json-checks.test.mjs: eight tests.

Gaps: none.

## ScriptChecks (assessment, new)

### examineScripts, examineCoverage, runsGate

```text
examineScripts(facts)
  [y] each named script present -> matches, else absent with the docs' command
  [y] verify runs bun run <gate> -> matches
  [y] bun run lint:fallow does not count as lint
  [y] RECOMMENDED_SCRIPTS equal to docs/quality-gates.md
examineCoverage(facts)
  [y] a coverage script calling listGaps -> matches, naming it
  [y] none -> absent
```

- script-checks.test.mjs: six tests.

Gaps: none.

## ConfigFileChecks (assessment, new)

### examine

```text
examine(facts)
  [y] fallow config and report.config.mjs present -> matches, naming the file
  [y] neither -> absent
```

- config-file-checks.test.mjs: two tests.

Gaps: none.

## CiChecks (assessment, new)

### examine

```text
examine(facts)
  [y] samples/build.yml -> every row matches
  [y] a gate in no step -> absent, recommending a step
  [y] a gate only in a step with another gate -> looser
  [y] only bun run verify -> every gate step absent
  [y] setup-bun pinned in any step -> matches, showing the pinned step
  [y] setup-bun unpinned -> looser
  [y] no workflows -> every row absent
  [i] report step found -> matches, through samples/build.yml
  [y] a workflow with a problem -> a note naming the file
```

- ci-checks.test.mjs: eight tests; the pinned-step cell test was added in review.

Gaps: none.
