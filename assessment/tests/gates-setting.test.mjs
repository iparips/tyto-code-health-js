import { describe, expect, it } from 'vitest'
import { GatesSetting } from '../gates-setting.mjs'

const UNKNOWN_KEY = (key) =>
  `unknown gates key ${key}; a key is a dimension, dependencies, scripts, eslint, coverage, config-files, bun or ci, or dimension/setting`

const row = (setting, kind = null) => ({
  setting,
  kind,
  repo: 'absent',
  recommended: 'x',
  comparison: 'absent',
  recommendation: `Add ${setting}.`,
})

const leftOut = (setting, reason, kind = null) => ({
  setting,
  kind,
  repo: 'absent',
  recommended: 'x',
  comparison: `left out: ${reason}`,
  recommendation: '',
})

const dimension = (id, rows) => ({ id, title: id, adoption: '', rows, notes: [], leftOut: null })

const DIMENSIONS = [
  dimension('eslint', [row('max-lines', 'source .ts'), row('complexity', 'source .ts')]),
  dimension('ci', [row('lint-step'), row('build-step')]),
]

describe('GatesSetting', () => {
  describe('findProblems', () => {
    it('returns no problems for an empty object', () => {
      expect(GatesSetting.findProblems({})).toEqual([])
    })

    it('returns the must-be-an-object problem alone for an array', () => {
      expect(GatesSetting.findProblems(['ci'])).toEqual([
        'gates must be an object of dimension or setting to reason',
      ])
    })

    it('returns no problems for a dimension key, a dimension/setting key and an eslint rule key holding a slash', () => {
      const gates = {
        ci: 'built on GitLab',
        'scripts/build': 'nothing to build',
        'eslint/@typescript-eslint/no-explicit-any': 'generated types',
      }

      expect(GatesSetting.findProblems(gates)).toEqual([])
    })

    it('returns the unknown-key problem listing the dimensions for a key naming no dimension', () => {
      expect(GatesSetting.findProblems({ builds: 'none' })).toEqual([UNKNOWN_KEY('builds')])
    })

    it('returns the unknown-key problem for scripts/format, a setting the dimension does not have', () => {
      expect(GatesSetting.findProblems({ 'scripts/format': 'none' })).toEqual([
        UNKNOWN_KEY('scripts/format'),
      ])
    })

    it('returns the unknown-key problem for eslint/ with no rule id', () => {
      expect(GatesSetting.findProblems({ 'eslint/': 'none' })).toEqual([UNKNOWN_KEY('eslint/')])
    })

    it('returns the needs-a-reason problem naming the key for an empty reason', () => {
      expect(GatesSetting.findProblems({ ci: '' })).toEqual([
        'gates ci needs a reason, as a non-empty string',
      ])
    })
  })

  describe('markLeftOut', () => {
    it('returns the dimensions unchanged with no gates', () => {
      expect(GatesSetting.markLeftOut(DIMENSIONS, {})).toEqual(DIMENSIONS)
    })

    it('returns ci with leftOut set and every row reading left out when ci is recorded', () => {
      const [, ci] = GatesSetting.markLeftOut(DIMENSIONS, { ci: 'built on GitLab' })

      expect(ci).toEqual({
        id: 'ci',
        title: 'ci',
        adoption: '',
        rows: [leftOut('lint-step', 'built on GitLab'), leftOut('build-step', 'built on GitLab')],
        notes: [],
        leftOut: 'built on GitLab',
      })
    })

    it('returns only the max-lines rows left out, with no recommendation, when eslint/max-lines is recorded', () => {
      const [eslint] = GatesSetting.markLeftOut(DIMENSIONS, { 'eslint/max-lines': 'long files' })

      expect(eslint.rows).toEqual([
        leftOut('max-lines', 'long files', 'source .ts'),
        row('complexity', 'source .ts'),
      ])
    })

    it('adds a note naming the key to the eslint dimension when eslint/no-such-rule is recorded', () => {
      const [eslint] = GatesSetting.markLeftOut(DIMENSIONS, { 'eslint/no-such-rule': 'why' })

      expect(eslint.notes).toEqual([
        'gates names eslint/no-such-rule, which the recommended config does not set.',
      ])
    })

    it('adds no note to an eslint dimension with no rows when eslint/no-such-rule is recorded', () => {
      const [eslint] = GatesSetting.markLeftOut([dimension('eslint', [])], {
        'eslint/no-such-rule': 'why',
      })

      expect(eslint.notes).toEqual([])
    })
  })
})
