// A row: { setting, kind, repo, recommended, comparison, recommendation }. kind names the ESLint
// file kind and is null elsewhere; recommendation is '' unless comparison is absent or looser.
export class AssessmentRow {
  static build({ setting, kind = null, repo, recommended, comparison, recommendation = '' }) {
    return { setting, kind, repo, recommended, comparison, recommendation }
  }

  // A Dimension: { id, title, adoption, rows, notes, leftOut }. adoption is the one step
  // recommended when every row is absent; leftOut is the reason gates gives, or null.
  static buildDimension({ id, title, adoption, rows, notes = [] }) {
    return { id, title, adoption, rows, notes, leftOut: null }
  }

  static buildLeftOut(row, reason) {
    return { ...row, comparison: `left out: ${reason}`, recommendation: '' }
  }
}
