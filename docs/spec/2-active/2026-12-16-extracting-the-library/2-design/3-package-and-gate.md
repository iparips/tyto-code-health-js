---
created: 2026-12-17
updated: 2026-12-17
---

# Package And Gate

Paths are this repo's, after the history join puts the package at its root.

## Table of Contents

1. [package.json](#packagejson)
2. [eslint.config.mjs (new)](#eslintconfigmjs-new)
3. [Vitest, Prettier And The Licence](#vitest-prettier-and-the-licence)
4. [.gitignore](#gitignore)
5. [CI: .github/workflows/verify.yml (new)](#ci-githubworkflowsverifyyml-new)
6. [README.md](#readmemd)
7. [AGENTS.md](#agentsmd)

## package.json

| Field           | Today                                          | New                                                |
|-----------------|------------------------------------------------|----------------------------------------------------|
| name            | code-health-report                             | tyto-code-health                                   |
| version         | 0.0.0                                          | unchanged until version:minor cuts 0.1.0           |
| private         | true                                           | unchanged: a git install ignores it                |
| bin             | code-health-report: bin/code-health-report.mjs | tyto-code-health: bin/tyto-code-health.mjs         |
| exports, files  | ./coverage-gate; the files list                | unchanged; a git install ignores files             |
| scripts         | build, prepack                                 | build, the gate's scripts, version:*; prepack goes |
| packageManager  | none                                           | bun@1.3.13, Tyto's pin                             |
| devDependencies | none                                           | Tyto's ranges, below                               |

prepack goes because D1 rules out npm pack, and a git install never runs it. Dependencies, peerDependencies and engines stay as they are.

```json
{
  "scripts": {
    "build": "bun build report-page/page/main.mjs --format iife --target browser --outfile dist/page.js",
    "test": "vitest run --no-watch",
    "lint": "eslint . --max-warnings 0",
    "format": "prettier --write . --log-level warn",
    "check:bundle": "bun run build && git ls-files --error-unmatch dist/page.js > /dev/null && git diff --exit-code -- dist/page.js",
    "verify": "bun run test && bun run lint && bun run format && bun run check:bundle",
    "version:major": "bun run version-bump.mjs major",
    "version:minor": "bun run version-bump.mjs minor",
    "version:patch": "bun run version-bump.mjs patch"
  },
  "devDependencies": {
    "eslint": "^9",
    "eslint-plugin-obsidianmd": "^0.6.0",
    "globals": "14.0.0",
    "happy-dom": "^21.0.4",
    "prettier": "^3.5.3",
    "typescript": "^5.0.0",
    "typescript-eslint": "^8.70.0",
    "vitest": "^4.1.12"
  }
}
```

- check:bundle fails when dist/page.js is untracked, since git diff passes an untracked file. After a change under report-page/page, the gate fails until the rebuilt bundle is staged.
- globals is pinned at the version eslint-plugin-obsidianmd 0.6.0 pins. typescript and typescript-eslint are the plugin's peers.
- The bin moves with git mv to bin/tyto-code-health.mjs. Its line-2 comment names the bin, so it reads `// tyto-code-health: every code health tool in turn, ...`. Nothing imports the bin by path.

## eslint.config.mjs (new)

The recommended set, as the plugin applies it to a scripts folder: the runtime blocks dropped, Node's globals on every file. If a plugin upgrade renames the marker, the dropped blocks come back and lint fails loudly.

```javascript
import obsidianmd from 'eslint-plugin-obsidianmd'
import globals from 'globals'

// The recommended set treats a scripts/ folder as Node tooling, as Tyto linted this code. Here it sits
// at the root, so the blocks for code that runs in Obsidian, which leave scripts/ out, are dropped.
const isForObsidianRuntime = (block) => block.ignores?.includes('**/scripts/**')

export default [
  { ignores: ['node_modules/', 'dist/'] },
  ...obsidianmd.configs.recommended.filter((block) => !isForObsidianRuntime(block)),
  { files: ['**/*.{js,mjs}'], languageOptions: { globals: { ...globals.node, NodeJS: 'readonly' } } },
]
```

## Vitest, Prettier And The Licence

- vitest.config.mjs (new): include `**/tests/*.test.mjs`, environment happy-dom, and Tyto's timeouts: test 10000, hook 10000, teardown 5000. Every test file imports from vitest, so globals stay off.
- .prettierrc (new): Tyto's, byte for byte.
- .prettierignore (new): dist/, since Prettier would reformat the bundle and fail the bundle check; LICENSE.md, with Tyto's comment.
- LICENSE.md (new): Tyto's AGPL text, matching package.json's licence field.

## .gitignore

The file is staged in this repo already, as the user wrote it. Delete line 93, `dist`. Change nothing else. .idea/ stays untracked: the build stages files by name, never with git add -A.

## CI: .github/workflows/verify.yml (new)

On push to any branch and pull_request to main. One job on ubuntu-latest, timeout 10 minutes, contents read:

1. actions/checkout@v5.
2. oven-sh/setup-bun@v2 with bun-version-file: package.json. The bundle check needs the Bun that built the committed bundle.
3. bun install --frozen-lockfile.
4. Test: bun run test. Lint: bun run lint. Bundle: bun run check:bundle.

Separate steps, as in Tyto's build.yml, so a red run names the check. format is left out, as there: it rewrites files and cannot fail.

## README.md

The package README becomes the repo's. The changes are the name, the install, one line naming Tyto's workflow, and the build:

- h1 "tyto-code-health". A new first section, Installing It: `bun add -d github:iparips/tyto-code-health-js#<tag>`, with tags as bare versions and the releases page for the list. The Table of Contents gains it as entry 1, and the rest renumber.
- Line 134 names Tyto's Build issue workflow. Its opening becomes "Where an agent runs the report, as in a CI workflow that hands an issue to an agent," and the rest of the line stays.
- `code-health-report` becomes `tyto-code-health` in the commands at lines 32, 40 and 46, and in the import at line 116.
- Building It, replaced: "dist/page.js is committed, since a git install runs no build. After a change under report-page/page, run `bun run build` and commit the bundle with the change. bun run verify fails while the two differ." Then one line linking docs/releasing.md.

## AGENTS.md

Keep the lead and the Skill Inputs table. Add, in this order:

- Code Rules: "The code-generation and code-unit-tests skills, through the user-level Skill Inputs. The code is plain ESM JavaScript under Node 22 or later."
- Build: "Bun is pinned in package.json's packageManager. Raising it changes the bundle: rebuild dist/page.js in the same commit."
- Review Tooling, one bullet: "Gate: `bun run verify`: the tests, ESLint, Prettier and the bundle check."
- Releasing: "[docs/releasing.md](docs/releasing.md). Never push a tag or create a release unasked."
