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
