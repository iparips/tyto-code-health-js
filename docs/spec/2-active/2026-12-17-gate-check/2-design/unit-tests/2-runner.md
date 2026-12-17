---
created: 2026-12-17
updated: 2026-12-17
---

# Unit Tests: runner

## RunArguments

### parse

Tests land in runner/tests/run-arguments.test.mjs. The five existing tests comparing the whole parsed object, at lines 6, 10, 18, 32 and 40, gain `assessSettings: false`. The unknown-argument test at line 48 expects all three arguments, and its name says every argument rather than both.

```text
parsed = readFrom(argv, 0, { doctor: false, baseRevision: null, assessSettings: false, problems: [] })
return checkAssessAlone(parsed)
readOne: '--assess-settings' -> assessSettings true, consumes 1
checkAssessAlone: assessSettings and (doctor or baseRevision !== null) -> add '--assess-settings takes no other argument'
```

```text
--assess-settings alone
  returns assessSettings true with no problems
--assess-settings with --doctor
  returns the takes-no-other-argument problem
--assess-settings with --base origin/main
  returns the takes-no-other-argument problem
--assess-settings with a --base that has no revision
  returns only the missing-revision problem
an unknown argument
  names --doctor, --base <revision> and --assess-settings in its problem
```

### readOne

No tests of its own: its new branch is reached through RunArguments.parse (runner), as the existing tests reach its other branches. The --assess-settings-alone case above covers it.

### checkAssessAlone

No tests of its own, as for readOne: the with-doctor, with-base and with-a-bare-base cases under parse cover its three branches.

## ReportConfig

### findProblems

Tests land in runner/tests/report-config.test.mjs. The existing unknown-key test's expected list gains `, gates` at its end.

```text
CHECKS.gates = (value) => GatesSetting.findProblems(value)
```

```text
gates set to a valid map
  returns no problems
gates holding an unknown key
  returns GatesSetting's problem for it
```

GatesSetting.findProblems (assessment, new) owns every other gates case; these two prove the wiring.

ReportConfig.applyDefaults (runner) is unchanged. DEFAULT_SETTINGS gains `gates: {}`, which the existing applyDefaults test already compares against.

## The Bin

### assessSettings

bin/tyto-code-health.mjs has no unit tests, as today. Its new function only wires tested classes together; the acceptance criteria run it on a real repo.

## ReportDoctor

No method changes. The doctor lists every setting, so `--doctor` shows `gates: {} (default)`; report-doctor.test.mjs filters its Config lines by name and needs no change.
