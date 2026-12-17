---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment Decisions: Recording A Difference

## D8: Can a repo record one setting as left out, or only a whole dimension? [resolved 2026-12-17]

### Decision

Option 2, a dimension or a single setting. The user took the recommendation.

### Problem

A repo with no src folder deletes the sample's package-boundary block, as docs/eslint-config.md tells it to. The assessment then shows no-restricted-imports as absent, with a recommendation to add it, on every run.

Scenario: the repo wants to record that it has no src packages, and keep the rest of its ESLint rows assessed.

### Option 1: A Whole Dimension Only

`gates: { eslint: 'no src packages' }`. The repo either sees the boundary rule recommended every run, or records the whole ESLint dimension as left out and loses every limit's row.

Pros

- A short list of keys to validate: one per dimension.

Cons

- One deliberate rule costs a whole dimension's assessment.

### Option 2: A Dimension Or A Single Setting

`gates: { 'eslint/no-restricted-imports': 'no src packages' }`. The boundary rule shows as left out with that reason; every other ESLint row is still assessed. A key naming a whole dimension, such as `ci`, still works.

Pros

- A repo records exactly what it chose, and nothing more.

Cons

- Validation has to know every setting's name, not only the dimensions'.

### Recommendation

Option 2: the docs themselves tell repos to drop single rules.

## D1: How does a repo record a gate it leaves out on purpose? [resolved 2026-12-17]

### Decision

Option 2, a `gates` setting in report.config.mjs mapping what is left out to its reason. The user took the recommendation.

Shapes report.config.mjs, which the report also reads. The rest of the assessment does not depend on it.

### Problem

A repo built on GitLab has no .github/workflows folder. The assessment shows `CI: absent` and recommends adding a GitHub Actions workflow, on every run. The same holds for a repo with no src folder, which the sample ESLint config cannot load in, or one that gates formatting its own way.

Scenario: the user runs the assessment on such a repo to plan its adoption. The recommendations open with a gap the repo chose, buried among the real ones.

### Option 1: No Way To Record It

The assessment recommends every gap, every run. The lead skips the GitLab repo's CI recommendation by eye each time.

Pros

- Nothing to add to report.config.mjs.

Cons

- A deliberate difference reads the same as a missed one.

### Option 2: A Setting In report.config.mjs, With A Reason

A new `gates` setting maps a dimension to the reason it is left out, such as `gates: { ci: 'built on GitLab' }`. The assessment shows `CI: left out, built on GitLab`, with no recommendation.

Pros

- The difference and its reason sit in the repo, where a reviewer sees them.
- The doctor already validates report.config.mjs, so a misspelt name is caught.

Cons

- Adds a setting to a file whose other settings are about the report, not the gates.

### Option 3: A File Of Its Own

A new gates.config.mjs holds the same map.

Pros

- Keeps report.config.mjs about the report.

Cons

- A second config file for a repo to copy, validate and find.

### Recommendation

Option 2: the reason travels with the repo, and the validation is already there.
