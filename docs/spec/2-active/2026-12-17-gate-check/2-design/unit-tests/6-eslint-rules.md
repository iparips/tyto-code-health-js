---
created: 2026-12-17
updated: 2026-12-17
---

# Unit Tests: ESLint Rules

## KindFiles

### pick

Tests land in assessment/eslint-rules/tests/kind-files.test.mjs, on a temp root with empty files under src.

```text
first in-scope file of each kind, sorted, test by ScopeFiles.isTest; SAMPLE_PATHS[kind], a test's taking the real extension
```

```text
src holding a .ts, a .tsx and a test file
  returns each kind with its file and sample path
a .tsx test file
  returns the test kind with a .tsx sample path
no .tsx file
  returns source .tsx with a null file
no sourceRoot folder
  returns every kind with a null file
```

## EslintRuleSets

### read

Tests land in assessment/eslint-rules/tests/eslint-rule-sets.test.mjs, with packageDir the repo itself, so the sample loads from samples/. Each root is a folder under the test's fixtures, so eslint resolves from the repo's node_modules.

```text
no eslint from root -> notes ['ESLint is not installed in the repo, so no rule is assessed.'], kinds []
recommended = ESLint(cwd root, sample); repo = ESLint(cwd root, eslintConfig when set)
per kind with a file: recommendedRules at samplePath; repoRules at file
  recommended throws -> one note, kinds []
  repo throws -> repoRules {}, one note
  repo returns undefined -> repoRules {}, ignored note
```

```text
a fixture whose config sets max-lines to 200 for every .ts file
  returns the sample's max-lines beside the repo's 200 for source .ts
a fixture whose config throws on load
  returns empty repoRules and the did-not-load note, once for two kinds
a fixture whose config ignores the source file
  returns empty repoRules for that kind and the ignores note
eslintConfig naming a config file in another folder
  resolves the repo side from that file
a root from which eslint does not resolve
  returns the not-installed note and no kinds
a working folder holding src/notes and src/views
  returns the sample's boundary regex naming (notes|views)
```

The not-installed case uses a temp root under tmpdir. The src case sits in its own file, sample-packages.test.mjs, so no other test has loaded the sample first. Its root is a fixture holding src/notes/.gitkeep and src/views/.gitkeep, and beforeAll and afterAll process.chdir into it and back; chdir ran under this Vitest on 2026-12-17. A fixture with no config would find the repo's own, since ESLint looks up through parent folders, hence a config that throws. The sample failing to load needs typescript-eslint absent; the acceptance criteria's bare repo covers it.

## RuleComparison

### compare

Tests land in assessment/eslint-rules/tests/rule-comparison.test.mjs.

```text
the six steps of 3-eslint-rules.md § Comparing Two Entries, in order, the first that applies deciding
```

```text
recommended off and the repo unset
  returns matches
recommended off and the repo at error
  returns stricter
the repo unset
  returns absent
the repo at warn
  returns looser
equal entries
  returns matches
max-params 3 against 4
  returns stricter
max-lines 200 against 120
  returns looser
warn with max 100 against error with max 120
  returns looser
one number lower and one higher
  returns differs
a different regex
  returns differs
```

### describe

Same test file.

```text
undefined, [0], [2, 4] and [2, {max: 120}]
  writes absent, off, error 4 and error {"max":120}
two options
  writes them as a JSON array
```

## EslintChecks

### examine

Tests land in assessment/eslint-rules/tests/eslint-checks.test.mjs, on the max-lines fixture.

```text
a row per kind per recommended rule, by id, from RuleComparison.compare; a kind with no file -> a note
```

```text
the max-lines fixture
  returns max-lines looser for source .ts, recommending the sample's setting
no .tsx file in the fixture
  notes that source .tsx rules are not assessed
```
