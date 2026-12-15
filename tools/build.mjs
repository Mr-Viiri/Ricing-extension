// Copies the userscripts and new tab pages from the source repos into extension/.
// RETIRED (2026-12-15): the userscript repos are no longer developed and extension/ is the source now.
// Running this would overwrite work in extension/ with the old userscripts. Kept only for reference.
// Run from this repo:  node tools/build.mjs [path to the folder that holds the source repos]
// The source repos are only read, never changed. The scripts are copied as they are (they are all wrapped
// in their own function already), only the Tampermonkey header is replaced by a one-line note.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const src = path.resolve(process.argv[2] || path.join(root, '..'));
const ext = path.join(root, 'extension');

const SCRIPTS = [
  ['star-userscripts/scripts/youtube-twinkling-stars.user.js', 'looks/stars-youtube.js'],
  ['star-userscripts/scripts/x-twinkling-stars.user.js', 'looks/stars-x.js'],
  ['star-userscripts/scripts/instagram-reels-stars.user.js', 'looks/stars-instagram.js'],
  ['star-userscripts/scripts/pinterest-stars.user.js', 'looks/stars-pinterest.js'],
  ['wind-water-userscripts/scripts/youtube-night-wind.user.js', 'looks/wind-youtube.js'],
  ['wind-water-userscripts/scripts/x-night-wind.user.js', 'looks/wind-x.js'],
  ['wind-water-userscripts/scripts/instagram-night-wind.user.js', 'looks/wind-instagram.js'],
  ['wind-water-userscripts/scripts/pinterest-night-wind.user.js', 'looks/wind-pinterest.js'],
  ['water-userscripts/scripts/youtube-underwater.user.js', 'looks/water-youtube.js'],
  ['water-userscripts/scripts/x-underwater.user.js', 'looks/water-x.js'],
  ['water-userscripts/scripts/instagram-underwater.user.js', 'looks/water-instagram.js'],
  ['water-userscripts/scripts/pinterest-underwater.user.js', 'looks/water-pinterest.js'],
  ['activity-trackers/scripts/activity-tracker.user.js', 'tracker/activity-tracker.js'],
];
const NEWTABS = [
  ['star-userscripts/firefox-newtab/newtab.html', 'newtab/star'],
  ['wind-water-userscripts/firefox-newtab/newtab.html', 'newtab/wind'],
  ['water-userscripts/firefox-newtab/newtab.html', 'newtab/water'],
];

const versions = {};
for (const [from, to] of SCRIPTS) {
  const text = fs.readFileSync(path.join(src, from), 'utf8');
  const head = text.match(/\/\/ ==UserScript==[\s\S]*?\/\/ ==\/UserScript==\n?/);
  if (!head) throw new Error('no userscript header in ' + from);
  const name = (head[0].match(/@name\s+(.+)/) || [])[1].trim();
  const version = (head[0].match(/@version\s+(.+)/) || [])[1].trim();
  versions[to] = { from, name, version };
  const body = text.replace(head[0], `// ${name} ${version}, copied from ${from} by tools/build.mjs. Edit it there.\n`);
  fs.mkdirSync(path.dirname(path.join(ext, to)), { recursive: true });
  fs.writeFileSync(path.join(ext, to), body);
}

// Extension pages may not run inline scripts, so the page's one <script> goes into its own file.
// newtab/index.html then loads the chosen page into itself (see newtab/newtab.js).
for (const [from, to] of NEWTABS) {
  const html = fs.readFileSync(path.join(src, from), 'utf8');
  const scripts = html.match(/<script>[\s\S]*?<\/script>/g) || [];
  if (scripts.length !== 1) throw new Error(`expected one <script> in ${from}, found ${scripts.length}`);
  const js = scripts[0].slice('<script>'.length, -'</script>'.length);
  const page = html.replace(scripts[0], '');
  fs.writeFileSync(path.join(ext, to + '.html'), page);
  fs.writeFileSync(path.join(ext, to + '.js'), `// copied from ${from} by tools/build.mjs. Edit it there.\n` + js);
  versions[to] = { from };
}
fs.writeFileSync(path.join(root, 'tools/sources.json'), JSON.stringify(versions, null, 2) + '\n');
console.log('copied', Object.keys(versions).length, 'files from', src);
