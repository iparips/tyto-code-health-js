---
created: 2026-12-16
updated: 2026-12-17
---

# Decisions On The Release: Extracting The Code Health Report

## D1: How does another repo install it: from npm, or from a git tag? [resolved 2026-12-16]

### Decision

Option 2, a git tag. The user: it avoids the overhead of publishing to the registry. The repo is tyto-code-health-js (D3), so the line is github:iparips/tyto-code-health-js#0.1.0, a bare version tag as in Tyto.

### Problem

Tyto's package.json has "code-health-report": "workspace:*", which only resolves inside Tyto. The plugin needs a line that works from its own checkout.

Scenario: the plugin adds the report as a dev dependency and runs bun install.

### Option 1: Publish To npm

The plugin runs bun add -d tyto-code-health and gets the package with dist/page.js already built by prepack.

Pros

- One ordinary dependency line in every consumer.
- The bundle build already exists in prepack.

Cons

- An npm account, and a publish step per release.
- The name must be free on the registry.

### Option 2: Install From A Git Tag

The plugin adds github:iparips/tyto-code-health-js#0.1.0. Bun skips a dependency's build scripts unless the consumer trusts it, so the bundle must already be in the repo.

Pros

- No registry account; a release is a tag.

Cons

- dist/page.js committed, and kept in step with its source by hand.
- A longer, less familiar dependency line.

### Recommendation

Option 1. The name was chosen with the registry in mind.

## D2: Keep the package's git history, or start the repo fresh? [resolved 2026-12-16]

### Decision

Option 1. The user: relocate the history to the new repo. That includes the 16 commits from before 0966e10 moved the code into scripts/code-health-report, so git filter-repo with path renames, not git subtree split, which stops at the move.

### Problem

The package's 9,000 lines came through 20 Tyto commits, most from the last three days. Its decisions are recorded in those commit messages and the Tyto specs they cite.

Scenario: a later session runs git blame on priority-ranking.mjs to learn why a weight is 3.

### Option 1: Keep History

The package's commits come over, from before and after it became a folder. Blame shows the Tyto commit that set the weight, citing its spec by name.

Pros

- Why-questions are answered in this repo.

Cons

- A history rewrite with git filter-repo before the first push.
- Old messages name paths this repo lacks.

### Option 2: Start Fresh

One commit, "Extracted from obsidian-tyto at <sha>". Blame stops there.

Pros

- A clean first commit.

Cons

- Every why-question becomes a trip to the other repo.

### Recommendation

Option 1.
