---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment Design: Docs Text

The replacement text for every doc and comment the change makes stale. Each block is the text to put in, whole.

## README.md

A section after Checking The Setup, at line 61. The Table of Contents gains it as item 5, and items 5 to 13 move down one.

````markdown
## Assessing The Settings

```bash
tyto-code-health --assess-settings
```

It sets the repo's settings beside the quality gates docs/quality-gates.md recommends, dimension by dimension: dependencies, scripts, ESLint rules, the coverage gate, config files, the Bun pin and the GitHub Actions workflow. It reads them and runs nothing.

- It writes settings-assessment.md into the output folder and deletes nothing. The next report run deletes the folder, the file with it.
- It prints a count per dimension of the settings that match, are stricter, looser, different, absent or left out, then the file's path.
- The file opens with the recommendations, in the order to adopt them, then lists every setting beside the recommended one.
- It exits 0 whatever it finds: it is advice, not a gate. A config problem or another argument beside it still exits 1.
````

The report.config.mjs table gains a row after steps:

```markdown
| gates | {} | what the repo leaves out of the gates on purpose, with the reason |
```

And a paragraph under the table's step-switch paragraph:

```markdown
gates maps a dimension, such as ci, or a dimension and a setting, such as eslint/no-restricted-imports, to the reason the repo leaves it out. `--assess-settings` then shows it as left out, with the reason, and recommends nothing for it. docs/quality-gates.md lists the keys.
```

## docs/quality-gates.md

Adopting It gains a first step, and steps 1 to 7 become 2 to 8:

```markdown
1. Run `tyto-code-health --assess-settings`, and read settings-assessment.md in the output folder. Its recommendations are the steps below that the repo has not taken yet.
```

A section after Adopting It, before The Scripts:

```markdown
## Assessing A Repo

`tyto-code-health --assess-settings` checks each gate is wired, and never runs one. A wired gate can still fail: run `bun run verify` for that.

Each setting reads as one of these.

| Comparison | Meaning                                                                               |
| ---------- | ------------------------------------------------------------------------------------- |
| matches    | the repo sets what samples/ and this page recommend                                   |
| stricter   | an ESLint limit set lower, or a rule on that the sample turns off                     |
| looser     | an ESLint rule off, down to warn or set higher; anything else weaker than recommended |
| differs    | an ESLint option that is neither, such as the package-boundary regex                  |
| absent     | missing                                                                               |
| left out   | missing on purpose, with the reason recorded in report.config.mjs                     |

A repo records what it leaves out in report.config.mjs, as `gates: { ci: 'built on GitLab', 'eslint/no-restricted-imports': 'no src packages' }`. The keys are the dimensions dependencies, scripts, eslint, coverage, config-files, bun and ci, or a dimension and one of the settings settings-assessment.md names in it.

The ESLint rows compare what ESLint resolves, not the config files: one source .ts file, one .tsx file and one test file of the repo's, each beside what samples/eslint.config.mjs sets for a file of that kind. The repo's own ESLint resolves both sides.
```

## docs/eslint-config.md

Line 46 becomes:

```markdown
A repo without a src folder loads the config with no package names, and its src blocks match nothing. Point every `src` in it at the folder that holds the repo's packages, or delete PACKAGES and the no-restricted-imports block.
```

## samples/eslint.config.mjs

Lines 9 and 10 become:

```javascript
// Every folder under src is a package, entered through its index.ts. testUtils is the exception:
// it has no index, and tests import it by path. src is read where ESLint runs, the repo root, so
// --assess-settings can load this file from the package.
```
