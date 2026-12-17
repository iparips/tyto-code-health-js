export const COMPARISONS = ['matches', 'stricter', 'looser', 'differs', 'absent', 'left out']

const SETTING_COLUMNS = ['Setting', 'Repo', 'Recommended', 'Comparison', 'Recommendation']
const RULE_COLUMNS = ['Rule', 'Repo', 'Recommended', 'Comparison']
const SUMMARY_COLUMNS = [
  'Dimension',
  'Matches',
  'Stricter',
  'Looser',
  'Differs',
  'Absent',
  'Left out',
]
const TITLE_WIDTH = 15

// settings-assessment.md and the stdout counts. No date, so two runs on one repo state diff clean.
export class AssessmentMarkdown {
  static render(assessment) {
    return (
      [
        '# Settings Assessment',
        `Against tyto-code-health ${assessment.version}. Each setting beside the one docs/quality-gates.md recommends.`,
        '## Summary',
        AssessmentMarkdown.renderSummary(assessment.dimensions),
        '## Recommendations',
        AssessmentMarkdown.renderRecommendations(assessment.dimensions),
        ...assessment.dimensions.flatMap((dimension) =>
          AssessmentMarkdown.renderDimension(dimension),
        ),
      ].join('\n\n') + '\n'
    )
  }

  static renderCounts(assessment, file) {
    return [
      `Settings assessment, against tyto-code-health ${assessment.version}`,
      ...assessment.dimensions.map(
        (dimension) =>
          `  ${dimension.title.padEnd(TITLE_WIDTH)}${AssessmentMarkdown.describeCounts(dimension)}`,
      ),
      '',
      `Written to ${file}`,
    ].join('\n')
  }

  static describeCounts(dimension) {
    if (dimension.leftOut !== null) return `left out: ${dimension.leftOut}`
    const counts = AssessmentMarkdown.countRows(dimension.rows)
    const occurring = COMPARISONS.filter((comparison) => counts[comparison] > 0)
    if (occurring.length === 0) return 'no settings assessed'
    return occurring.map((comparison) => `${counts[comparison]} ${comparison}`).join(', ')
  }

  static renderSummary(dimensions) {
    const rows = dimensions.map((dimension) => {
      const counts = AssessmentMarkdown.countRows(dimension.rows)
      return [dimension.title, ...COMPARISONS.map((comparison) => String(counts[comparison]))]
    })
    return AssessmentMarkdown.renderTable(SUMMARY_COLUMNS, rows)
  }

  static renderRecommendations(dimensions) {
    const lines = dimensions.flatMap((dimension) =>
      AssessmentMarkdown.listRecommendations(dimension).map(
        (line) => `${dimension.title}: ${line}`,
      ),
    )
    if (lines.length === 0) return 'Nothing to change.'
    return lines.map((line, index) => `${index + 1}. ${line}`).join('\n')
  }

  // A dimension with nothing present recommends its adoption step, not one line per row.
  static listRecommendations(dimension) {
    if (dimension.leftOut !== null) return []
    if (dimension.rows.every((row) => row.comparison === 'absent')) return [dimension.adoption]
    return dimension.rows.map((row) => row.recommendation).filter((line) => line !== '')
  }

  static renderDimension(dimension) {
    const heading = `## ${dimension.title}`
    if (dimension.leftOut !== null) return [heading, `Left out: ${dimension.leftOut}.`]
    return [heading, ...dimension.notes, ...AssessmentMarkdown.renderTables(dimension)]
  }

  static renderTables(dimension) {
    if (dimension.kindFiles !== undefined)
      return dimension.kindFiles.flatMap(({ kind, file }) =>
        AssessmentMarkdown.renderKind(dimension, kind, file),
      )
    if (dimension.rows.length === 0) return []
    return [
      AssessmentMarkdown.renderTable(SETTING_COLUMNS, AssessmentMarkdown.toCells(dimension.rows)),
    ]
  }

  static renderKind(dimension, kind, file) {
    const rows = dimension.rows.filter((row) => row.kind === kind)
    const cells = rows.map((row) => [row.setting, row.repo, row.recommended, row.comparison])
    const title = `${kind[0].toUpperCase()}${kind.slice(1)}`
    return [`### ${title}: ${file}`, AssessmentMarkdown.renderTable(RULE_COLUMNS, cells)]
  }

  static toCells(rows) {
    return rows.map((row) => [
      row.setting,
      row.repo,
      row.recommended,
      row.comparison,
      row.recommendation,
    ])
  }

  static renderTable(columns, rows) {
    const line = (cells) =>
      `| ${cells.map((cell) => AssessmentMarkdown.escapeCell(cell)).join(' | ')} |`
    return [line(columns), line(columns.map(() => '---')), ...rows.map(line)].join('\n')
  }

  // The boundary regex holds (notes|views), and a workflow's run can span lines.
  static escapeCell(cell) {
    return String(cell).replaceAll('|', '\\|').replaceAll('\n', ' ')
  }

  static countRows(rows) {
    const counts = Object.fromEntries(COMPARISONS.map((comparison) => [comparison, 0]))
    rows.forEach((row) => {
      counts[row.comparison.startsWith('left out') ? 'left out' : row.comparison] += 1
    })
    return counts
  }
}
