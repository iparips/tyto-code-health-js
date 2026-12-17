import { AssessmentRow } from './assessment-row.mjs'
import { GATE_SCRIPTS } from './gates-setting.mjs'
import { ScriptChecks } from './script-checks.mjs'

const SETUP_BUN = 'oven-sh/setup-bun'
const PIN_BUN =
  'Install Bun with oven-sh/setup-bun and bun-version-file: package.json, as samples/build.yml does.'

// CI, over every step of every job of every GitHub Actions workflow.
export class CiChecks {
  static examine(facts) {
    const steps = facts.workflows.flatMap((workflow) => workflow.steps)
    return AssessmentRow.buildDimension({
      id: 'ci',
      title: 'CI',
      adoption: 'Copy samples/build.yml to .github/workflows/build.yml.',
      rows: [
        ...GATE_SCRIPTS.map((gate) => CiChecks.judgeGateStep(gate, steps)),
        CiChecks.judgeSetupBun(steps),
        CiChecks.judgeReportStep(steps),
      ],
      notes: facts.workflows
        .filter((workflow) => workflow.problem !== null)
        .map(
          (workflow) => `${workflow.file} did not parse, so it adds no steps: ${workflow.problem}`,
        ),
    })
  }

  static judgeGateStep(gate, steps) {
    const holding = steps.filter((step) => ScriptChecks.runsGate(step.run, gate))
    const comparison = CiChecks.compareGateSteps(gate, holding)
    return AssessmentRow.build({
      setting: `${gate}-step`,
      repo:
        { matches: 'a step of its own', looser: 'a step shared with another gate' }[comparison] ??
        'absent',
      recommended: `a step running bun run ${gate} alone`,
      comparison,
      recommendation:
        {
          absent: `Add a step running bun run ${gate} to the build job, as samples/build.yml does.`,
          looser: `Give bun run ${gate} a step of its own, as samples/build.yml does.`,
        }[comparison] ?? '',
    })
  }

  static compareGateSteps(gate, holding) {
    if (holding.length === 0) return 'absent'
    return holding.some((step) => CiChecks.runsOnlyGate(step, gate)) ? 'matches' : 'looser'
  }

  static runsOnlyGate(step, gate) {
    return GATE_SCRIPTS.every((other) => other === gate || !ScriptChecks.runsGate(step.run, other))
  }

  static judgeSetupBun(steps) {
    const setups = steps.filter((step) => step.uses?.startsWith(SETUP_BUN) ?? false)
    const comparison = CiChecks.compareSetupBun(setups)
    const shown = setups.find(CiChecks.isPinned) ?? setups[0]
    return AssessmentRow.build({
      setting: 'setup-bun-from-pin',
      repo: shown === undefined ? 'absent' : JSON.stringify(shown.with ?? {}),
      recommended: '{"bun-version-file":"package.json"}',
      comparison,
      recommendation: comparison === 'matches' ? '' : PIN_BUN,
    })
  }

  static compareSetupBun(setups) {
    if (setups.length === 0) return 'absent'
    return setups.some(CiChecks.isPinned) ? 'matches' : 'looser'
  }

  static isPinned(step) {
    return step.with?.['bun-version-file'] === 'package.json'
  }

  static judgeReportStep(steps) {
    const isReport = (step) => /bun run report|tyto-code-health/.test(step.run ?? '')
    const found = steps.some(isReport)
    return AssessmentRow.build({
      setting: 'report-step',
      repo: found ? 'a step running the report' : 'absent',
      recommended: 'a step running bun run report',
      comparison: found ? 'matches' : 'absent',
      recommendation: found ? '' : 'Add the report job from samples/build.yml.',
    })
  }
}
