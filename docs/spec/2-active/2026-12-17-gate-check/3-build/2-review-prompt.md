---
created: 2026-12-17
updated: 2026-12-17
---

# Build Review Prompt: Gate Assessment

Starts the build's review session; the build's handover runs it with new-agent-tab.

```text
Review the build of the spec in docs/spec/2-active/2026-12-17-gate-check. You did not write this code: read it cold, against the spec.

Load the sdd skill and run its Review Build workflow. The build reviewer the skill resolves owns the checks; Review Build owns verifying, fixing and recording what they find.

You may write 3-build/review.md, 3-build/review-test-coverage.md, the Build row and file links in index.md, and the code fixes for findings you judge real. You may also write a parked finding's decision in the build spec's decisions file. Leave 3-build/handoff-to-review.md as the builder wrote it, and every other file as you found it.
```
