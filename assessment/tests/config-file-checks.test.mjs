import { describe, expect, it } from 'vitest'
import { ConfigFileChecks } from '../config-file-checks.mjs'

describe('ConfigFileChecks', () => {
  describe('examine', () => {
    it('returns both rows matching, naming the fallow file, with .fallowrc.jsonc and report.config.mjs present', () => {
      const dimension = ConfigFileChecks.examine({
        fallowConfig: '.fallowrc.jsonc',
        hasReportConfig: true,
      })

      expect(dimension.rows.map((row) => [row.setting, row.repo, row.comparison])).toEqual([
        ['fallow-config', '.fallowrc.jsonc', 'matches'],
        ['report-config', 'report.config.mjs', 'matches'],
      ])
    })

    it('returns both rows absent with neither present', () => {
      const dimension = ConfigFileChecks.examine({ fallowConfig: null, hasReportConfig: false })

      expect(dimension.rows.map((row) => row.comparison)).toEqual(['absent', 'absent'])
    })
  })
})
