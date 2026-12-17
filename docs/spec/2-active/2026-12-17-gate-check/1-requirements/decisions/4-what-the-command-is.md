---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment Decisions: What The Check Is

## D4: Does the assessment run the gates, or only check they are wired? [resolved 2026-12-17]

### Decision

Option 1, wiring only. The user chose it.

### Problem

A repo whose lint script exists, sits in verify and has a CI step, but fails on 47 errors, is wired but red.

Scenario: the user runs the assessment on obsidian-open-or-create-file before fixing its findings.

### Option 1: Wiring Only

The assessment shows lint as present and matching, and finishes in about a second. CI's lint step is what goes red.

Pros

- Fast enough to run first in CI, and on every push.
- The quality-gates skill already runs each gate script and counts its findings.

Cons

- A clean assessment does not mean a green build.

### Option 2: Run Each Gate Too

The assessment runs every gate script and shows `lint: 47 errors`. It takes as long as verify.

Pros

- One command answers whether the repo meets the standard today.

Cons

- Repeats verify, and CI then runs every gate twice.

### Recommendation

Option 1: the assessment is advisory and should run in seconds, and the quality-gates skill already runs the gates and counts their findings.

## D5: A new flag, or more checks under --doctor? [resolved 2026-12-17]

### Decision

Option 2, a flag of its own, named `--assess-settings`. The user chose it.

### Problem

`tyto-code-health --doctor` checks only what the report needs to run, and exits 1 when something is missing. A repo can run the report without adopting the gates.

Scenario: a repo runs the report in CI but has not adopted the gates, and runs `--doctor` to debug a failed report step.

### Option 1: A Gates Section Under --doctor

The doctor prints a Gates section after its own. Someone debugging a failed report step reads past a page of gate recommendations to find the tool that is missing.

Pros

- One command to remember.

Cons

- A report-only repo's doctor recommends gates it never meant to adopt, every time it is run.

### Option 2: A Flag Of Its Own, --gates

`tyto-code-health --gates` prints only the gate assessment. `--doctor` stays as it is.

Pros

- Each command answers one question.

Cons

- Two flags to document.

### Recommendation

Option 2: adopting the report and adopting the gates are separate choices. The flag's name follows the advisory reading, such as --assess-gates, and the design can settle it.

## D6: Does the assessment fail the run when the repo falls short? [resolved 2026-12-17]

### Decision

Option 2. The user: the command is not for CI. It is an advisory diagnostic run on a repo that takes up this package, producing a set of recommendations, not a gate.

### Problem

The assessment shows each setting beside the recommendation. A repo whose verify script no longer runs lint shows `verify runs lint: absent`.

Scenario: someone deletes `bun run lint` from verify and from build.yml in one pull request. CI runs the assessment on it.

### Option 1: Exit 1 On Anything Absent Or Looser

The assessment prints in full, then exits 1. The pull request's build goes red on the assessment step.

Pros

- A gate removed later fails the build, which is why the idea asked for the command.
- Stricter settings and recorded differences still pass.

Cons

- A repo part-way through adopting the gates cannot add the assessment to CI until it is done.

### Option 2: Always Exit 0

The assessment prints in full and exits 0. The pull request's build stays green; a reviewer has to read the step's log to see the gap.

Pros

- A repo can run it in CI from the first day of adoption, as a progress report.

Cons

- Nothing stops a gate being removed.

### Recommendation

Option 1: a repo mid-adoption can record what it has not reached yet as a difference, with that reason.
