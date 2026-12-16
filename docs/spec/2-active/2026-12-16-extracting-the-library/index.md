---
created: 2026-12-16
updated: 2026-12-16
---

# Extracting The Code Health Report Into Its Own Repo

## Status

Active.

| Stage        | Reviewed   | Findings   |
| ------------ | ---------- | ---------- |
| Requirements | 2026-12-16 | 8: 8 fixed |
| Design       | no         |            |
| Build        | no         |            |

Moves obsidian-tyto's scripts/code-health-report into this repo as a package installed from a git tag, and moves Tyto onto it, so the open-or-create-file plugin can install it.

## Requirements

- [1-requirements/1-requirements.md](1-requirements/1-requirements.md) - what moves, what the new repo needs, and what changes in Tyto
- [1-requirements/2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks a person runs: Tyto unchanged, the released package, the plugin trial
- [1-requirements/3-review.md](1-requirements/3-review.md) - what the requirements review found and what became of each finding
- [1-requirements/decisions/1-index.md](1-requirements/decisions/1-index.md) - D1 to D5, all resolved, and the assumptions

## Design

- [2-design/1-prompt.md](2-design/1-prompt.md) - the prompt that hands the design to a fresh session
