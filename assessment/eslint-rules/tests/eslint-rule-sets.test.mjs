import { mkdtempSync, realpathSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '../../../runner/report-config.mjs'
import { EslintRuleSets } from '../eslint-rule-sets.mjs'

const PACKAGE_DIR = join(import.meta.dirname, '..', '..', '..')
const FIXTURES = join(import.meta.dirname, 'fixtures')
const SOURCE = {
  kind: 'source .ts',
  file: 'src/notes/note.ts',
  samplePath: 'src/settings-assessment/file.ts',
}
const TEST = {
  kind: 'test',
  file: 'src/notes/tests/note.test.ts',
  samplePath: 'src/settings-assessment/tests/file.test.ts',
}
const SAMPLE_MAX_LINES = [2, { max: 120, skipBlankLines: true, skipComments: true }]

const read = (fixture, kindFiles, settings = DEFAULT_SETTINGS) =>
  EslintRuleSets.read({
    root: join(FIXTURES, fixture),
    packageDir: PACKAGE_DIR,
    settings,
    kindFiles,
  })

describe('EslintRuleSets', () => {
  describe('read', () => {
    it("returns the sample's max-lines beside the repo's 200 for source .ts", async () => {
      const { kinds } = await read('max-lines', [SOURCE])

      expect([kinds[0].recommendedRules['max-lines'], kinds[0].repoRules['max-lines']]).toEqual([
        SAMPLE_MAX_LINES,
        [2, { max: 200, skipBlankLines: true, skipComments: true }],
      ])
    })

    it('returns empty repoRules and the did-not-load note, once for two kinds, for a config that throws on load', async () => {
      const { kinds, notes } = await read('throws', [SOURCE, TEST])

      expect([kinds.map((kind) => kind.repoRules), notes]).toEqual([
        [{}, {}],
        ["The repo's ESLint config did not load: broken repo config, so every rule reads absent."],
      ])
    })

    it('returns empty repoRules for that kind and the ignores note for a config that ignores the source file', async () => {
      const { kinds, notes } = await read('ignores-source', [SOURCE])

      expect([kinds[0].repoRules, notes]).toEqual([
        {},
        ["The repo's ESLint config ignores src/notes/note.ts."],
      ])
    })

    it('resolves the repo side from eslintConfig naming a config file in another folder', async () => {
      const settings = { ...DEFAULT_SETTINGS, eslintConfig: 'configs/eslint.config.mjs' }

      const { kinds } = await read('other-config', [SOURCE], settings)

      expect(kinds[0].repoRules['max-params']).toEqual([2, 6])
    })

    it('returns the not-installed note and no kinds for a root from which eslint does not resolve', async () => {
      const root = realpathSync(mkdtempSync(join(tmpdir(), 'eslint-rule-sets-')))

      const ruleSets = await EslintRuleSets.read({
        root,
        packageDir: PACKAGE_DIR,
        settings: DEFAULT_SETTINGS,
        kindFiles: [SOURCE],
      })

      rmSync(root, { recursive: true, force: true })
      expect(ruleSets).toEqual({
        kinds: [],
        notes: ['ESLint is not installed in the repo, so no rule is assessed.'],
      })
    })
  })
})
