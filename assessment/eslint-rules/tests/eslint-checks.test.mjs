import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '../../../runner/report-config.mjs'
import { EslintChecks } from '../eslint-checks.mjs'

const PACKAGE_DIR = join(import.meta.dirname, '..', '..', '..')
const ROOT = join(import.meta.dirname, 'fixtures', 'max-lines')
const FILES = ['src/notes/note.ts', 'src/notes/tests/note.test.ts']

describe('EslintChecks', () => {
  describe('examine', () => {
    let dimension

    beforeAll(async () => {
      FILES.forEach((path) => {
        mkdirSync(dirname(join(ROOT, path)), { recursive: true })
        writeFileSync(join(ROOT, path), '')
      })
      dimension = await EslintChecks.examine({
        root: ROOT,
        packageDir: PACKAGE_DIR,
        settings: DEFAULT_SETTINGS,
      })
    })

    afterAll(() => {
      rmSync(join(ROOT, 'src'), { recursive: true, force: true })
    })

    it("returns max-lines looser for source .ts, recommending the sample's setting", () => {
      const row = dimension.rows.find(
        (candidate) => candidate.setting === 'max-lines' && candidate.kind === 'source .ts',
      )

      expect(row).toEqual({
        setting: 'max-lines',
        kind: 'source .ts',
        repo: 'error {"max":200,"skipBlankLines":true,"skipComments":true}',
        recommended: 'error {"max":120,"skipBlankLines":true,"skipComments":true}',
        comparison: 'looser',
        recommendation:
          'Set max-lines to error {"max":120,"skipBlankLines":true,"skipComments":true} in source .ts files.',
      })
    })

    it('notes that source .tsx rules are not assessed with no .tsx file in the fixture', () => {
      expect(dimension.notes).toEqual([
        'No source .tsx file in scope, so its rules are not assessed.',
      ])
    })
  })
})
