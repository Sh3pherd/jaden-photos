# Private Google sign-in for Jaden Photos

This is a prepared **Google Apps Script** web app, not a deployed service. The public photography site stays accessible without signing in. The existing GitHub-key editor remains available until the Google deployment is verified.

## One-time private setup

1. Sign into the Google account that should own the editor and visit https://script.new (or create a project at https://script.google.com/).
2. Name the project Jaden Photos Admin. Replace the contents of Code.gs with the entire Code.gs file in this directory and save.
3. In Project Settings, under Script Properties, add two properties:
   - ADMIN_EMAIL: your own Google account email.
   - GITHUB_TOKEN: a **fresh**, private fine-grained GitHub token belonging to Sh3pherd, restricted to the jaden-photos repository with Contents: Read and write. Create it at https://github.com/settings/personal-access-tokens/new. Revoke any previously exposed token. Never put credentials into this repository or chat.
4. Choose Deploy → New deployment → Web app. Set Execute as to **User accessing the web app** and Who has access to **Only myself**. Approve required Google permissions as the owner. The optional appsscript.json manifest documents the expected settings and scopes.
5. Copy the deployed web app URL (ends in /exec). Open it while signed into the authorized Google account and make sure the editor loads. Check in a private browser session or another account that access is denied. Share only the deployment URL so the site's /admin/ entry point can be connected to it.
6. After verification, replace the old public admin entry page with a link to this Google web app; retire the browser-based PAT editor. Do not store the token in that link.

The Google deployment is owner-only; every server call independently checks the active and effective Google identities against ADMIN_EMAIL. The GitHub token is kept in Script Properties, never sent to the browser. Do not share editor access to the Apps Script project itself. Rotate the token privately when it expires.

The editor supports a maximum of 8 MB per photo and 20 MB per update, including text. It preserves original images, creates a single Git commit per publish, and refuses to overwrite a changed branch. Source changes need a new version of the Apps Script deployment.
