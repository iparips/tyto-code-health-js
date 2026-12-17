import { AssessmentRow } from './assessment-row.mjs'

// Config files: the fallow config and report.config.mjs at the root.
export class ConfigFileChecks {
  static examine(facts) {
    return AssessmentRow.buildDimension({
      id: 'config-files',
      title: 'Config files',
      adoption: 'Copy samples/.fallowrc.jsonc and samples/report.config.mjs to the repo root.',
      rows: [
        ConfigFileChecks.judgeFile({
          setting: 'fallow-config',
          found: facts.fallowConfig,
          recommended: '.fallowrc.json or .fallowrc.jsonc',
          recommendation: 'Copy samples/.fallowrc.jsonc to the repo root.',
        }),
        ConfigFileChecks.judgeFile({
          setting: 'report-config',
          found: facts.hasReportConfig ? 'report.config.mjs' : null,
          recommended: 'report.config.mjs',
          recommendation: 'Copy samples/report.config.mjs to the repo root.',
        }),
      ],
    })
  }

  static judgeFile({ setting, found, recommended, recommendation }) {
    return AssessmentRow.build({
      setting,
      repo: found ?? 'absent',
      recommended,
      comparison: found === null ? 'absent' : 'matches',
      recommendation: found === null ? recommendation : '',
    })
  }
}
