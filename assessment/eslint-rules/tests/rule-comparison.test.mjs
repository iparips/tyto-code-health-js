import { describe, expect, it } from 'vitest'
import { RuleComparison } from '../rule-comparison.mjs'

const MAX_LINES = (max) => [2, { max, skipBlankLines: true, skipComments: true }]
const PATTERN = (regex) => [2, { patterns: [{ regex, message: 'Import the index.' }] }]

describe('RuleComparison', () => {
  describe('compare', () => {
    it('returns matches with the recommended off and the repo unset', () => {
      expect(RuleComparison.compare(undefined, [0])).toBe('matches')
    })

    it('returns stricter with the recommended off and the repo at error', () => {
      expect(RuleComparison.compare([2], [0])).toBe('stricter')
    })

    it('returns absent with the repo unset', () => {
      expect(RuleComparison.compare(undefined, [2])).toBe('absent')
    })

    it('returns looser with the repo at warn', () => {
      expect(RuleComparison.compare([1], [2])).toBe('looser')
    })

    it('returns matches for equal entries', () => {
      expect(RuleComparison.compare(MAX_LINES(120), MAX_LINES(120))).toBe('matches')
    })

    it('returns stricter for equal options at error against warn', () => {
      expect(RuleComparison.compare([2, 4], [1, 4])).toBe('stricter')
    })

    it('returns stricter for max-params 3 against 4', () => {
      expect(RuleComparison.compare([2, 3], [2, 4])).toBe('stricter')
    })

    it('returns looser for max-lines 200 against 120', () => {
      expect(RuleComparison.compare(MAX_LINES(200), MAX_LINES(120))).toBe('looser')
    })

    it('returns looser for warn with max 100 against error with max 120', () => {
      expect(RuleComparison.compare([1, { max: 100 }], [2, { max: 120 }])).toBe('looser')
    })

    it('returns differs for one number lower and one higher', () => {
      expect(RuleComparison.compare([2, { a: 1, b: 9 }], [2, { a: 5, b: 5 }])).toBe('differs')
    })

    it('returns differs for a different regex', () => {
      expect(RuleComparison.compare(PATTERN('^(a|b)/'), PATTERN('^(notes|views)/'))).toBe('differs')
    })
  })

  describe('describe', () => {
    it('writes absent, off, error 4 and error {"max":120} for undefined, [0], [2, 4] and [2, {max: 120}]', () => {
      const entries = [undefined, [0], [2, 4], [2, { max: 120 }]]

      expect(entries.map((entry) => RuleComparison.describe(entry))).toEqual([
        'absent',
        'off',
        'error 4',
        'error {"max":120}',
      ])
    })

    it('writes two options as a JSON array', () => {
      expect(RuleComparison.describe([1, 'always', { exceptAfterSingleLine: true }])).toBe(
        'warn ["always",{"exceptAfterSingleLine":true}]',
      )
    })
  })
})
