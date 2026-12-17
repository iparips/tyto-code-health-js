import obsidianmd from 'eslint-plugin-obsidianmd'
import globals from 'globals'

// The recommended set treats a scripts/ folder as Node tooling, as Tyto linted this code. Here it sits
// at the root, so the blocks for code that runs in Obsidian, which leave scripts/ out, are dropped.
const isForObsidianRuntime = (block) => block.ignores?.includes('**/scripts/**')

export default [
  { ignores: ['node_modules/', 'dist/'] },
  ...obsidianmd.configs.recommended.filter((block) => !isForObsidianRuntime(block)),
  {
    files: ['**/*.{js,mjs}'],
    languageOptions: { globals: { ...globals.node, NodeJS: 'readonly' } },
  },
]
