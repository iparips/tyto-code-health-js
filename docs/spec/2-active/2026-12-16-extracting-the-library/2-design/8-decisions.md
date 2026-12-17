---
created: 2026-12-17
updated: 2026-12-17
---

# Design Decisions: Extracting The Code Health Report

## D6: Should the report's own output name the new package, or keep the old name? [resolved 2026-12-17]

Decides step 3 of the build, the acceptance criterion on Tyto's priorities.md, and two test cases. The rest of the build does not depend on it.

### Problem

The package is renamed tyto-code-health, but three strings in its code still say code-health-report, and a user sees each one:

- priorities.md opens with "Generated 2026-12-17 by code-health-report." (report-page/priorities-markdown.mjs line 22).
- With fallow missing, --doctor prints "not installed with code-health-report" and "Fix: reinstall code-health-report in report.config.mjs" (runner/tool-checks.mjs line 6, with the suffix ToolChecks.checkTool (tyto-code-health) adds at line 42).
- With fallow-type-aware missing, the setup lines print "Fix: reinstall code-health-report." (runner/tool-checks.mjs line 50).

The requirements put any change to what the report does out of scope, and say Tyto's report must not change. Yet a package named code-health-report no longer exists anywhere.

Scenario: a developer trying the report in the open-or-create-file plugin has fallow-type-aware missing. Running bunx tyto-code-health --doctor, they read the setup lines.

### Option 1: Name tyto-code-health In All Three

The developer reads "Fix: reinstall tyto-code-health.", the package they installed. Tyto's priorities.md reads "by tyto-code-health" on its second line.

Pros

- Every fix the doctor gives names a package that exists.
- A grep for the old name comes back empty outside docs, which is when a rename is done.

Cons

- Tyto's priorities.md differs from the baseline on one line, so the acceptance criterion must allow it.
- Two test expectations change and the code is no longer byte for byte Tyto's.

### Option 2: Leave The Strings As They Are

The developer reads "Fix: reinstall code-health-report" and finds no such package to reinstall.

Pros

- The code moves exactly as it was, and Tyto's priorities.md matches the baseline apart from the date.

Cons

- The doctor's fix sends every new user to a package that does not exist.
- The rename stays half done until a later change finishes it.

### Recommendation

Option 1: a fix naming a missing package is wrong advice, and the change is three strings and two test lines.

### Decision

Option 1, chosen by the user on 2026-12-17. All three strings name tyto-code-health.

## Assumptions

- Bun's github: shorthand fetches a tarball of the tag rather than cloning it. The script and private-field behaviour was checked over the git transport only. The "tagged package installs from git" acceptance check runs the tarball path for real; if a script ran there, the committed bundle still makes it harmless.
- Bun stays at 1.3.13 in packageManager, in CI and locally. Another Bun may bundle differently, which fails the bundle check until dist/page.js is rebuilt and committed.
- Bun 1.3.13 on Linux bundles dist/page.js byte for byte as it does on macOS. Only builds on macOS were compared. If CI's bundle check fails on a commit that passes locally, the Bundle step leaves verify.yml and the check stays in the local gate.
