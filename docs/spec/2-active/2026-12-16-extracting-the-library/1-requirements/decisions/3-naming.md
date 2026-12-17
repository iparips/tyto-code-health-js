---
created: 2026-12-16
updated: 2026-12-16
---

# Decision On The Name: Extracting The Code Health Report

## D3: What are the package and its bin called? [resolved 2026-12-16]

### Decision

The repo is tyto-code-health-js; the package and its bin are tyto-code-health. The user: the repo name leaves room for an equivalent in another language, and the package needs no suffix to say what it is.

### Problem

The package and its bin are both code-health-report, and this repo's folder is tyto-code-health. A -js suffix was also floated.

Scenario: the plugin's package.json gains a report script, and a reader meets the name in the plugin's README.

### Option 1: tyto-code-health For Both

The plugin's script reads "report": "tyto-code-health".

Pros

- One name across the registry, the folder and the command.

Cons

- Every doc's command changes once.

### Option 2: tyto-code-health-js For Both

The plugin's script reads "report": "tyto-code-health-js".

Pros

- Says it is for JS and TS repos.

Cons

- Every npm package already implies JS, so the suffix adds little.
- The folder and repo need renaming.

### Option 3: Keep The code-health-report Bin

The package is tyto-code-health, and the plugin's script reads "report": "code-health-report".

Pros

- The README's commands stay as they are.

Cons

- Two names to remember.
- A generic bin name can collide with another package's in node_modules/.bin.

### Recommendation

Option 1. A -ts suffix would mislead: the code is plain JavaScript, and it reports on JavaScript repos too.
