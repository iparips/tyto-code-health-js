---
created: 2026-12-16
updated: 2026-12-16
---

# Requirements Review: Extracting The Code Health Report

## Requirements Review

2026-12-16. The reviewer's verdict: not ready, 8 findings. All 8 fixed, so the requirements are ready.

### Req-1: D5 names lint rules that never reach the library [fixed]

D5 and the gate line said Tyto lints the library with its code-shape rules. Those apply to src/**/*.{ts,tsx} only (obsidian-tyto eslint.config.mjs lines 146-149, 168-180). eslint --print-config on a package file shows only eslint-plugin-obsidianmd's recommended set, and a scratch 42-line function passed.

Fixed: D5 and the gate line now name the recommended set, per the user's rule that whatever runs today still runs. Parking was not needed, since the user's answer already settles which rules.

### Req-2: The starting version contradicts the bump script [fixed]

The requirements set version 0.1.0 and then cut 0.1.0 through version-bump.mjs, which increments package.json's version.

Fixed: the version stays at 0.0.0, and version:minor cuts 0.1.0.

### Req-3: The vite.config.mts entry to drop does not exist [fixed]

The test include is scripts/**/tests/*.test.mjs, which Tyto's own script tests also use. The package's real entries are the dist/ ignore in eslint.config.mjs line 65 and .gitignore line 24.

Fixed: the line now drops those two and keeps the include.

### Req-4: git subtree split loses the history D2 promises [fixed]

The package became a folder at 0966e10. 17 earlier commits sit under scripts/report-page and scripts/report.mjs, priority-ranking.mjs's creation among them.

Fixed: D2 and the requirements now move the whole history with git filter-repo and path renames, which is what "relocate the history" asks.

### Req-5: References out of order, absolute and too many [fixed]

The open-first entry was second, links used /Users/... paths, and there were 8 entries.

Fixed: five entries, the open-first one first, code anchors as obsidian-tyto paths and doc links relative.

### Req-6: Two acceptance criteria assert nothing a person sees [fixed]

"with the coverage gate reading CoverageGate from the package" is not observable. The ESLint failure hint has no basis: ESLint and its config resolve from the repo root (runner/tool-paths.mjs line 16). "Runs the bin" fails, since the bin is not on PATH.

Fixed: the clause and the hint are gone, both checks run bunx tyto-code-health, and the gate check no longer names a format check prettier --write cannot fail.

### Req-7: D1's Option 2 names the old repo and tag form [fixed]

Option 2 said github:<owner>/tyto-code-health#v0.1.0.

Fixed: github:iparips/tyto-code-health-js#0.1.0, in the option, the decision and the requirements.

### Req-8: CoverageGate carries no system [fixed]

Fixed: CoverageGate (tyto-code-health) in the requirements; the acceptance criterion no longer names it.
