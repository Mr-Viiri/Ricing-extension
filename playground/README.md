# Looks playground

A web page for trying every look without installing anything: mock X, YouTube, Instagram and Pinterest pages
(plus the three new tabs and the add-on's menu) that run the add-on's **real** look scripts and activity tracker,
straight from `extension/` (the add-on is the source of truth since Dec 2026).

- Top bar: pick the site (or **Plain**: just the background, running the X version of each look, with one small heart for likes), the look (Stars / Night Wind / Underwater / Off) and the tracker on or off.
- **Like** presses a real like button on the mock page (pointer + mouse + click events), so the scripts' own like
  detection sees it: the galaxy / swirl / bubbles react and the tracker counts. **Like ×5**, **Unlike**, keys L / U / R.
- The cogs on the page are the scripts' own menus. Settings, presets and totals are saved in the playground's own
  storage (never the real sites'); **Clear saved** wipes them.
- Posts and pictures are made up and drawn in the page (no outside images).

It's published as a private Claude artifact (only the owner can open it):
https://claude.ai/artifact/PLmmZWJVTM1LfqANQRQ85A

## Refresh it after a change

```
node playground/build.mjs ..      # or: npm run playground  (.. = where the old userscript repos are, only for presets sync)
```

That writes `playground/out/` (not committed). Then publish that folder again to the same artifact
(ask Claude: "refresh the playground"). To look locally instead: `cd playground/out && python3 -m http.server`.

## How it works

- `src/index.html`: the shell (switcher + iframe). `src/frame.html` + `src/frame.js`: one mock site with one look,
  loaded as `frame.html#<site>-<look>-<tracker 1|0>`; every switch loads a fresh page (scripts can't be unloaded).
- `build.mjs` copies `extension/looks/*` and `extension/tracker/*` to `out/scripts/` with playground-only changes:
  `window.top !== window` is turned off (the playground runs in frames),
  and each script gets a fake `location` (e.g. `x.com/home`) plus `GM_getValue/GM_setValue/GM_addValueChangeListener`
  shims (localStorage `pg.gm.*`) for the Presets Sync scripts (taken from the old userscript repos if they're next
  to this one; the add-on's bridge.js does that job in Firefox). New tabs: `extension/newtab/<name>.html` gets its
  `<name>.js` back as `newtab-<look>.html/.js`.
- Scripts load in Tampermonkey's order: presets sync (Stars: star sync, Night Wind: ww sync), look, tracker.
  Night Wind and Underwater react to the tracker's `ww-like`, so the tracker runs under them and "off" only hides it.
- The mock buttons copy the real sites: X `button[aria-pressed][aria-label="N Likes. Like"]`, YouTube
  `like-button-view-model > button[aria-pressed]` (flips 120 ms later; comment likes ignored), Instagram
  `[role=button] > svg[aria-label=Like|Unlike]` + double-click on the photo, Pinterest Save → Saved + "Saved to"
  toast (`role=status`) and the React heart (`aria-pressed`). If a site changes its markup, update both the
  detectors and these mocks.
- New tab pages are copied whole; opening a shortcut or a search shows a note instead of leaving the page.

## Add-on menu

The "Add-on" site shows the add-on's real popup (`extension/popup/` + `common.js`, copied by build.mjs) under a mock
browser bar. `src/addon-stub.js` stands in for the browser API: storage.local lives in localStorage `pg.addon.<key>`,
the Tracker tab gets made-up past days plus today's likes from the playground tracker's own totals, and
"Reload this tab" opens the site you came from with the look picked in the menu. The playground bar writes its
current look into the menu's settings too, so both show the same. The menu's Simple / Advanced writes the shared
`rice.menuMode`, so the cog menus follow it. When the popup changes, a rebuild picks it up.

## 3D galaxy experiment (Plain page only)

`experiments/make3d.mjs` (user asked Dec 2026, playground only, never in the repos' looks) makes
`scripts/stars-x-3d.js` / `wind-x-3d.js` from the built X scripts; build.mjs runs it after every build and skips it
with a note if the X scripts changed so much that its patches no longer match (then fix the patches). The bar shows a
"3D galaxy" switch on Plain with Stars or Night Wind (hash `-3d`, `window.__PG3D`).
