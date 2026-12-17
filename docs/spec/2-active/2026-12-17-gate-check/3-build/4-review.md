---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment: Build Review

## Build Review

2026-12-17. Verdict: ready. One suppression was parked as D9, which the user resolved to keep it; the other five findings are fixed. Read cold against the design, from base ce337ec to 2a65d64 and the fixes on top. Test coverage: [review-test-coverage/1-index.md](review-test-coverage/1-index.md).

### Build-1: A lint suppression went in with no decision behind it [parked]

assessment/eslint-rules/eslint-rule-sets.mjs:34 disables no-unsanitized/method for the dynamic import of the repo's ESLint. The handoff does not list it, and no decision in the spec approves it. runner/report-config.mjs:52 holds the same suppression, for the same reason.

Parked: D9 in [../2-design/11-decisions.md](../2-design/11-decisions.md), resolved 2026-12-17: the user kept the suppression.

### Build-2: ESLint notes followed the order the kinds finished in [fixed]

EslintRuleSets.readKinds (assessment, new) resolved the three kinds under Promise.all and added notes to a shared Set as each finished. Two kinds each ignored by the repo's config could write their notes in either order, so two runs could diff, against 5-output.md's "deterministic for one repo state".

Fixed: EslintRuleSets.readRepoRules (assessment, new) returns its notes, and readKinds gathers them in kind order before deduplicating.

### Build-3: A gates eslint key was called unknown when ESLint assessed nothing [fixed]

GatesSetting.noteUnmatchedRules (assessment, new) checked eslint keys against the dimension's rows. With ESLint not installed, or the sample failing to load as on TypeScript 7, there are no rows, so `eslint/max-lines` read "which the recommended config does not set", which is false.

Fixed: the note is skipped for an ESLint dimension with no rows; a test covers it.

### Build-4: The setup-bun cell could show an unpinned step beside a matches [fixed]

CiChecks.judgeSetupBun (assessment, new) judged matches when any setup-bun step was pinned, but showed the first step's `with` in the Repo cell. A workflow with an unpinned setup-bun before a pinned one read `{"bun-version":"latest"}` beside matches.

Fixed: the cell shows the pinned step where there is one, through CiChecks.isPinned (assessment, new); a test covers it.

### Build-5: The test kind's fallback extension was always empty [fixed]

KindFiles.pick (assessment, new) wrote `extname(test ?? '.ts')`, and Node's extname('.ts') is '', so a repo with no test file got the sample path `file.test`. The kind is skipped then, so no row was wrong, but the code said .ts and did not do it. The method also filtered the source files twice.

Fixed: `test === null ? '.ts' : extname(test)`, and the source filter hoisted to one const, which keeps pick within 20 lines once Prettier wraps it.

### Build-6: Three new branches had no test [fixed]

RepoFacts.read (assessment, new) was tested only with no config files at the root. AssessmentMarkdown.describeCounts (assessment, new) had no test for its `no settings assessed` departure. RuleComparison.compare (assessment, new) had none for equal options at a higher severity, step 4's stricter.

Fixed: one test each, in repo-facts, assessment-markdown and rule-comparison tests.

### Checks

| Check             | Result                                                                                                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Spec delta        | Pass. Every class, setting id, note text, problem text and stdout line in 2-design matches the code; the handoff's six departures each give a reason that holds |
| Unrequested edits | Pass. FALLOW_CONFIGS exported, a recorded departure; no other edit outside the design's sites                                                                   |
| New branch tests  | Build-6 fixed. Gaps left are listed in the coverage index                                                                                                       |
| Leftovers         | Pass. No TODO, debug output, local path or story number                                                                                                         |
| Rules             | Build-2 to Build-5. Files within 120 lines; ConfigFileChecks.examine is 21 lines, one Prettier-wrapped literal, left as is                                      |
| Repo rules        | Not applicable: the repo declares no repo_review_rules doc                                                                                                      |
| Suppressions      | Build-1, parked; D9 resolved to keep it. Checked by the sdd build review                                                                                        |
| Line moves        | Pass. The one cleared finding, AssessmentMarkdown.renderTables guard returns, reads more easily; no split-for-length shapes                                     |
| Gate              | Pass. bun run verify on the final tree: 375 tests, ESLint, Prettier and the bundle check                                                                        |

### Open Questions

- None: D9 is resolved.

### Pre-existing

- runner/report-config.mjs is 153 lines, over the 120 limit before this change; the design names its split as its own change.
- bin/tyto-code-health.mjs is over 300 lines.
