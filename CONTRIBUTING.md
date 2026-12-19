# Contributing to `dsh-astra-persistent`

Thank you for your interest in contributing to `dsh-astra-persistent`!

## Local Development Setup

Requirements: **Node.js >= 20** and **npm >= 10**.

```bash
git clone https://github.com/Carrylin104/dsh-astra-persistent.git
cd dsh-astra-persistent
npm install
```

## Verification Checklist

Before opening a Pull Request, please run the full check suite:

```bash
npm run typecheck
npm run build
npm test
npm run pack:check
```

> **Note on `dist/`**: Built artifacts in `dist/` are committed to Git so users can install directly via `dsh plugin add github:Carrylin104/dsh-astra-persistent` without needing devDependencies on the target machine. Please run `npm run build` and include updated `dist/` files when your PR modifies `src/`.

## Releasing a New Version (Maintainers)

1. Update `version` in `package.json`, `package-lock.json`, and `dsh.install.tarball`, and document changes in `CHANGELOG.md`.
2. Rebuild and verify:
   ```bash
   npm run typecheck
   npm run build
   npm test
   ```
3. Commit and push an annotated SemVer tag:
   ```bash
   git add -A
   git commit -m "chore: release v0.1.1"
   git tag -a v0.1.1 -m "Release v0.1.1"
   git push origin main --follow-tags
   ```
4. GitHub Actions (`.github/workflows/release.yml`) will automatically:
   - Run typecheck, build, and tests
   - Pack `dsh-astra-persistent-<version>.tgz` and `SHA256SUMS.txt`
   - Publish a GitHub Release with attached tarball assets
   - Publish to npm if `NPM_TOKEN` is configured in repository Secrets
