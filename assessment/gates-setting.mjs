import { AssessmentRow } from './assessment-row.mjs'

export const GATE_SCRIPTS = ['typecheck', 'test:coverage', 'lint', 'lint:fallow', 'build']

// Each dimension id to its setting ids; eslint's are any rule id, so null.
export const DIMENSIONS = {
  dependencies: ['eslint', 'typescript-eslint', 'coverage-provider', 'fallow', 'fallow-type-aware'],
  scripts: [...GATE_SCRIPTS, 'verify', ...GATE_SCRIPTS.map((gate) => `verify-runs-${gate}`)],
  eslint: null,
  coverage: ['coverage-gate'],
  'config-files': ['fallow-config', 'report-config'],
  bun: ['package-manager'],
  ci: [...GATE_SCRIPTS.map((gate) => `${gate}-step`), 'setup-bun-from-pin', 'report-step'],
}

const DIMENSION_IDS = Object.keys(DIMENSIONS)

export class GatesSetting {
  static findProblems(value) {
    if (!GatesSetting.isPlainObject(value))
      return ['gates must be an object of dimension or setting to reason']
    return Object.entries(value).flatMap(([key, reason]) => [
      ...GatesSetting.checkKey(key),
      ...GatesSetting.checkReason(key, reason),
    ])
  }

  // Dimensions with every covered row left out; a dimension key sets the dimension's leftOut.
  static markLeftOut(dimensions, gates) {
    return dimensions.map((dimension) =>
      GatesSetting.noteUnmatchedRules(GatesSetting.markDimension(dimension, gates), gates),
    )
  }

  static checkKey(key) {
    if (GatesSetting.isKnownKey(key)) return []
    const listed = `${DIMENSION_IDS.slice(0, -1).join(', ')} or ${DIMENSION_IDS.at(-1)}`
    return [`unknown gates key ${key}; a key is a dimension, ${listed}, or dimension/setting`]
  }

  // Split at the first slash, since rule ids hold slashes.
  static isKnownKey(key) {
    const slash = key.indexOf('/')
    if (slash === -1) return DIMENSION_IDS.includes(key)
    const [dimension, setting] = [key.slice(0, slash), key.slice(slash + 1)]
    if (!DIMENSION_IDS.includes(dimension)) return false
    return DIMENSIONS[dimension] === null ? setting !== '' : DIMENSIONS[dimension].includes(setting)
  }

  static checkReason(key, reason) {
    const isReason = typeof reason === 'string' && reason !== ''
    return isReason ? [] : [`gates ${key} needs a reason, as a non-empty string`]
  }

  static markDimension(dimension, gates) {
    const reason = gates[dimension.id]
    if (reason !== undefined)
      return {
        ...dimension,
        leftOut: reason,
        rows: dimension.rows.map((row) => AssessmentRow.buildLeftOut(row, reason)),
      }
    return {
      ...dimension,
      rows: dimension.rows.map((row) => GatesSetting.markRow(dimension, row, gates)),
    }
  }

  static markRow(dimension, row, gates) {
    const reason = gates[`${dimension.id}/${row.setting}`]
    return reason === undefined ? row : AssessmentRow.buildLeftOut(row, reason)
  }

  static noteUnmatchedRules(dimension, gates) {
    // With no rows, ESLint or the sample did not load, and a dimension note already says so.
    const isAssessed = dimension.leftOut === null && dimension.rows.length > 0
    if (dimension.id !== 'eslint' || !isAssessed) return dimension
    const settings = new Set(dimension.rows.map((row) => row.setting))
    const unmatched = Object.keys(gates).filter(
      (key) => key.startsWith('eslint/') && !settings.has(key.slice('eslint/'.length)),
    )
    const notes = unmatched.map(
      (key) => `gates names ${key}, which the recommended config does not set.`,
    )
    return { ...dimension, notes: [...dimension.notes, ...notes] }
  }

  static isPlainObject(value) {
    if (value === null || typeof value !== 'object') return false
    return [Object.prototype, null].includes(Object.getPrototypeOf(value))
  }
}
