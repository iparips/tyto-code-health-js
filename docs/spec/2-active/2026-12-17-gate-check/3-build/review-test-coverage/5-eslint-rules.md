---
created: 2026-12-17
updated: 2026-12-17
---

# Test Coverage: ESLint Rules

## KindFiles (assessment, new)

### pick

```text
pick(root, settings)
  [y] a .ts, a .tsx and a test file -> each kind with its file and sample path
  [y] a .tsx test -> the test sample path ends .tsx
  [y] no .tsx -> source .tsx with a null file
  [y] no sourceRoot folder -> every file null
```

- kind-files.test.mjs: four tests.

Gaps: none.

## EslintRuleSets (assessment, new)

### read

```text
read({ root, packageDir, settings, kindFiles })
  [y] eslint not resolvable -> the not-installed note, no kinds
  [y] both sides resolve -> each kind's repo and recommended rules
  [y] eslintConfig set -> the repo side from that file
  [y] repo config throws -> empty rules, one note across two kinds
  [y] repo config ignores the file -> empty rules, the ignores note
  [n] sample fails to load -> the did-not-load note, no kinds
  [y] src/notes and src/views in the working folder -> (notes|views)
```

- eslint-rule-sets.test.mjs: five tests; sample-packages.test.mjs: one.

Gaps: the sample failing to load has no unit test, by the plan; it needs typescript-eslint absent.

## RuleComparison (assessment, new)

### compare, describe

```text
compare(repoEntry, recommendedEntry)
  [y] recommended off, repo unset -> matches; repo on -> stricter
  [y] repo unset -> absent
  [y] lower severity -> looser
  [y] equal options, same severity -> matches
  [y] equal options, higher severity -> stricter
  [y] numbers all lower -> stricter; all higher -> looser; mixed -> differs
  [y] lower severity with stricter numbers -> looser
  [y] other option difference -> differs
describe(entry)
  [y] absent, off, error 4, error {"max":120}
  [y] several options -> a JSON array
```

- rule-comparison.test.mjs: thirteen tests; the higher-severity test was added in review.

Gaps: none.

## EslintChecks (assessment, new)

### examine

```text
examine({ root, packageDir, settings })
  [y] a row per kind per recommended rule; looser -> the sample's setting recommended
  [y] a kind with no file -> a not-assessed note
```

- eslint-checks.test.mjs: two tests.

Gaps: none.
