---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment: Requirements Review

## Requirements Review

2026-12-17. Verdict: not ready. Not ready after fixes: two findings are parked as blocking decisions.

### Req-1: Which ESLint rules count, and how a non-numeric setting compares, is unsettled [parked]

The sample spreads typescript-eslint's recommendedTypeChecked preset, so ESLint resolves 174 to 187 rules per file, against about a dozen the sample names. Decision D2 defines stricter only for numbers and lists; a regex or object option has no rule.

Parked: D7.

### Req-2: A recorded difference covers a dimension in the requirements, but a single rule in decision D3 [parked]

1-requirements.md and the acceptance criteria record a whole dimension; decision D3 says a repo can record why it dropped one rule.

Parked: D8.

### Req-3: The first acceptance check would fail on the repo it named [fixed]

The reviewer resolved obsidian-open-or-create-file's ESLint config: no-restricted-imports is off in its test files, and it turns off three preset rules, so "every setting matching" was false there.

Fixed: the setup is now a repo set up from the samples unedited, and the check names one claim.

### Req-4: The `gates` setting breaks every report run, and In Scope did not say so [fixed]

runner/report-config.mjs rejects any unknown key, and the bin exits 1 on a config problem.

Fixed: In Scope now says ReportConfig (runner) accepts and validates `gates`; runner/report-config.mjs is in References.

### Req-5: Installing this package installs fallow, so a bare repo could never show it absent [fixed]

tyto-code-health's package.json lists fallow and fallow-type-aware as dependencies.

Fixed: the Dependencies dimension reads the repo's own package.json devDependencies.

### Req-6: The idea the requirements came from is not on disk [fixed]

The idea folder became this spec, and its index was replaced. "The lead" named nobody, and the 47 ESLint errors trace only to the idea.

Fixed: Motivation names the user and the repo, and attributes the counts to the user.

### Req-7: The flag's parser and its combination with other flags were missing [fixed]

RunArguments.parse (runner) reads every argument and lists them in its message.

Fixed: runner/run-arguments.mjs is in References, and In Scope makes `--assess-settings` with `--doctor` or `--base` an argument error.

### Req-8: Text-generation breaches [fixed]

Compound Thens, a "Documentation:" label, "open decisions" when all were resolved, "Gate Check" titles and mixed "check" and "assessment", and a repo name that exists nowhere.

Fixed: Thens split or cut to one claim, label removed, wording and titles made consistent, repo named obsidian-open-or-create-file.

### Req-9: The ESLint assumption named ESLint 9 only [fixed]

The reviewer ran ESLint.calculateConfigForFile (ESLint) under 10.16.0 and 9.39.5.

Fixed: the assumption names ESLint 9 and 10.
