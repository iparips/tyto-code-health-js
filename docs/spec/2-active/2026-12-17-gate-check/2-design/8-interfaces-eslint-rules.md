---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment Design: The eslint-rules Package

The four classes of assessment/eslint-rules, in build order. [3-eslint-rules.md](3-eslint-rules.md) says what each does to ESLint.

## assessment/eslint-rules/kind-files.mjs

```javascript
export const SAMPLE_PATHS = {
  'source .ts': 'src/settings-assessment/file.ts',
  'source .tsx': 'src/settings-assessment/component.tsx',
  test: 'src/settings-assessment/tests/file.test', // the real test file's extension is appended
}

export class KindFiles {
  // [{ kind, file, samplePath }] in SAMPLE_PATHS order; file is null where the repo has none.
  static pick(root, settings) {}
}
```

## assessment/eslint-rules/eslint-rule-sets.mjs

```javascript
// { kinds: [{ kind, file, repoRules, recommendedRules }], notes: string[] }, each rules object
// rule id to its resolved entry. A failure is a note, never a throw.
export class EslintRuleSets {
  static async read({ root, packageDir, settings, kindFiles }) {}
}
```

## assessment/eslint-rules/rule-comparison.mjs

```javascript
export class RuleComparison {
  static compare(repoEntry, recommendedEntry) {} // 'matches' | 'stricter' | 'looser' | 'differs' | 'absent'
  static describe(entry) {} // the cell text: absent, off, error 4, error {...}
}
```

## assessment/eslint-rules/eslint-checks.mjs

```javascript
export class EslintChecks {
  static async examine({ root, packageDir, settings }) {} // Dimension: eslint
}
```

EslintChecks.examine calls KindFiles.pick, then EslintRuleSets.read (assessment, new), then builds a row per recommended rule per kind.
