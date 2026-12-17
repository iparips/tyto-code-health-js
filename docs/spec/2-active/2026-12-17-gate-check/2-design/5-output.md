---
created: 2026-12-17
updated: 2026-12-17
---

# Gate Assessment Design: The Output

## stdout

A count per dimension, naming only the comparisons that occur, then the file. A left-out dimension shows its reason in place of counts.

```text
Settings assessment, against tyto-code-health 0.1.0
  Dependencies   3 matches, 2 absent
  Scripts        6 matches, 5 absent
  ESLint         247 matches, 1 looser, 1 differs
  Coverage       1 absent
  Config files   2 matches
  Bun            1 matches
  CI             left out: built on GitLab

Written to reports/settings-assessment.md
```

The path is outDir joined to the file name, as the report's own messages print `${OUT}/logs/...`. Nothing goes to stderr, and the exit code is 0.

## settings-assessment.md

Deterministic for one repo state: no date, so two runs diff clean. The file opens with the counts, then the recommendations in dimension order, then a section per dimension.

```markdown
# Settings Assessment

Against tyto-code-health 0.1.0. Each setting beside the one docs/quality-gates.md recommends.

## Summary

| Dimension    | Matches | Stricter | Looser | Differs | Absent | Left out |
| ------------ | ------- | -------- | ------ | ------- | ------ | -------- |
| Dependencies | 3       | 0        | 0      | 0       | 2      | 0        |

## Recommendations

1. Dependencies: Add typescript-eslint to devDependencies.
2. ESLint: Set max-lines to error {"max":120,...} in source .ts files.

## Dependencies

| Setting | Repo | Recommended        | Comparison | Recommendation |
| ------- | ---- | ------------------ | ---------- | -------------- |
| eslint  | ^9   | in devDependencies | matches    |                |

## ESLint

The repo's ESLint config did not load: ..., so every rule reads absent.

### Source .ts: src/notes/note.ts

| Rule      | Repo                  | Recommended           | Comparison |
| --------- | --------------------- | --------------------- | ---------- |
| max-lines | error {"max":200,...} | error {"max":120,...} | looser     |

## CI

Left out: built on GitLab.
```

The table cells above are cut short; the file writes entries whole.

- A row left out shows `left out: <reason>` in its Comparison cell.
- Notes sit as paragraphs under their dimension's heading, before its tables.
- The Recommendations list is numbered, one line each, prefixed with the dimension title. With nothing to recommend it reads `Nothing to change.`
- A pipe in a cell is written `\|`, since the boundary regex holds `(notes|views)`. A newline in a cell becomes a space.
- The ESLint section has one h3 per assessed kind, titled with the kind and the repo's file.

## Where It Goes

The bin creates outDir if it is missing and writes the file there, deleting nothing. The next report run deletes outDir with the file in it; [9-docs.md](9-docs.md) says so to the reader.
