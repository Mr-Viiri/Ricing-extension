# Work notes: ricing-extension

One Firefox add-on (Manifest V2, persistent background) that bundles every look + the tracker + both new tabs.
Built Dec 2026 from the four userscript repos, which stay the source of truth for the looks.

## Rules

- Never edit `extension/looks/*`, `extension/tracker/*`, `extension/newtab/star.*|wind.*` by hand: they are copies
  made by `node tools/build.mjs <folder with the 4 source repos>` (`tools/sources.json` lists source + version).
  Fix things in the source repo, then rebuild. Don't change the source repos from work here.
- Bump `"version"` in `extension/manifest.json` on every change (the user re-signs it on AMO as unlisted).
- `node --check` the JS, `npx web-ext lint -s extension` (0 errors/warnings), Playwright mock-page tests with a
  stubbed `browser` API (Claude has no Firefox here). No innerHTML, no secrets.
- After a change: `npm run zip` (lint + `dist/ricing-extension-<version>.zip`, manifest.json at the zip root),
  delete the old zip in dist/, COMMIT the new one, update the version in README links, attach it to the user.
  The user once uploaded GitHub's Download ZIP to AMO (nested folder, "manifest.json was not found"): always point
  them to the dist zip.

## How it works

- `common.js` (`RICE`): sites, looks (`stars`, `wind`, `water` = X only, `off`), defaults (Night Wind everywhere,
  tracker on, new tab wind; a guess, the user can change it). Settings key `rice.settings` in `browser.storage.local`.
- `background.js`: `browser.contentScripts.register` the chosen look file `looks/<look>-<site>.js` + tracker per
  site, again on every settings change. Wind/water need the tracker's `ww-like` events, so the tracker always runs
  with them; tracker "off" then only hides `#activity-tracker` with CSS. Writes `rice.newtab` to the extension's
  localStorage for the new tab.
- `bridge.js` (static content script, document_start): replaces the Tampermonkey Presets Sync scripts for the
  `star`, `ww` and `water` presets events, lists in `presets.star|ww|water` in storage.local.
- Per-site settings and tracker totals stay in the sites' own localStorage (content scripts share it), so nothing
  had to migrate. The new tab is a new origin: its settings start fresh.
- `newtab/index.html` + `newtab.js`: fetches `star.html` or `wind.html`, copies head styles + body in, then adds the
  page's script file (extension pages can't run inline scripts).
- `popup/`: also the options page. Tabs Looks | Tracker (`tracker.js`, remembers the tab in `rice.popupTab`).
- `stats.js` (static content script, idle): every 5 s copies `<key>.total.v1` / `.session.v1` from the site into
  `stats.<site>` in storage.local and adds the change since `lastLikes/lastMs` to a per-day bucket (`days`, 60 days
  kept; days only exist from when it first ran). Popup "Reset totals" removes `stats.<site>` and sets
  `stats.reset.<site>`; stats.js then double-clicks the tracker's own Reset totals button (or writes zero totals).
