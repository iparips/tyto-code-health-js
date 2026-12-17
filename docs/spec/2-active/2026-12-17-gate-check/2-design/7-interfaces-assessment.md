---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment Design: The New Package

Every class at assessment/'s root, in build order; the eslint-rules subfolder's are in [8-interfaces-eslint-rules.md](8-interfaces-eslint-rules.md). Each file holds one class of static methods, as runner/ does. Rows and dimensions are plain objects, built only through AssessmentRow (assessment, new) and each check class.

## Table of Contents

1. [assessment/gates-setting.mjs](#assessmentgates-settingmjs)
2. [assessment/assessment-row.mjs](#assessmentassessment-rowmjs)
3. [assessment/repo-facts.mjs](#assessmentrepo-factsmjs)
4. [assessment/package-json-checks.mjs, script-checks.mjs, config-file-checks.mjs, ci-checks.mjs](#assessmentpackage-json-checksmjs-script-checksmjs-config-file-checksmjs-ci-checksmjs)
5. [assessment/settings-assessor.mjs](#assessmentsettings-assessormjs)
6. [assessment/assessment-markdown.mjs](#assessmentassessment-markdownmjs)

## assessment/gates-setting.mjs

The vocabulary of `gates`, and the two things done with it. It imports only AssessmentRow (assessment, new), which imports nothing, so ReportConfig (runner) loads two small files of the package.

```javascript
export const GATE_SCRIPTS = ['typecheck', 'test:coverage', 'lint', 'lint:fallow', 'build']

// Each dimension id to its setting ids; eslint's are any rule id, so null.
export const DIMENSIONS = {
  dependencies: ['eslint', 'typescript-eslint', 'coverage-provider', 'fallow', 'fallow-type-aware'],
  scripts: [...GATE_SCRIPTS, 'verify', ...GATE_SCRIPTS.map((gate) => `verify-runs-${gate}`)],
  eslint: null,
  coverage: ['coverage-gate'],
  'config-files': ['fallow-config', 'report-config'],
  bun: ['package-manager'],
  ci: [...GATE_SCRIPTS.map((gate) => `${gate}-step`), 'setup-bun-from-pin', 'report-step'],
}

export class GatesSetting {
  static findProblems(value) {} // string[]
  // Dimensions with every covered row left out; a dimension key sets the dimension's leftOut.
  static markLeftOut(dimensions, gates) {} // Dimension[]
}
```

## assessment/assessment-row.mjs

```javascript
// A row: { setting, kind, repo, recommended, comparison, recommendation }. kind names the ESLint
// file kind and is null elsewhere; recommendation is '' unless comparison is absent or looser.
export class AssessmentRow {
  static build({ setting, kind = null, repo, recommended, comparison, recommendation = '' }) {}
  // A copy reading `left out: <reason>`, with no recommendation.
  static buildLeftOut(row, reason) {}
}
```

A Dimension is `{ id, title, adoption, rows, notes, leftOut }`: adoption is the one step recommended when every row is absent, notes a string[], leftOut the reason or null.

## assessment/repo-facts.mjs

```javascript
// { packageJson, ownPackage: { version, fallow, fallowTypeAware }, fallowConfig, hasReportConfig,
//   coverageScripts: [{ path, callsListGaps }], workflows: [{ file, steps: [{ run, uses, with }], problem }] }
export class RepoFacts {
  static read(root, packageDir) {}
}
```

packageJson is null when the root has none or it does not parse. fallowConfig is the file's name or null, as SetupFacts.read (runner) reports it. A workflow's problem is the parser's first line, or null.

## assessment/package-json-checks.mjs, script-checks.mjs, config-file-checks.mjs, ci-checks.mjs

```javascript
export class PackageJsonChecks {
  static examineDependencies(facts) {} // Dimension: dependencies
  static examineBun(facts) {} // Dimension: bun
}

// The commands docs/quality-gates.md § The Scripts lists, a test keeping the two equal.
export const RECOMMENDED_SCRIPTS = { typecheck: 'tsc --noEmit' /* , ...the rest */ }

export class ScriptChecks {
  static examineScripts(facts) {} // Dimension: scripts
  static examineCoverage(facts) {} // Dimension: coverage
}

export class ConfigFileChecks {
  static examine(facts) {} // Dimension: config-files
}

export class CiChecks {
  static examine(facts) {} // Dimension: ci
}
```

## assessment/settings-assessor.mjs

```javascript
// { version, dimensions }: version is this package's, for the heading.
export class SettingsAssessor {
  static async assess({ root, packageDir, settings }) {}
}
```

## assessment/assessment-markdown.mjs

```javascript
export const COMPARISONS = ['matches', 'stricter', 'looser', 'differs', 'absent', 'left out']

export class AssessmentMarkdown {
  static render(assessment) {} // settings-assessment.md's text
  static renderCounts(assessment, file) {} // the stdout lines, ending in the file's path
}
```

No existing class gains a constructor parameter; every class here is static.
