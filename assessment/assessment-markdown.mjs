import { MarkdownTable } from './markdown-table.mjs'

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
        `Against tyto-code-health ${assessment.version}. The summary counts every setting; each dimension lists only the settings that differ from the one docs/quality-gates.md recommends.`,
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
    return MarkdownTable.render(SUMMARY_COLUMNS, rows)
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
    const differing = AssessmentMarkdown.listDiffering(dimension.rows)
    if (differing.length === 0) return ['Every setting matches.']
    return [MarkdownTable.render(SETTING_COLUMNS, AssessmentMarkdown.toCells(differing))]
  }

  static renderKind(dimension, kind, file) {
    const rows = AssessmentMarkdown.listDiffering(dimension.rows.filter((row) => row.kind === kind))
    const cells = rows.map((row) => [row.setting, row.repo, row.recommended, row.comparison])
    const title = `${kind[0].toUpperCase()}${kind.slice(1)}`
    const body =
      cells.length === 0 ? 'Every rule matches.' : MarkdownTable.render(RULE_COLUMNS, cells)
    return [`### ${title}: ${file}`, body]
  }

  // A matching setting needs no attention, so only the summary counts it.
  static listDiffering(rows) {
    return rows.filter((row) => row.comparison !== 'matches')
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

  static countRows(rows) {
    const counts = Object.fromEntries(COMPARISONS.map((comparison) => [comparison, 0]))
    rows.forEach((row) => {
      counts[row.comparison.startsWith('left out') ? 'left out' : row.comparison] += 1
    })
    return counts
  }
}
