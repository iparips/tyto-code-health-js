---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment: Unit Tests

One heading per production method the design adds or changes, with its test file, its logic and its test outline.

- [2-runner.md](2-runner.md) - RunArguments.parse and ReportConfig.findProblems (runner)
- [3-facts-and-package-json.md](3-facts-and-package-json.md) - RepoFacts and PackageJsonChecks (assessment)
- [4-scripts-and-ci.md](4-scripts-and-ci.md) - ScriptChecks, ConfigFileChecks and CiChecks (assessment)
- [5-gates-and-output.md](5-gates-and-output.md) - GatesSetting, AssessmentRow, SettingsAssessor and AssessmentMarkdown (assessment)
- [6-eslint-rules.md](6-eslint-rules.md) - KindFiles, EslintRuleSets, RuleComparison and EslintChecks (assessment)

## Conventions The Plan Follows

- Each new test file follows runner/tests: Vitest, one describe per class, one nested describe per method, a temp root from mkdtempSync under tmpdir where a method reads disk, removed in afterEach.
- Check classes take a facts object and read no disk, so their tests build facts as plain objects. A FACTS constant holds a fully adopted repo, and each test overrides only the field its branch reads, as report-doctor.test.mjs does with TOOLS and FACTS.
- Tests resolving ESLint use the repo's own devDependencies, eslint 9 and typescript-eslint, through fixtures under assessment/eslint-rules/tests/fixtures, so eslint resolves up the tree. No test needs a .ts file on disk except KindFiles', since ESLint.calculateConfigForFile (ESLint) never reads the file.
