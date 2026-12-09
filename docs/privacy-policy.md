# Privacy policy for compteur-copilot

compteur-copilot reads the GitHub Copilot settings page to display AI credit usage and provide a user-configured threshold alert.

The extension reads the GitHub account name, billing cycle and credit usage from that page. It stores the account name, usage readings, timestamps, alert threshold and notification status locally in Chrome. Readings older than 120 days are removed when a new valid reading is saved. Removing the extension removes its locally stored data.

When background mode is enabled, the extension requests the GitHub Copilot settings page using your existing GitHub session. Otherwise, it reads the page in an open GitHub settings tab. Requests go to GitHub and are subject to GitHub's privacy practices. The extension does not send this information to the extension developer or another server, and does not store a GitHub token.

When the optional Azure DevOps theme sync is enabled, the extension reads and changes the Azure DevOps theme setting of the signed-in account, using your existing Azure DevOps session, on Azure DevOps pages you open. No other Azure DevOps data is read, and nothing is stored or sent elsewhere.

The extension uses Chrome notifications for threshold alerts. It is an independent project and is not affiliated with or endorsed by GitHub.
