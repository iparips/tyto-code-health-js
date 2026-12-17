---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment: Acceptance Criteria

Each check runs the real ESLint, package.json and workflow files of a real repo, which the unit suite stands in for with fixtures.

## Setup

- A TypeScript repo with a src folder, set up by following docs/quality-gates.md with every sample copied unedited.
- tyto-code-health installed in it from the build's commit.
- Each check starts from that repo's committed state, and reverts its edit afterwards.

### An unedited setup shows every setting matching

```gherkin
Given the repo, unedited
When  the user runs tyto-code-health --assess-settings from its root
Then  the command prints a count per dimension and the path of settings-assessment.md
And   every setting in that file reads as matching, its value beside the recommended one
```

If the file lists differs for a preset rule, the sample's and the repo's ESLint resolve it differently, such as by version.

### A loosened ESLint limit is shown beside the recommendation

```gherkin
Given the repo's eslint.config.mjs raises max-lines from 120 to 200
When  the user runs tyto-code-health --assess-settings
Then  settings-assessment.md shows max-lines at 200 beside 120, marked looser
```

If max-lines shows 120, the assessment read the sample rather than the config ESLint resolves for the repo's files.

### A gate dropped from CI shows as absent

```gherkin
Given the Lint step is deleted from .github/workflows/build.yml
When  the user runs tyto-code-health --assess-settings
Then  settings-assessment.md shows the lint step as absent from CI
```

### A difference the repo records shows its reason

```gherkin
Given report.config.mjs records the CI dimension as left out, with the reason "built on GitLab"
And   .github/workflows is deleted
When  the user runs tyto-code-health --assess-settings
Then  settings-assessment.md shows CI as left out, with the reason "built on GitLab"
```

### A repo with nothing adopted gets a usable plan

```gherkin
Given a TypeScript repo with only tyto-code-health installed
When  the user runs tyto-code-health --assess-settings
Then  a person could adopt the gates by working down settings-assessment.md's recommendations in order
```

The Then is a judgement: whether the recommendations read as steps, not a dump of differences.
