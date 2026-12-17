import { copyFileSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { RepoFacts } from '../repo-facts.mjs'

const SAMPLE_WORKFLOW = join(import.meta.dirname, '..', '..', 'samples', 'build.yml')
const OWN_PACKAGE = {
  version: '0.1.0',
  dependencies: { fallow: '3.57.0', 'fallow-type-aware': '3.57.0' },
}

const SETUP_BUN = {
  run: null,
  uses: 'oven-sh/setup-bun@v2',
  with: { 'bun-version-file': 'package.json' },
}
const runs = (run) => ({ run, uses: null, with: null })

describe('RepoFacts', () => {
  describe('read', () => {
    let root
    let packageDir

    const writePackageJson = (scripts) =>
      writeFileSync(join(root, 'package.json'), JSON.stringify({ scripts }))

    beforeEach(() => {
      root = realpathSync(mkdtempSync(join(tmpdir(), 'repo-facts-')))
      packageDir = realpathSync(mkdtempSync(join(tmpdir(), 'repo-facts-package-')))
      writeFileSync(join(packageDir, 'package.json'), JSON.stringify(OWN_PACKAGE))
    })

    afterEach(() => {
      rmSync(root, { recursive: true, force: true })
      rmSync(packageDir, { recursive: true, force: true })
    })

    it('returns null packageJson, no workflows, no coverage scripts and no config files for an empty root', () => {
      expect(RepoFacts.read(root, packageDir)).toEqual({
        packageJson: null,
        ownPackage: { version: '0.1.0', fallow: '3.57.0', fallowTypeAware: '3.57.0' },
        fallowConfig: null,
        hasReportConfig: false,
        coverageScripts: [],
        workflows: [],
      })
    })

    it('returns the fallow config name and hasReportConfig true with .fallowrc.jsonc and report.config.mjs at the root', () => {
      writeFileSync(join(root, '.fallowrc.jsonc'), '{}')
      writeFileSync(join(root, 'report.config.mjs'), 'export default {}')

      const facts = RepoFacts.read(root, packageDir)

      expect([facts.fallowConfig, facts.hasReportConfig]).toEqual(['.fallowrc.jsonc', true])
    })

    it('returns null packageJson for a package.json that does not parse', () => {
      writeFileSync(join(root, 'package.json'), '{ not json')

      expect(RepoFacts.read(root, packageDir).packageJson).toBeNull()
    })

    it('returns the path with callsListGaps true for a test:coverage script that calls CoverageGate.listGaps', () => {
      mkdirSync(join(root, 'scripts'))
      writeFileSync(join(root, 'scripts', 'coverage-gate.mjs'), 'CoverageGate.listGaps(summary)')
      writePackageJson({
        'test:coverage': 'vitest run --coverage && node scripts/coverage-gate.mjs',
      })

      expect(RepoFacts.read(root, packageDir).coverageScripts).toEqual([
        { path: 'scripts/coverage-gate.mjs', callsListGaps: true },
      ])
    })

    it('returns no coverage script for a test:coverage script naming a file that does not exist', () => {
      writePackageJson({ 'test:coverage': 'vitest run --coverage && node scripts/missing.mjs' })

      expect(RepoFacts.read(root, packageDir).coverageScripts).toEqual([])
    })

    it("returns the steps of both jobs of samples/build.yml, with each step's run, uses and with", () => {
      mkdirSync(join(root, '.github', 'workflows'), { recursive: true })
      copyFileSync(SAMPLE_WORKFLOW, join(root, '.github', 'workflows', 'build.yml'))

      const [workflow] = RepoFacts.read(root, packageDir).workflows

      expect(workflow.steps).toEqual([
        { run: null, uses: 'actions/checkout@v5', with: null },
        SETUP_BUN,
        runs('bun install --frozen-lockfile'),
        runs('bun run typecheck'),
        runs('bun run test:coverage'),
        runs('bun run lint'),
        runs('bun run lint:fallow'),
        runs('bun run build'),
        { run: null, uses: 'actions/checkout@v5', with: { 'fetch-depth': 0 } },
        SETUP_BUN,
        runs('bun install --frozen-lockfile'),
        runs(expect.stringContaining('bun run report --base origin/main')),
        runs(expect.stringContaining('reports/priorities.md')),
        {
          run: null,
          uses: 'actions/upload-artifact@v4',
          with: {
            name: 'code-health-report',
            path: 'reports/',
            'retention-days': 30,
            'if-no-files-found': 'warn',
          },
        },
      ])
    })

    it('returns the file with its problem and no steps for a workflow that is not valid YAML', () => {
      mkdirSync(join(root, '.github', 'workflows'), { recursive: true })
      writeFileSync(join(root, '.github', 'workflows', 'broken.yaml'), 'jobs: [unclosed')

      expect(RepoFacts.read(root, packageDir).workflows).toEqual([
        {
          file: '.github/workflows/broken.yaml',
          steps: [],
          problem:
            'Flow sequence in block collection must be sufficiently indented and end with a ] at line 1, column 16:',
        },
      ])
    })
  })
})
