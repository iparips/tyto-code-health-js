---
created: 2026-12-17
updated: 2026-12-17
---

# Build Order

The history join comes first and adds no commit. Steps 2 to 6 commit in this repo, step 8 in obsidian-tyto. From step 2 on, every commit passes bun run verify. Nothing is pushed by the build: step 7 is the user's.

Before step 1, keep Tyto's baseline: its report, per [5-tyto.md](5-tyto.md) § Before Any Of It, and its test count for the package, per [6-unit-tests.md](6-unit-tests.md).

## Table of Contents

1. [Join The Tyto History](#1-join-the-tyto-history)
2. [Give The Package Its Own Gate](#2-give-the-package-its-own-gate)
3. [Name It tyto-code-health](#3-name-it-tyto-code-health)
4. [Run The Gate In CI](#4-run-the-gate-in-ci)
5. [Document It](#5-document-it)
6. [Add The Release Flow](#6-add-the-release-flow)
7. [The User Releases 0.1.0](#7-the-user-releases-010)
8. [Move Tyto Onto 0.1.0](#8-move-tyto-onto-010)

## 1. Join The Tyto History

Tyto's filtered history goes underneath, and this repo's own commits are replayed on top of it. Its commits are the spec's, touch only docs/spec, and were never pushed, so rewriting their hashes costs nothing. A merge with --allow-unrelated-histories would keep their hashes but leave two root commits and an empty merge.

Before starting:

- Tyto's main is clean and matches origin/main. Record its HEAD as T.
- Count Tyto's commits on the package since eda4293. Each one adds to the 39 expected below.
- In this repo: `git branch pre-join main`, a way back until the checks pass.

Then, with the scratch folder outside both repos:

```bash
git clone --no-local /Users/ilya/Code/obsidian-tyto <scratch>/tyto-filter
cd <scratch>/tyto-filter
git filter-repo --path scripts/code-health-report/ --path scripts/report-page/ --path scripts/report.mjs \
  --path-rename scripts/code-health-report/: \
  --path-rename scripts/report-page/:report-page/ \
  --path-rename scripts/report.mjs:bin/code-health-report.mjs
cd /Users/ilya/Code/tyto-code-health-js
git fetch --no-tags <scratch>/tyto-filter main:tyto-history
git rebase --autostash --root --onto tyto-history main
git branch -D tyto-history
```

- The renames put the pre-move files where 0966e10 moved them, so blame follows a file through the move without rename detection.
- --no-tags keeps Tyto's version tags out. A Tyto tag named 0.1.0 would collide with this repo's first release.
- --autostash carries the staged .gitignore across the rebase. AGENTS.md, CLAUDE.md and .idea/ are untracked, and no filtered commit holds those paths.

Checks before deleting pre-join:

- git log --oneline counts 39 Tyto commits, plus T's extras, plus this repo's own.
- The oldest commit is "Add the code health report script and code city"; the first of this repo's own sits directly on the last Tyto commit.
- `git diff pre-join HEAD -- docs` is empty.
- The tree outside docs/ matches `git -C /Users/ilya/Code/obsidian-tyto archive T scripts/code-health-report`, compared with diff -r.
- `git log --format=%s -- report-page/priority-ranking.mjs` ends at "Write a ranked priorities file from bun run report".

## 2. Give The Package Its Own Gate

Per [3-package-and-gate.md](3-package-and-gate.md): package.json's name, scripts, packageManager and devDependencies, prepack removed. The name changes here, before the first install, because bun.lock records it and a later install does not rewrite it. Then eslint.config.mjs, vitest.config.mjs, .prettierrc, .prettierignore, LICENSE.md; .gitignore less line 93; bun install, committing bun.lock; bun run build, committing dist/page.js. bun run verify passes, and the test count matches Tyto's, per [6-unit-tests.md](6-unit-tests.md). Its first format run rewrites the spec's tables to Prettier's layout, as Tyto formats its own specs; commit them with this step.

## 3. Name It tyto-code-health

package.json's bin, git mv of the bin, its comment, and the D6 strings and tests per [6-unit-tests.md](6-unit-tests.md). A grep for code-health-report outside docs/spec then hits only README.md, which step 5 rewrites.

## 4. Run The Gate In CI

.github/workflows/verify.yml.

## 5. Document It

README.md and AGENTS.md per [3-package-and-gate.md](3-package-and-gate.md). CLAUDE.md, the symlink to AGENTS.md, is committed with it.

## 6. Add The Release Flow

version-bump.mjs and the version scripts, docs/releasing.md, per [4-release.md](4-release.md).

## 7. The User Releases 0.1.0

The build stops here and asks the user to:

1. Create the public repo, `gh repo create iparips/tyto-code-health-js --public --source . --remote origin`, and push main.
2. Follow docs/releasing.md from step 2 with version:minor. The notes session is interactive, which an agent's shell cannot host.

The build resumes when the user says 0.1.0 is released. It then runs the "tagged package installs from git" acceptance check in an empty scratch folder.

## 8. Move Tyto Onto 0.1.0

Built from obsidian-tyto's own spec, 2026-12-17b-installing-the-health-report, which replaces [5-tyto.md](5-tyto.md). In obsidian-tyto, one commit. Tyto's bun run verify passes, and bun run report's priorities.md and summary.txt match the baseline apart from dates, timings and the D6 line.
