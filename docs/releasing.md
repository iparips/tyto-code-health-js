# Releasing

A release is a git tag a consumer installs from: `github:iparips/tyto-code-health-js#0.2.0`. Tags are bare versions. Nothing is published to npm, and the release carries no assets: the tagged tree is the package.

Release from main. A tag on a feature branch is one main never reaches.

## 1. Check Out Main

```bash
git checkout main && git pull
```

## 2. Verify

```bash
bun run verify
```

Tests, ESLint, Prettier, then the bundle check: dist/page.js must match a fresh build, since a consumer's install runs no build. If it fails, commit the rebuilt bundle and run it again.

## 3. Bump The Version

```bash
bun run version:patch   # fixes (0.1.0 -> 0.1.1)
bun run version:minor   # new features, or any change while below 1.0.0 (0.1.0 -> 0.2.0)
bun run version:major   # a change a consumer must act on, from 1.0.0 (1.0.0 -> 2.0.0)
```

This bumps package.json, commits it and tags the commit. It then runs `claude --print`, which writes docs/release-notes/<version>.md from every commit since the last released tag, unattended. Read the notes, correct anything a user would misread, and commit them on their own:

```bash
git add docs/release-notes/0.2.0.md && git commit -m "Write the 0.2.0 release notes"
```

If the notes step fails, the bump and the tag still stand. Write the notes by hand into the same file, in the shape the previous release's notes take.

## 4. Push

```bash
git push origin main --tags
```

## 5. Publish The Release

The release body is the notes file, never GitHub's generated notes.

```bash
gh release create 0.2.0 --title "v0.2.0" --notes-file docs/release-notes/0.2.0.md --verify-tag
```

## 6. Check It Installs

In an empty folder outside any repo:

```bash
bun add -d github:iparips/tyto-code-health-js#0.2.0 && bunx tyto-code-health --doctor
```

The page bundle line must read ok. Other lines fail there, as expected: the folder has no git checkout and no Vitest.
