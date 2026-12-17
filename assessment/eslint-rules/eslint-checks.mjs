import { AssessmentRow } from '../assessment-row.mjs'
import { EslintRuleSets } from './eslint-rule-sets.mjs'
import { KindFiles } from './kind-files.mjs'
import { RuleComparison } from './rule-comparison.mjs'

const NEEDS_RECOMMENDATION = ['absent', 'looser']

// The ESLint dimension: every rule the sample resolves, per file kind, beside the repo's setting.
export class EslintChecks {
  // Dimension: eslint, with kindFiles [{ kind, file }] so the markdown can name each kind's file.
  static async examine({ root, packageDir, settings }) {
    const kindFiles = KindFiles.pick(root, settings)
    const ruleSets = await EslintRuleSets.read({ root, packageDir, settings, kindFiles })
    const dimension = AssessmentRow.buildDimension({
      id: 'eslint',
      title: 'ESLint',
      adoption: 'Adopt the recommended ESLint config, per docs/eslint-config.md.',
      rows: ruleSets.kinds.flatMap((kindRules) => EslintChecks.buildRows(kindRules)),
      notes: [...EslintChecks.noteMissingKinds(kindFiles), ...ruleSets.notes],
    })
    return { ...dimension, kindFiles: ruleSets.kinds.map(({ kind, file }) => ({ kind, file })) }
  }

  static noteMissingKinds(kindFiles) {
    return kindFiles
      .filter((kindFile) => kindFile.file === null)
      .map(({ kind }) => `No ${kind} file in scope, so its rules are not assessed.`)
  }

  static buildRows({ kind, repoRules, recommendedRules }) {
    return Object.keys(recommendedRules)
      .sort()
      .map((rule) => EslintChecks.buildRow(kind, rule, repoRules[rule], recommendedRules[rule]))
  }

  static buildRow(kind, rule, repoEntry, recommendedEntry) {
    const comparison = RuleComparison.compare(repoEntry, recommendedEntry)
    const recommended = RuleComparison.describe(recommendedEntry)
    return AssessmentRow.build({
      setting: rule,
      kind,
      repo: RuleComparison.describe(repoEntry),
      recommended,
      comparison,
      recommendation: NEEDS_RECOMMENDATION.includes(comparison)
        ? `Set ${rule} to ${recommended} in ${kind} files.`
        : '',
    })
  }
}
