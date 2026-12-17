import { describe, expect, it } from 'vitest'
import { AssessmentRow } from '../assessment-row.mjs'

describe('AssessmentRow', () => {
  describe('buildLeftOut', () => {
    it("returns comparison 'left out: <reason>' and an empty recommendation for a looser row", () => {
      const row = AssessmentRow.build({
        setting: 'fallow',
        repo: '3.50.0',
        recommended: '3.57.0',
        comparison: 'looser',
        recommendation: 'Pin fallow at 3.57.0.',
      })

      expect(AssessmentRow.buildLeftOut(row, 'pinned elsewhere')).toEqual({
        setting: 'fallow',
        kind: null,
        repo: '3.50.0',
        recommended: '3.57.0',
        comparison: 'left out: pinned elsewhere',
        recommendation: '',
      })
    })
  })
})
