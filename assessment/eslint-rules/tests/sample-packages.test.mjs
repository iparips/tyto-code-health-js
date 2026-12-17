import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '../../../runner/report-config.mjs'
import { EslintRuleSets } from '../eslint-rule-sets.mjs'

// Its own file, so no other test has loaded the sample, and read src, before this one changes folder.
const PACKAGE_DIR = join(import.meta.dirname, '..', '..', '..')
const ROOT = join(import.meta.dirname, 'fixtures', 'sample-packages')
const SOURCE = {
  kind: 'source .ts',
  file: 'src/notes/note.ts',
  samplePath: 'src/settings-assessment/file.ts',
}

describe('EslintRuleSets', () => {
  describe('read', () => {
    const startFolder = process.cwd()

    beforeAll(() => {
      process.chdir(ROOT)
    })

    afterAll(() => {
      process.chdir(startFolder)
    })

    it("returns the sample's boundary regex naming (notes|views) from a working folder holding src/notes and src/views", async () => {
      const { kinds } = await EslintRuleSets.read({
        root: ROOT,
        packageDir: PACKAGE_DIR,
        settings: DEFAULT_SETTINGS,
        kindFiles: [SOURCE],
      })

      const [, { patterns }] = kinds[0].recommendedRules['no-restricted-imports']
      expect(patterns[0].regex).toContain('(notes|views)/')
    })
  })
})
