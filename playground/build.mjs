// Builds the looks playground: a web page with mock X / YouTube / Instagram / Pinterest / new tab pages that run the
// real look scripts and the activity tracker, so every look can be tried without installing anything.
//
//   node playground/build.mjs [folder that holds the source repos]     (default: the folder next to this repo)
//   npm run playground
//
// The source repos are only read. The scripts are copied as they are, with three small playground-only changes:
//  - the Tampermonkey header becomes a one-line note,
//  - "window.top !== window" (skip frames) is turned off, because the playground runs the pages in frames,
//  - the script runs inside a function that hands it a fake `location` for the site it thinks it is on.
// The result goes to playground/out/ (not committed): publish that folder, or open out/index.html from a local server.
import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);
const src = path.resolve(process.argv[2] || path.join(here, '..', '..'));
const out = path.join(here, 'out');

// id -> source file. The ids are the file names the playground loads (see src/frame.js).
const SCRIPTS = {
  'stars-x': 'star-userscripts/scripts/x-twinkling-stars.user.js',
  'stars-yt': 'star-userscripts/scripts/youtube-twinkling-stars.user.js',
  'stars-ig': 'star-userscripts/scripts/instagram-reels-stars.user.js',
  'stars-pn': 'star-userscripts/scripts/pinterest-stars.user.js',
  'wind-x': 'wind-water-userscripts/scripts/x-night-wind.user.js',
  'wind-yt': 'wind-water-userscripts/scripts/youtube-night-wind.user.js',
  'wind-ig': 'wind-water-userscripts/scripts/instagram-night-wind.user.js',
  'wind-pn': 'wind-water-userscripts/scripts/pinterest-night-wind.user.js',
  'water-x': 'water-userscripts/scripts/x-underwater.user.js',
  // optional: the switcher only offers looks that were built
  'water-yt': 'water-userscripts/scripts/youtube-underwater.user.js',
  'water-ig': 'water-userscripts/scripts/instagram-underwater.user.js',
  'water-pn': 'water-userscripts/scripts/pinterest-underwater.user.js',
  'tracker': 'activity-trackers/scripts/activity-tracker.user.js',
  'sync-stars': 'star-userscripts/scripts/star-presets-sync.user.js',
  'sync-wind': 'wind-water-userscripts/scripts/ww-presets-sync.user.js',
};
const NEWTABS = {
  'newtab-stars': 'star-userscripts/firefox-newtab/newtab.html',
  'newtab-wind': 'wind-water-userscripts/firefox-newtab/newtab.html',
  'newtab-water': 'water-userscripts/firefox-newtab/newtab.html',
};

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'scripts'), { recursive: true });

const versions = {};
for (const [id, from] of Object.entries(SCRIPTS)) {
  const file = path.join(src, from);
  if (!fs.existsSync(file)) {
    if (/^water-(yt|ig|pn)$/.test(id)) continue;   // optional
    throw new Error('missing ' + file + ' (pass the folder that holds the source repos)');
  }
  const text = fs.readFileSync(file, 'utf8');
  const head = text.match(/\/\/ ==UserScript==[\s\S]*?\/\/ ==\/UserScript==\n?/);
  if (!head) throw new Error('no userscript header in ' + from);
  const name = (head[0].match(/@name\s+(.+)/) || [])[1].trim();
  const version = (head[0].match(/@version\s+(.+)/) || [])[1].trim();
  versions[id] = { name, version, from };
  let body = text.replace(head[0], '');
  body = body.replace(/window\.top\s*!==\s*window/g, 'false /* playground: runs in a frame */');
  const wrapped = `// ${name} ${version}, copied from ${from} by playground/build.mjs. Edit it there.\n` +
    '(function (location, GM_getValue, GM_setValue, GM_addValueChangeListener) {\n' + body +
    '\n})(window.PG.location, window.PG.GM_getValue, window.PG.GM_setValue, window.PG.GM_addValueChangeListener);\n';
  fs.writeFileSync(path.join(out, 'scripts', id + '.js'), wrapped);
}

// The new tab pages are whole pages: copied as they are, except that opening a site tells the playground instead
// (the playground can't leave its own page).
for (const [id, from] of Object.entries(NEWTABS)) {
  if (!fs.existsSync(path.join(src, from))) { console.warn('note: no ' + from + ', skipped'); continue; }
  let html = fs.readFileSync(path.join(src, from), 'utf8');
  const before = html;
  html = html.replace(/function go\(url\) \{ location\.href = url; \}/,
    "function go(url) { try { parent.postMessage({ pg: 'nav', url: String(url) }, '*'); } catch (e) {} }");
  if (html === before) console.warn('note: ' + from + ': go(url) not found, links in it will try to leave the page');
  html = html.replace('<head>', '<head>\n<!-- copied from ' + from + ' by playground/build.mjs. Edit it there. -->');
  fs.writeFileSync(path.join(out, id + '.html'), html);
  versions[id] = { name: 'New tab', from };
}

// The add-on's own menu (the popup), from THIS repo's extension/ folder: copied as it is, with a stand-in for the
// browser API (src/addon-stub.js: mock storage, made-up tracker history) loaded before its first script.
{
  const ext = path.join(here, '..', 'extension');
  const dest = path.join(out, 'addon');
  fs.mkdirSync(dest, { recursive: true });
  fs.cpSync(path.join(ext, 'popup'), path.join(dest, 'popup'), { recursive: true });
  fs.copyFileSync(path.join(ext, 'common.js'), path.join(dest, 'common.js'));
  if (fs.existsSync(path.join(ext, 'icons'))) fs.cpSync(path.join(ext, 'icons'), path.join(dest, 'icons'), { recursive: true });
  for (const f of fs.readdirSync(path.join(dest, 'popup')).filter((n) => n.endsWith('.html'))) {
    const p = path.join(dest, 'popup', f);
    let html = fs.readFileSync(p, 'utf8');
    const at = html.indexOf('<script');
    const stub = '<script src="../../addon-stub.js"></script>\n';
    html = at < 0 ? html.replace('</head>', stub + '</head>') : html.slice(0, at) + stub + html.slice(at);
    fs.writeFileSync(p, html);
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(ext, 'manifest.json'), 'utf8'));
  versions.addon = { name: manifest.name || 'Ricing', version: manifest.version, from: 'ricing-extension/extension/popup' };
}

for (const f of fs.readdirSync(path.join(here, 'src'))) {
  fs.copyFileSync(path.join(here, 'src', f), path.join(out, f));
}
// Playground-only experiment: the 3D galaxy on the Plain page (user asked Dec 2026). Never in the repos' looks.
try {
  const { execFileSync } = await import('node:child_process');
  execFileSync(process.execPath, [path.join(here, 'experiments', 'make3d.mjs'), out], { stdio: 'inherit' });
  for (const l of ['stars', 'wind']) if (versions[l + '-x'] && fs.existsSync(path.join(out, 'scripts', l + '-x-3d.js'))) versions[l + '-x-3d'] = { ...versions[l + '-x'], name: versions[l + '-x'].name + ' (3D experiment)' };
} catch (e) { console.warn('note: 3D galaxy experiment skipped: ' + e.message); }
const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
fs.writeFileSync(path.join(out, 'versions.js'),
  '// written by playground/build.mjs\nwindow.PG_VERSIONS = ' + JSON.stringify({ built: stamp, scripts: versions }, null, 1) + ';\n');
console.log('playground built in', path.relative(process.cwd(), out) || out, 'from', src, '(' + Object.keys(versions).length + ' sources)');
