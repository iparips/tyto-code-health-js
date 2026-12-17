import { isDeepStrictEqual } from 'node:util'

const SEVERITIES = ['off', 'warn', 'error']

// A resolved entry is [severity, ...options], severity 0, 1 or 2, or undefined when not set.
export class RuleComparison {
  // A looser severity wins over stricter options. A lower number is stricter, true of every number
  // the sample sets.
  static compare(repoEntry, recommendedEntry) {
    if (recommendedEntry[0] === 0) return RuleComparison.compareToOff(repoEntry)
    if (repoEntry === undefined) return 'absent'
    if (repoEntry[0] < recommendedEntry[0]) return 'looser'
    const [repoOptions, recommendedOptions] = [repoEntry.slice(1), recommendedEntry.slice(1)]
    if (isDeepStrictEqual(repoOptions, recommendedOptions))
      return repoEntry[0] > recommendedEntry[0] ? 'stricter' : 'matches'
    return RuleComparison.compareNumbers(
      RuleComparison.pairNumbers(repoOptions, recommendedOptions),
    )
  }

  static describe(entry) {
    if (entry === undefined) return 'absent'
    const [severity, ...options] = entry
    if (severity === 0) return 'off'
    if (options.length === 0) return SEVERITIES[severity]
    const shown = options.length === 1 ? options[0] : options
    return `${SEVERITIES[severity]} ${JSON.stringify(shown)}`
  }

  static compareToOff(repoEntry) {
    return repoEntry === undefined || repoEntry[0] === 0 ? 'matches' : 'stricter'
  }

  static compareNumbers(pairs) {
    if (pairs === null) return 'differs'
    if (pairs.every(([repo, recommended]) => repo <= recommended)) return 'stricter'
    if (pairs.every(([repo, recommended]) => repo >= recommended)) return 'looser'
    return 'differs'
  }

  // Every [repo, recommended] number pair of two values alike but for numbers, else null.
  static pairNumbers(repo, recommended) {
    if (typeof repo === 'number' && typeof recommended === 'number') return [[repo, recommended]]
    if (RuleComparison.isContainer(repo) && RuleComparison.isContainer(recommended))
      return RuleComparison.pairContainers(repo, recommended)
    return isDeepStrictEqual(repo, recommended) ? [] : null
  }

  static pairContainers(repo, recommended) {
    const keys = Object.keys(recommended)
    const isAlike =
      Array.isArray(repo) === Array.isArray(recommended) &&
      isDeepStrictEqual(Object.keys(repo), keys)
    if (!isAlike) return null
    const pairs = keys.map((key) => RuleComparison.pairNumbers(repo[key], recommended[key]))
    return pairs.includes(null) ? null : pairs.flat()
  }

  static isContainer(value) {
    return value !== null && typeof value === 'object'
  }
}
