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

1. Start from an up-to-date `main` with a clean working tree.
2. `npm run bump -- <patch|minor|major>`: increments `version` in
   `projects/extension/manifest.json`. The store refuses a package whose version is not higher than
   the published one.
3. `npm run format:check`, `npm run lint`, `npm test`, `npm run build`. Everything must pass.
4. Commit the version bump (`Release <version>`) and push `main`.
5. If step 8 below applies, have the owner update the dashboard fields first: the release
   triggers the store upload and submission.
6. `npm run deploy:plan`, then `npm run deploy`: creates the GitHub release `v<version>` with
   `dist/compteur-copilot-<version>.zip`. The release starts the **Chrome Web Store** workflow,
   which uploads that zip and submits it for review ([chrome-web-store-api.md](chrome-web-store-api.md)).
7. If the popup changed visibly, regenerate the store screenshot (see "Assets") and commit it.
8. If permissions, the data read or the data stored changed, update
   [docs/chrome-web-store.md](../docs/chrome-web-store.md) and
   [docs/privacy-policy.md](../docs/privacy-policy.md) in the same commit, and tell the owner
   which dashboard fields to change.
9. Check the workflow run. If it failed or is not set up yet, hand the owner the manual steps below,
   with the exact zip path.

## Only the owner can do

Chrome blocks every extension, Claude in Chrome included, from scripting `chrome.google.com/webstore`
pages, and the Chrome Web Store API needs OAuth credentials that are the owner's alone. Without the
workflow, or when it fails, the dashboard part stays manual:

1. Dashboard → the item → **Package** → **Upload new package** → `dist/compteur-copilot-<version>.zip`.
2. Change the listing or privacy fields if step 8 above asked for it.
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
