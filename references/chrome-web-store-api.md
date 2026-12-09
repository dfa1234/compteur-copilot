# Chrome Web Store upload from GitHub Actions

`.github/workflows/chrome-web-store.yml` uploads the zip of each published GitHub release to the
Chrome Web Store and submits it for review, with
[chrome-webstore-upload-cli](https://github.com/fregante/chrome-webstore-upload-cli) on the
[Chrome Web Store API v2](https://developer.chrome.com/docs/webstore/using-api). Google still
reviews every version; the workflow only replaces the manual upload and **Submit for review**.

## What stays manual

- **Store listing and Privacy tabs.** The API changes the package only. When a version adds a
  permission or changes the data read or stored, update the permission justifications and privacy
  fields in the dashboard **before** publishing the GitHub release, or run the workflow by hand
  with `publish` off, edit the dashboard, then submit there.
- **Visibility changes.** After a manual change of the item's settings in the dashboard, the API
  cannot publish until the item has been published manually once.

## One-time setup (owner only)

The credentials belong to the Google account that owns the store item. Only that account's owner
creates them; never paste them anywhere but the GitHub secrets below.

1. **Publisher ID.** Developer Dashboard → **Settings** (publisher) → copy the publisher ID.
2. **Google Cloud project.** In [Google Cloud Console](https://console.cloud.google.com/), create
   a project (any name), then enable the **Chrome Web Store API** in **APIs & Services → Library**.
3. **OAuth consent screen.** **APIs & Services → OAuth consent screen**: user type **External**,
   add your own Google account as a test user. Publishing the consent screen to production keeps
   the refresh token from expiring after 7 days; Google does not require verification for this
   personal use.
4. **OAuth client.** **APIs & Services → Credentials → Create credentials → OAuth client ID**,
   type **Desktop app**. Keep the client ID and client secret.
5. **Refresh token.** Follow
   [chrome-webstore-upload-keys](https://github.com/fregante/chrome-webstore-upload-keys): it runs
   the OAuth consent for scope `https://www.googleapis.com/auth/chromewebstore` with the client
   above, signed in as the account that owns the store item, and prints the refresh token.
6. **GitHub.** Repository **Settings → Environments → New environment** named `chrome-web-store`
   (optionally add yourself as required reviewer, so each upload waits for your approval). In it:
   - variable `CWS_PUBLISHER_ID`
   - secrets `CWS_CLIENT_ID`, `CWS_CLIENT_SECRET`, `CWS_REFRESH_TOKEN`

## Running

- **Automatic:** `npm run deploy` publishes the GitHub release `v<version>`, which starts the
  workflow.
- **By hand:** **Actions → Chrome Web Store → Run workflow**, with the tag (for example `v1.3.0`)
  and `publish` on or off.

The workflow uploads the exact zip attached to the release. The store refuses a version whose
manifest version is not higher than the last one uploaded.

## Troubleshooting

- `... is not set in the chrome-web-store environment`: a secret or the variable is missing.
- `invalid_grant`: the refresh token expired or was revoked; redo step 5 and replace the secret.
- Upload accepted but publish refused: check the dashboard for a listing or privacy field the new
  version requires, or a pending manual visibility change.
