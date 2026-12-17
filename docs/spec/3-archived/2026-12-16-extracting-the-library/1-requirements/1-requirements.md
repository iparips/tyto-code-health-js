---
created: 2026-12-16
updated: 2026-12-17
---

# Extracting The Code Health Report Into Its Own Repo

## Motivation

The code health report lives in obsidian-tyto as a workspace package, scripts/code-health-report. It runs coverage, fallow and ESLint over a repo and joins their output into one page and a ranked priorities.md.

2026-12-15b-code-health-report-library made it self-contained but kept it inside Tyto, with the move deferred "when a second repo wants it" (its D1). The open-or-create-file Obsidian plugin now wants it. A workspace package cannot be installed from another repo, so the move is due.

Decisions are in [decisions/1-index.md](decisions/1-index.md), and the checks a person runs in [2-acceptance-criteria.md](2-acceptance-criteria.md).

## In Scope

### The New Repo

- Move scripts/code-health-report into this repo with its whole git history, the commits before 0966e10 moved it into a workspace package included, through git filter-repo with path renames (D2). A git subtree split would stop at 0966e10.
- The repo is tyto-code-health-js; the package and its bin are tyto-code-health (D3). Keep private, so nothing publishes it to npm by accident, and leave its version at 0.0.0 until the first release.
- Give it its own gate, running every check Tyto's bun run verify runs on this code today (D5): the unit tests under Vitest, ESLint with the config Tyto applies to this folder, and prettier --write. That ESLint config is eslint-plugin-obsidianmd's recommended set alone, as the plugin applies it to a scripts/ folder. The plugin treats that folder as Node tooling and leaves out the rules for code running in Obsidian. Tyto's code-shape rules cover src only. Add the check that the committed bundle matches its source.
- A CI workflow that runs the gate on every push.
- Rewrite the README's install and run lines for the new name, and take out anything only Tyto needs.
- AGENTS.md: the repo's rules, its Skill Inputs, and a Review Tooling section naming the gate.

### Versioning And Release

A release is a git tag a consumer installs from, with no registry (D1).

- Commit dist/page.js, since Bun does not build a git dependency on install. The gate fails when it differs from a fresh build of the page's source.
- Take Tyto's version-bump.mjs and its version:patch, version:minor and version:major scripts. Drop the manifest.json and versions.json steps, which only an Obsidian plugin needs.
- Keep its release notes session, with the prompt reworded for this repo's readers: someone running the report in their own repo.
- Take docs/developer/2-releasing.md, adapted: verify, bump, review the notes, push the tag, and gh release create with the notes file. There are no assets to attach, so Tyto's release build job does not come over.
- Tags are bare versions, as in Tyto: 0.1.0, not v0.1.0.
- Cut 0.1.0 through that process, with version:minor from 0.0.0.

### Moving Tyto Onto It

Tyto's report must not change: the page and priorities.md it gets after the move are the ones it has now.

- Delete scripts/code-health-report and its workspaces entry in package.json.
- Depend on the package by its tag: github:iparips/tyto-code-health-js#0.1.0.
- Point bun run report and report:branch at the installed bin. The build step goes, since the bundle ships in the package.
- Import CoverageGate (tyto-code-health) in scripts/coverage-gate.mjs from the new package name.
- Drop the scripts/code-health-report/dist/ lines from eslint.config.mjs's ignores and from .gitignore. vite.config.mts's scripts/**/tests/*.test.mjs include stays, since Tyto's own script tests use it.
- Repoint docs/developer/3-code-health-report.md at the new repo's README.
- Leave Tyto's archived specs as written: they record where the code was.

## Out of Scope

- Any change to what the report does. New features land in this repo once it is the only copy.
- Adopting it in the open-or-create-file plugin, beyond the trial run the acceptance criteria need. A small spec in the plugin's repo does that once this one ships (D4).

## References

### Task

Code anchors are paths in obsidian-tyto.

- scripts/code-health-report/package.json - open first: the bin, exports, files list, dependencies and prepack the release builds on
- package.json, eslint.config.mjs and .gitignore - open when moving Tyto: the workspace entry, the report scripts, and every line naming the package
- version-bump.mjs and docs/developer/2-releasing.md - open when adding versioning: the bump, tag and notes flow this repo takes

### Project

- [The package README](../../../../../../obsidian-tyto/scripts/code-health-report/README.md) - open when rewriting it: what a repo supplies and how it runs

### Architecture

- [Tyto's code health report doc](../../../../../../obsidian-tyto/docs/developer/3-code-health-report.md) - open when repointing it: which half stays Tyto's
