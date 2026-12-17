---
created: 2026-12-17
updated: 2026-12-17
---

# Test Coverage: Gates And Output

## GatesSetting (assessment, new)

### findProblems

```text
findProblems(value)
  [y] not a plain object -> the must-be-an-object problem alone
  [y] dimension, dimension/setting, eslint/<rule with a slash> -> no problems
  [y] unknown dimension -> unknown-key problem listing the dimensions
  [y] setting the dimension lacks -> unknown-key problem
  [y] eslint/ with no rule id -> unknown-key problem
  [y] empty reason -> needs-a-reason problem
```

### markLeftOut

```text
markLeftOut(dimensions, gates)
  [y] no gates -> unchanged
  [y] dimension key -> leftOut set, every row left out
  [y] setting key -> those rows left out, no recommendation
  [y] eslint key matching no row -> a note
  [y] ESLint dimension with no rows -> no note
  [n] eslint key with the ESLint dimension itself left out -> no note
```

- gates-setting.test.mjs: eleven tests; the no-rows test was added in review.

Gaps: the left-out ESLint dimension skipping its note has no test. A left-out dimension shows no notes, so a wrong note there would not reach the file.

## AssessmentRow (assessment, new)

### build, buildDimension, buildLeftOut

```text
  [i] build, buildDimension -> through every check class's tests
  [y] buildLeftOut -> 'left out: <reason>', no recommendation
```

Gaps: none.

## SettingsAssessor (assessment, new)

### assess

```text
assess({ root, packageDir, settings })
  [y] seven dimensions in order, gates applied, the package's version
```

Gaps: none.

## AssessmentMarkdown (assessment, new)

### render, renderCounts

```text
render(assessment)
  [y] looser row -> its recommendation, prefixed with the title
  [y] every row absent -> the adoption step alone
  [y] nothing to recommend -> Nothing to change.
  [y] left-out dimension -> Left out: <reason>., no table
  [y] pipe in a cell -> escaped
  [y] ESLint kindFiles -> an h3 per kind naming its file
  [y] notes -> above the tables
  [n] newline in a cell -> a space
renderCounts(assessment, file)
  [y] only the comparisons that occur
  [y] left out -> the reason
  [y] no rows -> no settings assessed
  [y] ends with Written to and the path
```

- assessment-markdown.test.mjs: eleven tests; the no-settings-assessed test was added in review.

Gaps: the newline replacement in escapeCell has no test; samples/build.yml's steps hold no multi-line run, so the CI tests do not reach it.
