# Chrome Web Store listing draft

## Description

Track your GitHub Copilot AI credit usage and receive a desktop alert when it reaches your chosen monthly threshold.

View your current billing cycle, recent daily readings and estimated gross usage. Enable optional background mode to check usage every 15 minutes while Chrome is running, even when the GitHub settings tab is closed. The extension uses your existing GitHub session; no token is stored. Usage history and your settings stay in Chrome's local extension storage.

Requires a signed-in GitHub account and an English GitHub settings page. This independent extension is not affiliated with or endorsed by GitHub.

## Purpose and permission justifications

- Single purpose: monitor GitHub Copilot AI credit usage and alert the user at a chosen threshold.
- alarms: schedule usage checks every 15 minutes.
- storage: keep usage history, the threshold and alert status locally.
- notifications: show threshold alerts and test notifications.
- offscreen: parse the GitHub settings page when background mode is enabled.
- scripting: register the Azure DevOps theme content script only while the user has enabled it.
- Azure DevOps access (dev.azure.com, *.visualstudio.com), optional: read and set the account theme so it follows the system light or dark mode; requested only when the user enables it in the popup.
- github.com access: read the user's Copilot settings page; broader host access is requested only when the user enables background mode. Content scripts run on the two declared Copilot settings URLs.

## Before submission

- Publish the privacy policy at a public HTTPS URL and enter that URL in the dashboard.
- Provide a 128 x 128 store icon and at least one 1280 x 800 screenshot showing the actual extension.
- Complete the privacy disclosures to match the extension and privacy policy, and verify publisher/contact details.
- Test the packaged extension and verify current store requirements before submission.
