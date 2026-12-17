---
created: 2026-12-16
updated: 2026-12-17
---

# Decisions On Scope And Gate: Extracting The Code Health Report

## D4: Does this spec also move the plugin onto the report? [resolved 2026-12-16]

### Decision

Option 1. The user: once this work is complete, a new small spec in the plugin's repo moves it onto the report.

### Problem

The plugin is the reason for the move, but its settings are its own: which test globs, which ESLint config, which rules weigh less.

Scenario: the build finishes and the user wants the plugin's first report.

### Option 1: Trial Run Only

The acceptance criteria run the report in the plugin's checkout and leave it uncommitted. Adopting it is a spec in the plugin's repo. The user has a report, and nothing in the plugin changed.

Pros

- The plugin's settings are decided in its own repo.

Cons

- A second, small spec in the plugin's repo.

### Option 2: Adopt It Here

The build also commits the plugin's dependency, report script and report.config.mjs. The user has the report wired into the plugin.

Pros

- One spec delivers the whole goal.

Cons

- One build changes three checkouts.
- The plugin's settings are decided from outside its repo.

### Recommendation

Option 1.

## D5: Which checks run on the library's own code once it leaves Tyto? [resolved 2026-12-16]

### Decision

Option 1: every check Tyto runs on the library's code today runs in this repo. The user: whatever runs in Tyto today should still run once the library is used. That is the unit tests under Vitest, ESLint with the config Tyto applies to this folder, which is eslint-plugin-obsidianmd's recommended set alone, as the plugin applies it to a scripts/ folder, and prettier --write. Tyto's code-shape rules, function length among them, cover src only and never reached this code. Tyto's own checks on its own code are unchanged, which the acceptance criteria check.

### Problem

Today bun run verify in Tyto checks the library's code along with Tyto's: Vitest runs its tests through vite.config.mts, ESLint lints it with eslint-plugin-obsidianmd's recommended set, and Prettier formats it. Once the code moves out, none of that reaches it unless this repo runs it.

Scenario: a later change in this repo adds code the recommended set flags, such as an unused variable.

### Option 1: The Same Checks, Run Here

This repo runs the tests, ESLint with the same recommended set, and Prettier, plus a check that the committed bundle matches its source. The flagged code fails the gate, as it would in Tyto.

Pros

- The code is held to what it is held to today.

Cons

- An Obsidian plugin's lint rules on a library that is not one.

### Option 2: Tests Only

This repo runs the unit tests and the bundle check. The flagged code passes.

Pros

- Less tooling to set up.

Cons

- Lint findings are caught by review alone.

### Recommendation

Option 1. Running the report on itself can come later.
