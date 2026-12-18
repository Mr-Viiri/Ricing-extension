# Work notes: ricing-extension

One Firefox add-on (Manifest V2, persistent background) that bundles every look + the tracker + both new tabs.
Built Dec 2026 from the four userscript repos, which stay the source of truth for the looks.

## Rules

- SOURCE OF TRUTH (user, 2026-12-15): the Tampermonkey userscript repos are no longer developed; they are read-only
  references. New look, tracker and new tab work happens HERE (`extension/looks/*`, `extension/tracker/*`,
  `extension/newtab/*`) and in the playground. Don't run `tools/build.mjs` any more: it would overwrite the work here
  with the old userscripts. Never push to the userscript repos.
- Don't push to GitHub until the user says so (2026-12-16): commit locally and wait, same as zips.
- No new zips unless the user asks (2026-12-15): keep changes in the playground until they say they're happy.
- Bump `"version"` in `extension/manifest.json` on every change (the user re-signs it on AMO as unlisted).
- `node --check` the JS, `npx web-ext lint -s extension` (0 errors/warnings), Playwright mock-page tests with a
  stubbed `browser` API (Claude has no Firefox here). No innerHTML, no secrets.
- After a change: `npm run zip` (lint + `dist/ricing-extension-<version>.zip`, manifest.json at the zip root),
  delete the old zip in dist/, COMMIT the new one, update the version in README links, attach it to the user.
  The user once uploaded GitHub's Download ZIP to AMO (nested folder, "manifest.json was not found"): always point
  them to the dist zip.

## How it works

- Add-on ID `rices@mr-viiri.github.io` since 1.5.1 (user asked after AMO said "duplicate ID" on 1.5.0, warned that
  it makes a separate add-on). Earlier IDs `ricing@...` and `ricing-looks@mr-viiri.github.io` (1.3.1-1.5.0) can't be
  reused. Don't change it again without the user asking: storage.local is tied to it.

- `common.js` (`RICE`): sites, looks (`stars`, `wind`, `water`, `city`, `off`; all on all five sites), new tabs (`star`,
  `wind`, `water`), defaults (Night Wind everywhere, panel on, new tab wind; a guess). Settings key `rice.settings`
  in `browser.storage.local`; `tracker` = panel shown.
- The tracker ALWAYS runs: since Dec 2026 it is the only like detector (all looks listen to `ww-like`). Popup
  "Tracker panel" off only hides `#activity-tracker` with CSS.
- `loader.js` (static content script, idle) asks `background.js` (`rice-plan`) for the site's look, waits 600 ms, skips
  the look if any look cog (`#<ys|xs|igs|pns|yw|xw|iw|pw|yu|xu|iu|pu>-cog`) is already there (= Tampermonkey script
  still on), and asks the background to `tabs.executeScript` it (`rice-inject`). 1.8 s later the same for the
  tracker unless `#activity-tracker` exists. Replaced `contentScripts.register` (1.0/1.1), which missed tabs restored
  at startup. The background also injects bridge/stats/loader into already-open matching tabs at start (each guards
  against running twice with a `window.__rice*` flag).
- `bridge.js` (static content script, document_start): replaces the Tampermonkey Presets Sync scripts for the
  `star`, `ww` and `water` presets events, lists in `presets.star|ww|water` in storage.local.
- Per-site settings and tracker totals stay in the sites' own localStorage (content scripts share it), so nothing
  had to migrate. The new tabs are a new origin: their settings start fresh.
- `newtab/index.html` + `newtab.js`: fetches `star.html`, `wind.html` or `water.html`, copies head styles + body in,
  then adds the page's script file (extension pages can't run inline scripts). `background.js` mirrors the choice
  to the extension's localStorage `rice.newtab`.
- 3D view on the NEW TABS only (1.4.1, user asked; the site looks stay flat): cog "View" = `galaxyView` '3d'
  (default) / '2d', in Simple, in each new tab's DEFAULTS (so presets carry it). Star (`star.js`): `drawGalaxy3D()`
  with `cam3d()` perspective camera, specks get a height (`z3d`, thick near the core), halo of 320 stars, far pass,
  round core bulge + dust lane, near pass. Wind/water: the swirl is a funnel (`funnel3d`), streams/wisps through the
  3D `proj`, faint funnel rings + floating motes, eye at the funnel bottom; galaxy collection style gets thickness via
  `o.P3` (black hole / solar stay flat). "View from above" / "Seen from above" sets the camera pitch. No mouse: the
  camera only sways slowly (the user removed mouse effects from the new tabs).
- `popup/`: also the options page. Since 1.3.2 a compact dark menu copied from the Tampermonkey popup (user's
  screenshot): Enabled (`rice.settings.enabled`; off = background plans nothing), "X on <site>" info line, one row per
  rice (Space > / Wind > / Underwater >; renamed from Stars / Night Wind by the user, internal ids stay `stars`/`wind`)
  whose page ticks the sites + new tab using it (click again = Off) and shows that look's cog settings for the active
  tab (Simple/Advanced switch there). Since 1.4.4 (user: "move this setting tab to the extension window, for each
  look") the WHOLE cog menu is there and the cog button on the sites is hidden (CSS from settings.js; the menu DOM
  stays, the looks build it, and the clash guard still sees `#<pre>-cog`). `settings.js` reads the menu DOM
  (`.igm-sec`, `.igm-row` with switch / select / following range / colour / text box + buttons, `.igm-btns`,
  `.igm-note`; `.igm-adv` = Advanced only) and works those controls on `rice-cog-set` / `rice-cog-press` {i, j}, so
  the look saves and redraws itself (My presets, Preview a like, Move galaxy here, Reset all settings work too; Copy
  code is copied by the popup). The new tab keeps its own cog on the page (the popup can't reach it).
  Tracker > is short (today + total, 14-day bars, one line per site, one Reset totals for all, one panel switch).
  Inline SVG icons in `ICONS`.
- `stats.js` (static content script, idle): every 5 s copies `<key>.total.v1` / `.session.v1` from the site into
  `stats.<site>` in storage.local and adds the change since `lastLikes/lastMs` to a per-day bucket (`days`, 60 days
  kept; days only exist from when it first ran). Popup "Reset totals" removes `stats.<site>` and sets
  `stats.reset.<site>`; stats.js then double-clicks the tracker's own Reset totals button (or writes zero totals).
- Simple / Advanced cog menus (1.3.0): the looks keep it in the page's localStorage `rice.menuMode`; the add-on keeps
  one copy in storage.local `rice.menuMode`. bridge.js writes it into each site before the looks start, polls every
  2 s for a switch made in a cog and shares it; newtab.js does the same for the extension origin; popup "Cog menus".
- 1.5.0 (user: "separate rice specific settings from universal, put the site settings where I marked"): each look
  page has a gear on every site row (that site's settings for the look) and one next to the title (every site at
  once). `settings.js` saves a copy of the built menu to storage.local `cog.<look>.<site>` and works changes waiting
  in `cog.pending.<look>.<site>` ({data-k or '@Label': value}) like clicks, live via storage.onChanged or on the next
  visit. The open tab's own site still gets the live menu (buttons, My presets). Universal Settings page: Frame rate
  (`rice.fps`, set on every look/site by settings.js) + Simple/Advanced; `fps`/`menuAnim` are hidden on look pages.
- 1.6.0 (user asked): YouTube Music is a fifth site `ym` (music.youtube.com). Every SITE check tests
  `host === 'music.youtube.com'` BEFORE the youtube.com regex (which also matches it). Looks
  `looks/<look>-ytmusic.js` are copies of the `-youtube.js` ones (same prefixes ys/yw/yu, so settings.js/loader.js
  need nothing new; separate origin = separate localStorage) with the YouTube Music layers made see-through
  (generated once by a throwaway script; edit them directly now). Tracker: `ymTracker`, detector watches
  `ytmusic-like-button-renderer[like-status]` (LIKE = on) after a click, panel top 76 / left beside the guide.
- 1.7.0: tidy-up timers (X scanPanels/trimSidebar, IG/PN visibility/dark checks) skip hidden tabs; IG/PN photo
  cut-outs skip when the look is off; stats.js checks for a reset only when asked and doesn't report from hidden
  tabs (flushes on visibilitychange/pagehide/likes); bridge.js menu-mode poll removed (cog hidden since 1.4.4).
  Profiling showed the looks' JS is light (canvas raster dominates); their drawing was left as it is.
  Settings page = cards with gliding pill choices (Frame rate, Simple/Advanced) + version line. Tracker page adds
  time today/total, avg session, and per site likes / time / sessions / avg (from stats.<site>.total.ms/sessions).
- 1.8.0 (user picked "fold-out card per part" from 3 mockups): a look's settings page groups every setting into
  fold-out cards per part (`PARTS` in popup.js: [id, icon, title, line, keys] per look, e.g. Space = Background
  stars / Galaxy / Like animation / Colours). Unlisted keys, buttons and notes follow the part before them or get a
  card named after their menu section (My presets, More). Open cards are remembered in localStorage `rice.openParts`.
  Same for the live menu (renderCog) and the saved copy (renderSnap). New setting? Add its key to PARTS.
- 1.9.0 (user: "take inspiration from the Tampermonkey popup, use it everywhere in the menu"): Settings page and
  look parts are plain menu rows now (no cards/pills/gradients): Settings = ticked rows for Frame rate and
  Simple/Advanced + version in the foot; parts = 16px icon rows with a chevron that fold open; tracker summary flat.
- 1.10.0 (user: "smooth the interface, some animations, don't go overboard"): `nav(key)` slides a page in from the
  side it comes from (back rows set `goingBack`; redraws of the same page don't animate); parts fold open with a
  grid-rows transition (`.part-b` > `.part-in`); the tick you just clicked pops in (`lastClicked` in item()); hover
  nudges on chevrons/gears; tracker bars grow in. All off under prefers-reduced-motion.
- 1.11.0 (user: alternate menu GUI inspired by a cosmic overlay picture): Settings > Menu style = Classic / Cosmic.
  `popup/theme.js` (head) adds `html.theme-cosmic` from localStorage `rice.menuTheme` before paint (also kept in
  storage.local). Cosmic = all CSS under `.theme-cosmic` (black + star dots + copper glow at the bottom, pill rows with
  dashed copper outlines, white pill header with a sparkle, serif titles, dashed seps) plus JS bits: ticks become a
  sparkle in icon(), `moonPhases()` strip in the main menu and Settings foot. Inspiration only, no copied artwork.
- 1.12.0: Cosmic recoloured with the user's "Aurora Forest" palette (#CBEFEB, #48A89A, #00524D, #000000, base
  #053931): teal-to-black background with an aurora glow at the top, teal dashed lines/bars, pale-teal sparkles.
- 1.13.0 (user: heavy inspiration from a sci-fi star-map HUD picture, ONLY their storm-grey palette #8597A5 #8A98A1
  #7E8B93 #70808F #48555E #39464F): third menu style "Orbit" (`html.theme-orbit`, theme.js knows cosmic|orbit;
  `theme()` in popup.js). CSS: grey bg + `popup/orbit.svg` (own drawing: orbit circle, node dots, lines, triangle,
  mono labels), ruler down the right edge (body::after), mono uppercase labels, left-bar hover/chosen, header line
  ending in a node, node-dot separators, corner-bracket tracker box. JS: ticks = hollow triangle `marker` icon,
  `readout()` (M.SEQ RICING / version / live clock) under the main menu and Settings.
- 1.14.0 (user: "animations setting where theres amount of animation in the gui going from 1 to 3"): Settings page
  order = Menu theme (Classic / Aurora = the `theme-cosmic` class / Orbit), Menu animations, Frame rate, Look settings.
  Level kept in localStorage + storage.local `rice.menuAnim` ('1'|'2'|'3', default '2'); theme.js adds
  `html.anim-<n>` before paint; `setAnim()`/`animLevel()` in popup.js. All level CSS is in the "Menu animations 1 / 2 / 3"
  block at the end of popup.css (2 = row glide-in, glows, breathing aurora; 3 = swaying aurora, shooting star, hover
  sweeps, spinning sparkles, flowing dashes, Orbit ruler run / node blink). Reduced motion still turns it all off.
- 1.15.0 (user: "make styles for [the tracker on the sites] following the ricing"): the on-site tracker panel dresses
  for the site's rice. `riceNow()` in activity-tracker.js looks for the look's `<style id="<prefix>-vars">` (pre /
  wind / WATER = wind prefix with u) at start and after 3 s, sets `st-rice-stars|wind|water`. CSS block "Dressed for
  the rice": Space = nebula + twinkling star tiles, Wind = dusky glass + drifting gusts + breeze line under the title,
  Underwater = light ripples + rising bubbles (water gradient accent uses mid > light). Look off = plain panel.
  `--st-*` colours now also fall back to the water vars. Honours the tracker's own animations switch and reduced motion.
- 1.16.0 (user picked "B · rows with preview + colours" from 3 mockups): Settings > Menu theme is `themePicker()` in
  popup.js: one row per entry of `THEMES` with a drawn `themePreview()` (64x42), line, palette dots and a radio; CSS
  "Menu theme picker" block (.tp-*) before the animation block. New menu theme? Add it to THEMES too.
- 1.17.0 (user picked "F · tabs + site chips" from 3 mockups): the main menu's rice rows are now `ricePicker()`:
  Space / Wind / Underwater tabs (starts on the open site's rice, else localStorage `rice.riceTab`), the rice's CSS
  scene (`RICE_SCENE`) with a chip per site + New tab (tap = on/off, same as the rice page) and "<rice> settings per
  site >" into `riceMenu()`. CSS "Rice picker" block (.rp-*), with Aurora/Orbit tweaks.
- 1.18.0: fourth rice "Gem cave" (look id `gem`, all 5 sites, `looks/gem-<site>.js`): a dark cave with a lake, gems
  glowing in the rock, light rays; a like knocks a gem into the lake. Made from the Underwater files by a throwaway
  generator (once); edit the gem files directly now. Cog/colour prefixes yc (YouTube + YouTube Music), xc, ic, pc
  (`<style id="<p>-vars">` with --<p>-deep/mid/light/bg like Underwater); extra keys caveLight, waterLevel,
  reflection, drips, overlayCave (IG/PN), gems, gemSize, gemGlow, gemSparkle, gemSet, gemCut, likeGem, gemsPerLike
  on top of the Underwater keys. Wired in loader.js COGS, settings.js MENUS/LOOK_OF, bridge.js presets.gem. NO gem
  new tab: `RICE_TAB` has no gem, so popup.js skips the New tab chip (ricePicker) and row (riceMenu) for it. Popup:
  `gem` icon, `RICE_SCENE.gem` (CSS cave + gem glints), PARTS gem = Cave / Gems / Light / Drifting / Like effect /
  Colours; rice tabs are 4 columns with the icon above the name (fits 320px, Orbit uses 9px mono). Tracker: riceNow()
  finds `#<GEM>-vars` (GEM = CONF.wind w -> c) -> `st-rice-gem` (cave gradient, twinkling coloured facet glints),
  --st-* also fall back to the gem vars.
- 1.19.0 (user: "make the northern lights customizable by replacing the clouds, make them cooler"): the Wind clouds are
  gone (all 5 looks + newtab/wind.js); `drawAurora()` draws northern lights at 1/3 size into `aurCv` (columns of a
  gradient sprite, folds brighten where the curtain turns edge-on, rays from value noise, pink lower edge) plus a blurred
  copy for glow. Styles `auroraStyle` curtains / veil / windblown (leans with windDir) / corona (rays from overhead).
  Keys aurora, auroraColors (classic/icy/pink/fire/rice/custom + auroraTop/Body/Hem), auroraBright, auroraY,
  auroraHeight, auroraBands, auroraSpeed, auroraRays, auroraFringe, auroraGlow, auroraPulse, auroraStorms (a burst every
  45-135 s; "Preview a burst" button), auroraFlare. A `ww-like` flares them and sends a bright wave along (aurSurges).
  Popup PARTS wind 'sky' = Northern lights (icon `aurora`).
  1.19.1 (user: "they look sharp, smooth them out, and better"): `auroraSoft` (Softness, default 0.7) blurs the small
  canvas (ctx.filter, shifted copies as fallback) and widens rays; 3 tinted sprites (`aurTints`) picked in slow patches
  for colour shifts; fold overlap capped so folds stop burning white.
  1.20.0 (user: "add customizability to the lights"): auroraFlicker, auroraWidth, auroraX (side to side), auroraTilt
  (slope), auroraFolds, auroraWave, auroraShift (colour shifts, 0 = one colour); corona uses width/X/tilt/shift too. 1.20.1: Simple mode shows Style, Colours, Brightness, Speed, Softness.
  1.21.0 (user: "northern lights OR clouds"): key `sky` aurora|clouds|none replaced the `aurora` switch; the old cloud code
  is back (clouds/cloudSpeed/cloudOpacity, drawn only when sky = clouds). Menu rows for the other sky are hidden
  (`skyOnly`/`refreshSkyRows`, like the collection-style rows). Popup part "Sky". Sketches that led here: project files screenshots/wind-aurora/.
- 1.22.0 (user: "add customizability to the gemstones"; the Wind sky work above stays as it is): Gem cave keys gemSet
  'custom' + gemColA/B/C (colour rows), gemVary (size variety), gemCluster (gems grow next to others, often same colour),
  gemShine (facet brightness, in cutGem), gemPulse (wall gems breathe glow each frame via cached `pulseSprite()` per
  colour, in drawGems), gemFallSpeed (liked gems fall slower/faster). Simple adds gemSize, gemPulse, gemCluster.
- 1.23.0 (user: the cave ceiling was "a straight line", wants it to look like a cave ceiling; textures were tried and
  REJECTED, no ceiling texture): `ceilEdge(u)` gives the ceiling outline, dropping toward the walls (`side`) with lumps;
  `cfg.ceilShape` domes (user's pick, default) / vault / rugged / ledges (`LEDGES`), menu "Ceiling shape" in Cave
  (Simple too). The field cache is keyed on it (F.CS). Stalactite tips use ceilAt(). Sketches: screenshots/gem-ceiling/.
- 1.24.0 (user: water light like an underwater photo on the cave walls, "limit only for the cave walls"): Lake shimmer =
  `drawShine()` in the gem looks, canvas `#<p>-shine` after the cave (screen blend; on IG/PN drawn into the specks with
  the rock). Worley-style moving net at 1/3 size, 20 updates/s, masked by `shineMask()` to solid rock (rockLum alpha 255,
  softened) and fading up from the lake. Keys shimmer, shimmerStrength/Speed/Size/Width/Reach, shimmerColor
  theme|white|gems|custom + shimmerCol, shimmerLike. Popup part "Lake shimmer". Sketches: screenshots/gem-caustics/.
- 1.25.0 (user: "for the pixel city finish the rice"; sketches screenshots/city/v2/, user liked the rainy/lightning and
  fireworks cities): fifth rice "Night city" (look id `city`, all 5 sites, `looks/city-<site>.js`), made once by a throwaway
  generator from the gem files (site parts + menu chassis) + a pixel engine; edit the city files directly now. Pixel art at
  1/`pixelSize` in `#<p>-city` (image-rendering pixelated); IG/PN draw it over the page into `#<p>-specks` (screen, masked,
  `overlayCity`). Prefixes yn (YouTube + Music), xn, in, pn; `<style id="<p>-vars">` deep = sky, mid = windows, light = neon.
  `cityMode` storm (rain, autoLightning; like = lightning onto the landmark tower + blackout) | fireworks (moon, beams, blimp,
  autoFireworks; like = `fireworks` shells). Rows of the other mode hidden (`refreshModeRows`). `build()` makes the seeded
  city (rebuilt on structural settings/palette/resize), `step()` animates. Presets `city.presets.v1` / bridge presets.city,
  codes CITY1:. New tab since 1.32.0 (see below). Popup: icons city/rain, RICE_SCENE.city, PARTS city, rice tabs 5 columns.
  Tracker: CITY prefix (CONF.wind w -> n) -> `st-rice-city` (pixel skyline, blinking windows, square pixel border).
- 1.26.0 (user's Firefox report on 1.25.0): (1) Night city was all black in Firefox: in a content script `img.data` is an
  Xray of the page's array and its `.buffer` isn't there, so the Uint32Array view stayed empty. The city now keeps its own
  `buf`/`buf8` and `paint()` puts `new ImageData(buf8, W, H)` each frame (byte-copy fallback). Never view a page ImageData's
  buffer from a look. (2) Redraws of the same popup page replayed the row glide-in (looked like the menu reopening on every
  pick): `nav()` now drops in-fwd/in-back on a redraw. (3) "<rice> settings" opens straight on the settings (user: no old
  "Use it on" page): `riceMenu(look, site)` -> `sitePage()` with `siteChips()` (.sc-*) for the site or Every site; the open
  tab's site first. Which sites wear a rice is chosen only with the main-menu chips now; `splitRow` is gone.
- 1.27.0 (user: "tweak the aurora menu theme a little, add a colour selection in the menu settings" + "good animations for the
  rice selection, picking a rice made the pill expand and throw the others onto another line"): Aurora colours are vars
  `--au-p/m/d/b/b2/b3` (rgb triples) in :root; polish = glassy header pill, glowing chosen row, separators fading at the ends,
  ray streaks. Settings > Menu colour (`MENU_COLORS`, `colorPicker()`, localStorage + storage.local `rice.menuColor`, '' =
  theme colours): `applyMenuColor(hex)` in theme.js (before paint) sets --acc/--cu/--au-* from one colour, any theme.
  Rice picker updates in place (no mainMenu redraw): `pick(look, dir)` moves the gliding `.rp-ind` pill, the old card slides
  out (`out-l|r`) while the new one slides in (`sw-l|r`, chips pop in staggered by --d); chips have a fixed `.rp-ck` slot
  (plus -> tick) so their width never changes; `hereRows()`/`refreshHere()` redraw only the top rows. Motion per anim level
  in the "rice picker motion" block at the end of popup.css (3 = icon spin, shine sweep, glowing pill).
- 1.28.0 (user: "remove the cave rice, I didn't like it"): Gem cave is GONE (looks/gem-*.js deleted; LOOKS, loader COGS,
  settings.js MENUS/LOOK_OF, bridge presets.gem, tracker GEM vars + st-rice-gem CSS, popup icon/RICE_SCENE/PARTS, README).
  Sites that wore it fall back to the default look via RICE.clean; background `dropGem()` clears presets.gem and cog.gem.*
  once. The 1.18-1.24 notes above stay as history only. Rice tabs size from the look count (`--n`).
- 1.29.0 (user: "the northern lights speed up randomly and then slow back down"): drawAurora ran on `t * sp * (1 + aurStorm * 0.8)`,
  so a burst fading in/out rescaled ALL elapsed time and the lights raced. Now `aurClock += dt * sp` (dt capped 0.1) and
  bursts only brighten. Any time-based effect with a changing speed must integrate a clock like this, never scale t.
- 1.30.0 (user: "northern lights are on top of the stories and recommended people on Instagram"): the IG overlay mask
  (`updateMediaRects`) only cut out pictures of 140px+, so avatars got the screen-blended sky. All 4 IG looks now cut out
  img/video from 28px; small square ones (`round`) get an ellipse cut-out in applyMask so no dark corners.
- 1.31.0 (user: "the pixel city is still black"): the 1.26 fix was half done. In a Firefox content script
  `new ImageData(buf8, W, H)` works, but `putImageData` then THROWS ("Failed to extract Uint8ClampedArray ... security
  check failed?") because buf8 is the content script's array, so paint() died every frame and the #000 canvas showed.
  The byte-copy fallback never ran and would cost ~560 ms a frame anyway. `paint()` in all 5 city files now passes
  `cloneInto(buf8, window)` (~2 ms) when cloneInto exists (Firefox), else buf8 (Chrome). Tested in real headless Firefox
  162 over WebDriver BiDi (`webExtension.install` of a temp copy whose content script runs on a localhost page): 0 lit
  pixels before, ~170k after on all 5 sites. Chrome mocks can't catch Xray bugs; test canvas/typed-array code in Firefox.
- 1.32.0 (user's X/YT Music screenshots + "the new tab does not have the pixel city, make the links as buildings"):
  (1) X city (city-x.js): "Photos and videos" = a frosted halo around media (user asked for "blur"): markMedia() finds each
  tweetPhoto/videoPlayer/card's outermost rounded clipping box in the post (stops at a box holding User-Name, so quoted
  posts aren't haloed whole) = .xn-media, and a non-clipping box around it = .xn-mpar whose ::before is the halo, placed
  by --xm-t/l/w/h/r (ResizeObserver) and sized by html vars --xn-mb/mh/mt/me (mediaBlur/mediaHalo/mediaTint/mediaEdge).
  Mask: solid near the picture, fading over the outer 40%. (2) "Right column" (sidebar search|trim|all): trimSidebar()
  now also hides cards holding trend / UserCell / "Trending" / "Who to follow" by content (the search-box walk alone had
  stopped working). (3) "Bars on top" (topBars clear|glass|solid): scanPanels marks sticky/fixed boxes .xn-bar and their
  dark/blurred layers .xn-barbg (that was the black band on top). Elements not laid out yet are looked at again later.
  siteMenu(api, part) gets addSlider/addToggle/section too; part 'end' adds a section before Colours.
  (4) YT Music city: "Album cover" (artShow/artSize/artRound/artShadow/artGlow/artEdge/artDim) styles
  ytmusic-player#player #song-image #thumbnail; artShow off hides it (a video in #song-video stays). #player's own
  background is cleared. (5) Night city NEW TAB: newtab/city.html + city.js (made once from looks/city-youtube.js by a
  throwaway generator; edit directly). Settings key nt.city.settings.v1, shortcuts shared nt.shortcuts.v1. Each shortcut is
  a pixel tower built in build() by buildLinkTowers() (brand colour edge + windows from BRANDS, neon name sign on the roof,
  height from a hash of the url, cfg.towerHeight) plus a crane lot for "add"; drawLinkTowers() draws the signs every
  frame and the hover outline (hoverLink). Clickable .nt-link boxes in #nt-links are placed over towers by placeLinks()
  (runs from build(), so no $ there). Clock + always-visible search top. Ticker off by default (it sat among the towers).
  Wired: RICE.NEWTABS.city, newtab.js PAGES.city, popup RICE_TAB.city. PARTS city: 'media', 'art' parts (empty parts hide).
  Tested: X mock + YT Music mock + new tab in headless Firefox (BiDi), new tab add/hover in Chrome.
- 1.33.0 (user: "youtube music also has videos and not album covers for some media"): the YT Music section is "Album
  cover and video": vidShow (hide the music video picture, visibility hidden, the sound plays on) and artVideo (default
  on: the video gets the cover's size/corners/shadow/glow/edge/darken; scale on #song-video, the rest on its <video>;
  the player's black backgrounds and letterbox bars made see-through). Tested on a mock in headless Firefox.
- 1.34.0 (user: "when i change the [menu] color it only changes it for aurora"): applyMenuColor (theme.js) now also
  tints Classic (--mc-bg/hover/line/dim/a/c, mapped onto --bg etc. by `html.mc:not(.theme-cosmic):not(.theme-orbit)`
  in popup.css; html.mc is set while a colour is chosen) and Orbit: its six greys are vars --o1..--o6 (rgb triplets in
  .theme-orbit; the 59 hard-coded hexes + 3 rgba() in Orbit rules/keyframes were converted), each tinted with the
  colour at the grey's own brightness. Aurora unchanged. New Orbit colour? Use var(--oN), never a hex.
  Popup test: a stub `browser` page serving extension/ (in-memory storage) in the browser pane.
- 1.35.0: (1) Frosted glass for EVERY look (user: "blur around" X posts + the left menu, YT Music song lists, "add them
  also to the other sites"): `frost.js` (static content script + background's inject list) puts backdrop-filter blur +
  a background-IMAGE tint (keeps the site's own hover/playing colours) on posts / menus / lists per site (PARTS table) while
  a look's #<p>-vars style is on the page. Setting "rice.frost" {posts, menus, lists, tint} on the popup Settings page
  (frostSliders). YouTube, YT Music, X only: on IG/PN the sky is drawn OVER the page, so glass under a post can't soften
  it. The Night-city-only frost added to city-x/city-ytmusic earlier was removed (X keeps "Blur just around media").
  HEADLESS FIREFOX SCREENSHOTS DON'T DRAW backdrop-filter AT ALL (even a plain test page): check blur in Chrome.
  (2) Popup: lists with <= 4 options (SHORT_LIST) show as ticked rows (choiceRows) instead of a native <select>, in both
  renderCog and renderSnap (user: "i cant select between fireworks / lighting"; the look and settings.js switched fine
  in tests, so the native dropdown in the Firefox popup was the suspect). (3) YT Music city: artControls (default on):
  with the cover off, #yn-nowplaying (fixed, placed over ytmusic-player#player every 400 ms) shows the title + byline
  from ytmusic-player-bar and big prev / play-pause / next buttons that click the player bar's own buttons; hidden while
  a shown video plays or in the miniplayer. (4) Popup scrollbars flashing on open (rows slide in; Firefox sizes the
  window to the content): html overflow-x hidden + scrollbar-width none.
- 1.36.0 (user: "the cover removal is only for pixel city's settings, move it to [the] universal tab"): the YT Music album
  cover / video settings and the now-playing buttons moved out of city-ytmusic.js into `cover.js` (static content script
  + background inject list, music.youtube.com only, active while any look's #ys|yw|yu|yn-vars is on the page). Setting
  "rice.cover" (same art* keys) on the popup Settings page (coverSettings); ids rice-nowplaying / rice-np-*; colours
  --rc-light/--rc-mid fall back through yn > yw > yu > ys(pink/purple). city-ytmusic.js is back to its 1.31.0 state.
- README is written for people using the add-on (user, 2026-12-15): no build/dev sections there; dev notes go here.
- Not done yet (offered, not approved): auto-updates via `update_url` + `updates.json` + signed xpi in a release.
