---
created: 2026-12-16
updated: 2026-12-17
---

# Extracting The Code Health Report Into Its Own Repo

## Status

Shipped 2026-12-17 as 0.1.0, at 01800d1. Tyto's move onto the package, step 8 of the build order, is a spec of its own in obsidian-tyto: 2026-12-17b-installing-the-health-report.

| Stage        | Reviewed   | Findings     |
| ------------ | ---------- | ------------ |
| Requirements | 2026-12-16 | 8: 8 fixed   |
| Design       | 2026-12-17 | 10: 10 fixed |
| Build        | no         |              |

Moves obsidian-tyto's scripts/code-health-report into this repo as a package installed from a git tag, and moves Tyto onto it, so the open-or-create-file plugin can install it.

## Requirements

- [1-requirements/1-requirements.md](1-requirements/1-requirements.md) - what moves, what the new repo needs, and what changes in Tyto
- [1-requirements/2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks a person runs: Tyto unchanged, the released package, the plugin trial
- [1-requirements/3-review.md](1-requirements/3-review.md) - what the requirements review found and what became of each finding
- [1-requirements/decisions/1-index.md](1-requirements/decisions/1-index.md) - D1 to D5, all resolved, and the assumptions
- [1-requirements/decisions/2-release.md](1-requirements/decisions/2-release.md) - D1 a git tag, not npm; D2 the history moves
- [1-requirements/decisions/3-naming.md](1-requirements/decisions/3-naming.md) - D3 the repo, package and bin names
- [1-requirements/decisions/4-scope-and-gate.md](1-requirements/decisions/4-scope-and-gate.md) - D4 the plugin's own spec; D5 Tyto's checks run here

## Design

- [2-design/1-prompt.md](2-design/1-prompt.md) - the prompt that handed the design to a fresh session; spent
- [2-design/2-design.md](2-design/2-design.md) - goal, what was verified, behaviour change and the release sequence
- [2-design/3-package-and-gate.md](2-design/3-package-and-gate.md) - package.json, the ESLint, Vitest and Prettier configs, CI, README and AGENTS.md
- [2-design/4-release.md](2-design/4-release.md) - version-bump.mjs's changes, the notes prompt, docs/releasing.md
- [2-design/5-tyto.md](2-design/5-tyto.md) - every change in obsidian-tyto, with replacement text
- [2-design/6-unit-tests.md](2-design/6-unit-tests.md) - the moved suite and the cases D6 changes
- [2-design/7-tasks.md](2-design/7-tasks.md) - build order, the history join first
- [2-design/8-decisions.md](2-design/8-decisions.md) - D6, the package name in the report's output, resolved, and the assumptions
- [2-design/9-review.md](2-design/9-review.md) - what the design review found and what became of each finding

## Build

- [3-build/1-prompt.md](3-build/1-prompt.md) - the prompt that starts the build session
- [3-build/2-review-prompt.md](3-build/2-review-prompt.md) - the prompt that starts the build's review session
