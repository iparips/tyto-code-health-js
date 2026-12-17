---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment

## Status

Active.

| Stage        | Reviewed   | Findings                                     |
| ------------ | ---------- | -------------------------------------------- |
| Requirements | 2026-12-17 | 9: 7 fixed, 2 parked (D7, D8, both resolved) |
| Design       | 2026-12-17 | 9: 8 fixed, 1 rejected                       |
| Build        | 2026-12-17 | 6: 5 fixed, 1 parked (D9, resolved)          |

A command in tyto-code-health that assesses a TypeScript repo against the recommended quality gates, locally and in CI, setting by setting beside the recommendation.

## Requirements

- [1-requirements/1-requirements.md](1-requirements/1-requirements.md) - what the assessment covers, and what it leaves to the quality-gates skill
- [1-requirements/2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks a person runs on a real repo
- [1-requirements/decisions/1-index.md](1-requirements/decisions/1-index.md) - decisions D1 to D8, all resolved, and the assumptions
- [1-requirements/3-review.md](1-requirements/3-review.md) - the requirements review's findings and their outcomes

## Design

- [2-design/1-prompt.md](2-design/1-prompt.md) - started the design session; spent
- [2-design/2-design.md](2-design/2-design.md) - goal, behaviour change and sequence, the new package's layout, and links to the topic files
- [2-design/3-eslint-rules.md](2-design/3-eslint-rules.md) - how the repo's ESLint resolves both sides, at which paths, and how two entries compare
- [2-design/4-dimensions.md](2-design/4-dimensions.md) - each dimension's settings and judgement, the gates keys, and reading workflows with yaml
- [2-design/5-output.md](2-design/5-output.md) - settings-assessment.md and the stdout counts
- [2-design/6-interfaces.md](2-design/6-interfaces.md) - the changed runner, bin, package.json and sample
- [2-design/7-interfaces-assessment.md](2-design/7-interfaces-assessment.md) - the classes at the new assessment package's root
- [2-design/8-interfaces-eslint-rules.md](2-design/8-interfaces-eslint-rules.md) - the classes in its eslint-rules subfolder
- [2-design/9-docs.md](2-design/9-docs.md) - replacement text for the README, docs and the sample's comment
- [2-design/10-tasks.md](2-design/10-tasks.md) - the build order and every site the change touches
- [2-design/11-decisions.md](2-design/11-decisions.md) - D9, parked by the build review and resolved, and the design's assumptions
- [2-design/unit-tests/1-index.md](2-design/unit-tests/1-index.md) - the unit-test plan: its conventions and file list
- [2-design/unit-tests/2-runner.md](2-design/unit-tests/2-runner.md) - RunArguments, ReportConfig and the bin
- [2-design/unit-tests/3-facts-and-package-json.md](2-design/unit-tests/3-facts-and-package-json.md) - RepoFacts and PackageJsonChecks
- [2-design/unit-tests/4-scripts-and-ci.md](2-design/unit-tests/4-scripts-and-ci.md) - ScriptChecks, ConfigFileChecks and CiChecks
- [2-design/unit-tests/5-gates-and-output.md](2-design/unit-tests/5-gates-and-output.md) - GatesSetting, AssessmentRow, SettingsAssessor and AssessmentMarkdown
- [2-design/unit-tests/6-eslint-rules.md](2-design/unit-tests/6-eslint-rules.md) - KindFiles, EslintRuleSets, RuleComparison and EslintChecks
- [2-design/12-review.md](2-design/12-review.md) - the design review's findings and their outcomes

## Build

- [3-build/1-prompt.md](3-build/1-prompt.md) - starts the build session
- [3-build/2-review-prompt.md](3-build/2-review-prompt.md) - starts the build's review session, run at the build's handover
- [3-build/3-handoff-to-review.md](3-build/3-handoff-to-review.md) - the builder's departures, findings cleared and end-to-end results
- [3-build/4-review.md](3-build/4-review.md) - the build review's findings and their outcomes
- [3-build/review-test-coverage/1-index.md](3-build/review-test-coverage/1-index.md) - what the tests reach, by production method, and the gaps left
