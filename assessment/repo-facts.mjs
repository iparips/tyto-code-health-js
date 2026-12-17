import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'
import { FALLOW_CONFIGS } from '../runner/setup-facts.mjs'

const WORKFLOWS = '.github/workflows'
const SCRIPT_FILE = /\.(mjs|js|cjs|ts)$/
const WORKFLOW_FILE = /\.ya?ml$/

// What the assessment judges, read from disk once, so each check class reads no disk.
export class RepoFacts {
  // { packageJson, ownPackage: { version, fallow, fallowTypeAware }, fallowConfig, hasReportConfig,
  //   coverageScripts: [{ path, callsListGaps }], workflows: [{ file, steps: [{ run, uses, with }], problem }] }
  static read(root, packageDir) {
    const packageJson = RepoFacts.readJson(join(root, 'package.json'))
    return {
      packageJson,
      ownPackage: RepoFacts.readOwnPackage(packageDir),
      fallowConfig: FALLOW_CONFIGS.find((name) => existsSync(join(root, name))) ?? null,
      hasReportConfig: existsSync(join(root, 'report.config.mjs')),
      coverageScripts: RepoFacts.readCoverageScripts(root, packageJson),
      workflows: RepoFacts.readWorkflows(root),
    }
  }

  static readOwnPackage(packageDir) {
    const { version, dependencies } = RepoFacts.readJson(join(packageDir, 'package.json'))
    return {
      version,
      fallow: dependencies.fallow,
      fallowTypeAware: dependencies['fallow-type-aware'],
    }
  }

  // Each file test:coverage names that exists at the root.
  static readCoverageScripts(root, packageJson) {
    const command = packageJson?.scripts?.['test:coverage'] ?? ''
    return command
      .split(/\s+/)
      .filter((token) => SCRIPT_FILE.test(token) && existsSync(join(root, token)))
      .map((path) => ({
        path,
        callsListGaps: readFileSync(join(root, path), 'utf8').includes('CoverageGate.listGaps'),
      }))
  }

  static readWorkflows(root) {
    const folder = join(root, WORKFLOWS)
    if (!existsSync(folder)) return []
    return readdirSync(folder)
      .filter((name) => WORKFLOW_FILE.test(name))
      .sort()
      .map((name) => RepoFacts.readWorkflow(`${WORKFLOWS}/${name}`, join(folder, name)))
  }

  static readWorkflow(file, path) {
    try {
      return { file, steps: RepoFacts.readSteps(parse(readFileSync(path, 'utf8'))), problem: null }
    } catch (error) {
      return { file, steps: [], problem: error.message.split('\n')[0] }
    }
  }

  static readSteps(workflow) {
    return Object.values(workflow?.jobs ?? {})
      .flatMap((job) => job?.steps ?? [])
      .map((step) => ({ run: step.run ?? null, uses: step.uses ?? null, with: step.with ?? null }))
  }

  // null when the file is missing or does not parse.
  static readJson(path) {
    try {
      return JSON.parse(readFileSync(path, 'utf8'))
    } catch {
      return null
    }
  }
}
