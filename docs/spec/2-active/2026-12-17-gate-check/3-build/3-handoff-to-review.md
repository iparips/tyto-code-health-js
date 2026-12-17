---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment: Handoff To Review

Built 2026-12-17 from base ce337ec; `bun run verify` passed on every commit.

## Departures

- AssessmentRow.buildDimension (assessment, new) builds every Dimension, so the seven check classes do not each repeat `notes: []` and `leftOut: null`.
- EslintChecks.examine (assessment, new) returns its Dimension with an extra `kindFiles` field, `[{ kind, file }]`. AssessmentMarkdown.render (assessment, new) needs each kind's file for its h3, and rows carry only the kind.
- FALLOW_CONFIGS in runner/setup-facts.mjs is now exported, so RepoFacts.read (assessment, new) reuses the names rather than copying them.
- The CI note for a workflow that fails to parse reads `<file> did not parse, so it adds no steps: <first line>`. The design named the note but not its text.
- AssessmentMarkdown.renderCounts (assessment, new) prints `no settings assessed` for a dimension with no rows, such as ESLint with no eslint installed. The design's stdout example has no such case.
- The EslintChecks test writes its src files into the max-lines fixture at run time and deletes them after, so the repo holds no .ts file for its own ESLint and Prettier to read.

## Findings Cleared

- code-generation max one level of branching, AssessmentMarkdown.renderTables (assessment): turned the nested if into two guard returns.

## End To End

Run in a scratch repo built per docs/quality-gates.md, the package installed from a packed tarball of the last commit.

- Unedited: every row matched, 250 of them ESLint across source .ts, source .tsx and test.
- max-lines raised to 200: source .ts and source .tsx read looser, recommending the sample's 120; test stayed at 240, matching.
- gates `{ ci: 'built on GitLab' }` with .github deleted: CI read left out with the reason.
- `--assess-settings --doctor` printed the takes-no-other-argument problem and exited 1.
- A bare repo, only the package installed: seven recommendations, one adoption step per dimension.

The first install pulled TypeScript 7, which typescript-eslint 8 refuses: the sample did not load, and ESLint read `no settings assessed` with the note. Pinning typescript@^5 fixed it. A repo on TypeScript 7 will see the same note.
