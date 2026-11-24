# compteur-copilot

> **Note:** this project was vibe coded.

A Chrome and Edge extension that tracks your GitHub Copilot AI credit usage
and alerts you when you reach your personal monthly threshold.

![The compteur-copilot popup](docs/screenshot.webp)

## Install

1. Download this repository as a ZIP and extract it.
2. Open `chrome://extensions` or `edge://extensions`, enable **Developer mode**,
   and select **Load unpacked**. Choose the folder containing `manifest.json`.
3. Open [GitHub Copilot settings](https://github.com/settings/copilot/features)
   while signed in and keep the tab open. Pin the extension to see its badge.
4. Set your monthly threshold in **AI credits** and click **Test notification**.
   Enter 0 to disable the threshold.

To update an existing installation, overwrite the files in the existing folder
and click **Reload** on the extension card to keep your history and threshold.

## Usage

The extension reads GitHub's billing-cycle counter every 15 minutes. The
dollar figure is gross usage at USD 0.01 per AI credit. Up to 120 days of
readings are stored locally in your browser.

A red **!** and a warning in the popup indicate that the monthly threshold
has been reached. If the browser accepts a test notification but no banner
appears, check your browser's entry under **Windows Settings → System →
Notifications**, and check **Do not disturb**.

[MIT License](LICENSE)
