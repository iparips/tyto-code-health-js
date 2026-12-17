import { CiChecks } from './ci-checks.mjs'
import { ConfigFileChecks } from './config-file-checks.mjs'
import { EslintChecks } from './eslint-rules/eslint-checks.mjs'
import { GatesSetting } from './gates-setting.mjs'
import { PackageJsonChecks } from './package-json-checks.mjs'
import { RepoFacts } from './repo-facts.mjs'
import { ScriptChecks } from './script-checks.mjs'

// The repo's settings beside the recommended gates, dimension by dimension. Reads, and runs nothing.
export class SettingsAssessor {
  // { version, dimensions }: version is this package's, for the heading.
  static async assess({ root, packageDir, settings }) {
    const facts = RepoFacts.read(root, packageDir)
    const dimensions = [
      PackageJsonChecks.examineDependencies(facts),
      ScriptChecks.examineScripts(facts),
      await EslintChecks.examine({ root, packageDir, settings }),
      ScriptChecks.examineCoverage(facts),
      ConfigFileChecks.examine(facts),
      PackageJsonChecks.examineBun(facts),
      CiChecks.examine(facts),
    ]
    return {
      version: facts.ownPackage.version,
      dimensions: GatesSetting.markLeftOut(dimensions, settings.gates),
    }
  }
}
