---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment Design: The ESLint Dimension

D7 settled the rows: every rule ESLint resolves from samples/eslint.config.mjs, beside the repo's setting for it. This file says how both sides are resolved and compared. Each claim marked verified was run on 2026-12-17 in a scratch repo, with ESLint 9.39.5 and 10.17.0 and the package copied into node_modules.

## Table of Contents

1. [Why The Sample Cannot Load From node_modules Today](#why-the-sample-cannot-load-from-nodemodules-today)
2. [The Sample Change](#the-sample-change)
3. [Which ESLint Install](#which-eslint-install)
4. [Which Paths Each Side Is Resolved For](#which-paths-each-side-is-resolved-for)
5. [What A Side That Fails Shows](#what-a-side-that-fails-shows)
6. [Comparing Two Entries](#comparing-two-entries)
7. [How Many Rows](#how-many-rows)

## Why The Sample Cannot Load From node_modules Today

Loaded as node_modules/tyto-code-health/samples/eslint.config.mjs, line 11 throws before ESLint sees a rule:

```text
ENOENT: no such file or directory, scandir '<repo>/node_modules/tyto-code-health/samples/src'
```

PACKAGES reads src beside the config file, and the package's samples folder has none. Verified.

## The Sample Change

Line 11 reads src from the working folder, and a missing src yields no package names. Lines 12 to 14 stay; the parentheses are load-bearing, since without them the chain applies to the empty array alone:

```javascript
const PACKAGES = (existsSync('src') ? readdirSync('src', { withFileTypes: true }) : [])
  .filter((entry) => entry.isDirectory() && entry.name !== 'testUtils')
  .map((entry) => entry.name)
  .join('|')
```

- Copied to a repo root and run by `bun run lint`, the report or an editor, the working folder is the root, so PACKAGES is unchanged.
- Loaded from the package by the assessment, run from the root, it lists the repo's own packages. The boundary regex then matches the repo's own copy. Verified: both sides resolved the same pattern, `(notes|views)`.
- A repo with no src loads the sample with an empty name list rather than failing. Its blocks match only src/**, so nothing else changes. Verified with no src folder.
- `import { readdirSync }` becomes `import { existsSync, readdirSync }`. The comment above it gains the reason; [9-docs.md](9-docs.md) has the text.

The sample's other imports already resolve from the package. `./test-files.mjs` sits beside it. `typescript-eslint` resolves up the tree to the repo's own install, and `tyto-code-health/eslint` resolves as the package referring to itself. Verified under both ESLint versions, in a hoisted node_modules and under `bun install --linker isolated`, where Bun's shared node_modules/.bun/node_modules sits above the package's real folder.

## Which ESLint Install

Both sides use the repo's ESLint, found as the report finds it: ToolPaths.findPackage (runner) from the root's package.json. EslintRuleSets (assessment, new) imports that folder's main entry and takes its ESLint class, which both majors export by name. Verified.

- Recommended side: `new ESLint({ cwd: root, overrideConfigFile: <packageDir>/samples/eslint.config.mjs })`.
- Repo side: `new ESLint({ cwd: root })`, adding `overrideConfigFile: settings.eslintConfig` only where report.config.mjs sets eslintConfig, as the report's ESLint steps do.

With overrideConfigFile, ESLint 9 and 10 match `files` patterns against cwd, not the config's folder, so the sample's `src/**` blocks apply to the repo's paths. Verified. One ESLint for both sides means a version difference cannot show as a difference in settings.

## Which Paths Each Side Is Resolved For

ESLint.calculateConfigForFile (ESLint) takes a path and never reads the file, so a path need not exist. Verified. The two sides take different paths for one file kind.

| Kind        | Repo side, a real file                               | Recommended side, a fixed path                                      |
| ----------- | ---------------------------------------------------- | ------------------------------------------------------------------- |
| source .ts  | the first in-scope .ts file testFiles misses, sorted | src/settings-assessment/file.ts                                     |
| source .tsx | the first in-scope .tsx file testFiles misses        | src/settings-assessment/component.tsx                               |
| test        | the first in-scope file testFiles matches            | src/settings-assessment/tests/file.test.ts, or .tsx for a .tsx test |

In scope means ScopeFiles.isInScope (report-page) under settings.sourceRoot, and a test means ScopeFiles.isTest (report-page) against settings.testFiles, the report's own reading.

The recommended side takes a fixed path because the sample's blocks key on src and on its own TEST_FILES. Take a repo that keeps its code in lib, or moves its tests as docs/eslint-config.md step 3 tells it to. Resolved at that repo's real paths, the sample would show every limit absent, or a test file held to the source limit. The fixed path asks the sample what it sets for that kind of file, wherever the repo keeps one.

A kind the repo has no file of is skipped, with a note: `No source .tsx file in scope, so its rules are not assessed.`

## What A Side That Fails Shows

| Failure                                                | Rows               | Note                                                                             |
| ------------------------------------------------------ | ------------------ | -------------------------------------------------------------------------------- |
| No eslint installed in the repo                        | none               | ESLint is not installed in the repo, so no rule is assessed.                     |
| The sample fails to load, such as no typescript-eslint | none               | The recommended ESLint config did not load: <first line of the error>.           |
| The repo's config fails to load, or there is none      | every rule absent  | The repo's ESLint config did not load: <first line>, so every rule reads absent. |
| The repo's config ignores the chosen file              | that kind's absent | The repo's ESLint config ignores <file>.                                         |

ESLint.calculateConfigForFile (ESLint) returns undefined for an ignored file, and for one no config block matches; both take the ignores note. With no config file it throws `Could not find config file.`, verified. Each note is written once, however many kinds hit it.

## Comparing Two Entries

A resolved entry is `[severity, ...options]`, severity 0, 1 or 2, or undefined when the rule is not set. Verified: both majors give numeric severities. RuleComparison.compare (assessment, new) judges the repo's entry against the recommended one:

1. Recommended off: the repo off or not set reads matches; on reads stricter.
2. Repo not set: absent.
3. Severity below the recommended, off or warn against error: looser.
4. Options equal, deeply: matches, or stricter where the repo's severity is higher.
5. Options equal but for numbers: every repo number at or below the recommended reads stricter, every one at or above reads looser, a mix reads differs.
6. Any other option difference, a regex or a boolean: differs.

A looser severity wins over stricter options, so `warn {max: 100}` against `error {max: 120}` is looser. Rule 5 rests on a lower number being stricter, true of every number the sample sets: max-lines, max-lines-per-function, max-depth, complexity, max-params, max-classes-per-file.

RuleComparison.describe (assessment, new) writes an entry as a cell: `absent`, `off`, `error 4`, `error {"max":120,"skipBlankLines":true,"skipComments":true}`. A rule with several options shows them as a JSON array.

## How Many Rows

The sample resolves 83 rules for a source file and 84 for a test file, the extra one tests/max-lines-per-function. Verified. With three kinds, an assessed repo shows about 250 ESLint rows, sorted by kind, then rule id.
