# The Recommended ESLint Config

samples/eslint.config.mjs is the ESLint config tyto-code-health recommends for a TypeScript repo tested with Vitest. It is obsidian-tyto's config less its Obsidian rules, and it holds code to the size and shape limits the report's priorities.md ranks against.

## Adopting It

1. Copy samples/eslint.config.mjs, samples/test-files.mjs and samples/report.config.mjs to the repo root.
2. Add typescript-eslint as a dev dependency, beside eslint.
3. Edit TEST_FILES in test-files.mjs to match where the repo keeps its tests. ESLint and the report both read it, so the two agree on what a test is.
4. Run `eslint . --max-warnings 0`, then `tyto-code-health`.

The config imports its one custom rule from the package, `tyto-code-health/eslint`, so the rule updates with the package. It assumes a src folder with one folder per package; the import rules below say what to change where that does not hold.

## The Size And Shape Limits

Every limit is an error, in source and test code alike.

| Rule                   | Limit                                   | Why                                              |
| ---------------------- | --------------------------------------- | ------------------------------------------------ |
| max-lines              | 120 per file, 240 in a test file        | a file with one purpose fits on two screens      |
| max-lines-per-function | 20, 60 in a .tsx component              | markup is long but shallow                       |
| max-depth              | 1                                       | a nested block is a function waiting to be named |
| complexity             | 10                                      | a function a reader can hold in their head       |
| max-params             | 4                                       | past four, the arguments want to be an object    |
| max-classes-per-file   | 1                                       | one class, one file, one name to find it by      |
| no-param-reassign      | props included                          | a caller's object changes only where it says so  |
| no-restricted-syntax   | no for, for-in, for-of, while, do-while | map and forEach say what a loop is for           |

Blank lines and comments do not count towards a line limit.

## Naming

@typescript-eslint/naming-convention enforces two names.

- A type may not end in Result or Verdict. Those suffixes name a shape, not the thing it holds.
- A parameter or property that holds a function ends in Fn, so a reader can tell a callback from a value. Names starting on followed by a capital, and current, are exempt: they are event handlers and React-style refs.

## Package Boundaries

Each folder under src is a package, entered through its index.ts. PACKAGES lists them by reading src at lint time, so a new folder is covered without editing the config.

- Code outside a package imports its index, a file under a models folder, or views/index.ts. Reaching past the index is an error.
- A package never imports its own index, which would make a cycle.
- src/testUtils is exempt: it has no index, and tests import it by path.

A repo without a src folder loads the config with no package names, and its src blocks match nothing. Point every `src` in it at the folder that holds the repo's packages, or delete PACKAGES and the no-restricted-imports block.

## Components And Hooks

- A .tsx component gets 60 lines rather than 20, since markup is long but shallow. Complexity stays at 10.
- A hook may not be defined in a .tsx file, where it would shelter under the 60. It goes in a .ts file under hooks/.
- onChange on a lowercase JSX element is an error. Preact fires it on blur, and onInput is the per-keystroke event. Delete ON_CHANGE in a React repo, where onChange already fires per keystroke.

## Test Code

Test files listed in TEST_FILES take the same limits, with three changes.

- max-lines is 240, since a test file lists cases.
- max-lines-per-function is swapped for tests/max-lines-per-function, the rule exported as `tyto-code-health/eslint`. It skips a callback handed to describe, describe.each or describe.skip, which only groups tests, and holds it, hooks and helpers to 20 lines.
- The typed rules that police doubles are off: no-unsafe-*, unbound-method, no-floating-promises, await-thenable and no-unnecessary-type-assertion. vi.fn() is any by construction, and expect(fake.method) is how Vitest asserts on a call.

## Ordering The Blocks

ESLint's flat config lets a later block replace an earlier one's options for the same rule, not add to them. Every block that sets no-restricted-syntax therefore lists LOOPS again, and the .tsx blocks list ON_CHANGE too. Add a selector to every block that sets the rule, or it vanishes from the files those blocks match.

## Weighting The Findings

samples/report.config.mjs passes TEST_FILES as testFiles and weighs naming-convention and no-restricted-syntax at 3 rather than 10. A rename or a loop rewritten as map is a smaller fix than splitting a function, so priorities.md ranks it lower.
