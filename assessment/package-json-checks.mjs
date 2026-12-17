import { AssessmentRow } from './assessment-row.mjs'

const COVERAGE_PROVIDERS = ['@vitest/coverage-v8', '@vitest/coverage-istanbul']
const EXACT_BUN = /^bun@\d+\.\d+\.\d+$/

// Dependencies and Bun, judged from the repo's package.json.
export class PackageJsonChecks {
  static examineDependencies(facts) {
    const dev = facts.packageJson?.devDependencies ?? {}
    return AssessmentRow.buildDimension({
      id: 'dependencies',
      title: 'Dependencies',
      adoption:
        'Add eslint, typescript-eslint, @vitest/coverage-v8, fallow and fallow-type-aware as dev dependencies, fallow at the version tyto-code-health depends on.',
      rows: [
        PackageJsonChecks.judgePresent('eslint', dev),
        PackageJsonChecks.judgePresent('typescript-eslint', dev),
        PackageJsonChecks.judgeCoverageProvider(dev),
        PackageJsonChecks.judgePinned('fallow', dev, facts.ownPackage.fallow),
        PackageJsonChecks.judgePinned('fallow-type-aware', dev, facts.ownPackage.fallowTypeAware),
      ],
    })
  }

  static examineBun(facts) {
    const recommendation = 'Pin Bun in package.json\'s packageManager, as "bun@1.3.13".'
    return AssessmentRow.buildDimension({
      id: 'bun',
      title: 'Bun',
      adoption: recommendation,
      rows: [
        PackageJsonChecks.judgePackageManager(facts.packageJson?.packageManager, recommendation),
      ],
    })
  }

  static judgePresent(name, dev) {
    const version = dev[name]
    return AssessmentRow.build({
      setting: name,
      repo: version ?? 'absent',
      recommended: 'in devDependencies',
      comparison: version === undefined ? 'absent' : 'matches',
      recommendation: version === undefined ? `Add ${name} to devDependencies.` : '',
    })
  }

  static judgeCoverageProvider(dev) {
    const provider = COVERAGE_PROVIDERS.find((name) => dev[name] !== undefined)
    return AssessmentRow.build({
      setting: 'coverage-provider',
      repo: provider === undefined ? 'absent' : `${provider} ${dev[provider]}`,
      recommended: COVERAGE_PROVIDERS.join(' or '),
      comparison: provider === undefined ? 'absent' : 'matches',
      recommendation: provider === undefined ? 'Add @vitest/coverage-v8 to devDependencies.' : '',
    })
  }

  // Any other version is looser: the gate and the report would run different fallows.
  static judgePinned(name, dev, version) {
    const comparison = PackageJsonChecks.compareVersion(dev[name], version)
    return AssessmentRow.build({
      setting: name,
      repo: dev[name] ?? 'absent',
      recommended: version,
      comparison,
      recommendation:
        comparison === 'matches'
          ? ''
          : `Pin ${name} at ${version} in devDependencies, the version tyto-code-health runs.`,
    })
  }

  static compareVersion(repo, recommended) {
    if (repo === undefined) return 'absent'
    return repo === recommended ? 'matches' : 'looser'
  }

  static judgePackageManager(packageManager, recommendation) {
    const comparison = PackageJsonChecks.compareBun(packageManager)
    return AssessmentRow.build({
      setting: 'package-manager',
      repo: packageManager ?? 'absent',
      recommended: 'bun@ and an exact version',
      comparison,
      recommendation: comparison === 'matches' ? '' : recommendation,
    })
  }

  static compareBun(packageManager) {
    if (typeof packageManager !== 'string' || !packageManager.startsWith('bun@')) return 'absent'
    return EXACT_BUN.test(packageManager) ? 'matches' : 'looser'
  }
}
