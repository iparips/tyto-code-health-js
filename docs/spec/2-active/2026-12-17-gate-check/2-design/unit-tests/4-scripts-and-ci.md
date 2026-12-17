---
created: 2026-12-17
updated: 2026-12-17
---

# Unit Tests: Scripts, Config Files And CI

## ScriptChecks

### examineScripts

Tests land in assessment/tests/script-checks.test.mjs.

```text
RECOMMENDED_SCRIPTS
  equals the scripts docs/quality-gates.md lists, read from its json fence
every script present, verify running each gate
  returns every row matching
lint missing
  returns lint absent, recommending the docs' command
verify running bun run lint:fallow but not bun run lint
  returns verify-runs-lint absent and verify-runs-lint:fallow matching
```

### examineCoverage

Same test file.

```text
a coverage script calling CoverageGate.listGaps
  returns coverage-gate matching, naming the script
test:coverage running no such script
  returns coverage-gate absent
```

## ConfigFileChecks

### examine

Tests land in assessment/tests/config-file-checks.test.mjs.

```text
.fallowrc.jsonc and report.config.mjs present
  returns both rows matching, naming the fallow file
neither present
  returns both absent
```

## CiChecks

### examine

Tests land in assessment/tests/ci-checks.test.mjs. Facts carry workflows as plain objects, apart from the first case.

```text
samples/build.yml read through RepoFacts.read
  returns every row matching
the Lint step deleted
  returns lint-step absent, recommending a step for it
typecheck and lint in one step
  returns both looser
only bun run verify in a step
  returns every gate step absent
setup-bun with bun-version: latest
  returns setup-bun-from-pin looser
no workflows
  returns every row absent
a workflow with a problem
  adds a note naming the file
```
