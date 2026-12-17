---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment: Design

## Goal

`tyto-code-health --assess-settings` reads a repo's package.json, ESLint config, config files and GitHub Actions workflows, and sets each setting beside the one docs/quality-gates.md recommends. The full assessment goes to settings-assessment.md in outDir, a count per dimension goes to stdout, and the command exits 0.

## Table of Contents

1. [Goal](#goal)
2. [Behaviour Change](#behaviour-change)
3. [Behaviour Sequence](#behaviour-sequence)
4. [Where The Design Lives](#where-the-design-lives)
5. [The New Package](#the-new-package)
6. [Out Of Scope](#out-of-scope)

## Behaviour Change

| Concern                                 | Today                                                | New                                                                            |
| --------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------ |
| --assess-settings                       | unknown argument, exit 1                             | assesses the settings, writes settings-assessment.md, prints counts, exit 0    |
| --assess-settings with another argument | unknown argument, exit 1                             | the problem: --assess-settings takes no other argument, exit 1                 |
| A report.config.mjs problem             | printed, exit 1, nothing written                     | the same for --assess-settings: outDir cannot be trusted                       |
| gates in report.config.mjs              | unknown setting gates: every run and --doctor exit 1 | validated like any setting; --doctor lists it, default {}                      |
| Files written                           | the report's folder                                  | --assess-settings writes outDir/settings-assessment.md alone, deleting nothing |
| samples/eslint.config.mjs               | reads src beside itself; throws with no src          | reads src in the working folder; no src means no package names                 |
| package.json                            | dependencies fallow, fallow-type-aware, minimatch    | dependencies gain yaml, to read workflow steps; files gain assessment          |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant User as Shell [repo root]
    participant Bin as tyto-code-health.mjs [bin]
    participant Args as RunArguments [runner]
    participant Config as ReportConfig [runner]
    participant Assessor as SettingsAssessor [assessment, new]
    participant Eslint as EslintChecks [assessment, new]
    participant Markdown as AssessmentMarkdown [assessment, new]

    User->>Bin: tyto-code-health --assess-settings
    alt "Today"
        Bin->>Args: parse
        Args-->>Bin: problems: unknown argument
        Bin-->>User: exit 1
    else "Proposed"
        Bin->>Args: parse
        rect rgba(46, 160, 67, 0.35)
            Args-->>Bin: assessSettings true
        end
        Bin->>Config: load, findProblems
        rect rgba(46, 160, 67, 0.35)
            Note over Config: gates checked by GatesSetting.findProblems
        end
        alt "Config has problems"
            Bin-->>User: problems on stderr, exit 1
        else "Config sound"
            rect rgba(46, 160, 67, 0.35)
                Bin->>Assessor: assess
                Note over Assessor: RepoFacts.read, then one check class per dimension
                Assessor->>Eslint: examine
                Note over Eslint: repo ESLint, sample and repo config, three file kinds
                Eslint-->>Assessor: ESLint dimension
                Note over Assessor: GatesSetting.markLeftOut applies gates
                Assessor-->>Bin: SettingsAssessment
                Bin->>Markdown: render, renderCounts
                Markdown-->>Bin: markdown, count lines
                Bin-->>User: settings-assessment.md written, counts on stdout, exit 0
            end
        end
    end
```

Green: calls the change adds.

## Where The Design Lives

- [3-eslint-rules.md](3-eslint-rules.md) - how both ESLint sides are resolved, from which install, and how two rule entries compare
- [4-dimensions.md](4-dimensions.md) - every dimension's settings, how each is judged, the gates key format, and reading workflows with yaml
- [5-output.md](5-output.md) - settings-assessment.md and the stdout counts, line by line
- [6-interfaces.md](6-interfaces.md) - the changed runner and bin members
- [7-interfaces-assessment.md](7-interfaces-assessment.md) - the classes at the new package's root, as signatures
- [8-interfaces-eslint-rules.md](8-interfaces-eslint-rules.md) - the classes in its eslint-rules subfolder
- [9-docs.md](9-docs.md) - replacement text for the README, docs/quality-gates.md, docs/eslint-config.md and the sample
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit-test plan, one file per class group
- [10-tasks.md](10-tasks.md) - the build order and the references, with today's line numbers
- [11-decisions.md](11-decisions.md) - the design's assumptions; it raised no decision

## The New Package

runner/ holds ten files, the package limit, so the assessment is a package of its own at the root, beside runner and report-page. Its entry is SettingsAssessor (assessment, new). Its ESLint part is complex enough to be a whole in a subfolder, assessment/eslint-rules, entered through EslintChecks (assessment, new).

```text
assessment/
├── settings-assessor.mjs       # entry: runs every dimension, applies gates
├── assessment-row.mjs          # builds a row, and a left-out copy of one
├── repo-facts.mjs              # package.json, config files, coverage scripts, workflows, from disk
├── package-json-checks.mjs     # Dependencies and Bun
├── script-checks.mjs           # Scripts and Coverage
├── config-file-checks.mjs      # Config files
├── ci-checks.mjs               # CI
├── gates-setting.mjs           # the dimensions and settings; validates and applies gates
├── assessment-markdown.mjs     # settings-assessment.md and the stdout counts
└── eslint-rules/
    ├── eslint-checks.mjs       # entry: the ESLint dimension
    ├── kind-files.mjs          # one real file per kind, and the sample's path for it
    ├── eslint-rule-sets.mjs    # both sides' resolved rules, from the repo's ESLint
    └── rule-comparison.mjs     # judges two rule entries, and describes one
```

ReportConfig (runner) imports GatesSetting (assessment, new) to validate `gates`. The other way, EslintRuleSets (assessment, new) imports ToolPaths (runner), and KindFiles (assessment, new) imports ScopeFiles (report-page). GatesSetting (assessment, new) imports only AssessmentRow (assessment, new), which imports nothing, so no cycle forms.

## Out Of Scope

- Running any gate: D4 settled the assessment as wiring only.
- Any CI but GitHub Actions; a repo on another CI records `ci` in gates.
