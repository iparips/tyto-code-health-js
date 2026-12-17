import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { ToolPaths } from '../../runner/tool-paths.mjs'

const NOT_INSTALLED = 'ESLint is not installed in the repo, so no rule is assessed.'

// Both sides resolved by the repo's own ESLint, so a version difference cannot show as a difference
// in settings.
export class EslintRuleSets {
  // { kinds: [{ kind, file, repoRules, recommendedRules }], notes: string[] }, each rules object
  // rule id to its resolved entry. A failure is a note, never a throw.
  static async read({ root, packageDir, settings, kindFiles }) {
    const ESLint = await EslintRuleSets.importEslint(root)
    if (ESLint === null) return { kinds: [], notes: [NOT_INSTALLED] }
    const recommended = new ESLint({
      cwd: root,
      overrideConfigFile: join(packageDir, 'samples', 'eslint.config.mjs'),
    })
    const repo = new ESLint(EslintRuleSets.repoOptions(root, settings))
    const present = kindFiles.filter((kindFile) => kindFile.file !== null)
    try {
      return await EslintRuleSets.readKinds(root, present, { recommended, repo })
    } catch (error) {
      const reason = EslintRuleSets.firstLine(error)
      return { kinds: [], notes: [`The recommended ESLint config did not load: ${reason}.`] }
    }
  }

  static async importEslint(root) {
    const rootFile = join(root, 'package.json')
    if (ToolPaths.findPackage('eslint', rootFile) === null) return null
    const main = createRequire(rootFile).resolve('eslint')
    // eslint-disable-next-line no-unsanitized/method -- the repo's own ESLint, found as the report finds it
    return (await import(pathToFileURL(main).href)).ESLint
  }

  // As the report's ESLint steps pass it: eslintConfig only where report.config.mjs sets it.
  static repoOptions(root, settings) {
    if (settings.eslintConfig === null) return { cwd: root }
    return { cwd: root, overrideConfigFile: settings.eslintConfig }
  }

  // ESLint loads each config once, so a failure would repeat across kinds; the Set notes it once.
  static async readKinds(root, kindFiles, eslints) {
    const notes = new Set()
    const kinds = await Promise.all(
      kindFiles.map(async ({ kind, file, samplePath }) => ({
        kind,
        file,
        repoRules: await EslintRuleSets.readRepoRules(eslints.repo, root, file, notes),
        recommendedRules: await EslintRuleSets.resolve(eslints.recommended, root, samplePath),
      })),
    )
    return { kinds, notes: [...notes] }
  }

  static async readRepoRules(repo, root, file, notes) {
    try {
      const config = await repo.calculateConfigForFile(join(root, file))
      if (config === undefined) notes.add(`The repo's ESLint config ignores ${file}.`)
      return config?.rules ?? {}
    } catch (error) {
      const reason = EslintRuleSets.firstLine(error)
      notes.add(`The repo's ESLint config did not load: ${reason}, so every rule reads absent.`)
      return {}
    }
  }

  static async resolve(eslint, root, path) {
    return (await eslint.calculateConfigForFile(join(root, path)))?.rules ?? {}
  }

  static firstLine(error) {
    return String(error?.message ?? error).split('\n')[0]
  }
}
