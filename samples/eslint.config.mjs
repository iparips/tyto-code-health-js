import { existsSync, readdirSync } from 'node:fs'
import tseslint from 'typescript-eslint'
import { FunctionLengthOutsideDescribe } from 'tyto-code-health/eslint'
import { TEST_FILES } from './test-files.mjs'

// The ESLint config tyto-code-health recommends, taken from obsidian-tyto less its Obsidian rules.
// docs/eslint-config.md explains each block. Copy it, with test-files.mjs, to the repo root.

// Every folder under src is a package, entered through its index.ts. testUtils is the exception:
// it has no index, and tests import it by path. src is read where ESLint runs, the repo root, so
// --assess-settings can load this file from the package.
const PACKAGES = (existsSync('src') ? readdirSync('src', { withFileTypes: true }) : [])
  .filter((entry) => entry.isDirectory() && entry.name !== 'testUtils')
  .map((entry) => entry.name)
  .join('|')

const LOOPS = [
  'ForStatement',
  'ForInStatement',
  'ForOfStatement',
  'WhileStatement',
  'DoWhileStatement',
].map((selector) => ({ selector, message: 'Prefer map or forEach.' }))

// Preact passes DOM events through, so onChange on a text field fires on blur. Component props
// named onChange are callbacks and stay legal. A React repo deletes this: its onChange fires per keystroke.
const ON_CHANGE = {
  selector: "JSXOpeningElement[name.name=/^[a-z]/] > JSXAttribute[name.name='onChange']",
  message: 'onChange fires on blur. Use onInput on a text field.',
}

const HOOK_IN_TSX = 'Define a hook in a .ts file under hooks/, where it is held to 20 lines.'

// The size and shape limits. Every one fails the build, for source and test code alike.
const RULES = {
  'max-lines': ['error', { max: 120, skipBlankLines: true, skipComments: true }],
  'max-lines-per-function': ['error', { max: 20, skipBlankLines: true, skipComments: true }],
  'max-depth': ['error', 1],
  complexity: ['error', 10],
  'max-params': ['error', 4],
  'max-classes-per-file': ['error', 1],
  'no-param-reassign': ['error', { props: true }],
  'no-restricted-syntax': ['error', ...LOOPS],
  '@typescript-eslint/naming-convention': [
    'error',
    {
      selector: 'typeLike',
      format: null,
      custom: { regex: '(Result|Verdict)$', match: false },
    },
    {
      selector: ['parameter', 'classProperty', 'typeProperty', 'parameterProperty'],
      types: ['function'],
      format: null,
      suffix: ['Fn'],
      filter: { regex: '^(on[A-Z]|current$)', match: false },
    },
  ],
}

export default [
  { ignores: ['node_modules/', 'dist/', 'reports/', 'coverage/'] },
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { args: 'none' }],
      // Static methods here are `this`-free helpers, written to be passed to map and flatMap.
      '@typescript-eslint/unbound-method': ['error', { ignoreStatic: true }],
    },
  },
  { files: ['**/*.{js,mjs,cjs}'], ...tseslint.configs.disableTypeChecked },
  {
    // Code outside a package enters it through its index, which lists what it offers. Models are
    // imported by path, and views through views/index.ts.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/testUtils/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: `^(\\.{1,2}/)+(${PACKAGES})/(?!([^/]+/)*models/)(?!views$)`,
              message: "Import from the package's index, a models file or the views index.",
            },
            {
              regex: '^(\\.{1,2}/)*\\.{1,2}(/index)?$',
              message: 'A package never imports its own index. Import the file.',
            },
          ],
        },
      ],
    },
  },
  // A later no-restricted-syntax replaces an earlier one's options rather than adding to them, so
  // every block that sets it lists the loops and ON_CHANGE again.
  {
    files: ['src/**/*.tsx'],
    rules: { 'no-restricted-syntax': ['error', ...LOOPS, ON_CHANGE] },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: [...TEST_FILES, 'src/**/*.d.ts'],
    rules: RULES,
  },
  {
    // Markup is long but shallow, so a component gets 60 lines; branching is still held to 10. A
    // hook defined in a .tsx file would shelter under that limit, so none may be.
    files: ['src/**/*.tsx'],
    ignores: TEST_FILES,
    rules: {
      'max-lines-per-function': ['error', { max: 60, skipBlankLines: true, skipComments: true }],
      'no-restricted-syntax': [
        'error',
        ...LOOPS,
        ON_CHANGE,
        { selector: 'FunctionDeclaration[id.name=/^use[A-Z]/]', message: HOOK_IN_TSX },
        { selector: 'VariableDeclarator[id.name=/^use[A-Z]/]', message: HOOK_IN_TSX },
      ],
    },
  },
  {
    // A describe only groups tests, so tests swap the function limit for one that skips describe
    // and holds it, hooks and helpers.
    files: TEST_FILES,
    ignores: ['src/**/*.d.ts'],
    plugins: {
      tests: { rules: { 'max-lines-per-function': FunctionLengthOutsideDescribe.rule } },
    },
    rules: {
      ...RULES,
      'max-lines': ['error', { max: 240, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': 'off',
      'tests/max-lines-per-function': RULES['max-lines-per-function'],
      'no-restricted-syntax': ['error', ...LOOPS, ON_CHANGE],
    },
  },
  {
    // Test code is typed by its doubles rather than by the API. vi.fn() is any by construction,
    // expect(fake.method) is how Vitest asserts on a call, and a parked promise left unsettled is
    // often the case under test.
    files: TEST_FILES,
    rules: {
      '@typescript-eslint/unbound-method': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-floating-promises': 'off',
      '@typescript-eslint/no-unnecessary-type-assertion': 'off',
      '@typescript-eslint/await-thenable': 'off',
    },
  },
]
