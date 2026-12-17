import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '../../../runner/report-config.mjs'
import { KindFiles } from '../kind-files.mjs'

describe('KindFiles', () => {
  describe('pick', () => {
    let root

    const touch = (...paths) =>
      paths.forEach((path) => {
        mkdirSync(dirname(join(root, path)), { recursive: true })
        writeFileSync(join(root, path), '')
      })

    beforeEach(() => {
      root = realpathSync(mkdtempSync(join(tmpdir(), 'kind-files-')))
    })

    afterEach(() => {
      rmSync(root, { recursive: true, force: true })
    })

    it('returns each kind with its file and sample path for src holding a .ts, a .tsx and a test file', () => {
      touch('src/notes/note.ts', 'src/views/view.tsx', 'src/notes/tests/note.test.ts')

      expect(KindFiles.pick(root, DEFAULT_SETTINGS)).toEqual([
        {
          kind: 'source .ts',
          file: 'src/notes/note.ts',
          samplePath: 'src/settings-assessment/file.ts',
        },
        {
          kind: 'source .tsx',
          file: 'src/views/view.tsx',
          samplePath: 'src/settings-assessment/component.tsx',
        },
        {
          kind: 'test',
          file: 'src/notes/tests/note.test.ts',
          samplePath: 'src/settings-assessment/tests/file.test.ts',
        },
      ])
    })

    it('returns the test kind with a .tsx sample path for a .tsx test file', () => {
      touch('src/views/tests/view.test.tsx')

      const [, , test] = KindFiles.pick(root, DEFAULT_SETTINGS)

      expect(test.samplePath).toBe('src/settings-assessment/tests/file.test.tsx')
    })

    it('returns source .tsx with a null file when there is no .tsx file', () => {
      touch('src/notes/note.ts')

      const [, tsx] = KindFiles.pick(root, DEFAULT_SETTINGS)

      expect(tsx.file).toBeNull()
    })

    it('returns every kind with a null file when there is no sourceRoot folder', () => {
      expect(KindFiles.pick(root, DEFAULT_SETTINGS).map((kindFile) => kindFile.file)).toEqual([
        null,
        null,
        null,
      ])
    })
  })
})
