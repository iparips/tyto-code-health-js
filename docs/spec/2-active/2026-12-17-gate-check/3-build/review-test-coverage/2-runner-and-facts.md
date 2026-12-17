---
created: 2026-12-17
updated: 2026-12-17
---

# Test Coverage: Runner And Repo Facts

## RunArguments (runner)

### parse, readOne, checkAssessAlone

```text
parse(argv)
  [y] start with assessSettings false
  [y] '--assess-settings' -> assessSettings true
  [y] assessSettings and doctor -> 'takes no other argument'
  [y] assessSettings and baseRevision -> 'takes no other argument'
  [y] assessSettings and a bare --base -> only the missing-revision problem
  [y] unknown argument -> names all three arguments
```

- run-arguments.test.mjs: the four new parse tests, and the five whole-object tests gaining assessSettings false.

Gaps: none.

## ReportConfig (runner)

### findProblems, gates

```text
CHECKS.gates(value) -> GatesSetting.findProblems(value)
  [y] valid map -> no problems
  [y] unknown key -> GatesSetting's problem
  [y] unknown setting -> the list ends in gates
```

- report-config.test.mjs: the two new tests and the changed unknown-setting test.

Gaps: none.

## The Bin

### assessSettings

```text
assessSettings(raw)
  [n] applyDefaults, assess, mkdir outDir, write the file, print counts, exit 0
```

Gaps: no unit test, by the design's plan; the handoff's end-to-end run covers it.

## RepoFacts (assessment, new)

### read

```text
read(root, packageDir)
  [y] package.json missing -> null
  [y] package.json unparseable -> null
  [y] fallow config present -> its name; report.config.mjs present -> true
  [y] none present -> null, false
  [y] test:coverage names a present script calling listGaps -> callsListGaps true
  [y] test:coverage names a missing file -> no coverage script
  [y] workflows folder missing -> []
  [y] workflow parses -> every step of every job as { run, uses, with }
  [y] workflow fails to parse -> its problem's first line, no steps
```

- repo-facts.test.mjs: seven tests; the config-files-present test was added in review.

Gaps: none.
