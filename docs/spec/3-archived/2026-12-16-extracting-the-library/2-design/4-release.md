---
created: 2026-12-17
updated: 2026-12-17
---

# Release

A release is a bare tag on main, its notes file, and a GitHub release whose body is that file. No asset is built or attached.

## version-bump.mjs

Copied from obsidian-tyto's version-bump.mjs, then changed at these sites only. Every other line stays byte for byte, the bump arithmetic, lastReleasedTag, previousTag and the closing echo lines included.

| Site (Tyto's lines) | Change                                                                                |
| ------------------- | ------------------------------------------------------------------------------------- |
| 33-42               | deleted: the manifest.json and versions.json steps                                    |
| 74                  | with no tag, range is HEAD, not the words the first commit, which git log cannot read |
| 76-90               | the prompt below                                                                      |
| 105                 | git add package.json                                                                  |

The prompt array, with the first-release line spread in only when since is null:

```javascript
const prompt = [
  `Write the release notes for tyto-code-health ${newVersion} to ${notesPath}, creating the directory if it does not exist.`,
  ``,
  `Cover every change in ${range}. That range starts at the last tag a release was actually cut from, so it may span several version bumps; a user upgrading receives all of it at once.`,
  ``,
  `Read the commit bodies with: git log ${range} --format='%H%n%s%n%b'`,
  ``,
  `Shape:`,
  `- Start with "# ${newVersion}". Where the range spans more than one version bump, add one line under it saying so.`,
  `- Group under "## Fixed", "## Changed" and "## Added", in that order, leaving out any that would be empty.`,
  `- One bullet per change a user can see, written for someone who runs the report in their own repo and has not read its code. Say what is different for them: a command, a report.config.mjs setting, the page, priorities.md or an exit code. Where a fix matters, say what went wrong before.`,
  `- Put first what a user must act on when upgrading: a setting renamed or removed, a run that now fails, a ranking that moves.`,
  `- Leave out what a user cannot see: version bumps, spec and doc folders, test-only changes, internal refactors. Collapse a run of commits on one theme into a single bullet.`,
  ...(since
    ? []
    : [
        `- This is the first release. Under "## Added" alone, say in a few bullets what the report gives a repo that installs it, taking README.md as the source rather than listing commits.`,
      ]),
  `- Australian English. No trailing full stop on a bullet that is a fragment, and no emoji.`,
].join('\n')
```

## docs/releasing.md (new)

Replacement for Tyto's docs/developer/2-releasing.md, whole:

```markdown
# Releasing

A release is a git tag a consumer installs from: `github:iparips/tyto-code-health-js#0.2.0`. Tags are bare versions. Nothing is published to npm, and the release carries no assets: the tagged tree is the package.

Release from main. A tag on a feature branch is one main never reaches.

## 1. Check Out Main

    git checkout main && git pull

## 2. Verify

    bun run verify

Tests, ESLint, Prettier, then the bundle check: dist/page.js must match a fresh build, since a consumer's install runs no build. If it fails, commit the rebuilt bundle and run it again.

## 3. Bump The Version

    bun run version:patch   # fixes (0.1.0 -> 0.1.1)
    bun run version:minor   # new features, or any change while below 1.0.0 (0.1.0 -> 0.2.0)
    bun run version:major   # a change a consumer must act on, from 1.0.0 (1.0.0 -> 2.0.0)

This bumps package.json, commits it and tags the commit. It then opens a Claude session that writes docs/release-notes/<version>.md from every commit since the last released tag. Read the notes, correct anything a user would misread, and commit them on their own:

    git add docs/release-notes/0.2.0.md && git commit -m "Write the 0.2.0 release notes"

If the session fails, the bump and the tag still stand. Write the notes by hand into the same file, in the shape the previous release's notes take.

## 4. Push

    git push origin main --tags

## 5. Publish The Release

The release body is the notes file, never GitHub's generated notes.

    gh release create 0.2.0 --title "v0.2.0" --notes-file docs/release-notes/0.2.0.md --verify-tag

## 6. Check It Installs

In an empty folder outside any repo:

    bun add -d github:iparips/tyto-code-health-js#0.2.0 && bunx tyto-code-health --doctor

The page bundle line must read ok. Other lines fail there, as expected: the folder has no git checkout and no Vitest.
```

The block uses indented commands so it nests in this file; the build writes them as fenced bash blocks.
