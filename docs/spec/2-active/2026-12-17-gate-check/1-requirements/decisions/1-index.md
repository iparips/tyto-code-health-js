---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment: Decisions

Every decision and assumption the requirements raised. D numbers run on into the design's decisions.

- [2-recording-a-difference.md](2-recording-a-difference.md) - D8: a single setting or a whole dimension; D1: a `gates` setting in report.config.mjs
- [3-eslint-rules.md](3-eslint-rules.md) - D2: exact or at-least-as-strict limits; D3: which ESLint rules count
- [4-what-the-command-is.md](4-what-the-command-is.md) - D4: wiring only or running the gates; D5: a new flag or more of --doctor; D6: advisory, never failing the run
- [5-comparing-eslint-settings.md](5-comparing-eslint-settings.md) - D7: every resolved ESLint rule, non-numeric settings shown side by side

## Assumptions

- The Node API of ESLint 9 and 10, ESLint.calculateConfigForFile (ESLint), resolves a file's rules from the repo's own install, as the report runs the repo's eslint bin. If a repo's config loads only through the CLI, the ESLint check needs to spawn `eslint --print-config` instead, a smaller change.
- GitHub Actions is the only CI the assessment reads. Any other CI shows as absent unless the repo records the difference. If a second CI is wanted, it is a new reader beside the first.
- The scripts call one another with `bun run`, since the standard pins Bun. A repo calling them with `npm run` gets a false gap until the assessment accepts that form too.
- This repo does not run the assessment on itself: it is plain JavaScript with no typecheck, and it is the standard's source, not a consumer. If that changes, it needs its own recorded differences.
- The assessment resolves the repo's side of each ESLint rule against one real file of each kind the repo has: a .ts source file, a .tsx file and a test file. The recommended side is resolved at a fixed path the sample treats as that kind. A kind the repo lacks is skipped, and the output says so. If a repo's rules differ between two files of one kind, one file per kind misses it.
