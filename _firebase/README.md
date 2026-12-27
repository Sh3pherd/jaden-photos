# Firebase copy of Jaden Photos

These files publish a copy of the website to Firebase Hosting at https://jaden-photos.web.app. The main site at https://jaden.gorrillas.net stays on GitHub Pages and isn't affected, because GitHub Pages skips folders whose names start with `_`.

## Update the copy

The copy doesn't follow the main site by itself. To bring it up to date you need Node.js 22 or newer and access to the `jaden-photos` Firebase project. In this folder, run:

1. `npm install` (first time only)
2. `npx firebase-tools@16 login` (first time only)
3. `npm run deploy`

To look at the copy on your own computer first, run `npm run preview` and open http://localhost:5055.

## What is different from the main site

- `build.mjs` writes the list of uploaded photos (`gallery-uploads.json`), because Firebase doesn't run Jekyll.
- Photos over 2000 pixels are shrunk with the same settings as `tools/prepare-photos.py`. The files in the repo aren't changed.
- The privacy page says that Google hosts this copy, instead of GitHub.
- **Admin sign in** opens the editor on the main site. The admin pages and photos hidden in the editor are left out.

Search engines and link previews are still pointed to the main site.
