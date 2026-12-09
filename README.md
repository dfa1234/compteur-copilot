# compteur-copilot

> **Note:** this project was vibe coded.

A Chrome and Edge extension that tracks your GitHub Copilot AI credit usage
and alerts you when you reach your personal monthly threshold.

![The compteur-copilot popup](docs/screenshot.webp)

## Install

1. Download the latest ZIP from the
   [releases page](https://github.com/dfa1234/compteur-copilot/releases) and extract it
   (or clone this repository and use the `projects/extension` folder).
2. Open `chrome://extensions` or `edge://extensions`, enable **Developer mode**,
   and select **Load unpacked**. Choose the folder containing `manifest.json`.
3. Pin the extension, open its popup and click **Enable background mode**, then
   allow access to github.com. Readings then continue with no GitHub tab open.
   Without background mode, open
   [GitHub Copilot settings](https://github.com/settings/copilot/features)
   while signed in and keep the tab open.
4. Set your monthly threshold in **AI credits** and click **Test notification**.
   Enter 0 to disable the threshold.

To update an existing installation, overwrite the files in the existing folder
and click **Reload** on the extension card to keep your history and threshold.

## Usage

The extension reads GitHub's billing-cycle counter every 15 minutes and when
the browser starts. In background mode the request uses your existing GitHub
session in the browser, so no token is stored. The browser must stay running
and signed in to the right GitHub account. If GitHub asks you to sign in again,
the popup shows **Reconnect to GitHub** and keeps the last reading. The
dollar figure is gross usage at USD 0.01 per AI credit. Up to 120 days of
readings are stored locally in your browser.

A red **!** and a warning in the popup indicate that the monthly threshold
has been reached. If the browser accepts a test notification but no banner
appears, check your browser's entry under **Windows Settings → System →
Notifications**, and check **Do not disturb**.

## Azure DevOps theme (optional)

Azure DevOps keeps its theme as an account setting and ignores the system light or dark mode.
Click **Follow system theme** in the popup and allow access to Azure DevOps: on each Azure DevOps
page load, and when the system mode changes, the extension switches the account theme between
Light and Dark and reloads the page. A high contrast theme is never changed. Click **Turn off** to
remove the access.

## Development

Requires Node as pinned in `.nvmrc` and npm.

```powershell
npm ci
```

| Command | Purpose |
| --- | --- |
| `npm start` | How to load the unpacked extension locally |
| `npm run format:check` / `npm run format` | Prettier |
| `npm run lint` | ESLint |
| `npm test` | Vitest |
| `npm run coverage` | Vitest with a coverage report |
| `npm run build` | Package `dist/compteur-copilot-<version>.zip` |
| `npm run bump -- <patch\|minor\|major>` | Increment the version in `manifest.json` |
| `npm run release -- <patch\|minor\|major>` | Start the GitHub **Release** workflow: bump, verify, publish and upload to the Chrome Web Store |
| `npm run deploy:plan` | Verify the release without publishing |
| `npm run deploy` | Publish a GitHub release `v<version>` (needs an authenticated `gh`) |

## Architecture

An Nx workspace. `projects/extension` holds the Manifest V3 extension: `background.js`
(service worker: polling, storage, badge, notifications), `reader.js` (parses the GitHub
page; also a content script), `offscreen.*` (DOM parsing for the service worker) and
`popup.*`. `projects/scripts` packages and publishes it. There are no environment
variables. Conventions and decisions are in [references/](references/project-decisions.md).

[MIT License](LICENSE)
