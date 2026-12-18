// Night city new tab 1.0 (Dec 2026): the Night city rice as a new tab page; every shortcut is a tower in the skyline.
// Made once from looks/city-youtube.js (engine + cog menu) by a throwaway generator. Edit this file directly.

(function () {
  'use strict';
  if (window.top !== window) return;

  // <site:setup> the new tab page
  const SITE = 'newtab';
  const OVERLAY = false;
  const Z_SKY = 0;
  const COG_AT = 'bottom';        // the cog sits in the bottom right
  const DIM_TARGET = '';
  const SITE_DEFAULTS = {          // extra settings only the new tab has
    ticker: false,                // the LED board would sit in the middle of the link towers
    showShortcuts: true,          // the shortcut towers
    brandColors: true,            // towers lit in their site's colours
    towerHeight: 1,               // how tall the shortcut towers are
    showClock: true,
    clockHour12: false,
    clockSeconds: false,
    engine: 'google',
  };
  const ENGINES = {
    google:     { name: 'Google',     url: 'https://www.google.com/search?q=' },
    duckduckgo: { name: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=' },
    bing:       { name: 'Bing',       url: 'https://www.bing.com/search?q=' },
    startpage:  { name: 'Startpage',  url: 'https://www.startpage.com/do/search?q=' },
    ecosia:     { name: 'Ecosia',     url: 'https://www.ecosia.org/search?q=' },
  };
  const SITE_ENUMS = { engine: Object.keys(ENGINES) };
  function siteMenu({ addSelect, addSlider, addToggle, section, x2 }, part) {   // extra cog menu rows only the new tab has
    if (part !== 'end') return;
    section('New tab');
    addToggle('Shortcut towers', 'showShortcuts', () => { rebuild(); renderLinks(); });
    addToggle('Towers in their site colours', 'brandColors', rebuild);
    addSlider('Tower height', 'towerHeight', 0.6, 1.5, 0.05, x2, rebuild);
    addToggle('Clock', 'showClock', applyNewTab);
    addToggle('12-hour clock', 'clockHour12', tickClock);
    addToggle('Seconds', 'clockSeconds', tickClock);
    addSelect('Search with', 'engine', Object.entries(ENGINES).map(([k, e]) => [k, e.name]), () => {});
  }
  let off = false;
  function applyMask() {}
  const CHROME_BOTTOM = '';

  // ----- Shortcuts (shared with the other new tabs: nt.shortcuts.v1 in the add-on's localStorage) -----
  const DEFAULT_SHORTCUTS = [
    { name: 'YouTube', url: 'https://www.youtube.com/' },
    { name: 'X', url: 'https://x.com/' },
    { name: 'Instagram', url: 'https://www.instagram.com/' },
    { name: 'Reddit', url: 'https://www.reddit.com/' },
  ];
  const SHORTCUTS_KEY = 'nt.shortcuts.v1';
  const MAX_SHORTCUTS = 12;
  let shortcuts;
  try { shortcuts = JSON.parse(localStorage.getItem(SHORTCUTS_KEY)); } catch (e) {}
  if (!Array.isArray(shortcuts)) shortcuts = JSON.parse(JSON.stringify(DEFAULT_SHORTCUTS));
  shortcuts = shortcuts.filter((s) => s && typeof s.url === 'string' && /^https?:\/\//i.test(s.url)).slice(0, MAX_SHORTCUTS);
  function saveShortcuts() { try { localStorage.setItem(SHORTCUTS_KEY, JSON.stringify(shortcuts)); } catch (e) {} }
  function hostOf(url) { try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return url; } }
  const BRANDS = [                 // [host, rgb]: the tower's lights for well-known sites (others use the Neon colour)
    [/(^|\.)youtube\.com$|(^|\.)youtu\.be$/, [255, 40, 60]], [/(^|\.)(x|twitter)\.com$/, [29, 155, 240]],
    [/(^|\.)instagram\.com$/, [225, 48, 108]], [/(^|\.)reddit\.com$/, [255, 69, 0]], [/(^|\.)facebook\.com$/, [24, 119, 242]],
    [/(^|\.)tiktok\.com$/, [37, 244, 238]], [/(^|\.)twitch\.tv$/, [145, 70, 255]], [/(^|\.)discord\.(com|gg)$/, [88, 101, 242]],
    [/(^|\.)spotify\.com$/, [30, 215, 96]], [/(^|\.)github\.com$/, [200, 210, 220]], [/(^|\.)netflix\.com$/, [229, 9, 20]],
    [/(^|\.)linkedin\.com$/, [10, 102, 194]], [/(^|\.)pinterest\.com$/, [230, 0, 35]], [/(^|\.)whatsapp\.com$/, [37, 211, 102]],
    [/(^|\.)snapchat\.com$/, [255, 252, 0]], [/(^|\.)(gmail|mail\.google)\.com$/, [234, 67, 53]], [/(^|\.)google\.[a-z.]+$/, [66, 133, 244]],
    [/(^|\.)amazon\.[a-z.]+$/, [255, 153, 0]], [/(^|\.)(chatgpt|openai)\.com$/, [16, 163, 127]], [/(^|\.)claude\.ai$/, [217, 119, 87]],
    [/(^|\.)wikipedia\.org$/, [235, 235, 235]], [/(^|\.)music\.youtube\.com$/, [255, 40, 60]],
  ];
  function brandOf(url) { const h = hostOf(url); const b = BRANDS.find(([re]) => re.test(h)); return b ? b[1] : null; }

  // ----- The link towers: one pixel tower per shortcut, in front of the skyline, plus a crane lot to add one -----
  // Made in build() (into the city's base picture); their signs and the hover light are drawn every frame.
  let towers = [];                 // { i, x, w, top, sx, sw, name, c, cDim, cWin, add }
  let hoverLink = -1;              // index into towers of the one under the mouse (-1 = none)
  function hash(s) { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0) / 4294967295; }
  function buildLinkTowers(put, rect) {
    towers = [];
    if (!cfg.showShortcuts) { placeLinks(); return; }
    const n = shortcuts.length + (shortcuts.length < MAX_SHORTCUTS ? 1 : 0);
    const span = W * 0.66, slot = Math.min(64, span / Math.max(1, n));
    const x0 = Math.round(W / 2 - (slot * n) / 2);
    const tall = Math.max(0.5, +cfg.towerHeight || 1);
    for (let k = 0; k < n; k++) {
      const add = k >= shortcuts.length, s = add ? null : shortcuts[k];
      const cx = Math.round(x0 + slot * (k + 0.5));
      const tw = Math.max(10, Math.min(26, Math.round(slot * 0.5)));
      const r = add ? 0.5 : hash(s.url);
      const th = Math.max(26, Math.min(hy - 24, Math.round(hy * (0.3 + r * 0.22) * tall)));
      const x = cx - (tw >> 1), top = hy - th;
      const rgb = (!add && cfg.brandColors && brandOf(s.url)) || LIGHT_A;
      const c = ABGR(rgb), cDim = ABGR(scaleA(rgb, 0.45)), cWin = ABGR(mixArr(rgb, [255, 240, 200], 0.35));
      const maxCh = Math.max(2, Math.floor((slot - 4) / 4));
      const name = add ? '+' : String(s.name || hostOf(s.url)).toUpperCase().replace(/[^A-Z0-9+!*:. -]/g, '').trim().slice(0, maxCh) || '?';
      const sw = textW(name) + 3, sx = cx - (sw >> 1);
      if (add) {                   // an empty lot with a crane
        const mx = cx - 4, mtop = hy - Math.round(th * 0.8), steel = ABGR([120, 98, 40]), steel2 = ABGR([70, 58, 26]);
        for (let y = mtop; y < hy + 2; y++) { put(mx, y, steel); put(mx + 2, y, steel); if ((y - mtop) % 3 === 0) put(mx + 1, y, steel2); }
        for (let x2 = mx - 6; x2 < mx + 16; x2++) { put(x2, mtop, steel); if (x2 % 3 === 0) put(x2, mtop + 1, steel2); }
        rect(mx - 6, mtop + 1, 3, 3, steel2);                            // counterweight
        for (let y = mtop + 2; y < mtop + 10; y++) put(mx + 13, y, grey(70));
        rect(mx + 9, hy - 4, 12, 4, C.bld2); for (let x2 = mx + 9; x2 < mx + 21; x2 += 2) put(x2, hy - 4, steel);   // a fenced lot
        lights.push({ x: mx + 1, y: mtop - 1, c: C.red, ph: 0, sp: 1.2 });   // the red light on top blinks
        towers.push({ i: k, x: mx - 6, w: 24, top: mtop - 8, sx, sw, name, c: C.yellow, cDim: ABGR(scaleA([242, 201, 76], 0.4)), cWin, add, hookX: mx + 13, hookY: mtop + 10 });
        continue;
      }
      rect(x, top, tw, th + 3, C.bld);                                  // body, a lighter edge, a roof cap and a mast
      for (let y = top; y < hy; y++) { put(x, y, cDim); put(x + tw - 1, y, cDim); }
      for (let x2 = x; x2 < x + tw; x2++) put(x2, top, cDim);
      rect(x + 2, top - 3, tw - 4, 3, C.bld);
      rect(cx, top - 9, 1, 6, C.bld);
      antennas.push({ x: cx, y: top - 9, ph: r * 6 });
      for (let wy = top + 3; wy < hy - 1; wy += 3) for (let wx = x + 2; wx < x + tw - 2; wx += 2) {
        if (rnd() > 0.35 + num01(+cfg.windows, 0, 1) * 0.5) continue;
        const wc = rnd() < 0.55 ? cWin : C.win;
        put(wx, wy, wc); windows.push({ x: wx, y: wy, c: wc, ph: rnd() });
      }
      rect(sx - 1, top - 18, sw + 2, 9, C.board); rect(sx, top - 17, sw, 7, C.board2);   // the sign board on the roof
      rect(sx + 2, top - 9, 1, 6, C.bld); rect(sx + sw - 3, top - 9, 1, 6, C.bld);
      towers.push({ i: k, x, w: tw, top: top - 18, sx, sw, name, c, cDim, cWin, add: false });
    }
    placeLinks();
  }
  function drawLinkTowers() {      // every frame: the signs (they flicker a little) and the light on the hovered tower
    for (let k = 0; k < towers.length; k++) {
      const tw = towers[k], hot = k === hoverLink;
      if (tw.add) {
        const bob = Math.round(Math.sin(T * 1.6) * 1.5);
        drawText('+', tw.hookX - 1, tw.hookY + 1 + bob, hot ? C.white : tw.cDim);
        if (hot) for (let x = tw.x; x < tw.x + tw.w; x += 2) set(x, hy + 1, C.yellow);
        continue;
      }
      const flick = !hot && Math.sin(T * 3 + k * 7.3) > 0.985;
      const by = tw.top + 2;
      drawText(tw.name, tw.sx + 2, by, flick ? tw.cDim : (hot ? C.white : tw.c));
      if (hot) {                   // a neon outline round the tower and its sign
        const bx0 = tw.x - 1, bx1 = tw.x + tw.w, ty = tw.top + 10;
        for (let y = ty; y < hy; y++) { set(bx0, y, tw.c); set(bx1, y, tw.c); }
        for (let x = tw.sx - 2; x <= tw.sx + tw.sw + 1; x++) { set(x, tw.top - 2, tw.c); set(x, tw.top + 8, tw.c); }
        for (let y = tw.top - 2; y <= tw.top + 8; y++) { set(tw.sx - 2, y, tw.c); set(tw.sx + tw.sw + 1, y, tw.c); }
      }
    }
  }
  // </site:setup>

  // ---------- Colour presets (sky / window light / neon) ----------
  // The same list is used on every night city site, so saved looks move between sites.
  const PRESETS = {
    night:  { name: 'Night City',    deep: '#3A3A42', mid: '#6B72E8', light: '#E8314F' },
    neon:   { name: 'Neon Tokyo',    deep: '#3A2A48', mid: '#FF4D9A', light: '#46D6FF' },
    amber:  { name: 'Amber Streets', deep: '#40362C', mid: '#F2B84C', light: '#FF6A3C' },
    grid:   { name: 'Green Grid',    deep: '#26342C', mid: '#4FD07A', light: '#C8FF6A' },
    ice:    { name: 'Ice Blue',      deep: '#2C3A48', mid: '#7FD3FF', light: '#FFFFFF' },
    haze:   { name: 'Purple Haze',   deep: '#3C2C4C', mid: '#B48CFF', light: '#FF8AD8' },
  };

  // ---------- Settings (saved in this browser, edited in the cog menu) ----------
  const DEFAULTS = {
    cityMode: 'storm',      // 'storm' (rain, a like = lightning) or 'fireworks' (clear night, a like = fireworks)
    pixelSize: 2,           // screen pixels per art pixel (1-4)
    horizon: 0.7,           // where the rooftops meet the lit city floor (share of the window)
    skylineHeight: 1,
    windows: 0.75,          // how many windows are lit
    flicker: 1,             // how often windows switch off and on
    neon: true,             // neon outlines and bars on the city floor
    signs: true,            // neon word signs (BAR, RAMEN...)
    ticker: true,           // the LED ticker board
    traffic: 1,             // cars on the roads
    train: true,            // a train on the elevated line
    clouds: 1,
    plane: true,
    rain: 1,                // (storm)
    autoLightning: 0.5,     // (storm) far lightning on its own, 0 = never
    moon: true,             // (fireworks)
    beams: true,            // (fireworks) searchlights
    blimp: true,            // (fireworks)
    autoFireworks: 0.3,     // (fireworks) a firework on its own now and then, 0 = never
    likeEffect: true,       // a like = lightning (storm) or a fireworks show
    fireworks: 5,           // fireworks per like
    likeTicker: true,       // the ticker (and blimp) shows +1 LIKE
    speed: 1,
    overlayCity: 0.6,       // (photo sites, drawn over the page) how strongly the city shows
    postDim: 0.3,           // dark veil behind the posts so text stays readable
    fps: 30,
    menuAnim: 'cascade',    // settings menu opening: 'cascade', 'smooth' or 'off'
    preset: 'night',
    colors: { deep: '#3A3A42', mid: '#6B72E8', light: '#E8314F' },
    ...SITE_DEFAULTS,
  };
  const SETTINGS_KEY = 'nt.city.settings.v1';
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const num01 = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const ENUMS = { menuAnim: ['cascade', 'smooth', 'off'], cityMode: ['storm', 'fireworks'], ...SITE_ENUMS };
  function loadCfg() {
    const out = clone(DEFAULTS);
    try {
      const sv = JSON.parse(localStorage.getItem(SETTINGS_KEY));
      if (sv && typeof sv === 'object') {
        for (const k of Object.keys(DEFAULTS)) {
          if (!(k in sv)) continue;
          const d = DEFAULTS[k], v = sv[k];
          if (k === 'colors') {
            for (const ck of Object.keys(d)) if (v && /^#[0-9a-f]{6}$/i.test(v[ck])) out.colors[ck] = v[ck];
          } else if (k === 'preset') {
            out.preset = v === 'custom' || PRESETS[v] ? v : 'custom';   // a preset that was removed keeps its colours as Custom
          } else if (ENUMS[k]) {
            if (ENUMS[k].includes(v)) out[k] = v;
          } else if (k === 'fishColor') {
            if (/^#[0-9a-f]{6}$/i.test(v)) out[k] = v;
          } else if (typeof v === typeof d && (typeof v !== 'number' || isFinite(v))) {
            out[k] = v;
          }
        }
      }
    } catch (e) {}
    return out;
  }
  const cfg = loadCfg();
  let saveTimer = 0;
  function saveCfg() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(cfg)); } catch (e) {}
    }, 250);
  }

  // Colours as "r, g, b" strings and [r, g, b] arrays. They change with the palette, so they are read live.
  const hexArr = (hx) => [1, 3, 5].map((i) => parseInt(hx.slice(i, i + 2), 16));
  const mixArr = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const toHex = (a) => '#' + a.map((v) => v.toString(16).padStart(2, '0')).join('');
  let DEEP = '', MID = '', LIGHT = '';
  let DEEP_A = [0, 0, 0], MID_A = [0, 0, 0], LIGHT_A = [0, 0, 0];
  let BG = '#050505';
  let onPalette = null;     // the cave repaints itself when the colours change
  function setPalette() {
    DEEP_A = hexArr(cfg.colors.deep); MID_A = hexArr(cfg.colors.mid); LIGHT_A = hexArr(cfg.colors.light);
    DEEP = DEEP_A.join(', '); MID = MID_A.join(', '); LIGHT = LIGHT_A.join(', ');
    BG = toHex(mixArr([2, 3, 6], DEEP_A, 0.1));
    let v = document.getElementById('yn-vars');
    if (!v) {
      v = document.createElement('style');
      v.id = 'yn-vars';
      (document.head || document.documentElement).appendChild(v);
    }
    v.textContent = ':root{--yn-deep:' + DEEP + ';--yn-mid:' + MID + ';--yn-light:' + LIGHT + ';--yn-bg:' + BG + ';}';
    if (onPalette) onPalette();
  }

  if (document.getElementById('yn-city')) return;
  setPalette();

  // <site:styles> (the page's styles are in city.html)
  // </site:styles>

  const baseCss = document.createElement('style');
  baseCss.textContent = `
    #yn-city, #yn-specks {
      position: fixed; inset: 0; width: 100vw; height: 100vh;
      z-index: ${Z_SKY}; pointer-events: none;
    }
    #yn-city { image-rendering: pixelated; image-rendering: crisp-edges; background: #000; }
    ${OVERLAY ? '#yn-city { display: none !important; } #yn-specks { mix-blend-mode: screen; }' : ''}
    html.yn-off #yn-city, html.yn-off #yn-specks { display: none !important; }
  `;
  document.head.appendChild(baseCss);

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2;
  let w = 0, h = 0;
  const mouse = { x: -1, y: -1, downX: -1, downY: -1, downT: 0 };

  // ======================================================================
  // The night city: pixel art drawn at 1/P size into #yn-city and stretched with sharp pixels.
  // A dithered grey sky over a black skyline, a lit city floor with windows, neon and traffic.
  // Night 'storm': rain, clouds; a like = forked lightning on the tallest tower, a blackout, lights return.
  // Night 'fireworks': moon, searchlights, a blimp and a train; a like = a fireworks show.
  // Made from the user's pixel-art picture (Dec 2026, sketches in screenshots/city/v2/).
  // ======================================================================
  const cityCv = document.createElement('canvas');
  cityCv.id = 'yn-city';
  document.body.prepend(cityCv);
  const g = cityCv.getContext('2d');
  const overCv = document.createElement('canvas');            // (overlay sites) the city drawn over the page
  overCv.id = 'yn-specks';
  if (OVERLAY) document.body.appendChild(overCv);
  const octx = overCv.getContext('2d');

  const ABGR = (a) => (255 << 24) | (a[2] << 16) | (a[1] << 8) | a[0];
  const hexC = (s) => ABGR(hexArr(s));
  const scaleA = (a, k) => a.map((v) => Math.max(0, Math.min(255, Math.round(v * k))));
  const grey = (v) => { v = Math.max(0, Math.min(255, v | 0)); return (255 << 24) | (v << 16) | (v << 8) | v; };
  const C = {
    red: hexC('#e8314f'), green: hexC('#4fd07a'), yellow: hexC('#f2c94c'), orange: hexC('#e89a3c'), white: hexC('#e8e6dc'),
    pink: hexC('#ff4d9a'), cyan: hexC('#46d6ff'), bld: hexC('#0b0b0e'), bld2: hexC('#121218'), ground: hexC('#050506'),
    warm: hexC('#ffe9a8'), moon: hexC('#d9d6c8'), moon2: hexC('#a9a69a'), boltBlue: hexC('#b8c4ff'), board: hexC('#1a1a20'), board2: hexC('#060608'),
    win: 0, win2: 0, neon: 0, neonDim: 0, rain: 0,
  };
  function cityColours() {
    C.win = ABGR(MID_A); C.win2 = ABGR(scaleA(MID_A, 0.72));
    C.neon = ABGR(LIGHT_A); C.neonDim = ABGR(scaleA(LIGHT_A, 0.14));
    C.rain = ABGR(mixArr(DEEP_A, [190, 200, 230], 0.55));
  }
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const FONT = {
    A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'],
    D: ['110', '101', '101', '101', '110'], E: ['111', '100', '110', '100', '111'], F: ['111', '100', '110', '100', '100'],
    G: ['011', '100', '101', '101', '011'], H: ['101', '101', '111', '101', '101'], I: ['111', '010', '010', '010', '111'],
    J: ['001', '001', '001', '101', '010'], K: ['101', '101', '110', '101', '101'], L: ['100', '100', '100', '100', '111'],
    M: ['10001', '11011', '10101', '10001', '10001'], N: ['1001', '1101', '1011', '1001', '1001'], O: ['010', '101', '101', '101', '010'],
    P: ['110', '101', '110', '100', '100'], Q: ['010', '101', '101', '110', '011'], R: ['110', '101', '110', '101', '101'],
    S: ['011', '100', '010', '001', '110'], T: ['111', '010', '010', '010', '010'], U: ['101', '101', '101', '101', '111'],
    V: ['101', '101', '101', '101', '010'], W: ['10001', '10001', '10101', '11011', '10001'], X: ['101', '101', '010', '101', '101'],
    Y: ['101', '101', '010', '010', '010'], Z: ['111', '001', '010', '100', '111'],
    0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['110', '001', '010', '100', '111'],
    3: ['110', '001', '010', '001', '110'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '110', '001', '110'],
    6: ['011', '100', '110', '101', '010'], 7: ['111', '001', '010', '010', '010'], 8: ['010', '101', '010', '101', '010'],
    9: ['010', '101', '011', '001', '110'], '+': ['000', '010', '111', '010', '000'], '!': ['1', '1', '1', '0', '1'],
    ' ': ['00', '00', '00', '00', '00'], '*': ['00100', '10101', '01110', '10101', '00100'], '-': ['000', '000', '111', '000', '000'],
    ':': ['0', '1', '0', '1', '0'], '.': ['0', '0', '0', '0', '1'],
  };
  const glyph = (ch) => FONT[ch] || FONT[ch.toUpperCase()] || FONT[' '];
  const textW = (t) => [...t].reduce((a, ch) => a + glyph(ch)[0].length + 1, 0);

  let seed = 1;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };   // the same city every time
  const ri = (a, b) => Math.floor(a + rnd() * (b - a + 1));
  const rr = (a, b) => a + Math.random() * (b - a);                                         // live randomness

  let P = 2, W = 0, H = 0, hy = 0, img = null, buf = null, buf8 = null, base = null, skyMask = null, flashSky = null, roof = null;
  let lights = [], windows = [], roads = [], cars = [], neons = [], antennas = [], tallest = [], words = [], clouds = [];
  let plane = null, ticker = null, track = null, beams = [], blimp = null, splashes = [], drops = [], fireworks = [];
  let T = 0, flash = 0, bolt = null, blackout = 0, nextBolt = 0, nextShow = 0;
  const storm = () => cfg.cityMode !== 'fireworks';

  function build() {
    cityColours();
    P = Math.max(1, Math.min(4, Math.round(+cfg.pixelSize || 2)));
    W = Math.max(40, Math.ceil(w / P)); H = Math.max(40, Math.ceil(h / P));
    cityCv.width = W; cityCv.height = H;
    // The pixels live in our own buffer. In a Firefox content script img.data is the page's array seen through an
    // Xray, where .buffer is not there: a Uint32Array over it stayed empty and the city was all black (1.25.0).
    img = null; buf = new Uint32Array(W * H); buf8 = new Uint8ClampedArray(buf.buffer);
    base = new Uint32Array(W * H); skyMask = new Uint8Array(W * H); flashSky = new Uint32Array(W * H);
    lights = []; windows = []; roads = []; cars = []; neons = []; antennas = []; tallest = []; words = []; splashes = []; drops = [];
    const S = storm(), tall = Math.max(0.3, +cfg.skylineHeight || 1);
    hy = Math.round(H * num01(+cfg.horizon || 0.7, 0.45, 0.88) - (S ? 0 : H * 0.06));
    seed = S ? 31 : 77;
    const skyK = Math.max(0.2, DEEP_A[0] * 0.3 + DEEP_A[1] * 0.59 + DEEP_A[2] * 0.11) / 58;
    const lo = scaleA(DEEP_A, (S ? 0.34 : 0.45) / Math.max(0.6, skyK)), hi = scaleA(DEEP_A, (S ? 0.76 : 1) / Math.max(0.6, skyK));
    const loC = ABGR(lo), hiC = ABGR(hi), haze = ABGR(scaleA(hi, 1.3)), flLo = ABGR(scaleA(hi, 1.6)), flHi = ABGR(scaleA(hi, 2.6));

    // sky: two tones ordered-dithered, lighter toward the horizon
    for (let y = 0; y < H; y++) {
      const lvl = (S ? 0.25 : 0.4) + Math.min(1, y / hy) * 0.35;
      for (let x = 0; x < W; x++) {
        const on = BAYER[y & 3][x & 3] / 16 < lvl, i = y * W + x;
        base[i] = on ? hiC : loC; flashSky[i] = on ? flHi : flLo; skyMask[i] = 1;
      }
    }
    for (let y = hy - 10; y < hy; y++) for (let x = 0; x < W; x++)          // haze just above the rooftops
      if (y >= 0 && ((x >> 1) + (y >> 1)) % 2 === 0 && rnd() < 0.5 + (y - hy + 10) / 20) base[y * W + x] = haze;

    const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) { base[y * W + x] = c; skyMask[y * W + x] = 0; } };
    const rect = (x0, y0, ww, hh, c) => { for (let y = y0; y < y0 + hh; y++) for (let x = x0; x < x0 + ww; x++) put(x, y, c); };

    if (!S && cfg.moon) {                                              // moon with a dithered halo, and stars
      const mx = Math.round(W * 0.665), my = Math.round(H * 0.17), mr = 9;
      for (let y = -mr - 4; y <= mr + 4; y++) for (let x = -mr - 4; x <= mr + 4; x++) {
        const d = x * x + y * y;
        if (d <= mr * mr) { const sh = (x + 3) * (x + 3) + (y - 2) * (y - 2) < 18 || (x - 4) * (x - 4) + (y + 3) * (y + 3) < 6; put(mx + x, my + y, sh ? C.moon2 : C.moon); }
        else if (d <= (mr + 4) * (mr + 4) && BAYER[(my + y) & 3][(mx + x) & 3] < 5) base[(my + y) * W + mx + x] = grey(88);
      }
    }
    if (!S) for (let i = 0; i < 40; i++) lights.push({ x: ri(0, W), y: ri(2, Math.max(3, hy - 40)), c: C.white, ph: rnd() * 6, sp: 0.6 + rnd() * 2, sky: 1 });

    rect(0, hy, W, H - hy, C.ground);
    const winShare = num01(+cfg.windows, 0, 1);
    const rows = S ? [[2, 14, 4, 12, C.bld2], [3, 26, 6, 16, C.bld]] : [[4, 22, 6, 16, C.bld2], [6, 70, 10, 26, C.bld]];
    rows.forEach(([hmin, hmax, wmin, wmax, col], row) => {
      let x = -ri(0, 6);
      while (x < W) {
        const bw = ri(wmin, wmax);
        let bh = Math.round(ri(hmin, hmax) * tall);
        if (rnd() < (S ? 0.12 : 0.25)) bh = Math.round(bh * (1.6 + rnd()));
        bh = Math.min(bh, Math.round(hy * 0.6));
        const top = hy - bh;
        rect(x, top, bw, bh + 4, col);
        if (rnd() < 0.4) rect(x + ri(1, Math.max(1, bw - 4)), top - ri(2, 5), ri(2, 3), 6, col);
        if (bh > hmax * tall * 0.9) { antennas.push({ x: x + (bw >> 1), y: top - 6, ph: rnd() * 6 }); rect(x + (bw >> 1), top - 6, 1, 6, col); tallest.push({ x, w: bw, top }); }
        if (rnd() < (row ? 0.75 : 0.45)) {
          const step = S ? 2 : 3, warmBld = rnd() < 0.25;
          for (let wy = top + 2; wy < hy - 1; wy += step) for (let wx = x + 1; wx < x + bw - 1; wx += step) {
            if (rnd() > winShare * 0.73) continue;
            const c = warmBld ? (rnd() < 0.5 ? C.yellow : C.orange) : (rnd() < 0.7 ? C.win : C.win2);
            put(wx, wy, c); windows.push({ x: wx, y: wy, c, ph: rnd() });
          }
        }
        x += bw + (row ? ri(0, 2) : ri(-2, 1));
      }
    });
    if (S) {                                                            // the landmark tower the lightning finds
      const tx = Math.round(W * 0.6), tw = 12, th = Math.min(Math.round(70 * tall), hy - 20), top = hy - th;
      rect(tx, top, tw, th + 4, C.bld); rect(tx + 2, top - 4, tw - 4, 4, C.bld);
      for (let wy = top + 3; wy < hy - 1; wy += 2) for (let wx = tx + 2; wx < tx + tw - 2; wx += 2) if (rnd() < 0.6 * winShare + 0.1) { put(wx, wy, C.win); windows.push({ x: wx, y: wy, c: C.win, ph: rnd() }); }
      antennas.push({ x: tx + tw / 2, y: top - 12, ph: 0 }); rect(tx + tw / 2, top - 12, 1, 8, C.bld);
      tallest.unshift({ x: tx, w: tw, top: top - 4 });
    }
    if (!tallest.length) tallest.push({ x: W >> 1, w: 4, top: hy - 20 });
    buildLinkTowers(put, rect);

    // the lit city floor: window blocks, scattered lights, neon signs
    for (let i = 0; i < (S ? 22 : 10); i++) {
      const bw = ri(4, 12), bh = ri(5, 16), bx = ri(0, W - bw), by = ri(hy + 4, Math.max(hy + 5, H - bh - 2));
      const step = (by - hy) / (H - hy) > 0.5 || !S ? 3 : 2;
      for (let y = by; y < by + bh; y += step) for (let x = bx; x < bx + bw; x += step) if (rnd() < 0.3 + winShare * 0.7) { put(x, y, C.win); windows.push({ x, y, c: C.win, ph: rnd() }); }
    }
    const COLS = [C.red, C.green, C.yellow, C.win, C.orange];
    const nScatter = Math.round(W * (H - hy) * (S ? 0.009 : 0.006) * (0.4 + winShare * 0.8));
    for (let i = 0; i < nScatter; i++) {
      const y = hy + 2 + Math.round(Math.pow(rnd(), 1.6) * (H - hy - 3)), x = ri(0, W - 1), c = COLS[ri(0, COLS.length - 1)];
      const len = rnd() < 0.2 ? ri(2, 4) : 1, vert = rnd() < 0.4;
      for (let k = 0; k < len; k++) put(x + (vert ? 0 : k), y + (vert ? k : 0), c);
      if (rnd() < 0.18) lights.push({ x, y, c, ph: rnd() * 6, sp: 0.5 + rnd() * 3 });
    }
    if (cfg.neon) for (let i = 0; i < (S ? 8 : 6); i++) {
      const kind = rnd() < 0.6 ? 'ring' : 'bar', s = S ? 1 : 2;
      const nw = kind === 'ring' ? 12 * s : 6 * s, nh = kind === 'ring' ? 5 * s : 2;
      neons.push({ kind, x: ri(4, W - nw - 4), y: ri(hy + 8, Math.max(hy + 9, H - nh - 6)), w: nw, h: nh, c: kind === 'ring' ? C.neon : (rnd() < 0.5 ? C.green : C.pink), ph: rnd() * 10, s });
    }

    // roads: dotted curves of street lights; cars ride along them
    for (let r = 0; r < (S ? 5 : 3); r++) {
      const x0 = ri(-W * 0.2, W * 0.4), y0 = H + 4, x1 = ri(W * 0.2, W * 1.1), y1 = hy + ri(4, (H - hy) * 0.5);
      const cx = ri(0, W), cy = ri(hy + (H - hy) * 0.3, H), pts = [];
      for (let k = 0; k <= 400; k++) { const t = k / 400, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; pts.push([a * x0 + b * cx + c * x1, a * y0 + b * cy + c * y1]); }
      roads.push(pts);
      for (let k = 0; k < pts.length; k += 6) put(Math.round(pts[k][0]), Math.round(pts[k][1]), rnd() < 0.8 ? C.yellow : C.white);
      const n = Math.round(5 * Math.max(0, +cfg.traffic));
      for (let m = 0; m < n; m++) cars.push({ r, t: rnd(), sp: (0.03 + rnd() * 0.04) * (rnd() < 0.5 ? 1 : -1) });
    }
    track = null;
    if (cfg.train) {                                                    // an elevated rail line
      const ty = hy + Math.round((H - hy) * 0.28);
      rect(0, ty + 3, W, 1, grey(34));
      for (let x = 4; x < W; x += 18) rect(x, ty + 4, 2, H - ty, grey(18));
      track = { y: ty, x: -80, len: 70 };
    }
    roof = new Int16Array(W);
    for (let x = 0; x < W; x++) { let y = Math.round(hy * 0.3); while (y < H && skyMask[y * W + x]) y++; roof[x] = y; }

    clouds = [];
    const nc = Math.round((S ? 9 : 5) * Math.max(0, +cfg.clouds));
    for (let i = 0; i < nc; i++) {
      const blobs = [], n = ri(3, 6), cw = ri(30, 70);
      for (let k = 0; k < n; k++) blobs.push({ dx: ri(0, cw), dy: ri(-3, 3), rx: ri(8, 18), ry: ri(3, 6) });
      clouds.push({ x: ri(-40, W), y: ri(8, Math.max(9, Math.round(hy * (S ? 0.45 : 0.35)))), v: 1.5 + rnd() * 2.5, blobs, w: cw + 20 });
    }
    plane = cfg.plane ? { x: -10, y: Math.round(H * 0.1), v: 9 } : null;
    if (cfg.signs) {
      const WORDS = ['BAR', 'OPEN', '24H', 'HOTEL', 'RAMEN', 'NOW', 'KARAOKE', 'BUS'];
      for (let i = 0; i < (S ? 7 : 6); i++) {
        const t = WORDS[i % WORDS.length], vert = rnd() < 0.45;
        const x = ri(4, W - 30), y = vert ? ri(hy - 30, hy - 8) : ri(hy + 6, Math.max(hy + 7, H - 12));
        words.push({ t, vert, x, y, c: [C.neon, C.pink, C.green, C.yellow, C.cyan][ri(0, 4)], ph: rnd() * 50, broken: ri(0, t.length - 1) });
        if (vert) rect(x - 1, y - 1, 5, t.length * 6 + 1, C.bld);
      }
    }
    ticker = null;
    if (cfg.ticker) {
      const tw = S ? 54 : 46, tx = Math.round(W * 0.5), ty = (S ? hy - 26 : roof[Math.min(W - 1, tx + 10)]) - 16;
      rect(tx - 1, ty - 1, tw + 2, 9, C.board); rect(tx, ty, tw, 7, C.board2);
      rect(tx + 4, ty + 8, 1, H, C.bld); rect(tx + tw - 5, ty + 8, 1, H, C.bld);
      ticker = { x: tx, y: ty, w: tw, off: 0, msg: 'NIGHT CITY  *  LAST TRAIN 1:24  *  ', liked: 0 };
    }
    beams = !S && cfg.beams ? [{ x: Math.round(W * 0.47), ph: 0, sp: 0.35 }, { x: Math.round(W * 0.72), ph: 2.2, sp: 0.27 }] : [];
    blimp = !S && cfg.blimp ? { x: W * 0.565, y: Math.round(H * 0.13), v: 2.5, liked: 0 } : null;
  }

  const set = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = c; };
  function glowAt(x, y, c) { x |= 0; y |= 0; const i = y * W + x; if (x >= 0 && y >= 0 && x < W && y < H && BAYER[y & 3][x & 3] < 6 && (buf[i] === C.ground || buf[i] === C.bld || skyMask[i])) buf[i] = c; }
  function drawText(t, x, y, c, vertical, skip) {
    let cx = x, cy = y, i = 0;
    for (const ch of t) {
      const gl2 = glyph(ch);
      if (i !== skip) for (let r = 0; r < 5; r++) for (let q = 0; q < gl2[r].length; q++) if (gl2[r][q] === '1') set(cx + q, cy + r, c);
      if (vertical) cy += 6; else cx += gl2[0].length + 1;
      i++;
    }
  }
  function drawNeon(n, lit) {
    const c = lit ? n.c : C.neonDim;
    if (n.kind === 'ring') {
      for (let x = n.x + 1; x < n.x + n.w - 1; x++) { set(x, n.y, c); set(x, n.y + n.h - 1, c); }
      for (let y = n.y + 1; y < n.y + n.h - 1; y++) { set(n.x, y, c); set(n.x + n.w - 1, y, c); }
      if (lit) for (let x = n.x + 3 * n.s; x < n.x + n.w - 3 * n.s; x += 2 * n.s) set(x, n.y + (n.h >> 1), C.white);
    } else for (let y = n.y; y < n.y + n.h; y++) for (let x = n.x; x < n.x + n.w; x++) set(x, y, c);
  }

  // ---- like effects ----
  function strike(big) {                                               // forked lightning (big = onto the landmark, with a blackout)
    const tgt = big ? tallest[0] : null;
    let x = tgt ? tgt.x + tgt.w / 2 + rr(-14, 14) : rr(W * 0.1, W * 0.9), y = 0;
    const end = tgt ? tgt.top - 6 : rr(hy * 0.25, hy * 0.6), pts = [[x, y]];
    while (y < end) { y += rr(3, 8); x += rr(-5, 5); pts.push([x, y]); }
    if (tgt) pts.push([tgt.x + tgt.w / 2, tgt.top - 6]);
    const forks = [];
    for (let f = 0; f < (big ? 3 : 1); f++) {
      const s0 = pts[Math.floor(rr(1, Math.max(2, pts.length - 2)))]; let fx = s0[0], fy = s0[1]; const fp = [[fx, fy]], dir = Math.random() < 0.5 ? -1 : 1;
      for (let k = 0, n = rr(4, 8); k < n; k++) { fx += dir * rr(2, 6); fy += rr(2, 6); fp.push([fx, fy]); }
      forks.push(fp);
    }
    bolt = { pts, forks, age: 0, big, hit: !!tgt }; flash = big ? 1 : 0.55; if (big) blackout = 0;
  }
  function show(n) {                                                   // a few fireworks one after another
    const KINDS = ['peony', 'ring', 'palm', 'crackle'];
    for (let k = 0; k < n; k++) {
      fireworks.push({ kind: KINDS[k % 4], x: rr(W * 0.42, W * 0.78), ty: rr(H * 0.12, H * 0.4), c: [C.red, C.green, C.yellow, C.cyan, C.pink, C.neon][Math.floor(rr(0, 6))],
        c2: [C.white, C.yellow, C.orange][Math.floor(rr(0, 3))], delay: k * 0.38, sparks: null, age: 0 });
    }
    if (fireworks.length > 40) fireworks.splice(0, fireworks.length - 40);
  }
  document.addEventListener('ww-like', () => {
    if (off || reduceMotion) return;
    if (cfg.likeEffect) { if (storm()) strike(true); else show(Math.max(1, Math.min(10, Math.round(+cfg.fireworks || 5)))); }
    if (cfg.likeTicker) { if (ticker) ticker.liked = 4; if (blimp) blimp.liked = 4; }
  });

  function paint() {                                                   // our buffer -> the canvas
    // In a Firefox content script the canvas belongs to the page: putImageData refuses an ImageData made over our
    // own array ("security check failed") and the city stayed black (1.26 to 1.30). cloneInto copies the pixels
    // into the page first (about 2 ms a frame). Chrome has no cloneInto and takes our array as it is.
    const px = typeof cloneInto === 'function' ? cloneInto(buf8, window) : buf8;
    g.putImageData(new ImageData(px, W, H), 0, 0);
  }
  function drawSky(dt) {
    const S = storm();
    for (const cl of clouds) {
      cl.x += cl.v * dt; if (cl.x > W + 10) cl.x = -cl.w - 40;
      for (const b of cl.blobs) for (let y = -b.ry; y <= b.ry; y++) for (let x = -b.rx; x <= b.rx; x++) {
        const d = (x * x) / (b.rx * b.rx) + (y * y) / (b.ry * b.ry); if (d > 1) continue;
        const px = Math.round(cl.x + b.dx + x), py = cl.y + b.dy + y, i = py * W + px;
        if (px < 0 || py < 0 || px >= W || py >= H || !skyMask[i]) continue;
        if (BAYER[py & 3][px & 3] < (1 - d) * 14 + (y > 0 ? 3 : 0)) buf[i] = flash > 0.35 ? grey(170) : grey(S ? 48 + (y > 0 ? 10 : 0) : 66 + (y > 0 ? 12 : 0));
      }
    }
    for (const bm of beams) {                                          // searchlights sweep the clouds
      const a = Math.sin(T * bm.sp + bm.ph) * 0.55, b0 = roof[bm.x] || hy;
      for (let y = b0 - 1; y > 0; y--) {
        const len = b0 - y, cx = bm.x + Math.tan(a) * len, half = 0.6 + len * 0.035;
        for (let x = Math.floor(cx - half); x <= cx + half; x++) {
          const i = y * W + x; if (x < 0 || x >= W || !skyMask[i]) continue;
          if (BAYER[y & 3][x & 3] < 4.5 - len / 40 - Math.abs(x - cx) / half * 3.5) buf[i] = grey(96 - Math.min(30, len / 4));
        }
      }
    }
    if (plane) {                                                       // steady red/green, white strobe
      plane.x += plane.v * dt; if (plane.x > W + 20) plane.x = -60;
      const px = Math.round(plane.x);
      set(px, plane.y, C.red); set(px + 3, plane.y, C.green);
      if ((T % 1.2) < 0.08) { set(px + 1, plane.y - 1, C.white); set(px + 2, plane.y + 1, C.white); }
    }
  }
  function drawFront(dt) {
    const S = storm();
    for (const wd of words) {                                          // neon words: a letter drops out now and then
      const k = Math.floor(T * 6 + wd.ph), broken = (k % 23 < 2) ? wd.broken : -1;
      if (k % 41 === 0) continue;
      const tw = wd.vert ? 3 : textW(wd.t), th = wd.vert ? wd.t.length * 6 : 5, dim = (wd.c & 0xff000000) | ((wd.c >> 2) & 0x3f3f3f);
      for (let y = -2; y < th + 2; y++) for (let x = -2; x < tw + 2; x++) glowAt(wd.x + x, wd.y + y, dim);
      drawText(wd.t, wd.x, wd.y, wd.c, wd.vert, broken);
      if (S && !wd.vert) for (let y = 7; y < 18; y += 2) for (let x = 0; x < tw; x++)          // wet street: a shimmering reflection
        if (((x + y + Math.floor(T * 8)) % 3) === 0 && BAYER[(y + 1) & 3][x & 3] < 12 - y * 0.6) set(wd.x + x, wd.y + y, dim);
    }
    if (ticker) {                                                      // LED ticker
      ticker.liked = Math.max(0, ticker.liked - dt);
      const msg = ticker.liked > 0 ? (S ? '+1 LIKE  STORM WARNING  ' : '+1 LIKE  WOW!  ') : ticker.msg;
      const col = ticker.liked > 0 ? (Math.floor(T * 6) % 2 ? C.pink : C.white) : C.orange, mw = textW(msg);
      ticker.off = (ticker.off + dt * 18) % mw;
      for (let rep = -1; rep < 3; rep++) {
        let cx = ticker.x + 1 - Math.floor(ticker.off) + rep * mw;
        for (const ch of msg) {
          const gl2 = glyph(ch);
          for (let r = 0; r < 5; r++) for (let q = 0; q < gl2[r].length; q++) if (gl2[r][q] === '1') { const x = cx + q; if (x >= ticker.x && x < ticker.x + ticker.w) set(x, ticker.y + 1 + r, col); }
          cx += gl2[0].length + 1;
        }
      }
    }
    if (S && +cfg.rain > 0) {                                          // rain splashes on the rooftops
      for (let n = 0; n < Math.round(6 * cfg.rain); n++) { const x = Math.floor(Math.random() * W); splashes.push({ x, y: roof[x] - 1, a: 0 }); }
      for (let i = splashes.length - 1; i >= 0; i--) {
        const s = splashes[i]; s.a += dt; if (s.a > 0.12) { splashes.splice(i, 1); continue; }
        const c = flash > 0.3 ? grey(220) : C.rain;
        if (s.a < 0.06) set(s.x, s.y, c); else { set(s.x - 1, s.y - 1, c); set(s.x + 1, s.y - 1, c); }
      }
    }
    if (blimp) {                                                       // a blimp with a little screen
      blimp.x += blimp.v * dt; if (blimp.x > W + 40) blimp.x = -60; blimp.liked = Math.max(0, blimp.liked - dt);
      const bx = Math.round(blimp.x), by = blimp.y;
      for (let y = -6; y <= 6; y++) for (let x = -20; x <= 20; x++) if ((x * x) / 400 + (y * y) / 36 <= 1) set(bx + x, by + y, y < -3 ? grey(46) : grey(30));
      for (let x = 16; x < 24; x++) { set(bx + x, by - 5 + (x - 16) / 2, grey(30)); set(bx + x, by + 5 - (x - 16) / 2, grey(30)); }
      set(bx - 20, by, Math.sin(T * 4) > 0 ? C.red : grey(30)); set(bx + 4, by + 7, grey(40)); set(bx + 5, by + 7, C.warm);
      for (let y = -3; y <= 2; y++) for (let x = -12; x <= 8; x++) set(bx + x, by + y, C.board2);
      if (blimp.liked > 0) { drawText('+1', bx - 11, by - 3, Math.floor(T * 6) % 2 ? C.pink : C.white, false); drawText('*', bx + 1, by - 3, C.yellow, false); }
      else for (let y = -2; y <= 1; y++) for (let x = -11; x <= 7; x++) if (((x + Math.floor(T * 10)) % 6 === 0) || (y === 0 && (x + Math.floor(T * 4)) % 5 === 0)) set(bx + x, by + y, C.win);
    }
  }

  function step(dt) {
    T += dt;
    const S = storm();
    if (flash > 0.35 && Math.sin(T * 60) > -0.3) { for (let i = 0; i < buf.length; i++) buf[i] = skyMask[i] ? flashSky[i] : base[i]; }
    else buf.set(base);
    drawSky(dt);
    const fl = Math.max(0, +cfg.flicker);
    for (const wd of windows) {                                        // windows: a few switch off and on, or a blackout
      let c = wd.c;
      const k = Math.floor(T * 0.25 * fl + wd.ph * 40);
      if (fl > 0 && ((k * 2654435761 + wd.x * 97 + wd.y) >>> 0) % 23 === 0) c = C.bld;
      if (blackout > 0 && wd.x > (1 - blackout) * W * 1.2 - 40) c = C.bld;
      set(wd.x, wd.y, c);
    }
    for (const l of lights) { const v = Math.sin(T * l.sp + l.ph); if (v > -0.2) set(l.x, l.y, l.sky && v < 0.6 ? grey(120) : l.c); }
    for (const a of antennas) if (Math.sin(T * 3 + a.ph) > 0.2) set(a.x, a.y, C.red);
    for (const n of neons) { const k = Math.floor(T * 8 + n.ph * 7); drawNeon(n, !(k % 37 === 0 || (k % 53 < 2 && n.kind === 'bar'))); }
    for (const c of cars) {                                            // head lights one way, tail lights the other
      c.t = (c.t + c.sp * dt + 1) % 1;
      const pts = roads[c.r], i = Math.floor(c.t * (pts.length - 1)), col = c.sp > 0 ? C.warm : C.red;
      set(pts[i][0], pts[i][1], col); const j = pts[Math.max(0, Math.min(pts.length - 1, i + (c.sp > 0 ? -3 : 3)))]; set(j[0], j[1], col);
    }
    if (track) {
      track.x += dt * 60; if (track.x > W + 20) track.x = -track.len - 200;
      for (let k = 0; k < track.len; k++) { const x = Math.round(track.x + k); set(x, track.y, grey(40)); set(x, track.y + 1, k % 4 === 1 ? C.warm : grey(40)); set(x, track.y + 2, grey(40)); }
      set(Math.round(track.x + track.len), track.y + 1, C.white); set(Math.round(track.x), track.y + 1, C.red);
    }
    if (S) {
      const want = Math.round((W * H) / 600 * Math.max(0, +cfg.rain));
      while (drops.length < want) drops.push({ x: Math.random() * W * 1.2, y: Math.random() * H, v: 160 + Math.random() * 80 });
      if (drops.length > want) drops.length = want;
      for (const d of drops) {
        d.y += d.v * dt; d.x -= d.v * dt * 0.18;
        if (d.y > H) { d.y = -4; d.x = Math.random() * W * 1.2; }
        for (let k = 0; k < 3; k++) set(d.x + k * 0.18, d.y - k, flash > 0.3 ? grey(200) : C.rain);
        if (d.y > hy && Math.random() < 0.002) d.y = H + 1;
      }
      const auto = Math.max(0, +cfg.autoLightning);                    // far lightning now and then on its own
      if (auto > 0 && !bolt && T > nextBolt) { if (nextBolt) strike(false); nextBolt = T + rr(18, 50) / auto; }
      if (bolt) {
        bolt.age += dt;
        if (bolt.age < 0.45 && Math.sin(bolt.age * 70) > -0.5) {
          for (const path of [bolt.pts, ...bolt.forks]) for (let i = 1; i < path.length; i++) {
            const main = path === bolt.pts, [x0, y0] = path[i - 1], [x1, y1] = path[i], n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
            for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; if (!skyMask[(y | 0) * W + (x | 0)] && !bolt.hit) continue; set(x, y, main ? C.white : C.boltBlue); if (main && bolt.big) set(x + 1, y, C.boltBlue); }
          }
          if (bolt.hit) { const [hx, hy2] = bolt.pts[bolt.pts.length - 1]; for (let k = 0; k < 10; k++) set(hx + rr(-4, 4), hy2 + rr(-3, 2), k % 2 ? C.white : C.yellow); }
        }
        if (bolt.big && bolt.age > 0.35 && bolt.age < 0.4) blackout = 1;
        if (bolt.age > 1) bolt = null;
      }
      if (blackout > 0 && (!bolt || bolt.age > 0.8)) blackout = Math.max(0, blackout - dt * 0.8);
    } else {
      const auto = Math.max(0, +cfg.autoFireworks);                    // a firework now and then on its own
      if (auto > 0 && T > nextShow) { if (nextShow) show(1); nextShow = T + rr(25, 70) / auto; }
    }
    flash = Math.max(0, flash - dt * 2.2);
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const f = fireworks[i];
      if (f.delay > 0) { f.delay -= dt; continue; }
      f.age += dt;
      if (!f.sparks) {
        const y = hy - (hy - f.ty) * Math.min(1, f.age / 0.7);
        for (let k = 0; k < 4; k++) set(f.x + Math.sin(T * 30 + k) * 0.4, y + k * 2, k ? C.orange : C.white);
        if (f.age >= 0.7) {
          f.sparks = []; f.age = 0;
          const n = f.kind === 'palm' ? 10 : f.kind === 'ring' ? 40 : 72;
          for (let k = 0; k < n; k++) {
            const a = k / n * TAU, s = f.kind === 'ring' ? 42 : f.kind === 'palm' ? rr(34, 40) : rr(22, 56);
            f.sparks.push({ x: f.x, y: f.ty, vx: Math.cos(a) * s, vy: Math.sin(a) * s * (f.kind === 'ring' ? 0.45 : 1) - (f.kind === 'palm' ? 12 : 0), c: k % 3 ? f.c : f.c2, trail: [] });
          }
        }
      } else {
        const life = f.kind === 'palm' ? 2.2 : f.kind === 'crackle' ? 1.9 : 1.6;
        for (const s of f.sparks) {
          s.vy += (f.kind === 'palm' ? 22 : 30) * dt; s.vx *= 0.985; s.vy *= 0.985; s.x += s.vx * dt; s.y += s.vy * dt;
          s.trail.push([s.x, s.y]); if (s.trail.length > (f.kind === 'palm' ? 14 : 5)) s.trail.shift();
          if (f.age > life) continue;
          s.trail.forEach(([tx, ty], j) => { if (j % 2 === 0 || f.kind === 'palm') set(tx, ty, f.kind === 'palm' ? (j > 8 ? C.orange : hexC('#7a4a1a')) : grey(70 + j * 8)); });
          if (f.kind === 'crackle' && f.age > 0.6) { if (Math.random() < 0.5) set(s.x + rr(-2, 2), s.y + rr(-2, 2), Math.random() < 0.5 ? C.white : C.yellow); continue; }
          if (f.age < 1 || Math.sin(T * 40 + s.x) > 0) set(s.x, s.y, f.age < 0.12 ? C.white : s.c);
        }
        if (f.age < 0.25) for (let k = 0; k < 30; k++) { const a = Math.random() * TAU, d = Math.random() * 9; glowAt(f.x + Math.cos(a) * d, f.ty + Math.sin(a) * d, f.c); }
        if (f.age > life + 0.3) fireworks.splice(i, 1);
      }
    }
    drawFront(dt);
    drawLinkTowers();
    paint();
    if (OVERLAY) {
      octx.clearRect(0, 0, w, h);
      octx.save();
      applyMask(octx, 0, 0, w, h);
      octx.globalAlpha = num01(+cfg.overlayCity, 0, 1);
      octx.imageSmoothingEnabled = false;
      octx.drawImage(cityCv, 0, 0, W * P, H * P);
      octx.restore();
    }
  }

  // ---------- Size and drawing ----------
  let buildTimer = 0;
  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    if (OVERLAY) { overCv.width = w; overCv.height = h; }
    build();
  }
  function rebuild() { clearTimeout(buildTimer); buildTimer = setTimeout(resize, 60); }
  onPalette = () => { if (buf) rebuild(); };

  let lastT = 0;
  function draw(t) {
    requestAnimationFrame(draw);
    // nothing is drawn in a hidden tab or while a video (or anything else) is fullscreen
    if (document.hidden || off || document.fullscreenElement) { lastT = t; return; }
    if (lastT && +cfg.fps > 0 && t - lastT < 1000 / cfg.fps - 2) return;   // frame rate setting (0 = Auto)
    const dt = Math.min(0.05, lastT ? (t - lastT) / 1000 : 0.016);
    lastT = t;
    step(dt * Math.max(0, +cfg.speed || 0) * (reduceMotion ? 0.2 : 1));
  }
  window.addEventListener('resize', rebuild);
  resize();
  requestAnimationFrame(draw);

  // <site:extras>
  const $ = (id) => document.getElementById(id);
  const go = (url) => { location.href = url; };
  // Clickable boxes over the towers (the city canvas takes no clicks). Placed from towers[] after every build.
  function placeLinks() {               // also runs from build(), before the lines below have run: no $ here
    const box = document.getElementById('nt-links');
    if (!box) return;
    const kids = box.children;
    for (let k = 0; k < kids.length; k++) {
      const tw = towers[k], a = kids[k];
      if (!tw) { a.style.display = 'none'; continue; }
      const left = Math.min(tw.x, tw.sx - 2), right = Math.max(tw.x + tw.w, tw.sx + tw.sw + 2);
      a.style.display = '';
      a.style.left = left * P + 'px'; a.style.top = (tw.top - 2) * P + 'px';
      a.style.width = (right - left) * P + 'px'; a.style.height = (hy - tw.top + 4) * P + 'px';
    }
  }
  function renderLinks() {
    const box = $('nt-links');
    box.textContent = '';
    hoverLink = -1;
    if (cfg.showShortcuts) {
      const hover = (k) => () => { hoverLink = k; };
      const leave = (k) => () => { if (hoverLink === k) hoverLink = -1; };
      shortcuts.forEach((s, k) => {
        const a = document.createElement('a');
        a.className = 'nt-link';
        a.href = s.url;
        a.title = (s.name || hostOf(s.url)) + ' · ' + s.url;
        a.setAttribute('aria-label', s.name || hostOf(s.url));
        a.addEventListener('click', (e) => {
          if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;   // new tab / window: the browser does it
          e.preventDefault(); go(s.url);
        });
        const x = document.createElement('button');
        x.type = 'button'; x.className = 'nt-del'; x.textContent = '×'; x.title = 'Remove';
        x.addEventListener('click', (e) => {
          e.preventDefault(); e.stopPropagation();
          shortcuts.splice(k, 1); saveShortcuts(); renderLinks(); rebuild();
        });
        a.appendChild(x);
        for (const [ev, fn] of [['mouseenter', hover(k)], ['focus', hover(k)], ['mouseleave', leave(k)], ['blur', leave(k)]]) a.addEventListener(ev, fn);
        box.appendChild(a);
      });
      if (shortcuts.length < MAX_SHORTCUTS) {
        const k = shortcuts.length, add = document.createElement('button');
        add.type = 'button'; add.className = 'nt-link nt-add'; add.title = 'Add a shortcut'; add.setAttribute('aria-label', 'Add a shortcut');
        add.addEventListener('click', openAdd);
        for (const [ev, fn] of [['mouseenter', hover(k)], ['focus', hover(k)], ['mouseleave', leave(k)], ['blur', leave(k)]]) add.addEventListener(ev, fn);
        box.appendChild(add);
      }
    }
    placeLinks();
  }
  function openAdd() {
    $('nt-addform').classList.add('nt-show');
    $('nt-add-name').value = ''; $('nt-add-url').value = '';
    setTimeout(() => $('nt-add-url').focus(), 30);
  }
  function initAddForm() {
    const f = $('nt-addform');
    const close = () => f.classList.remove('nt-show');
    $('nt-add-cancel').addEventListener('click', close);
    f.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      let url = $('nt-add-url').value.trim();
      if (!url) return;
      if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
      try { url = new URL(url).href; } catch (err) { $('nt-add-url').focus(); return; }
      const name = $('nt-add-name').value.trim() || hostOf(url).split('.')[0].replace(/^./, (c) => c.toUpperCase());
      shortcuts.push({ name, url }); saveShortcuts(); renderLinks(); rebuild(); close();
    });
  }

  // ----- Clock and greeting -----
  function tickClock() {
    const d = new Date(), p2 = (n) => String(n).padStart(2, '0');
    let hr = d.getHours(), suffix = '';
    if (cfg.clockHour12) { suffix = hr < 12 ? ' AM' : ' PM'; hr = hr % 12 || 12; }
    $('nt-time').textContent = (cfg.clockHour12 ? String(hr) : p2(hr)) + ':' + p2(d.getMinutes()) + (cfg.clockSeconds ? ':' + p2(d.getSeconds()) : '') + suffix;
    $('nt-date').textContent = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    const h = d.getHours();
    $('nt-greet').textContent = h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  }
  function applyNewTab() { document.documentElement.classList.toggle('nt-no-clock', !cfg.showClock); }

  // ----- Search: always there under the clock; space or / jumps into it -----
  function looksLikeUrl(q) {
    if (/\s/.test(q)) return false;
    if (/^https?:\/\//i.test(q)) return true;
    return /^(localhost(:\d+)?|[\w-]+(\.[\w-]+)+)(:\d+)?(\/.*)?$/i.test(q);
  }
  function initSearch() {
    const form = $('nt-search'), input = $('nt-q');
    input.placeholder = 'Search with ' + (ENGINES[cfg.engine] || ENGINES.google).name;
    input.addEventListener('focus', () => { input.placeholder = 'Search with ' + (ENGINES[cfg.engine] || ENGINES.google).name; });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = input.value.trim();
      if (!q) return;
      if (looksLikeUrl(q)) go(/^https?:\/\//i.test(q) ? q : 'https://' + q);
      else go((ENGINES[cfg.engine] || ENGINES.google).url + encodeURIComponent(q));
    });
    document.addEventListener('keydown', (e) => {
      const tg = e.target;
      const typing = tg instanceof HTMLInputElement || tg instanceof HTMLTextAreaElement || tg instanceof HTMLSelectElement || (tg && tg.isContentEditable);
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === ' ' || e.key === '/') { e.preventDefault(); input.focus(); }
    });
  }

  initAddForm();
  initSearch();
  applyNewTab();
  tickClock();
  setInterval(tickClock, 1000);
  renderLinks();
  // </site:extras>


  // Apply every setting that is more than a number read live while drawing
  const dimCss = document.createElement('style');
  document.head.appendChild(dimCss);
  function applyCfg() {
    // a soft dark veil behind the timeline keeps posts easy to read over the light
    dimCss.textContent = DIM_TARGET && cfg.postDim > 0
      ? `${DIM_TARGET} { background-color: rgba(0, 0, 0, ${cfg.postDim}) !important; border-radius: 12px; }` : '';
  }

  // ======================================================================
  // Cog button (top right) + settings menu
  // ======================================================================
  function initSettings() {
    const SVG = 'http://www.w3.org/2000/svg';
    const Z_UI = 2147483000;
    const st = document.createElement('style');
    st.textContent = `
      #yn-cog {
        position: fixed; ${COG_AT === 'bottom' ? 'bottom: 16px; right: 16px;' : 'top: 12px; right: 12px;'} z-index: ${Z_UI}; width: 36px; height: 36px;
        border-radius: 50%; border: 1px solid #2a2a2a; background: rgba(10,10,10,0.85); color: #d0d0d0;
        display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0;
        backdrop-filter: blur(6px); opacity: 0.55; transition: opacity .15s, transform .4s, color .15s;
      }
      #yn-cog:hover, #yn-cog.igm-open { opacity: 1; color: rgb(var(--yn-mid)); transform: rotate(60deg); }
      #yn-menu {
        position: fixed; ${COG_AT === 'bottom' ? 'bottom: 62px; right: 16px;' : 'top: 56px; right: 12px;'} z-index: ${Z_UI}; width: 316px; box-sizing: border-box;
        max-height: calc(100vh - ${COG_AT === 'bottom' ? 140 : 72}px); overflow-y: auto; padding: 0 14px 14px; display: none;
        background: rgba(10,10,10,0.94); border: 1px solid #2a2a2a; border-radius: 14px; color: #fff;
        font: 13px -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        backdrop-filter: blur(8px); scrollbar-width: thin; user-select: none;
      }
      #yn-menu {
        display: block; visibility: hidden; opacity: 0; pointer-events: none;
        transform: translateY(${COG_AT === 'bottom' ? 8 : -8}px) scale(0.94); transform-origin: ${COG_AT === 'bottom' ? 'bottom' : 'top'} right;
        transition: opacity .22s ease, transform .34s cubic-bezier(.2,.9,.25,1.15), visibility 0s linear .34s;
      }
      #yn-menu.igm-show {
        visibility: visible; opacity: 1; pointer-events: auto; transform: none;
        transition: opacity .22s ease, transform .34s cubic-bezier(.2,.9,.25,1.15), visibility 0s;
      }
      #yn-menu.igm-a-cascade.igm-show > * { animation: yn-menu-in .42s cubic-bezier(.2,.8,.3,1) both; animation-delay: calc(var(--i, 0) * 16ms); }
      #yn-menu.igm-a-cascade.igm-show > .igm-title { animation: none; }
      @keyframes yn-menu-in { from { opacity: 0; transform: translateX(14px); } to { opacity: 1; transform: none; } }
      #yn-menu.igm-a-off, #yn-menu.igm-a-off.igm-show { transition: none; transform: none; }
      #yn-menu .igm-title {
        position: sticky; top: 0; margin: 0 -14px; padding: 12px 14px 10px; background: rgba(10,10,10,0.97);
        font-weight: 800; font-size: 14px; border-bottom: 2px solid transparent;
        border-image: linear-gradient(90deg, rgb(var(--yn-deep)), rgb(var(--yn-mid)), rgb(var(--yn-light))) 1;
      }
      #yn-menu .igm-sec {
        margin: 14px 0 4px; font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase;
        color: rgb(var(--yn-mid));
      }
      #yn-menu .igm-row { display: flex; align-items: center; justify-content: space-between; padding: 5px 0; gap: 10px; }
      #yn-menu .igm-lab { color: #c8c8c8; }
      #yn-menu .igm-val { color: #fff; font-weight: 700; font-variant-numeric: tabular-nums; }
      #yn-menu input[type=range] { width: 100%; box-sizing: border-box; padding: 0; border: 0; background: none; margin: 0 0 4px; accent-color: rgb(var(--yn-mid)); }
      #yn-menu select {
        background: #161616; color: #fff; border: 1px solid #333; border-radius: 8px; padding: 4px 6px; font-size: 12px;
      }
      #yn-menu input[type=color] { width: 34px; height: 24px; border: 1px solid #333; border-radius: 6px; padding: 0; background: none; cursor: pointer; }
      #yn-menu .igm-sw {
        width: 38px; height: 22px; border-radius: 11px; border: 0; background: #333; position: relative; cursor: pointer; padding: 0;
        flex: none; transition: background .15s;
      }
      #yn-menu .igm-sw::after {
        content: ''; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%;
        background: #fff; transition: transform .15s;
      }
      #yn-menu .igm-sw.igm-on { background: rgb(var(--yn-mid)); }
      #yn-menu .igm-sw.igm-on::after { transform: translateX(16px); }
      #yn-menu .igm-btns { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
      #yn-menu .igm-btn {
        background: #1a1a1a; color: #e6e6e6; border: 1px solid #333; border-radius: 8px; padding: 6px 10px;
        font-size: 12px; cursor: pointer;
      }
      #yn-menu .igm-btn:hover { border-color: rgb(var(--yn-mid)); color: #fff; }
      #yn-menu .igm-btn.igm-danger:hover { border-color: #ff4d4d; color: #ff8a8a; }
      #yn-menu .igm-note { color: #7a7a7a; font-size: 11px; margin: 2px 0 0; }
    `;
    document.head.appendChild(st);

    const h = (tag, cls, text) => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text != null) e.textContent = text;
      return e;
    };

    // ----- Cog button -----
    const cog = h('button', null);
    cog.id = 'yn-cog';
    cog.type = 'button';
    cog.title = 'Night city settings';
    cog.setAttribute('aria-label', 'Night city settings');
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '20');
    svg.setAttribute('height', '20');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    const circ = document.createElementNS(SVG, 'circle');
    circ.setAttribute('cx', '12'); circ.setAttribute('cy', '12'); circ.setAttribute('r', '3');
    const path = document.createElementNS(SVG, 'path');
    path.setAttribute('d', 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z');
    svg.appendChild(circ);
    svg.appendChild(path);
    cog.appendChild(svg);

    const menu = h('div', null);
    menu.id = 'yn-menu';
    menu.appendChild(h('div', 'igm-title', '▦ Night city settings'));

    // ----- Simple / Advanced (user, Dec 2026) -----
    // Simple shows only the main rows; every hidden setting keeps its value and keeps working (presets and
    // Reset still cover all of them). The choice is shared by every look on this site.
    const MODE_KEY = 'rice.menuMode';
    let menuMode = 'simple';
    try { if (localStorage.getItem(MODE_KEY) === 'advanced') menuMode = 'advanced'; } catch (e) {}
    const SIMPLE = new Set(['cityMode', 'pixelSize', 'windows', 'traffic', 'clouds', 'rain', 'likeEffect', 'fireworks', 'speed', 'postDim', 'panels', 'darkMode', 'overlayCity',
      'showShortcuts', 'showClock', 'engine']);
    const modeBar = h('div', 'igm-modebar');
    const modeBtns = [['simple', 'Simple'], ['advanced', 'Advanced']].map(([m, t]) => {
      const b = h('button', 'igm-mode', t);
      b.type = 'button';
      b.addEventListener('click', () => setMenuMode(m));
      modeBar.appendChild(b);
      return [m, b];
    });
    menu.appendChild(modeBar);
    const moreNote = h('div', 'igm-more', 'More settings in Advanced');
    moreNote.addEventListener('click', () => setMenuMode('advanced'));
    {
      const id = '#' + menu.id;
      const ms = document.createElement('style');
      ms.textContent = `
        ${id} .igm-modebar { display: flex; gap: 4px; margin: 10px 0 2px; padding: 3px; border-radius: 10px; background: rgba(255,255,255,0.06); }
        ${id} .igm-mode { flex: 1; border: 0; border-radius: 8px; padding: 5px 0; background: none; color: #9a9a9a;
          font: inherit; font-size: 12px; font-weight: 700; cursor: pointer; }
        ${id} .igm-mode.igm-on { background: rgba(255,255,255,0.14); color: #fff; }
        ${id}.igm-simple .igm-adv { display: none !important; }
        ${id} .igm-more { color: #7a7a7a; font-size: 11px; margin: 14px 0 0; text-align: center; cursor: pointer; }
        ${id} .igm-more:hover { color: #fff; }
        ${id}:not(.igm-simple) .igm-more { display: none; }
      `;
      document.head.appendChild(ms);
    }
    // marks the rows Simple hides (rows know their setting key; colour pickers and notes follow their row)
    function markAdvanced(box) {
      let any = false, sec = null, secHas = false, prevHidden = false;
      const endSection = () => { if (sec) sec.classList.toggle('igm-adv', !secHas); };
      for (const el of box.children) {
        if (el === modeBar || el === moreNote || el.classList.contains('igm-title')) continue;
        if (el.classList.contains('igm-sec')) { endSection(); sec = el; secHas = false; continue; }
        let adv = false;
        if (el.dataset.k) adv = !SIMPLE.has(el.dataset.k);
        else if (el.classList.contains('igm-note')) adv = prevHidden;
        else if (el.querySelector('[data-k]')) adv = !markAdvanced(el);
        else if (el.querySelector('input[type=color]')) adv = true;
        el.classList.toggle('igm-adv', adv);
        const hidden = adv || el.style.display === 'none';
        prevHidden = hidden;
        if (!hidden) { secHas = true; any = true; }
      }
      endSection();
      return any;
    }
    function applyMenuMode() {
      if (moreNote.parentNode !== menu || menu.lastElementChild !== moreNote) menu.appendChild(moreNote);
      markAdvanced(menu);
      menu.classList.toggle('igm-simple', menuMode === 'simple');
      for (const [m, b] of modeBtns) { b.classList.toggle('igm-on', m === menuMode); b.setAttribute('aria-pressed', String(m === menuMode)); }
    }
    function setMenuMode(m) {
      menuMode = m;
      try { localStorage.setItem(MODE_KEY, m); } catch (e) {}
      applyMenuMode();
    }

    const syncers = [];
    const syncAll = () => syncers.forEach((f) => f());
    const section = (t) => menu.appendChild(h('div', 'igm-sec', t));

    function addSlider(label, key, min, max, step, fmt, after) {
      const row = h('div', 'igm-row');
      const val = h('span', 'igm-val');
      row.appendChild(h('span', 'igm-lab', label));
      row.appendChild(val);
      row.style.paddingBottom = '0';
      const inp = document.createElement('input');
      inp.type = 'range';
      inp.min = min; inp.max = max; inp.step = step;
      inp.addEventListener('input', () => {
        cfg[key] = parseFloat(inp.value);
        val.textContent = fmt(cfg[key]);
        saveCfg();
        after();
      });
      syncers.push(() => { inp.value = cfg[key]; val.textContent = fmt(cfg[key]); });
      row.dataset.k = inp.dataset.k = key;
      menu.appendChild(row);
      menu.appendChild(inp);
    }
    function addToggle(label, key, after) {
      const row = h('div', 'igm-row');
      row.appendChild(h('span', 'igm-lab', label));
      const sw = h('button', 'igm-sw');
      sw.type = 'button';
      sw.setAttribute('role', 'switch');
      sw.addEventListener('click', () => {
        cfg[key] = !cfg[key];
        sw.classList.toggle('igm-on', cfg[key]);
        sw.setAttribute('aria-checked', String(cfg[key]));
        saveCfg();
        after();
      });
      syncers.push(() => { sw.classList.toggle('igm-on', !!cfg[key]); sw.setAttribute('aria-checked', String(!!cfg[key])); });
      row.appendChild(sw);
      row.dataset.k = key;
      menu.appendChild(row);
    }
    function addSelect(label, key, opts, after) {
      const row = h('div', 'igm-row');
      row.appendChild(h('span', 'igm-lab', label));
      const sel = document.createElement('select');
      opts.forEach(([v, t]) => { const o = h('option', null, t); o.value = v; sel.appendChild(o); });
      sel.addEventListener('change', () => { cfg[key] = sel.value; saveCfg(); after(); });
      syncers.push(() => { sel.value = cfg[key]; });
      row.appendChild(sel);
      row.dataset.k = key;
      menu.appendChild(row);
    }
    function addButtons(list) {
      const box = h('div', 'igm-btns');
      list.forEach(([label, fn, danger]) => {
        const b = h('button', 'igm-btn' + (danger ? ' igm-danger' : ''), label);
        b.type = 'button';
        b.addEventListener('click', () => fn(b));
        box.appendChild(b);
      });
      menu.appendChild(box);
      return box;
    }

    const pct = (v) => Math.round(v * 100) + '%';
    const x2 = (v) => v.toFixed(2).replace(/0$/, '') + '×';
    const int = (v) => String(Math.round(v));
    const often = (v) => (v <= 0 ? 'Never' : x2(v));

    // rows that only belong to one kind of night are hidden in the other (settings.js skips hidden rows too)
    const STORM_ONLY = ['rain', 'autoLightning'], FW_ONLY = ['moon', 'beams', 'blimp', 'autoFireworks', 'fireworks'];
    function refreshModeRows() {
      const S = cfg.cityMode !== 'fireworks';
      menu.querySelectorAll('[data-k]').forEach((el) => {
        const k = el.dataset.k;
        if (STORM_ONLY.includes(k)) el.style.display = S ? '' : 'none';
        if (FW_ONLY.includes(k)) el.style.display = S ? 'none' : '';
      });
    }
    syncers.push(refreshModeRows);

    // ----- The city -----
    section('City');
    addSelect('Night', 'cityMode', [['storm', 'Rainy night (lightning)'], ['fireworks', 'Clear night (fireworks)']], () => { rebuild(); refreshModeRows(); applyMenuMode(); });
    addSlider('Pixel size', 'pixelSize', 1, 4, 1, int, rebuild);
    addSlider('Skyline height', 'skylineHeight', 0.5, 1.6, 0.05, x2, rebuild);
    addSlider('Rooftop line', 'horizon', 0.5, 0.85, 0.01, pct, rebuild);
    addSlider('Lit windows', 'windows', 0, 1, 0.05, pct, rebuild);
    addSlider('Window flicker', 'flicker', 0, 3, 0.1, x2, () => {});
    addSlider('Traffic', 'traffic', 0, 3, 0.1, x2, rebuild);
    addToggle('Neon outlines', 'neon', rebuild);
    addToggle('Neon word signs', 'signs', rebuild);
    addToggle('LED ticker board', 'ticker', rebuild);
    addToggle('Train', 'train', rebuild);

    // ----- The sky -----
    section('Sky');
    addSlider('Clouds', 'clouds', 0, 3, 0.1, x2, rebuild);
    addToggle('Plane', 'plane', rebuild);
    addSlider('Rain', 'rain', 0, 3, 0.1, x2, () => {});
    addSlider('Lightning on its own', 'autoLightning', 0, 2, 0.1, often, () => {});
    addToggle('Moon and stars', 'moon', rebuild);
    addToggle('Searchlights', 'beams', rebuild);
    addToggle('Blimp', 'blimp', rebuild);
    addSlider('Fireworks on their own', 'autoFireworks', 0, 2, 0.1, often, () => {});

    // ----- Like effect -----
    section('Like effect');
    addToggle('Lightning or fireworks on a like', 'likeEffect', () => {});
    addSlider('Fireworks per like', 'fireworks', 1, 10, 1, int, () => {});
    addToggle('Ticker shows +1 LIKE', 'likeTicker', () => {});
    addButtons([['Preview a like', () => document.dispatchEvent(new Event('ww-like'))]]);
    menu.appendChild(h('div', 'igm-note', 'Rainy night: lightning strikes the tallest tower, the lights go out and come back. Clear night: a fireworks show. Likes come from the Activity Tracker.'));

    // ----- Look and speed -----
    section('Look and speed');
    addSlider('Speed', 'speed', 0.2, 2.5, 0.05, x2, () => {});
    if (DIM_TARGET) addSlider('Dim under the video', 'postDim', 0, 0.8, 0.05, pct, applyCfg);
    if (OVERLAY) addSlider('City over the page', 'overlayCity', 0, 1, 0.05, pct, () => {});
    siteMenu({ addSelect, addSlider, addToggle, section, pct, int, x2 });
    addSelect('Frame rate', 'fps', [['0', 'Auto (screen rate)'], ['60', '60 fps'], ['30', '30 fps'], ['20', '20 fps'], ['15', '15 fps (lightest)']], () => { cfg.fps = +cfg.fps || 0; saveCfg(); });
    addSelect('Menu opening', 'menuAnim', [['cascade', 'Smooth + cascade'], ['smooth', 'Smooth'], ['off', 'Instant']], menuAnimClass);
    menu.appendChild(h('div', 'igm-note', 'Lower the frame rate or use bigger pixels if your computer gets warm.'));
    siteMenu({ addSelect, addSlider, addToggle, section, pct, int, x2 }, 'end');

    // ----- Colours -----
    section('Colours');
    const colorInputs = {};
    {
      const row = h('div', 'igm-row');
      row.appendChild(h('span', 'igm-lab', 'Preset'));
      const sel = document.createElement('select');
      Object.keys(PRESETS).concat('custom').forEach((k) => {
        const o = h('option', null, k === 'custom' ? 'Custom' : PRESETS[k].name); o.value = k; sel.appendChild(o);
      });
      const paint = () => { setPalette(); };
      sel.addEventListener('change', () => {
        cfg.preset = sel.value;
        if (PRESETS[sel.value]) {
          const p = PRESETS[sel.value];
          cfg.colors = { deep: p.deep, mid: p.mid, light: p.light };
        }
        paint(); saveCfg(); syncAll();
      });
      syncers.push(() => { sel.value = cfg.preset; });
      row.appendChild(sel);
      menu.appendChild(row);
      [['deep', 'Sky'], ['mid', 'Windows'], ['light', 'Neon']].forEach(([key, label]) => {
        const r = h('div', 'igm-row');
        r.appendChild(h('span', 'igm-lab', label));
        const ci = document.createElement('input');
        ci.type = 'color';
        ci.addEventListener('input', () => {
          cfg.colors[key] = ci.value;
          cfg.preset = 'custom';
          setPalette(); saveCfg(); sel.value = 'custom';
        });
        colorInputs[key] = ci;
        syncers.push(() => { ci.value = cfg.colors[key]; });
        r.appendChild(ci);
        menu.appendChild(r);
      });
    }
    // ----- My presets (kept on this site; a preset code moves a look to another site) -----
    section('My presets');
    {
      const LOCAL_KEY = 'city.presets.v1';
      // settings that make up a look; site-only things like positions stay out
      const SHARE = ['preset', 'colors', 'cityMode', 'pixelSize', 'horizon', 'skylineHeight', 'windows', 'flicker', 'neon', 'signs', 'ticker',
        'traffic', 'train', 'clouds', 'plane', 'rain', 'autoLightning', 'moon', 'beams', 'blimp', 'autoFireworks', 'likeEffect', 'fireworks',
        'likeTicker', 'speed', 'postDim', 'menuAnim'];
      const cleanList = (a) => (Array.isArray(a) ? a.filter((p) => p && typeof p.name === 'string' && p.s && typeof p.s === 'object') : []);
      let saved = [];
      try { saved = cleanList(JSON.parse(localStorage.getItem(LOCAL_KEY))); } catch (e) {}
      let synced = false;      // true once the sync script has answered
      const storeLocal = () => { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(saved)); } catch (e) {} };
      const sendOp = (op) => document.dispatchEvent(new CustomEvent('city-presets-op', { detail: JSON.stringify(op) }));

      const pst = document.createElement('style');
      pst.textContent = '#' + menu.id + ' .igm-text { flex: 1; min-width: 0; background: #161616; color: #fff;'
        + ' border: 1px solid #333; border-radius: 8px; padding: 5px 8px; font-size: 12px; outline: none; }'
        + '#' + menu.id + ' .igm-text:focus { border-color: rgb(var(--' + menu.id.replace('-menu', '') + '-mid)); }';
      document.head.appendChild(pst);
      const textInput = (ph) => {
        const t = document.createElement('input');
        t.type = 'text';
        t.className = 'igm-text';
        t.placeholder = ph;
        t.spellcheck = false;
        // keep the site's keyboard shortcuts out of the text box
        ['keydown', 'keyup', 'keypress'].forEach((ev) => t.addEventListener(ev, (e) => e.stopPropagation()));
        return t;
      };

      const pickRow = h('div', 'igm-row');
      pickRow.appendChild(h('span', 'igm-lab', 'Saved'));
      const pick = document.createElement('select');
      pick.style.maxWidth = '170px';
      pickRow.appendChild(pick);
      menu.appendChild(pickRow);
      function fillPick(keep) {
        const was = keep || pick.value;
        while (pick.firstChild) pick.firstChild.remove();
        if (!saved.length) {
          const o = h('option', null, 'None saved yet');
          o.value = '';
          pick.appendChild(o);
        }
        saved.forEach((p) => { const o = h('option', null, p.name); o.value = p.name; pick.appendChild(o); });
        if (saved.some((p) => p.name === was)) pick.value = was;
      }

      function applyLookFrom(s) {
        Object.keys(s).forEach((k) => {
          if (!SHARE.includes(k) || !(k in DEFAULTS)) return;
          const v = s[k], d = DEFAULTS[k];
          if (k === 'colors') {
            Object.keys(d).forEach((ck) => { if (v && /^#[0-9a-f]{6}$/i.test(v[ck])) cfg.colors[ck] = v[ck]; });
          } else if (k === 'preset') {
            cfg.preset = v === 'custom' || PRESETS[v] ? v : 'custom';   // a preset that was removed keeps its colours as Custom
          } else if (ENUMS[k]) {
            if (ENUMS[k].includes(v)) cfg[k] = v;
          } else if (k === 'fishColor') {
            if (/^#[0-9a-f]{6}$/i.test(v)) cfg[k] = v;
          } else if (typeof v === typeof d && (typeof v !== 'number' || isFinite(v))) {
            cfg[k] = v;
          }
        });
        setPalette(); resize();
        saveCfg(); applyCfg(); syncAll();
      }
      function currentLook() {
        const s = {};
        SHARE.forEach((k) => { if (k in cfg) s[k] = clone(cfg[k]); });
        return s;
      }
      function savePreset(name, s) {
        name = name.trim().slice(0, 30);
        if (!name) return false;
        const p = { name, s, at: Date.now() };
        saved = saved.filter((q) => q.name !== name).concat(p);
        storeLocal();
        sendOp({ op: 'save', preset: p });
        fillPick(name);
        return true;
      }
      const flash = (b, text) => {
        const old = b.dataset.label || b.textContent;
        b.dataset.label = old;
        b.textContent = text;
        clearTimeout(b._ft);
        b._ft = setTimeout(() => { b.textContent = old; }, 1600);
      };

      addButtons([
        ['Apply', (b) => {
          const p = saved.find((q) => q.name === pick.value);
          if (p) { applyLookFrom(p.s); flash(b, 'Applied ✓'); }
        }],
        ['Delete', (b) => {
          const name = pick.value;
          if (!name) return;
          if (b.dataset.arm !== '1') {
            b.dataset.arm = '1';
            b.textContent = 'Click again';
            setTimeout(() => { b.dataset.arm = ''; b.textContent = 'Delete'; }, 3000);
            return;
          }
          b.dataset.arm = '';
          b.textContent = 'Delete';
          saved = saved.filter((q) => q.name !== name);
          storeLocal();
          sendOp({ op: 'delete', name });
          fillPick();
        }, true],
      ]);

      const nameRow = h('div', 'igm-row');
      const nameIn = textInput('Name for this look');
      nameIn.maxLength = 30;
      const saveBtn = h('button', 'igm-btn', 'Save current');
      saveBtn.type = 'button';
      saveBtn.addEventListener('click', () => {
        if (savePreset(nameIn.value, currentLook())) { nameIn.value = ''; flash(saveBtn, 'Saved ✓'); }
        else nameIn.focus();
      });
      nameIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') saveBtn.click(); });
      nameRow.appendChild(nameIn);
      nameRow.appendChild(saveBtn);
      menu.appendChild(nameRow);

      const status = h('div', 'igm-note', '');
      menu.appendChild(status);
      const showStatus = () => {
        status.textContent = synced
          ? 'Shared with your other sites by the add-on.'
          : 'Saved on this site. Use a preset code below to take a look to another site.';
      };
      showStatus();

      // Preset codes: copy here, paste on another site (or the new tab page)
      const codeRow = h('div', 'igm-row');
      const codeIn = textInput('Paste a preset code');
      codeRow.appendChild(codeIn);
      menu.appendChild(codeRow);
      const toCode = (p) => 'CITY1:' + btoa(unescape(encodeURIComponent(JSON.stringify({ name: p.name, s: p.s }))));
      const fromCode = (t) => {
        const m = String(t).trim().match(/^CITY1:([A-Za-z0-9+/=]+)$/);
        if (!m) return null;
        try {
          const o = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
          return o && typeof o.name === 'string' && o.s && typeof o.s === 'object' ? o : null;
        } catch (e) { return null; }
      };
      addButtons([
        ['Copy code', (b) => {
          const p = saved.find((q) => q.name === pick.value) || { name: 'My look', s: currentLook() };
          codeIn.value = toCode(p);
          codeIn.select();
          const done = () => flash(b, 'Copied ✓');
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(codeIn.value).then(done, () => { document.execCommand('copy'); done(); });
          } else { document.execCommand('copy'); done(); }
        }],
        ['Import code', (b) => {
          const o = fromCode(codeIn.value);
          if (!o) { flash(b, 'Not a preset code'); return; }
          savePreset(o.name, o.s);
          applyLookFrom(o.s);
          codeIn.value = '';
          flash(b, 'Imported ✓');
        }],
      ]);
      menu.appendChild(h('div', 'igm-note', 'Copy code uses the selected preset, or your current look if none is saved.'));

      // The sync script keeps the master list; it answers "hello" and announces every change
      document.addEventListener('city-presets-sync', (e) => {
        let list;
        try { list = cleanList(JSON.parse(e.detail)); } catch (err) { return; }
        if (!synced) {
          synced = true;
          // first contact: hand over presets that were only saved on this site
          saved.filter((p) => !list.some((q) => q.name === p.name)).forEach((p) => sendOp({ op: 'save', preset: p }));
        }
        saved = list;
        storeLocal();
        fillPick();
        showStatus();
      });
      fillPick();
      sendOp({ op: 'hello' });
    }

    // ----- Reset -----
    section('Settings');
    addButtons([['Reset all settings', (b) => {
      if (b.dataset.arm !== '1') {
        b.dataset.arm = '1';
        b.textContent = 'Click again to confirm';
        setTimeout(() => { b.dataset.arm = ''; b.textContent = 'Reset all settings'; }, 3000);
        return;
      }
      b.dataset.arm = '';
      b.textContent = 'Reset all settings';
      const fresh = clone(DEFAULTS);
      Object.keys(fresh).forEach((k) => { cfg[k] = fresh[k]; });
      setPalette(); resize();
      saveCfg(); applyCfg(); syncAll();
    }, true]]);
    menu.appendChild(h('div', 'igm-note', 'Saved in this browser for ' + SITE + '.'));

    document.body.appendChild(menu);
    document.body.appendChild(cog);

    // ----- Open / close -----
    function menuAnimClass() {
      const a = cfg.menuAnim === 'off' || reduceMotion ? 'off' : (cfg.menuAnim === 'smooth' ? 'smooth' : 'cascade');
      menu.classList.remove('igm-a-off', 'igm-a-smooth', 'igm-a-cascade');
      menu.classList.add('igm-a-' + a);
    }
    function openMenu() {
      syncAll();
      applyMenuMode();
      menuAnimClass();
      // items slide in one after another (only the first ones visible need a delay)
      Array.from(menu.children).forEach((c, i) => c.style.setProperty('--i', Math.min(i, 30)));
      menu.scrollTop = 0;
      menu.classList.add('igm-show');
      cog.classList.add('igm-open');
    }
    function closeMenu() { menu.classList.remove('igm-show'); cog.classList.remove('igm-open'); }
    cog.addEventListener('click', () => (menu.classList.contains('igm-show') ? closeMenu() : openMenu()));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
    document.addEventListener('mousedown', (e) => {
      if (!menu.classList.contains('igm-show')) return;
      if (menu.contains(e.target) || cog.contains(e.target)) return;
      closeMenu();
    }, true);

    syncAll();
    applyCfg();
  }

  initSettings();

})();
