# Working On This Repo With An Agent

tyto-code-health runs coverage, fallow and ESLint over a repo and joins their output into one page and a ranked list of files to fix. It was extracted from obsidian-tyto, its first consumer.

## Skill Inputs

Values a skill resolves rather than hardcodes. A row here beats the same row in the user-level AGENTS.md.

| Skill | Variable                  | Value                         |
| ----- | ------------------------- | ----------------------------- |
| sdd   | work_dir                  | docs/spec                     |
| sdd   | sdd.work_lifecycle_stages | 1-ideas, 2-active, 3-archived |

No categories row, so a spec folder sits directly under a stage.

## Code Rules

The code-generation and code-unit-tests skills, through the user-level Skill Inputs. The code is plain ESM JavaScript under Node 22 or later.

## Build

Bun is pinned in package.json's packageManager. Raising it changes the bundle: rebuild dist/page.js in the same commit.

## Review Tooling

- Gate: `bun run verify`: the tests, ESLint, Prettier and the bundle check.

## Releasing

[docs/releasing.md](docs/releasing.md). Never push a tag or create a release unasked.
