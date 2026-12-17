---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment: Test Coverage

Every branch the design's test plan names has a test, and the review added five for branches it did not. Four small gaps remain, listed below. Judged by reading tests against code: the repo has no coverage provider installed, so no line report was run.

Markers in each pseudocode block: [y] covered directly, [n] not covered, [i] indirect or incidental.

- [2-runner-and-facts.md](2-runner-and-facts.md) - RunArguments, ReportConfig, the bin and RepoFacts
- [3-checks.md](3-checks.md) - PackageJsonChecks, ScriptChecks, ConfigFileChecks and CiChecks
- [4-gates-and-output.md](4-gates-and-output.md) - GatesSetting, AssessmentRow, SettingsAssessor and AssessmentMarkdown
- [5-eslint-rules.md](5-eslint-rules.md) - KindFiles, EslintRuleSets, RuleComparison and EslintChecks

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Bin["tyto-code-health.mjs [bin]<br/>assessSettings, new"]
    Args["RunArguments [runner]<br/>parse, readOne, checkAssessAlone"]
    Config["ReportConfig [runner]<br/>gates setting"]
    Assessor["SettingsAssessor [assessment, NEW]<br/>assess"]
    Facts["RepoFacts [assessment, NEW]<br/>read"]
    Checks["PackageJsonChecks, ScriptChecks, ConfigFileChecks, CiChecks [assessment, NEW]<br/>examine methods"]
    Eslint["EslintChecks [assessment, NEW]<br/>examine"]
    Kinds["KindFiles [assessment, NEW]<br/>pick"]
    Sets["EslintRuleSets [assessment, NEW]<br/>read"]
    Compare["RuleComparison [assessment, NEW]<br/>compare, describe"]
    Gates["GatesSetting [assessment, NEW]<br/>findProblems, markLeftOut"]
    Row["AssessmentRow [assessment, NEW]<br/>build, buildDimension, buildLeftOut"]
    Markdown["AssessmentMarkdown [assessment, NEW]<br/>render, renderCounts"]

    Bin --> Args
    Bin --> Config
    Bin --> Assessor
    Bin --> Markdown
    Config --> Gates
    Assessor --> Facts
    Assessor --> Checks
    Assessor --> Eslint
    Assessor --> Gates
    Eslint --> Kinds
    Eslint --> Sets
    Eslint --> Compare
    Checks --> Row
    Eslint --> Row
    Gates --> Row
```

Arrows: uses-relationship (client to supplier).

## Gaps

- The bin's assessSettings has no unit test, by the design's plan. The handoff's end-to-end run and the acceptance criteria cover it.
- EslintRuleSets.read when the sample fails to load has no unit test, by the plan: it needs typescript-eslint absent. The handoff's TypeScript 7 run hit it for real.
- GatesSetting.markLeftOut skipping the unmatched-key note for a left-out ESLint dimension has no test; a left-out dimension prints no notes, so nothing reaches the file.
- AssessmentMarkdown.escapeCell turning a newline into a space has no test.
