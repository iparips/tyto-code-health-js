// A row: { setting, kind, repo, recommended, comparison, recommendation }. kind names the ESLint
// file kind and is null elsewhere; recommendation is '' unless comparison is absent or looser.
export class AssessmentRow {
  static build({ setting, kind = null, repo, recommended, comparison, recommendation = '' }) {
    return { setting, kind, repo, recommended, comparison, recommendation }
  }

  static buildLeftOut(row, reason) {
    return { ...row, comparison: `left out: ${reason}`, recommendation: '' }
  }
}
