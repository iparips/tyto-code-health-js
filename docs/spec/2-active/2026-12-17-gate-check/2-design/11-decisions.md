---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment Design: Decisions

The design raised no decision. The build's review parked one, since resolved.

## D9: Keep the lint suppression on the import of the repo's own ESLint? [resolved 2026-12-17]

### Decision

Option 1, keep the suppression. The user.

### Problem

assessment/eslint-rules/eslint-rule-sets.mjs line 34 carries `// eslint-disable-next-line no-unsanitized/method -- the repo's own ESLint, found as the report finds it`. Without it, `bun run lint` fails on the next line, `await import(pathToFileURL(main).href)`. The no-unsanitized/method rule flags any `import()` of a computed path, since an attacker-controlled path would run attacker code.

The path here is the eslint package that the repo's own package.json resolves, the same install the report already runs. runner/report-config.mjs line 52 carries the same suppression for importing report.config.mjs. No decision in this spec approved a new one.

Scenario: a contributor reads the line and wants to know whether turning the rule off there was agreed, or slipped in to get the build green.

### Option 1: Keep The Suppression

The line stays as built. The contributor sees the reason on the comment, matching the one in report-config.mjs.

Pros

- The design's approach, importing the repo's ESLint by its resolved path, works on ESLint 9 and 10, verified by the design.
- One precedent already exists in the repo, for the same reason.

Cons

- A second suppression of a security rule, approved after the fact.

### Option 2: Load ESLint With require

EslintRuleSets.importEslint (assessment, new) calls `createRequire(rootFile)('eslint')` in place of the dynamic import, so the rule has nothing to flag.

Pros

- No suppression.

Cons

- Works only while the repo's ESLint ships a CommonJS entry. If a future ESLint major is ESM-only, the assessment reads every ESLint rule absent behind a load note.
- Departs from the design, which verified the import path under ESLint 9 and 10.

### Recommendation

Option 1: the path is the repo's own install, the risk the rule guards against does not apply, and the repo already accepted the same reasoning once.

## Assumptions

- A lower number is stricter for every numeric option the sample sets, all of them maximums. A sample rule with a minimum, such as id-length's min, would read inverted.
- An editor's ESLint runs from the repo root, so the sample reading src from the working folder changes nothing there. An editor started from a subfolder would see no package names, and the boundary rule would go quiet in it, not wrong.
- Options compare structurally, so a repo listing the same no-restricted-syntax selectors in another order reads differs. The sample's lists are copied, not written by hand, so an order change means an edit.
