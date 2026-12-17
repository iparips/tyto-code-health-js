import { describe, expect, it } from 'vitest'
import { PackageJsonChecks } from '../package-json-checks.mjs'

const OWN_PACKAGE = { version: '0.1.0', fallow: '3.57.0', fallowTypeAware: '3.57.0' }
const DEV_DEPENDENCIES = {
  eslint: '^9',
  'typescript-eslint': '^8.70.0',
  '@vitest/coverage-v8': '^4.1.12',
  fallow: '3.57.0',
  'fallow-type-aware': '3.57.0',
}

const factsWith = (packageJson) => ({ packageJson, ownPackage: OWN_PACKAGE })
const rowFor = (dimension, setting) => dimension.rows.find((row) => row.setting === setting)

describe('PackageJsonChecks', () => {
  describe('examineDependencies', () => {
    it("returns five rows matching for every dependency present, fallow at the package's version", () => {
      const dimension = PackageJsonChecks.examineDependencies(
        factsWith({ devDependencies: DEV_DEPENDENCIES }),
      )

      expect(dimension.rows.map((row) => [row.setting, row.comparison])).toEqual([
        ['eslint', 'matches'],
        ['typescript-eslint', 'matches'],
        ['coverage-provider', 'matches'],
        ['fallow', 'matches'],
        ['fallow-type-aware', 'matches'],
      ])
    })

    it('returns typescript-eslint absent, recommending devDependencies, when it is only in dependencies', () => {
      const { 'typescript-eslint': moved, ...devDependencies } = DEV_DEPENDENCIES
      const facts = factsWith({ dependencies: { 'typescript-eslint': moved }, devDependencies })

      const row = rowFor(PackageJsonChecks.examineDependencies(facts), 'typescript-eslint')

      expect(row).toEqual({
        setting: 'typescript-eslint',
        kind: null,
        repo: 'absent',
        recommended: 'in devDependencies',
        comparison: 'absent',
        recommendation: 'Add typescript-eslint to devDependencies.',
      })
    })

    it('returns coverage-provider matching for @vitest/coverage-istanbul in place of coverage-v8', () => {
      const { '@vitest/coverage-v8': _, ...rest } = DEV_DEPENDENCIES
      const facts = factsWith({ devDependencies: { ...rest, '@vitest/coverage-istanbul': '^4' } })

      const row = rowFor(PackageJsonChecks.examineDependencies(facts), 'coverage-provider')

      expect(row.comparison).toBe('matches')
    })

    it("returns fallow looser, recommending the package's version, for fallow at another version", () => {
      const facts = factsWith({ devDependencies: { ...DEV_DEPENDENCIES, fallow: '^3.50.0' } })

      const row = rowFor(PackageJsonChecks.examineDependencies(facts), 'fallow')

      expect(row).toEqual({
        setting: 'fallow',
        kind: null,
        repo: '^3.50.0',
        recommended: '3.57.0',
        comparison: 'looser',
        recommendation:
          'Pin fallow at 3.57.0 in devDependencies, the version tyto-code-health runs.',
      })
    })

    it('returns every row absent with no package.json', () => {
      const dimension = PackageJsonChecks.examineDependencies(factsWith(null))

      expect(dimension.rows.map((row) => row.comparison)).toEqual(Array(5).fill('absent'))
    })
  })

  describe('examineBun', () => {
    const comparisonFor = (packageManager) =>
      PackageJsonChecks.examineBun(factsWith({ packageManager })).rows[0].comparison

    it('returns package-manager matching for bun@1.3.13', () => {
      expect(comparisonFor('bun@1.3.13')).toBe('matches')
    })

    it('returns package-manager looser for bun@latest', () => {
      expect(comparisonFor('bun@latest')).toBe('looser')
    })

    it('returns package-manager absent for npm@10.0.0', () => {
      expect(comparisonFor('npm@10.0.0')).toBe('absent')
    })
  })
})
