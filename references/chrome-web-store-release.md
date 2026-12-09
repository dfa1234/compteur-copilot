# Chrome Web Store release procedure

The procedure for shipping a new version of the extension to the Chrome Web Store. It is written
for whoever runs the release, coding agent included: run every step that can be run from the
repository, and hand over only the steps listed under "Only the owner can do".

## Store item

| | |
| --- | --- |
| Item ID | `eajgkgghmocblpknipfoifpjhdgchjfc` |
| Developer Dashboard | https://chrome.google.com/webstore/devconsole |
| Listing texts and permission justifications | [docs/chrome-web-store.md](../docs/chrome-web-store.md) |
| Privacy policy URL | https://github.com/dfa1234/compteur-copilot/blob/main/docs/privacy-policy.md |
| Privacy policy fallback (public gist) | https://gist.github.com/dfa1234/77845fe0385a249d8ad390495d4dff11 |
| Homepage URL | https://github.com/dfa1234/compteur-copilot |
| Support URL | https://github.com/dfa1234/compteur-copilot/issues |

The privacy policy URL only works while the repository is public.

## Release steps

The **Release** workflow (`.github/workflows/release.yml`) does the whole release. It runs only
when started by hand, never on a push or a merge.

1. If the popup changed visibly, regenerate the store screenshot (see "Assets") and merge it first.
2. If permissions, the data read or the data stored changed, update
   [docs/chrome-web-store.md](../docs/chrome-web-store.md) and
   [docs/privacy-policy.md](../docs/privacy-policy.md) before releasing, and tell the owner which
   dashboard fields to change.
3. Start the release on `main`: `npm run release -- <patch|minor|major>` (needs an authenticated
   `gh`), or **Actions → Release → Run workflow**. The workflow:
   - bumps `version` in `projects/extension/manifest.json` (the store refuses a version that is not
     higher than the published one);
   - runs format check, lint and tests with coverage;
   - commits `Release v<version>` on `main` as `github-actions[bot]` and publishes the GitHub
     release `v<version>` with `compteur-copilot-<version>.zip`;
   - uploads that zip to the Chrome Web Store and submits it for review
     ([chrome-web-store-api.md](chrome-web-store-api.md)). When the manifest permissions changed since
     the previous release, it uploads without submitting and shows a warning: the owner updates the
     Privacy tab, then clicks **Submit for review**.
4. Check the run (`gh run watch`). If the store part failed or is not set up, hand the owner the
   manual steps below, with the zip attached to the GitHub release.

Without the workflow, the same steps run locally: `npm run bump -- <level>`, the checks, a
`Release <version>` commit pushed to `main`, then `npm run deploy:plan` and `npm run deploy`. A
release published that way also starts the **Chrome Web Store** workflow.

## Only the owner can do

Chrome blocks every extension, Claude in Chrome included, from scripting `chrome.google.com/webstore`
pages, and the Chrome Web Store API needs OAuth credentials that are the owner's alone. Without the
workflow, or when it fails, the dashboard part stays manual:

1. Dashboard → the item → **Package** → **Upload new package** → `dist/compteur-copilot-<version>.zip`.
2. Change the listing or privacy fields if step 2 above asked for it.
3. **Submit for review**. Review takes from a few days to two weeks; the verdict arrives by email.

## Assets

All in `docs/`, in the sizes the dashboard asks for (24-bit PNG, no alpha, except the icon):

| Dashboard field | File | Size |
| --- | --- | --- |
| Store icon | `chrome-store-icon.png` | 128×128 |
| Screenshots | `chrome-store-screenshot.png` | 1280×800 |
| Small promo tile | `chrome-store-promo-small.png` | 440×280 |
| Marquee promo tile | `chrome-store-promo-marquee.png` | 1400×560 |

The README screenshot `docs/screenshot.webp` shows the same render, cropped to the popup.

The screenshot is the real `popup.html` and `popup.js`, rendered by headless Chrome with a stub
`chrome` object injected before `popup.js`. The stub provides sample data: four readings from
November 1 to 4 (1,240, 2,625, 3,720 and 5,150 AI credits, so $51.50 gross), a 10,000-credit
threshold, and background mode enabled. Render at `--window-size=392,900` and
`--force-device-scale-factor=2`, then crop to the popup and centre it on a 1280×800
`#24292f` canvas. Never show real usage figures, and never mask numbers with emoji: the store
expects screenshots of the actual extension.

## Dashboard pitfalls already met

- **Official URL** requires a domain verified in Google Search Console. github.com cannot be
  verified: leave it empty and use Homepage URL and Support URL instead.
- "Privacy policy link is not reachable" appeared even though the URL answered 200. The field in
  the **Privacy** tab must be filled in and the draft saved (**Save draft**) before submitting.
- Publishing requires a verified contact email, set on the account **Settings** page, not on the
  item.
- Screenshots in WebP are refused: JPEG or 24-bit PNG only.
