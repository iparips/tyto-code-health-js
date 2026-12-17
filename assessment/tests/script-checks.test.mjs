import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { RECOMMENDED_SCRIPTS, ScriptChecks } from '../script-checks.mjs'

const QUALITY_GATES = join(import.meta.dirname, '..', '..', 'docs', 'quality-gates.md')
const SCRIPTS = {
  typecheck: 'tsc --noEmit',
  'test:coverage': 'vitest run --coverage && bun scripts/coverage-gate.mjs',
  lint: 'eslint .',
  'lint:fallow': 'fallow',
  build: 'bun build src/main.ts',
  verify:
    'bun run typecheck && bun run test:coverage && bun run lint && bun run lint:fallow && bun run build',
}

const factsWith = (scripts) => ({ packageJson: { scripts } })
const comparisons = (dimension) => dimension.rows.map((row) => [row.setting, row.comparison])

describe('ScriptChecks', () => {
  describe('examineScripts', () => {
    it('keeps RECOMMENDED_SCRIPTS equal to the scripts docs/quality-gates.md lists', () => {
      const [, fence] = readFileSync(QUALITY_GATES, 'utf8').match(/```json\n([\s\S]*?)```/)

      expect(RECOMMENDED_SCRIPTS).toEqual(JSON.parse(fence))
    })

    it('returns every row matching with every script present and verify running each gate', () => {
      const dimension = ScriptChecks.examineScripts(factsWith(SCRIPTS))

      expect(comparisons(dimension)).toEqual([
        ['typecheck', 'matches'],
        ['test:coverage', 'matches'],
        ['lint', 'matches'],
        ['lint:fallow', 'matches'],
        ['build', 'matches'],
        ['verify', 'matches'],
        ['verify-runs-typecheck', 'matches'],
        ['verify-runs-test:coverage', 'matches'],
        ['verify-runs-lint', 'matches'],
        ['verify-runs-lint:fallow', 'matches'],
        ['verify-runs-build', 'matches'],
      ])
    })

    it("returns lint absent, recommending the docs' command, with lint missing", () => {
      const { lint: _, ...scripts } = SCRIPTS

      const row = ScriptChecks.examineScripts(factsWith(scripts)).rows[2]

      expect(row).toEqual({
        setting: 'lint',
        kind: null,
        repo: 'absent',
        recommended: 'eslint . --max-warnings 0',
        comparison: 'absent',
        recommendation: 'Add a lint script: eslint . --max-warnings 0',
      })
    })

    it('returns verify-runs-lint absent and verify-runs-lint:fallow matching for verify running bun run lint:fallow but not bun run lint', () => {
      const facts = factsWith({ ...SCRIPTS, verify: 'bun run lint:fallow' })

      const rows = ScriptChecks.examineScripts(facts).rows.slice(8, 10)

      expect(rows.map((row) => [row.setting, row.comparison])).toEqual([
        ['verify-runs-lint', 'absent'],
        ['verify-runs-lint:fallow', 'matches'],
      ])
    })
  })

  describe('examineCoverage', () => {
    it('returns coverage-gate matching, naming the script, for a coverage script calling CoverageGate.listGaps', () => {
      const facts = {
        coverageScripts: [{ path: 'scripts/coverage-gate.mjs', callsListGaps: true }],
      }

      const [row] = ScriptChecks.examineCoverage(facts).rows

      expect([row.repo, row.comparison]).toEqual(['scripts/coverage-gate.mjs', 'matches'])
    })

    it('returns coverage-gate absent when test:coverage runs no such script', () => {
      const facts = { coverageScripts: [{ path: 'scripts/other.mjs', callsListGaps: false }] }

      const [row] = ScriptChecks.examineCoverage(facts).rows

      expect(row.comparison).toBe('absent')
    })
  })
})
