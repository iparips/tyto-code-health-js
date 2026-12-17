---
created: 2026-12-17
updated: 2026-12-17
---

# Unit Tests: Gates And Output

## GatesSetting

### findProblems

Tests land in assessment/tests/gates-setting.test.mjs.

```text
not a plain object -> ['gates must be an object of dimension or setting to reason']
each key: a DIMENSIONS id, or id/setting split at the first slash with setting in its list, or eslint/<non-empty>
each reason: a non-empty string
```

```text
an empty object
  returns no problems
an array
  returns the must-be-an-object problem alone
a dimension key, a dimension/setting key and an eslint rule key holding a slash
  returns no problems
a key naming no dimension
  returns the unknown-key problem listing the dimensions
scripts/format, a setting the dimension does not have
  returns the unknown-key problem
eslint/ with no rule id
  returns the unknown-key problem
an empty reason
  returns the needs-a-reason problem naming the key
```

### markLeftOut

Same test file. Dimensions are built as plain objects with two rows each.

```text
dimension key -> leftOut = reason, every row left out
dimension/setting key -> that row left out, others unchanged
eslint key matching no row -> note on the eslint dimension
```

```text
no gates
  returns the dimensions unchanged
ci recorded
  returns ci with leftOut set and every row reading left out
eslint/max-lines recorded
  returns only the max-lines rows left out, with no recommendation
eslint/no-such-rule recorded
  adds a note naming the key to the eslint dimension
```

## AssessmentRow

### build, buildLeftOut

AssessmentRow.build has one path, covered through every check class's tests. buildLeftOut's land in assessment/tests/assessment-row.test.mjs.

```text
a looser row with a recommendation
  returns comparison 'left out: <reason>' and an empty recommendation
```

## SettingsAssessor

### assess

Tests land in assessment/tests/settings-assessor.test.mjs, on a temp root holding only a package.json, with packageDir the repo itself.

```text
dimensions in order, from RepoFacts.read facts: dependencies, scripts, eslint, coverage, config-files, bun, ci
return { version: ownPackage.version, dimensions: GatesSetting.markLeftOut(dimensions, settings.gates) }
```

```text
a bare repo with gates { ci: 'built on GitLab' }
  returns the seven dimensions in order, ci left out, and this package's version
```

## AssessmentMarkdown

### render

Tests land in assessment/tests/assessment-markdown.test.mjs, on assessments built as plain objects.

```text
a dimension with a looser row
  lists its recommendation, prefixed with the dimension title
a dimension whose rows are all absent
  lists its adoption step alone
nothing absent or looser
  reads Nothing to change under Recommendations
a left-out dimension
  shows Left out with the reason and no table
a cell holding a pipe
  writes it escaped
an ESLint dimension with two kinds
  writes an h3 per kind, naming the repo's file
notes on a dimension
  writes them above its tables
```

### renderCounts

Same test file.

```text
a dimension with matches and absent rows
  prints only the comparisons that occur, with their counts
a left-out dimension
  prints left out with the reason
any assessment
  ends with Written to and the path
```
