import { AssessmentRow } from './assessment-row.mjs'
import { GATE_SCRIPTS } from './gates-setting.mjs'

// The commands docs/quality-gates.md § The Scripts lists, a test keeping the two equal.
export const RECOMMENDED_SCRIPTS = {
  typecheck: 'tsc --noEmit',
  'test:coverage': 'vitest run --coverage --no-watch && bun scripts/coverage-gate.mjs',
  lint: 'eslint . --max-warnings 0',
  'lint:fallow':
    'fallow --skip dupes --coverage coverage/coverage-final.json --quiet && fallow dupes --fail-on-issues --quiet && fallow security --fail-on-issues --quiet',
  format: 'prettier --write . --log-level warn',
  build: "<the repo's bundle command, and nothing else>",
  verify:
    'bun run typecheck && bun run test:coverage && bun run lint && bun run lint:fallow && bun run format && bun run build',
  report: 'bun node_modules/tyto-code-health/bin/tyto-code-health.mjs',
}

const NAMED_SCRIPTS = [...GATE_SCRIPTS, 'verify']
const COVERAGE_GATE =
  'Copy samples/coverage-gate.mjs to scripts/coverage-gate.mjs, and run it from test:coverage.'

// Scripts and Coverage, judged from package.json's scripts and the files test:coverage runs.
export class ScriptChecks {
  static examineScripts(facts) {
    const scripts = facts.packageJson?.scripts ?? {}
    return AssessmentRow.buildDimension({
      id: 'scripts',
      title: 'Scripts',
      adoption: 'Add the scripts docs/quality-gates.md lists to package.json.',
      rows: [
        ...NAMED_SCRIPTS.map((name) => ScriptChecks.judgeScript(name, scripts[name])),
        ...GATE_SCRIPTS.map((gate) => ScriptChecks.judgeVerifyRuns(gate, scripts.verify)),
      ],
    })
  }

  static examineCoverage(facts) {
    const script = facts.coverageScripts.find((candidate) => candidate.callsListGaps)
    const row = AssessmentRow.build({
      setting: 'coverage-gate',
      repo: script?.path ?? 'absent',
      recommended: 'a script test:coverage runs that calls CoverageGate.listGaps',
      comparison: script === undefined ? 'absent' : 'matches',
      recommendation: script === undefined ? COVERAGE_GATE : '',
    })
    return AssessmentRow.buildDimension({
      id: 'coverage',
      title: 'Coverage',
      adoption: COVERAGE_GATE,
      rows: [row],
    })
  }

  // So bun run lint:fallow does not count as running lint.
  static runsGate(command, gate) {
    return new RegExp(`bun run ${gate}($|[\\s&;|)])`).test(command ?? '')
  }

  static judgeScript(name, command) {
    return AssessmentRow.build({
      setting: name,
      repo: command ?? 'absent',
      recommended: RECOMMENDED_SCRIPTS[name],
      comparison: command === undefined ? 'absent' : 'matches',
      recommendation:
        command === undefined ? `Add a ${name} script: ${RECOMMENDED_SCRIPTS[name]}` : '',
    })
  }

  static judgeVerifyRuns(gate, verify) {
    const runs = ScriptChecks.runsGate(verify, gate)
    return AssessmentRow.build({
      setting: `verify-runs-${gate}`,
      repo: runs ? `runs bun run ${gate}` : 'absent',
      recommended: `runs bun run ${gate}`,
      comparison: runs ? 'matches' : 'absent',
      recommendation: runs ? '' : `Run bun run ${gate} in verify.`,
    })
  }
}
