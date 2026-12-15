// Builds the looks playground: a web page with mock X / YouTube / Instagram / Pinterest / new tab pages that run the
// add-on's real look scripts and the activity tracker, so every look can be tried without installing anything.
//
//   node playground/build.mjs [folder that holds the old userscript repos]     (optional, only for the presets sync)
//   npm run playground
//
// Since Dec 2026 the add-on is the source of truth: the looks, tracker and new tabs come from THIS repo's
// extension/ folder. They are copied as they are, with small playground-only changes:
//  - "window.top !== window" (skip frames) is turned off, because the playground runs the pages in frames,
//  - the script runs inside a function that hands it a fake `location` for the site it thinks it is on,
//  - on the new tabs, opening a site tells the playground instead.
// The old Tampermonkey repos are only read, for the two presets sync helpers (the add-on's bridge.js does that job);
// without them the playground still works, presets just aren't shared between sites.
// The result goes to playground/out/ (not committed): publish that folder, or open out/index.html from a local server.
import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);
const ext = path.join(here, '..', 'extension');
const src = path.resolve(process.argv[2] || path.join(here, '..', '..'));
const out = path.join(here, 'out');

// id -> file. The ids are the file names the playground loads (see src/frame.js).
const SITE_FILES = { x: 'x', yt: 'youtube', ig: 'instagram', pn: 'pinterest' };
const SCRIPTS = { tracker: 'extension:tracker/activity-tracker.js' };
for (const look of ['stars', 'wind', 'water']) {
  for (const [id, f] of Object.entries(SITE_FILES)) SCRIPTS[look + '-' + id] = 'extension:looks/' + look + '-' + f + '.js';
}
const OPTIONAL = {
  'sync-stars': 'star-userscripts/scripts/star-presets-sync.user.js',
  'sync-wind': 'wind-water-userscripts/scripts/ww-presets-sync.user.js',
};
const NEWTABS = { 'newtab-stars': 'star', 'newtab-wind': 'wind', 'newtab-water': 'water' };

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'scripts'), { recursive: true });

const manifest = JSON.parse(fs.readFileSync(path.join(ext, 'manifest.json'), 'utf8'));
const versions = {};
function wrap(id, body, name, version, from) {
  body = body.replace(/window\.top\s*!==\s*window/g, 'false /* playground: runs in a frame */');
  const wrapped = `// ${name} ${version}, copied from ${from} by playground/build.mjs. Edit it there.\n` +
    '(function (location, GM_getValue, GM_setValue, GM_addValueChangeListener) {\n' + body +
    '\n})(window.PG.location, window.PG.GM_getValue, window.PG.GM_setValue, window.PG.GM_addValueChangeListener);\n';
  fs.writeFileSync(path.join(out, 'scripts', id + '.js'), wrapped);
  versions[id] = { name, version, from };
}
for (const [id, ref] of Object.entries(SCRIPTS)) {
  const rel = ref.slice('extension:'.length);
  const file = path.join(ext, rel);
  if (!fs.existsSync(file)) { console.warn('note: no extension/' + rel + ', skipped'); continue; }
  const text = fs.readFileSync(file, 'utf8');
  // the first line names the look (left from the old copies); the add-on's version says how new it is
  const m = text.match(/^\/\/ (.+?) (\d[\w.]*),/);
  wrap(id, text, m ? m[1] : id, 'in Ricing ' + manifest.version, 'ricing-extension/extension/' + rel);
}
{
  // the add-on's settings.js: lets the add-on menu read and change the look's cog (the Add-on page uses it)
  const t = fs.readFileSync(path.join(ext, 'settings.js'), 'utf8').replace(/window\.top\s*!==\s*window/g, 'false /* playground */');
  fs.writeFileSync(path.join(out, 'scripts', 'rice-settings.js'), '// copied from extension/settings.js by playground/build.mjs. Edit it there.\n' + t);
}
for (const [id, from] of Object.entries(OPTIONAL)) {
  const file = path.join(src, from);
  if (!fs.existsSync(file)) { console.warn('note: no ' + from + ', presets sync left out'); continue; }
  const text = fs.readFileSync(file, 'utf8');
  const head = text.match(/\/\/ ==UserScript==[\s\S]*?\/\/ ==\/UserScript==\n?/);
  if (!head) { console.warn('note: no userscript header in ' + from); continue; }
  const name = (head[0].match(/@name\s+(.+)/) || [])[1].trim();
  const version = (head[0].match(/@version\s+(.+)/) || [])[1].trim();
  wrap(id, text.replace(head[0], ''), name, version, from);
}

// The new tabs: the add-on keeps each as a page (<name>.html) plus its script (<name>.js). Here the page gets its
// script back, and opening a site tells the playground instead (the playground can't leave its own page).
for (const [id, name] of Object.entries(NEWTABS)) {
  const html = path.join(ext, 'newtab', name + '.html');
  const js = path.join(ext, 'newtab', name + '.js');
  if (!fs.existsSync(html) || !fs.existsSync(js)) { console.warn('note: no newtab/' + name + ', skipped'); continue; }
  let code = fs.readFileSync(js, 'utf8');
  const before = code;
  code = code.replace(/function go\(url\) \{ location\.href = url; \}/,
    "function go(url) { try { parent.postMessage({ pg: 'nav', url: String(url) }, '*'); } catch (e) {} }");
  if (code === before) console.warn('note: newtab/' + name + '.js: go(url) not found, links in it will try to leave the page');
  fs.writeFileSync(path.join(out, id + '.js'), code);
  let page = fs.readFileSync(html, 'utf8');
  page = page.replace('<head>', '<head>\n<!-- copied from extension/newtab/' + name + '.html by playground/build.mjs. Edit it there. -->');
  page = page.replace('</body>', '<script src="' + id + '.js"></script>\n</body>');
  fs.writeFileSync(path.join(out, id + '.html'), page);
  versions[id] = { name: 'New tab', version: 'in Ricing ' + manifest.version, from: 'ricing-extension/extension/newtab/' + name };
}

// The add-on's own menu (the popup), from THIS repo's extension/ folder: copied as it is, with a stand-in for the
// browser API (src/addon-stub.js: mock storage, made-up tracker history) loaded before its first script.
{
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
