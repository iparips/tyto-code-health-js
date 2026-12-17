---
created: 2026-12-16
updated: 2026-12-17
---

# Decisions: Extracting The Code Health Report

D1 to D5 all resolved. Each is a mini ADR: the problem, each option with its pros and cons, and the recommendation.

- [2-release.md](2-release.md) - D1 a git tag, not npm; D2 history moves with the code
- [3-naming.md](3-naming.md) - D3 repo tyto-code-health-js, package and bin tyto-code-health
- [4-scope-and-gate.md](4-scope-and-gate.md) - D4 the plugin moves in its own spec afterwards; D5 Tyto's checks on the library's code run here

## Assumptions

- The licence stays AGPL-3.0-or-later, as in Tyto. If it should change, only the package.json field and a LICENSE file change.
- The repo is public on GitHub under the same owner as Tyto. If it is private, every consumer's install, CI included, needs credentials for it.
