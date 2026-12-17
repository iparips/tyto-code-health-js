import { copyFileSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { CiChecks } from '../ci-checks.mjs'
import { RepoFacts } from '../repo-facts.mjs'

const PACKAGE_DIR = join(import.meta.dirname, '..', '..')
const SAMPLE_WORKFLOW = join(PACKAGE_DIR, 'samples', 'build.yml')

const SETUP_BUN = {
  run: null,
  uses: 'oven-sh/setup-bun@v2',
  with: { 'bun-version-file': 'package.json' },
}
const runs = (run) => ({ run, uses: null, with: null })
const STEPS = [
  SETUP_BUN,
  runs('bun run typecheck'),
  runs('bun run test:coverage'),
  runs('bun run lint'),
  runs('bun run lint:fallow'),
  runs('bun run build'),
  runs('bun run report'),
]

const factsWith = (steps) => ({ workflows: [{ file: 'build.yml', steps, problem: null }] })
const comparisonOf = (dimension, setting) =>
  dimension.rows.find((row) => row.setting === setting).comparison

describe('CiChecks', () => {
  describe('examine', () => {
    let root

    beforeEach(() => {
      root = realpathSync(mkdtempSync(join(tmpdir(), 'ci-checks-')))
    })

    afterEach(() => {
      rmSync(root, { recursive: true, force: true })
    })

    it('returns every row matching for samples/build.yml read through RepoFacts.read', () => {
      mkdirSync(join(root, '.github', 'workflows'), { recursive: true })
      copyFileSync(SAMPLE_WORKFLOW, join(root, '.github', 'workflows', 'build.yml'))
      writeFileSync(join(root, 'package.json'), '{}')

      const dimension = CiChecks.examine(RepoFacts.read(root, PACKAGE_DIR))

      expect(dimension.rows.map((row) => row.comparison)).toEqual(Array(7).fill('matches'))
    })

    it('returns lint-step absent, recommending a step for it, with the Lint step deleted', () => {
      const steps = STEPS.filter((step) => step.run !== 'bun run lint')

      const row = CiChecks.examine(factsWith(steps)).rows[2]

      expect(row).toEqual({
        setting: 'lint-step',
        kind: null,
        repo: 'absent',
        recommended: 'a step running bun run lint alone',
        comparison: 'absent',
        recommendation:
          'Add a step running bun run lint to the build job, as samples/build.yml does.',
      })
    })

    it('returns typecheck and lint looser when they run in one step', () => {
      const steps = [runs('bun run typecheck && bun run lint'), ...STEPS.slice(4)]

      const dimension = CiChecks.examine(factsWith(steps))

      expect([
        comparisonOf(dimension, 'typecheck-step'),
        comparisonOf(dimension, 'lint-step'),
      ]).toEqual(['looser', 'looser'])
    })

    it('returns every gate step absent with only bun run verify in a step', () => {
      const dimension = CiChecks.examine(factsWith([runs('bun run verify')]))

      expect(dimension.rows.slice(0, 5).map((row) => row.comparison)).toEqual(
        Array(5).fill('absent'),
      )
    })

    it('returns setup-bun-from-pin looser for setup-bun with bun-version: latest', () => {
      const steps = [{ ...SETUP_BUN, with: { 'bun-version': 'latest' } }]

      expect(comparisonOf(CiChecks.examine(factsWith(steps)), 'setup-bun-from-pin')).toBe('looser')
    })

    it('shows the pinned setup-bun beside the recommendation when an unpinned one comes first', () => {
      const steps = [{ ...SETUP_BUN, with: { 'bun-version': 'latest' } }, SETUP_BUN]

      const row = CiChecks.examine(factsWith(steps)).rows.find(
        (candidate) => candidate.setting === 'setup-bun-from-pin',
      )

      expect([row.repo, row.comparison]).toEqual(['{"bun-version-file":"package.json"}', 'matches'])
    })

    it('returns every row absent with no workflows', () => {
      const dimension = CiChecks.examine({ workflows: [] })

      expect(dimension.rows.map((row) => row.comparison)).toEqual(Array(7).fill('absent'))
    })

    it('adds a note naming the file for a workflow with a problem', () => {
      const facts = {
        workflows: [{ file: '.github/workflows/broken.yml', steps: [], problem: 'bad' }],
      }

      expect(CiChecks.examine(facts).notes).toEqual([
        '.github/workflows/broken.yml did not parse, so it adds no steps: bad',
      ])
    })
  })
})
