---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment Design: Decisions

The design raised no decision.

## Assumptions

- A lower number is stricter for every numeric option the sample sets, all of them maximums. A sample rule with a minimum, such as id-length's min, would read inverted.
- An editor's ESLint runs from the repo root, so the sample reading src from the working folder changes nothing there. An editor started from a subfolder would see no package names, and the boundary rule would go quiet in it, not wrong.
- Options compare structurally, so a repo listing the same no-restricted-syntax selectors in another order reads differs. The sample's lists are copied, not written by hand, so an order change means an edit.
