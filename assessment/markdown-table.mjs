export class MarkdownTable {
  static render(columns, rows) {
    const line = (cells) => `| ${cells.map((cell) => MarkdownTable.escapeCell(cell)).join(' | ')} |`
    return [line(columns), line(columns.map(() => '---')), ...rows.map(line)].join('\n')
  }

  // The boundary regex holds (notes|views), and a workflow's run can span lines.
  static escapeCell(cell) {
    return String(cell).replaceAll('|', '\\|').replaceAll('\n', ' ')
  }
}
