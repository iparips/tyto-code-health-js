---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment Decisions: Comparing ESLint Settings

## D7: How does the assessment compare ESLint rules whose setting is not a number? [resolved 2026-12-17]

### Decision

Option 2, every resolved rule. The user: a setting that is not a number shows the preset's or sample's value beside the repo's, with no stricter or looser judgement. With about 180 rows, the full assessment goes to a markdown file, and the command's output points to it.

The counts below came from obsidian-open-or-create-file's config. samples/eslint.config.mjs resolves 83 rules for a source file and 84 for a test file under ESLint 9.39.5 and 10.17.0, read 2026-12-17; the decision stands at that size.

### Problem

samples/eslint.config.mjs names about a dozen rules itself, and spreads in typescript-eslint's recommendedTypeChecked preset for the rest. ESLint resolves 174 to 187 rules for a file from it. Most settings are not a number, so stricter and looser do not apply:

- obsidian-open-or-create-file turns off @typescript-eslint/no-misused-promises, which the preset sets to error.
- Its no-restricted-imports pattern for package boundaries differs from the sample's: it has no models/ or views exceptions. A regex is neither stricter nor looser.

Scenario: the user runs the assessment on that repo to plan its adoption.

### Option 1: The Rules The Sample Names, Compared As Values

About a dozen ESLint rows. A number is judged stricter or looser; any other setting shows both values and reads matches or differs. The user sees the boundary pattern as differs, and never sees no-misused-promises.

Pros

- A short dimension, every row about a limit the docs explain.

Cons

- A preset rule turned off goes unseen.

### Option 2: Every Resolved Rule

About 180 rows. A rule turned off or down to warn is looser; numbers are judged; anything else reads matches or differs. The user sees no-misused-promises as looser, in a list of about 170 matching rows.

Pros

- Nothing the sample sets is left out.

Cons

- The gaps are buried among the matches.

### Option 3: The Named Rules, Plus Any Preset Rule The Repo Weakened

Option 1's rows always, and a preset rule only where the repo turns it off or down to warn. The user sees the boundary pattern as differs and no-misused-promises as off beside error, looser.

Pros

- Every weakened rule shows, and nothing else from the preset.

Cons

- A preset rule the repo kept is not listed, though it matches.

### Recommendation

Option 3: turning a rule off is the commonest loosening, and 170 matching rows would hide it.
