import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '../../runner/report-config.mjs'
import { SettingsAssessor } from '../settings-assessor.mjs'

const PACKAGE_DIR = join(import.meta.dirname, '..', '..')
const { version: VERSION } = JSON.parse(readFileSync(join(PACKAGE_DIR, 'package.json'), 'utf8'))

describe('SettingsAssessor', () => {
  describe('assess', () => {
    let root

    beforeEach(() => {
      root = realpathSync(mkdtempSync(join(tmpdir(), 'settings-assessor-')))
      writeFileSync(join(root, 'package.json'), '{}')
    })

    afterEach(() => {
      rmSync(root, { recursive: true, force: true })
    })

    it("returns the seven dimensions in order, ci left out, and this package's version for a bare repo with gates { ci: 'built on GitLab' }", async () => {
      const settings = { ...DEFAULT_SETTINGS, gates: { ci: 'built on GitLab' } }

      const assessment = await SettingsAssessor.assess({ root, packageDir: PACKAGE_DIR, settings })

      expect({
        version: assessment.version,
        dimensions: assessment.dimensions.map((dimension) => [dimension.id, dimension.leftOut]),
      }).toEqual({
        version: VERSION,
        dimensions: [
          ['dependencies', null],
          ['scripts', null],
          ['eslint', null],
          ['coverage', null],
          ['config-files', null],
          ['bun', null],
          ['ci', 'built on GitLab'],
        ],
      })
    })
  })
})
