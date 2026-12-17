---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment

## Motivation

[docs/quality-gates.md](../../../../quality-gates.md) and [docs/eslint-config.md](../../../../eslint-config.md) set out the gates a TypeScript repo's build should run, and samples/ holds the files to copy. Nothing tells a repo how far it is from them. A repo adopts them by hand, working out the gaps by reading the docs against its own config.

The user ported the gates by hand to an Obsidian plugin, obsidian-open-or-create-file. By the user's count, turning them on raised 47 ESLint errors, 7 fallow errors and 50 coverage gaps, so knowing the gaps up front shapes the plan.

An assessment shipped in this package versions with the samples, so the standard and its assessment cannot drift apart. A checklist held in a skill's prose would.

## In Scope

`tyto-code-health --assess-settings`, run from a repo's root, assesses the repo against the recommended gates and recommends what to change. It checks the gates are wired, and never runs them. It takes no other argument: with `--doctor` or `--base` it is an argument error.

It is advisory, not a gate: it exits 0 whatever it finds, and is not meant for CI. A report.config.mjs problem stops it with exit 1 before it writes anything, as it stops the report, since outDir is read from that file.

The full assessment runs to hundreds of rows, so it goes to a markdown file, settings-assessment.md in the report's outDir. The command prints a count per dimension of what matches, is stricter, looser, absent or left out, and the file's path. It writes nothing else. It goes through each dimension below and, for each setting in it, reports:

- Whether the setting is present or absent.
- What the repo has beside what the standard recommends, such as `max-params: 3 / 4`.
- How the two compare: matches, stricter, looser, or left out on purpose with the repo's reason.
- A recommendation, for anything absent or looser.

The dimensions:

- Dependencies: eslint, typescript-eslint, a Vitest coverage provider, fallow and fallow-type-aware in the repo's own package.json devDependencies, fallow at the version this package depends on. The repo's package.json is read, not what is installed, since installing this package installs fallow too.
- Scripts: typecheck, test:coverage, lint, lint:fallow, build and verify exist in package.json, and verify runs each gate.
- ESLint: every rule ESLint resolves from samples/eslint.config.mjs, about 85 per file, in source and test files, beside the repo's setting for it. Both sides are read from the config ESLint resolves, not by comparing config files. A number, or a rule turned off or down to warn, is judged stricter or looser. Any other setting, such as an import pattern, shows both values and reads matches or differs.
- Coverage: test:coverage runs a script that calls CoverageGate.listGaps (tyto-code-health).
- Config files: .fallowrc.json or .fallowrc.jsonc, and report.config.mjs, exist at the root.
- Bun: pinned in package.json's packageManager.
- CI: a GitHub Actions workflow runs each gate as its own step, installs Bun from the pin, and runs the code health report.

A repo records what it leaves out on purpose in a new `gates` setting in report.config.mjs, with the reason. A key names a whole dimension, such as `ci`, or a single setting, such as `eslint/no-restricted-imports`. ReportConfig (runner) accepts and validates it like any other setting, so a run and `--doctor` read a config that holds it. The doctor's own checks stay as they are.

samples/eslint.config.mjs reads src from the folder ESLint runs in, and loads without one, so the assessment can resolve it from the installed package. Loaded from node_modules today, it throws looking for a src folder beside itself.

A section in docs/quality-gates.md and the README says how to run the assessment and read its output.

## Out Of Scope

- The skill the idea behind this spec proposed. It exists as the quality-gates skill in agent-config, and already runs the package's gate check where one is installed. Naming the new command in it is a one-line follow-up there.
- Copying the samples or editing a repo to close a gap. The skill sets up; the assessment only recommends.

## Decisions

[decisions/1-index.md](decisions/1-index.md) holds the decisions and the assumptions.

## References

### Task

- [bin/tyto-code-health.mjs](../../../../../bin/tyto-code-health.mjs) - open first: where the bin branches to `--doctor`, and where the assessment's branch sits.
- [runner/run-arguments.mjs](../../../../../runner/run-arguments.mjs) - open when adding the flag: RunArguments.parse (runner) reads every argument, and its message lists them.
- [runner/report-config.mjs](../../../../../runner/report-config.mjs) - open when adding the `gates` setting: ReportConfig.findProblems (runner) rejects any key it does not know.
- [runner/report-doctor.mjs](../../../../../runner/report-doctor.mjs) and [runner/setup-facts.mjs](../../../../../runner/setup-facts.mjs) - open when shaping the assessment: the doctor's split between facts read from disk and checks judged from them, and its check record.
- [samples/](../../../../../samples) - open when listing what each dimension expects: the scripts' callers, the ESLint limits, the coverage gate and build.yml's steps.

### Project

- [docs/quality-gates.md](../../../../quality-gates.md) - open when deciding what a gap is: the standard the assessment measures against, its scripts and its CI layout.
- [docs/eslint-config.md](../../../../eslint-config.md) - open when choosing how to word each ESLint recommendation: why each limit is set, and which blocks a repo is told to delete.
