---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment Design: Changed Interfaces

The members the change adds to or alters in existing files, in build order. The new package is in [7-interfaces-assessment.md](7-interfaces-assessment.md).

## runner/report-config.mjs

ReportConfig (runner) gains one setting. Its methods are unchanged; CHECKS and DEFAULT_SETTINGS each gain an entry, so the unknown-setting message lists gates last.

```javascript
import { GatesSetting } from '../assessment/gates-setting.mjs' // new

export const DEFAULT_SETTINGS = Object.freeze({
  // ...every existing entry, unchanged
  gates: {}, // new
})

const CHECKS = {
  // ...every existing entry, unchanged
  gates: (value) => GatesSetting.findProblems(value), // new
}
```

report-config.mjs is 153 lines, over the 120 limit before this change, which adds two. Splitting it is its own change.

## runner/run-arguments.mjs

```javascript
const ARGUMENTS = 'the arguments are --doctor, --base <revision> and --assess-settings' // changed

export class RunArguments {
  // { doctor: boolean, baseRevision: string | null, assessSettings: boolean, problems: string[] }
  static parse(argv) {} // gains assessSettings, starting false, and passes the result through checkAssessAlone
  static readOne(argv, index, parsed) {} // gains a branch: --assess-settings sets assessSettings true
  // A problem when --assess-settings comes with --doctor or a base revision. new
  static checkAssessAlone(parsed) {}
}
```

The problem text: `--assess-settings takes no other argument`.

## bin/tyto-code-health.mjs

```javascript
import { AssessmentMarkdown } from '../assessment/assessment-markdown.mjs' // new
import { SettingsAssessor } from '../assessment/settings-assessor.mjs' // new

const { doctor: isDoctor, baseRevision, assessSettings: isAssessSettings } = readArguments() // line 31, gains one name
// ...lines 32 to 36 unchanged
if (isAssessSettings) await assessSettings(raw) // new, after line 36's config-problem exit

// Advisory: writes settings-assessment.md alone, deletes nothing, and exits 0 whatever it finds. new
async function assessSettings(raw) {}
```

assessSettings applies the defaults with ReportConfig.applyDefaults (runner), calls SettingsAssessor.assess (assessment, new) with ROOT, PACKAGE_DIR and the settings, creates outDir, writes AssessmentMarkdown.render (assessment, new) to `${outDir}/settings-assessment.md`, prints AssessmentMarkdown.renderCounts (assessment, new), and exits 0. It sits after diagnose in the file.

It runs after line 36, so a config problem stops it as it stops a report: outDir is not trusted until the config is sound. It runs before line 37, so it prints no "No report.config.mjs" line and no Setup lines. bin/tyto-code-health.mjs is 297 lines already and gains about ten.

## package.json

- dependencies gains `"yaml": "^2.9.1"`; bun.lock changes with it.
- files gains `"assessment"`, between bin and runner. The existing `"!**/tests"` keeps its tests out.
- Vitest's include, `**/tests/*.test.mjs`, already finds tests under assessment/tests and assessment/eslint-rules/tests.

## samples/eslint.config.mjs

Line 1 imports existsSync beside readdirSync, and line 11 becomes the line in [3-eslint-rules.md](3-eslint-rules.md) § The Sample Change. Lines 9 and 10, the comment, take the text in [9-docs.md](9-docs.md).
