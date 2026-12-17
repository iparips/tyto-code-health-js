import { describe, expect, it } from 'vitest'
import { AssessmentMarkdown } from '../assessment-markdown.mjs'

const row = (setting, comparison, overrides = {}) => ({
  setting,
  kind: null,
  repo: 'x',
  recommended: 'y',
  comparison,
  recommendation: '',
  ...overrides,
})

const dimension = (title, rows, overrides = {}) => ({
  id: title.toLowerCase(),
  title,
  adoption: `Adopt ${title}.`,
  rows,
  notes: [],
  leftOut: null,
  ...overrides,
})

const assessmentOf = (...dimensions) => ({ version: '0.1.0', dimensions })
const sectionOf = (markdown, heading) => markdown.split(`## ${heading}\n\n`)[1].split('\n\n## ')[0]

describe('AssessmentMarkdown', () => {
  describe('render', () => {
    it('lists the recommendation of a looser row, prefixed with the dimension title', () => {
      const looser = row('fallow', 'looser', { recommendation: 'Pin fallow at 3.57.0.' })
      const markdown = AssessmentMarkdown.render(
        assessmentOf(dimension('Dependencies', [row('eslint', 'matches'), looser])),
      )

      expect(sectionOf(markdown, 'Recommendations')).toBe('1. Dependencies: Pin fallow at 3.57.0.')
    })

    it('lists the adoption step alone for a dimension whose rows are all absent', () => {
      const rows = [
        row('lint-step', 'absent', { recommendation: 'Add lint.' }),
        row('build-step', 'absent', { recommendation: 'Add build.' }),
      ]

      const markdown = AssessmentMarkdown.render(assessmentOf(dimension('CI', rows)))

      expect(sectionOf(markdown, 'Recommendations')).toBe('1. CI: Adopt CI.')
    })

    it('reads Nothing to change under Recommendations with nothing absent or looser', () => {
      const markdown = AssessmentMarkdown.render(
        assessmentOf(dimension('Bun', [row('package-manager', 'matches')])),
      )

      expect(sectionOf(markdown, 'Recommendations')).toBe('Nothing to change.')
    })

    it('shows Left out with the reason and no table for a left-out dimension', () => {
      const ci = dimension('CI', [row('lint-step', 'left out: built on GitLab')], {
        leftOut: 'built on GitLab',
      })

      const markdown = AssessmentMarkdown.render(assessmentOf(ci))

      expect(markdown.endsWith('## CI\n\nLeft out: built on GitLab.\n')).toBe(true)
    })

    it('writes a cell holding a pipe escaped', () => {
      const markdown = AssessmentMarkdown.render(
        assessmentOf(dimension('Scripts', [row('lint', 'looser', { repo: 'a | b' })])),
      )

      expect(sectionOf(markdown, 'Scripts')).toContain('| lint | a \\| b | y | looser |  |')
    })

    it("writes an h3 per kind, naming the repo's file, for an ESLint dimension with two kinds", () => {
      const eslint = dimension(
        'ESLint',
        [
          row('complexity', 'matches', { kind: 'source .ts' }),
          row('complexity', 'matches', { kind: 'test' }),
        ],
        {
          kindFiles: [
            { kind: 'source .ts', file: 'src/a.ts' },
            { kind: 'test', file: 'src/tests/a.test.ts' },
          ],
        },
      )

      const markdown = AssessmentMarkdown.render(assessmentOf(eslint))

      expect(markdown.split('\n').filter((line) => line.startsWith('### '))).toEqual([
        '### Source .ts: src/a.ts',
        '### Test: src/tests/a.test.ts',
      ])
    })

    it('lists only the rows that differ in a dimension holding a matching and a looser row', () => {
      const rows = [row('eslint', 'matches'), row('fallow', 'looser')]

      const markdown = AssessmentMarkdown.render(assessmentOf(dimension('Dependencies', rows)))

      expect(sectionOf(markdown, 'Dependencies')).toBe(
        [
          '| Setting | Repo | Recommended | Comparison | Recommendation |',
          '| --- | --- | --- | --- | --- |',
          '| fallow | x | y | looser |  |\n',
        ].join('\n'),
      )
    })

    it('reads Every setting matches in place of a table for a dimension whose rows all match', () => {
      const markdown = AssessmentMarkdown.render(
        assessmentOf(dimension('Bun', [row('package-manager', 'matches')])),
      )

      expect(markdown.endsWith('## Bun\n\nEvery setting matches.\n')).toBe(true)
    })

    it('reads Every rule matches under the h3 of an ESLint kind whose rules all match', () => {
      const eslint = dimension('ESLint', [row('complexity', 'matches', { kind: 'test' })], {
        kindFiles: [{ kind: 'test', file: 'src/tests/a.test.ts' }],
      })

      const markdown = AssessmentMarkdown.render(assessmentOf(eslint))

      expect(sectionOf(markdown, 'ESLint')).toBe(
        '### Test: src/tests/a.test.ts\n\nEvery rule matches.\n',
      )
    })

    it('writes notes on a dimension above its tables', () => {
      const ci = dimension('CI', [row('lint-step', 'absent')], {
        notes: ['broken.yml did not parse.'],
      })

      const markdown = AssessmentMarkdown.render(assessmentOf(ci))

      expect(sectionOf(markdown, 'CI').startsWith('broken.yml did not parse.\n\n| Setting |')).toBe(
        true,
      )
    })
  })

  describe('renderCounts', () => {
    it('prints only the comparisons that occur, with their counts, for a dimension with matches and absent rows', () => {
      const rows = [row('a', 'matches'), row('b', 'matches'), row('c', 'absent')]

      const lines = AssessmentMarkdown.renderCounts(
        assessmentOf(dimension('Scripts', rows)),
        'r.md',
      )

      expect(lines.split('\n')[1]).toBe('  Scripts        2 matches, 1 absent')
    })

    it('prints left out with the reason for a left-out dimension', () => {
      const ci = dimension('CI', [], { leftOut: 'built on GitLab' })

      const lines = AssessmentMarkdown.renderCounts(assessmentOf(ci), 'r.md')

      expect(lines.split('\n')[1]).toBe('  CI             left out: built on GitLab')
    })

    it('prints no settings assessed for a dimension with no rows', () => {
      const lines = AssessmentMarkdown.renderCounts(assessmentOf(dimension('ESLint', [])), 'r.md')

      expect(lines.split('\n')[1]).toBe('  ESLint         no settings assessed')
    })

    it('ends with Written to and the path', () => {
      const lines = AssessmentMarkdown.renderCounts(
        assessmentOf(),
        'reports/settings-assessment.md',
      )

      expect(lines).toBe(
        'Settings assessment, against tyto-code-health 0.1.0\n\nWritten to reports/settings-assessment.md',
      )
    })
  })
})
