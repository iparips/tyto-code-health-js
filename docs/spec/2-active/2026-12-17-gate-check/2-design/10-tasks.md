---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment Design: Build Order And References

## Build Order

Each commit passes `bun run verify` on its own.

1. Read src from the working folder in the sample. samples/eslint.config.mjs lines 1 and 9 to 11, and docs/eslint-config.md line 46, per [9-docs.md](9-docs.md). Its test, with src present, lands in step 5, the first with code that loads the sample.
2. Accept the gates setting. assessment/gates-setting.mjs and assessment/assessment-row.mjs with their tests, the ReportConfig (runner) entries and their test changes, package.json files gaining assessment, and the README's gates row and paragraph.
3. Read the repo's facts. The yaml dependency and bun.lock, assessment/repo-facts.mjs and its tests.
4. Judge package.json, scripts, config files and CI. The four check classes and their tests.
5. Resolve and compare ESLint rules. assessment/eslint-rules/, its fixtures and its tests.
6. Assess and render. SettingsAssessor and AssessmentMarkdown (assessment), and their tests.
7. Add `--assess-settings`. RunArguments (runner) and its test changes, the bin, the README section and the docs/quality-gates.md text.

Until step 7 nothing reaches the new code but tests and ReportConfig's gates check, so fallow's unused-export check may flag exports between steps. It runs in the report, not in verify, so no step goes red on it.

## Sites The Change Touches

Line numbers read 2026-12-17.

- bin/tyto-code-health.mjs:31 - the destructured arguments, gaining assessSettings.
- bin/tyto-code-health.mjs:36 - the config-problem exit; the assessment branch goes on the line after.
- bin/tyto-code-health.mjs:106-112 - diagnose, which assessSettings sits after.
- runner/run-arguments.mjs:1 - ARGUMENTS.
- runner/run-arguments.mjs:6-8 - RunArguments.parse.
- runner/run-arguments.mjs:17-26 - RunArguments.readOne.
- runner/report-config.mjs:21-30 - DEFAULT_SETTINGS.
- runner/report-config.mjs:32-41 - CHECKS.
- runner/report-config.mjs:64-69 - ReportConfig.checkSetting, whose message lists CHECKS' keys.
- runner/tool-paths.mjs:35-41 - ToolPaths.findPackage, which EslintRuleSets.read calls.
- runner/setup-facts.mjs:5 - FALLOW_CONFIGS, the names RepoFacts.read looks for.
- report-page/scope-files.mjs:22-29 - ScopeFiles.isInScope and ScopeFiles.isTest, which KindFiles.pick calls.
- samples/eslint.config.mjs:1 and 9-14 - the PACKAGES read.
- samples/build.yml:27-52 and 76-82 - the steps CiChecks.examine recognises.
- docs/quality-gates.md:5-13 and 17-28 - Adopting It, and the scripts RECOMMENDED_SCRIPTS copies.
- docs/eslint-config.md:46 - the no-src paragraph.
- README.md:5-19, 52-60 and 62-77 - the Table of Contents, Checking The Setup and the report.config.mjs table.
- package.json:16-25 and 40-44 - files and dependencies.
- runner/tests/run-arguments.test.mjs:6-54 and runner/tests/report-config.test.mjs:48-52 - the tests whose expected values change.

## Requirements And Decisions

- [../1-requirements/1-requirements.md](../1-requirements/1-requirements.md)
- [../1-requirements/decisions/1-index.md](../1-requirements/decisions/1-index.md), D1 to D8
