---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment: Design Review

## Design Review

2026-12-17. Verdict: not ready. Ready after fixes: eight fixed, one rejected, none parked.

### Des-1: The sample's replacement line drops the chain's parentheses [fixed]

3-eslint-rules.md showed `const PACKAGES = existsSync('src') ? readdirSync(...) : []` with lines 12 to 14 kept, so the filter, map and join applied to `[]` alone. With src present, the reviewer's run gave the regex `([object Object],[object Object])`. Prettier had stripped the parentheses from the one-line block.

Fixed: the block shows the whole statement, parenthesised, and says why the parentheses matter. unit-tests/6-eslint-rules.md gains a test loading the sample from a working folder that holds src.

### Des-2: An acceptance criterion was removed, and 4-dimensions.md still cited it [rejected]

The design session removed "A gate dropped from CI shows as absent", and 4-dimensions.md cited it as AC3.

Rejected as a park: Write Design step 4 removes a check the unit-test plan covers, and CiChecks.examine's "the Lint step deleted" case with RepoFacts.read on samples/build.yml covers it. The dangling citation is fixed: 4-dimensions.md states the case itself.

### Des-3: CI step matching had no word boundary [fixed]

`bun run lint:fallow` holds `bun run lint` as a substring, so the unedited samples/build.yml could read lint:fallow-step looser.

Fixed: 4-dimensions.md applies verify-runs-<gate>'s boundary match to the CI rows.

### Des-4: Method mentions without their class [fixed]

unit-tests/2-runner.md named parse, readOne and applyDefaults bare; 3-eslint-rules.md and unit-tests/1-index.md named calculateConfigForFile bare.

Fixed: each now names its class and system.

### Des-5: Changed methods without a test-plan heading [fixed]

RunArguments.readOne, RunArguments.checkAssessAlone, AssessmentRow.build and the bin's assessSettings had only a sentence.

Fixed: each has a heading saying where it is covered.

### Des-6: Text-generation breaches [fixed]

Backticks in two tables, no Table of Contents in three files with six or more h2s, a 36-word sentence, class mentions without a system, and an unresolved "today".

Fixed: all five.

### Des-7: A verified claim sat among the assumptions [fixed]

11-decisions.md held the hoisted-layout resolution, verified, and an isolated-linker risk not checked.

Fixed: `bun install --linker isolated` in a scratch repo loaded the sample, typescript-eslint resolving through Bun's shared node_modules/.bun/node_modules. Both facts moved to 3-eslint-rules.md, and the assumption is gone.

### Des-8: A reference range had drifted [fixed]

10-tasks.md cited package.json:16-27 as files; files is lines 16 to 25.

Fixed: the range reads 16-25.

### Des-9: index.md did not list every file [fixed]

The unit-test files 2 to 6 were listed only in unit-tests/1-index.md.

Fixed: index.md lists each, and this review.
