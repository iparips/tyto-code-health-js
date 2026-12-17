import { existsSync, readdirSync } from 'node:fs'
import { extname, join } from 'node:path'
import { ScopeFiles } from '../../report-page/scope-files.mjs'

// Fixed paths, since the sample's blocks key on src and its own TEST_FILES, wherever the repo keeps
// its files. The real test file's extension is appended to the test path.
export const SAMPLE_PATHS = {
  'source .ts': 'src/settings-assessment/file.ts',
  'source .tsx': 'src/settings-assessment/component.tsx',
  test: 'src/settings-assessment/tests/file.test',
}

export class KindFiles {
  // [{ kind, file, samplePath }] in SAMPLE_PATHS order; file is null where the repo has none.
  static pick(root, settings) {
    const files = KindFiles.listInScope(root, settings)
    const isTest = (path) => ScopeFiles.isTest(path, settings.testFiles)
    const test = files.find(isTest) ?? null
    return [
      KindFiles.pickSource(
        'source .ts',
        files.filter((path) => !isTest(path)),
        '.ts',
      ),
      KindFiles.pickSource(
        'source .tsx',
        files.filter((path) => !isTest(path)),
        '.tsx',
      ),
      { kind: 'test', file: test, samplePath: `${SAMPLE_PATHS.test}${extname(test ?? '.ts')}` },
    ]
  }

  static pickSource(kind, sources, extension) {
    const file = sources.find((path) => extname(path) === extension) ?? null
    return { kind, file, samplePath: SAMPLE_PATHS[kind] }
  }

  static listInScope(root, settings) {
    if (!existsSync(join(root, settings.sourceRoot))) return []
    return readdirSync(join(root, settings.sourceRoot), { recursive: true })
      .map((relative) => `${settings.sourceRoot}/${relative.split('\\').join('/')}`)
      .filter((path) => ScopeFiles.isInScope(path, settings))
      .sort()
  }
}
