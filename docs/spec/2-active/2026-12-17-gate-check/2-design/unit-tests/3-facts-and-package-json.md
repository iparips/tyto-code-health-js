---
created: 2026-12-17
updated: 2026-12-17
---

# Unit Tests: Repo Facts And package.json

## RepoFacts

### read

Tests land in assessment/tests/repo-facts.test.mjs, each on a temp root, with packageDir a second temp folder holding a package.json.

```text
packageJson = parse root/package.json, or null when missing or unparseable
coverageScripts = tokens of scripts['test:coverage'] ending .mjs/.js/.cjs/.ts that exist, each with callsListGaps
workflows = each .github/workflows/*.yml|*.yaml parsed with yaml: steps of every job, or a problem
```

```text
an empty root
  returns null packageJson, no workflows, no coverage scripts, no config files
a package.json that does not parse
  returns null packageJson
test:coverage naming scripts/coverage-gate.mjs that calls CoverageGate.listGaps
  returns that path with callsListGaps true
test:coverage naming a script that does not exist
  returns no coverage script for it
samples/build.yml copied into .github/workflows
  returns its steps, run, uses and with, across both jobs
a workflow that is not valid YAML
  returns the file with its problem and no steps
```

## PackageJsonChecks

### examineDependencies

Tests land in assessment/tests/package-json-checks.test.mjs.

```text
eslint, typescript-eslint: in devDependencies -> matches, else absent
coverage-provider: either provider -> matches
fallow, fallow-type-aware: equal to ownPackage's version -> matches; other -> looser; missing -> absent
```

```text
every dependency present, fallow at the package's version
  returns five rows matching
typescript-eslint only in dependencies
  returns it absent, recommending devDependencies
@vitest/coverage-istanbul in place of coverage-v8
  returns coverage-provider matching
fallow at another version
  returns it looser, recommending the package's version
no package.json
  returns every row absent
```

### examineBun

Same test file.

```text
bun@1.3.13
  returns package-manager matching
bun@latest
  returns it looser
npm@10.0.0
  returns it absent
```
