# Project decisions

Applies the conventions in `azure-actions-dashboard/references/new-project-conventions.md`
to this project, and records where it deliberately deviates.

## Applied

- **Nx workspace** with projects under `projects/`: `extension` (the browser extension) and `scripts`
  (packaging and deployment).
- **Prettier** and **ESLint** configured as in the reference repository (flat config, `eqeqeq`).
- **Vitest** with a coverage command (`npm run coverage`), run locally and in CI.
- **Node and npm pinned**: `.nvmrc`, `engines`, committed `package-lock.json`, `npm ci` in CI.
- **CI** (`.github/workflows/ci.yml`): format check, lint, coverage, build.
- **Deploy script** with a verification mode: `npm run deploy:plan` (no publication).
- English everywhere (identifiers, comments, docs, UI).

## Deliberate deviations

- **No Angular, SCSS or Angular Material.** The popup is a single small page of plain HTML, and a
  Manifest V3 extension has no dev server or bundler. Adding a framework would multiply the size
  of the extension for no benefit. Revisit if the popup grows.
- **No API and no hosting or storage decision to make.** The extension calls no backend of its own:
  it reads github.com with the user's existing session and stores up to 120 days of readings in
  `chrome.storage.local`. Nothing leaves the browser.
- **Plain JavaScript, not TypeScript.** The source predates the workspace and is under 500 lines;
  a conversion would need a bundler. Revisit together with the framework question.
- **No i18n or breakpoint service.** The UI is English only and fixed-width (a browser popup).

## Publication

"Deploy" publishes a GitHub release `v<manifest version>` with the packaged zip
(`dist/compteur-copilot-<version>.zip`). To release again, bump `version` in
`projects/extension/manifest.json` (`npm run bump -- <patch|minor|major>`). Releasing to the
Chrome Web Store follows [chrome-web-store-release.md](chrome-web-store-release.md); only the
dashboard upload and submission are manual. The Edge Add-ons store is not used yet.
