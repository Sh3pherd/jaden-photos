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

Use [Admin sign in](https://jaden.gorrillas.net/admin/) in the homepage footer. The link opens a choice between Google sign-in and a GitHub access key. Visitors never need an account. Google limits the deployment to its owner, and the server independently checks the authorized email on every request. The GitHub-key option validates the authorized GitHub account and uses GitHub's repository permissions.

The private server uses a fine-grained GitHub token with Contents: Read and write for this repository. It is saved only in Apps Script's private Script Properties, not in the website or browser. Rotate the credential there before it expires, and never send the token in chat or email. The optional GitHub-key editor at `/admin/key.html` uses a fine-grained token for `Sh3pherd/jaden-photos` with Contents: Read and write. It sends the key only to GitHub over HTTPS and keeps it in tab memory until sign-out or refresh; it does not store the key in the website, local storage, or cookies. Use a fresh token and never share it.

### Editing and publishing

- Galleries & photos: add, rename, reorder, move, hide or restore photos, create collections, and upload photos (up to 8 MB per file; 20 MB per Google publish or 40 MB per GitHub-key publish).
- Page text & pricing: update website text and actual pricing.
- Featured photos: change the four homepage selections and gallery links.
- Review & publish: review changed files and commit edits together. Changes are not live until published; GitHub Pages rebuilds afterward. Concurrent changes to the branch cause the editor to reject the publish rather than overwrite another update.

The catalog is `gallery-catalog.json`. Existing originals stay at their original paths; new images use the existing gallery-folder conventions. Removing photos hides them rather than deleting the originals. Direct folder uploads remain supported.

The deployed Google Apps Script source and maintenance instructions are in `_google-admin/`. The static GitHub-key editor uses `admin/key.html`, `admin/admin.js`, and `admin/admin.css`. Both editors publish to the same repository and reject stale branch changes.

### Portfolio polish, photo privacy and copyright

The public pages use shared `polish.css` and `interactions.js`: keyboard/swipe photo viewer, accessible theme/menu transitions, copyright and privacy links, and contact form feedback. The catalog remains the source for gallery descriptions. Keep gallery IDs and page editing selectors intact.

JPEGs published in this revision are web-sized copies (maximum 2000 pixels on the longest edge), with source EXIF/location metadata removed and a minimal Artist/Copyright record. Original bytes remain in the prior Git commit `706c5037a883f4579479c2d2b5794eba2f8a07ec`; Git history is not private, and old copies may still exist in caches. Keep archival originals in private local storage. The filenames and URLs are unchanged. For offline JPEG preparation, use `python tools/prepare-photos.py /path/to/private/originals /path/to/web-output` with Pillow installed; use a separate output folder. Do not upload originals to the public repository.

The GitHub-key editor automatically prepares JPEG/PNG/WebP uploads; JPEG output includes ownership metadata. GIF/AVIF are retained as supplied, so export a prepared JPEG first if metadata privacy matters. The equivalent Google Apps Script source is included but its live deployment must be updated separately to activate the upload enhancement; existing Google editing continues to work. Until that update, prepare photographs before uploading with Google.

`robots.txt` expresses disallow rules for common data collectors; it cannot enforce copyright, prevent scraping or hide credentials. Admin HTML keeps its existing noindex directives and is omitted from the sitemap. Ordinary search crawlers may read the noindex directive.
