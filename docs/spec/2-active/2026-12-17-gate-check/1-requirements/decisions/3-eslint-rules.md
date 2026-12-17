---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment Decisions: The ESLint Check

## D2: Must the ESLint limits match exactly, or be at least as strict? [resolved 2026-12-17]

### Decision

Option 2, and the comparison is shown, not only judged. The user: the command is an assessment against the recommendation. For every setting in every dimension it shows the repo's value beside the recommended one, and says matches, stricter or looser.

### Problem

The sample sets max-lines to 120. A repo that sets 100 is stricter than the standard, and one that sets 200 is looser.

Scenario: a repo adopted the config, then tightened max-params from 4 to 3. It runs the assessment.

### Option 1: Exact Match

The assessment prints `fail  max-params: 3, recommended 4` and exits 1.

Pros

- Simple to state and to check.

Cons

- Punishes a repo for being stricter, which the standard exists to encourage.

### Option 2: At Least As Strict

The assessment prints `ok  max-params: 3, recommended 4 or fewer`. A numeric limit passes at or below the sample's. A rule taking a list, such as no-restricted-syntax's loop selectors, passes when it holds every entry the sample's does.

Pros

- Fails only on what the standard forbids: loosening.

Cons

- Each rule needs its own notion of stricter, which costs a few lines per rule.

### Recommendation

Option 2: a gate should refuse loosening, not tightening.

## D3: Which ESLint rules does the assessment hold a repo to? [resolved 2026-12-17]

### Decision

Option 2. The user: the assessment lists every rule the sample sets, each with the repo's setting beside the sample's. A rule the repo dropped, such as the onChange ban in a React repo, shows as absent, and the repo can record why in report.config.mjs.

### Problem

samples/eslint.config.mjs sets the size and shape limits, and also package-boundary imports, a JSX onChange ban and a hooks rule. docs/eslint-config.md tells a repo without a src folder to delete the boundary block, and a React repo to delete the onChange ban.

Scenario: a React repo deletes the onChange ban, as the doc says to, and runs the assessment.

### Option 1: The Size And Shape Limits Only

The eight rules in eslint-config.md's limits table, plus the test-length rule in test files. The React repo passes.

Pros

- Holds every repo to what the report ranks against, and nothing the doc says to delete.

Cons

- A repo that drops the boundary rules without cause goes unnoticed.

### Option 2: Every Rule The Sample Sets

The React repo fails on the onChange ban, unless the repo can record the difference in its config.

Pros

- Nothing in the sample is optional by accident.

Cons

- Every repo of a different shape needs a recorded difference before the assessment passes.

### Recommendation

Option 1: the limits are the standard; the rest is advice for a src-per-package TypeScript repo.
