---
created: 2026-12-16
updated: 2026-12-17
---

# Acceptance Criteria: Extracting The Code Health Report

## Setup

- Before the move, run bun run report in obsidian-tyto and keep a copy of reports/priorities.md and reports/summary.txt
- Tag 0.1.0 pushed to tyto-code-health-js, with dist/page.js committed
- A checkout of the open-or-create-file plugin with a clean working tree

### Tyto's report is unchanged

```gherkin
Given Tyto depends on the released package
When  the user runs bun run report in obsidian-tyto
Then  priorities.md and summary.txt match the copies kept before the move, apart from dates, timings and priorities.md naming tyto-code-health on its generated line (D6)
And   reports/index.html opens from disk and shows the same tree
```

### Tyto's gate still passes

```gherkin
Given Tyto depends on the released package
When  the user runs bun run verify in obsidian-tyto
Then  it passes
```

### The tagged package installs from git

```gherkin
Given an empty folder outside every repo
When  the user runs bun add -d github:iparips/tyto-code-health-js#0.1.0 there
Then  node_modules/tyto-code-health holds dist/page.js
And   bunx tyto-code-health --doctor names the page bundle as present
```

A missing bundle most likely means dist/page.js was left out of the tagged commit.

### The plugin can run it

```gherkin
Given the plugin's checkout with the package installed as a dev dependency
And   json added to its Vitest coverage reporters
When  the user runs bunx tyto-code-health from the plugin's root
Then  every step that is on reports ran
And   reports/index.html shows the plugin's src tree
```

Leave the plugin's checkout as it was afterwards: its own spec adopts the report (D4).

### A clean clone passes its own gate

```gherkin
Given a fresh clone of this repo
When  the user installs its dependencies and runs the gate
Then  the tests, lint and bundle check all pass
```
