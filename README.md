# Jaden Photos

The site uses the December ZIP templates, with the live homepage at `index.html` and gallery at `works.html`. Existing numbered JPG files are intentionally unchanged. The former ZIP URLs redirect to those pages, retaining anchor links.

## Add photos (no HTML editing)

1. Open the live site's repository on GitHub: `Sh3pherd/jaden-photos`.
2. Open the `galleries` folder and then the folder corresponding to the desired collection.
3. Click **Add file → Upload files**, drag in the photos, and commit the changes to the publishing branch.
4. Once GitHub Pages finishes rebuilding, the photos will appear automatically. Use descriptive filenames such as `winter-sunset.jpg`; the filename becomes the visible caption and alt text. JPG, JPEG, PNG, WebP, GIF and AVIF are supported (including uppercase extensions). For best results export web-sized photos and keep original high-resolution files elsewhere.

| Gallery | Folder |
| --- | --- |
| The Gazes | `galleries/the-gazes/` |
| Fur & Familiarity | `galleries/fur-and-familiarity/` |
| Wild Moments | `galleries/wild-moments/` |
| Abstractions | `galleries/abstractions/` |
| Boat Photos | `galleries/boat-photos/` |
| Northern Lights | `galleries/northern-lights/` |
| Open Landscapes | `galleries/open-landscapes/` |
| In Motion | `galleries/in-motion/` |
| Aerial photography | `galleries/photography/` |
| Videography stills | `galleries/videography/` |
| Photogrammetry | `galleries/photogrammetry/` |
| Flight operations | `galleries/flight-operations/` |

The existing photos remain at their original root paths. New photos are appended automatically through the GitHub Pages Jekyll-generated `gallery-uploads.json` manifest; do not manually edit that file to list photos. This requires the normal GitHub Pages Jekyll build (not .nojekyll). Standalone static previews display the existing photos but need a generated manifest to display folder uploads.

Pricing currently uses project-specific quotes, not invented rates. To set fixed amounts, edit the small pricing section in `contact.html`. Both contact forms use the existing Formspree endpoint. The shared theme is saved in the visitor's browser.

The dark and light themes, common navigation, and footer are styled in `site.css`; behavior is in `site.js` and `theme-init.js`. The page-specific CSS preserves the ZIP layouts. The gallery upload helper is `gallery-uploads.js`.

## Website administration

Visit [the admin dashboard](https://jaden.gorrillas.net/admin/). This is a GitHub-backed editor; no extra hosting service or database is required. The dashboard itself is a public static page, but GitHub enforces all repository reads/writes that require authorization. Only the authorized repository owner `Sh3pherd` is accepted by the dashboard UI. Existing repository collaborators retain their normal GitHub permissions outside the dashboard.

### Create your access key

1. In your own GitHub account, open <https://github.com/settings/personal-access-tokens/new>.
2. Give the fine-grained token a recognizable name (for example, Jaden Photos Admin) and an expiration date.
3. Set **Resource owner** to Sh3pherd. Select **Only select repositories** and choose **jaden-photos**.
4. Under repository permissions, give **Contents: Read and write** (Metadata read is automatic). Do not grant additional permissions.
5. Generate the token, copy it directly into the dashboard login field, and keep it private. Never send the token in chat, email, or commit it. Revoke or rotate it through GitHub settings.

The dashboard does not store your access token in local storage, cookies, repository files, or a URL. It keeps it in tab memory and sends it directly to GitHub over HTTPS. Signing out or refreshing clears it. GitHub enforces the token's permissions; a public static website cannot securely implement an independent password or server-side session.

### Editing and publishing

- Galleries & photos: add, rename, reorder, move, hide or restore photos, create new galleries, and upload new images.
- Page text & pricing: change the site copy and set actual prices when you have them.
- Featured photos: change the four homepage selections and gallery links.
- Review & publish: review changed file names and publish all staged edits in one Git commit. Do not refresh before publishing. If someone else updates the repository while you edit, the dashboard refuses to overwrite the new branch head; reload after copying any unsaved text.

The gallery catalog is now `gallery-catalog.json`. Existing photos remain at their original paths. New uploads go in the appropriate gallery folder and are added to the catalog. The original direct-folder upload workflow still works: unlisted images in gallery folders are appended automatically. Moving a photo between collections changes its catalog placement, not its filename. Removing photos hides them in the gallery and leaves original files recoverable in the repo. The catalog is public photography content, never an access credential.

The homepage footer includes an optional Admin sign in link to `/admin/`. Visitors do not need to sign in. A prepared Google-account editor is in `_google-admin/`; it requires a private Google Apps Script deployment before switching the live login.
