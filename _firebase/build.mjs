// Builds public/ for Firebase Hosting from the website in the folder above.
//
// GitHub Pages runs Jekyll, which fills gallery-uploads.json with the list of
// uploaded photos. Firebase serves files exactly as they are, so without this
// step every photo added through the galleries/ folders would be missing.
import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import sharp from 'sharp';

const site = join(import.meta.dirname, '..');
const out = join(import.meta.dirname, 'public');
const git = (...args) => execFileSync('git', ['-C', site, ...args], { encoding: 'utf8' });

const changes = git('status', '--porcelain', '--', '.', ':(exclude)_firebase');
if (changes) {
  throw new Error('These files differ from the last commit. Commit or undo the changes first. If you made none, '
    + `the checkout is incomplete, or two files have names that differ only in capital letters.\n${changes}`);
}

// Repo housekeeping that isn't part of the website, plus the photo list written
// below. /admin/ is left out because firebase.json redirects it to the main site.
const SKIP = /^(admin|tools)\/|^(CNAME|README\.md|jaden\.code-workspace|gallery-uploads\.json)$/;
// Jekyll never publishes anything whose name starts with one of these characters.
const PRIVATE = /(^|\/)[._#~]/;
const PHOTO = /\.(jpe?g|png|webp|gif|avif)$/i;
// Removing a photo in the site's editor only marks it hidden in the catalog and
// keeps the file in the repo, so leave those photos out of this copy.
const { hidden } = JSON.parse(await readFile(join(site, 'gallery-catalog.json'), 'utf8'));

const tracked = git('ls-files', '-z').split('\0')
  .filter(f => f && !SKIP.test(f) && !PRIVATE.test(f) && !hidden.includes(f));

// The repo has both 13.JPG and 13.jpg. Windows can store only one of them, while
// Firebase treats them as different files, so keep the spelling the pages use.
const text = (await Promise.all(
  tracked.filter(f => /\.(html|css|js|json)$/.test(f)).map(f => readFile(join(site, f), 'utf8')),
)).join('\n');
const files = [...Map.groupBy(tracked, f => f.toLowerCase()).values()].map(names => {
  if (names.length === 1) return names[0];
  const used = names.filter(n => text.includes(n));
  if (used.length !== 1) throw new Error(`Can't tell which of these the site needs: ${names.join(', ')}`);
  return used[0];
});

// Windows would merge folders like Boats/ and boats/, breaking the photos in one of them.
const spelling = new Map();
for (const f of files) {
  for (let d = dirname(f); d !== '.'; d = dirname(d)) {
    const seen = spelling.get(d.toLowerCase()) ?? d;
    if (seen !== d) throw new Error(`Folders ${seen} and ${d} differ only in capital letters. Rename one on GitHub.`);
    spelling.set(seen.toLowerCase(), seen);
  }
}

// The privacy page names the company that hosts the site: GitHub for the main
// site, Google for this copy.
const HOSTED_BY_GITHUB = 'The website is hosted on GitHub Pages. GitHub may process technical information such as IP addresses and request logs, as described in its <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">privacy statement</a>.';
const HOSTED_BY_GOOGLE = 'This copy of the website is hosted on Firebase Hosting, a Google service. Google may process technical information such as IP addresses and usage data, as described on its <a href="https://firebase.google.com/support/privacy">Firebase privacy page</a>.';
const privacy = await readFile(join(site, 'privacy.html'), 'utf8');
if (!privacy.includes(HOSTED_BY_GITHUB)) {
  throw new Error('The sentence about GitHub Pages in privacy.html was edited. Update HOSTED_BY_GITHUB in build.mjs to match.');
}

// Photos added with the Google editor arrive at full camera size, several MB each.
// Shrink those here with the limit and settings of tools/prepare-photos.py. The
// files in the repo stay as they are.
const MAX_EDGE = 2000;
const OWNER = { IFD0: { Artist: 'Jaden Gorrilla', Copyright: 'Copyright Jaden Gorrilla. All rights reserved.' } };
const shrunk = [];
async function copyJpeg(f, to) {
  // Windows limits how long a path sharp can open, so Node reads and writes the files.
  let photo = await readFile(join(site, f));
  try {
    const { width, height } = await sharp(photo).metadata();
    if (Math.max(width, height) > MAX_EDGE) {
      photo = await sharp(photo).autoOrient()
        .resize(MAX_EDGE, MAX_EDGE, { fit: 'inside' })
        .jpeg({ quality: 83, progressive: true })
        .withExif(OWNER)
        .toBuffer();
      shrunk.push(f);
    }
  } catch (error) {
    // One damaged upload shouldn't keep the rest of the copy from being updated.
    console.warn(`Couldn't read ${f}, so it is published unchanged: ${error.message}`);
  }
  await writeFile(to, photo);
}

await rm(out, { recursive: true, force: true });
const folders = new Set(files.map(f => dirname(join(out, f))));
await Promise.all([...folders].map(d => mkdir(d, { recursive: true })));
await Promise.all(files.map(f => {
  const to = join(out, f);
  if (f === 'privacy.html') return writeFile(to, privacy.replace(HOSTED_BY_GITHUB, HOSTED_BY_GOOGLE));
  return /\.jpe?g$/i.test(f) ? copyJpeg(f, to) : copyFile(join(site, f), to);
}));

const uploads = files
  .filter(f => f.startsWith('galleries/') && PHOTO.test(f))
  .sort()
  .map(f => ({ gallery: f.split('/')[1], path: '/' + encodeURI(f), name: basename(f) }));
await writeFile(join(out, 'gallery-uploads.json'), JSON.stringify(uploads, null, 2) + '\n');

console.log(`Built public/: ${files.length + 1} files, ${uploads.length} photos in the upload list, ${shrunk.length} large photos shrunk`);
