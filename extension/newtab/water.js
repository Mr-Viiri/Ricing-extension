// copied from water-userscripts/firefox-newtab/newtab.html by tools/build.mjs. Edit it there.

(function () {
  'use strict';

  // ---------- Colour presets (water / light rays / highlights), the same list as the underwater scripts ----------
  const PRESETS = {
    deepblue:  { name: 'Deep Blue',       deep: '#0A2A5E', mid: '#3E7CC4', light: '#BFE3FF' },
    cyanglow:  { name: 'Cyan Glow',       deep: '#033B5C', mid: '#16C8F0', light: '#C8FBFF' },
    abyss:     { name: 'Grey Abyss',      deep: '#6B6B6B', mid: '#B8B8B8', light: '#F2F2F2' },
    moonwater: { name: 'Moonlit Water',   deep: '#3B4A6B', mid: '#A9BCE0', light: '#F4F1DE' },
    ocean:     { name: 'Ocean',           deep: '#0B3D91', mid: '#4FB3FF', light: '#D8F6FF' },
    lagoon:    { name: 'Lagoon',          deep: '#0F766E', mid: '#5EEAD4', light: '#F0FDFA' },
    glacier:   { name: 'Glacier',         deep: '#1E3A8A', mid: '#7DD3FC', light: '#F0F9FF' },
    kelp:      { name: 'Kelp Forest',     deep: '#14532D', mid: '#86EFAC', light: '#ECFCCB' },
    biolum:    { name: 'Bioluminescence', deep: '#0E7490', mid: '#22D3EE', light: '#A3E635' },
    coral:     { name: 'Coral Reef',      deep: '#9F1239', mid: '#FB7185', light: '#FDE68A' },
    sunset:    { name: 'Sunset Shallows', deep: '#6D28D9', mid: '#F97316', light: '#FDE68A' },
    amber:     { name: 'Amber',           deep: '#78350F', mid: '#F59E0B', light: '#FEF3C7' },
    red:       { name: 'Red Tide',        deep: '#7F1D1D', mid: '#FF4D4D', light: '#FFD9CC' },
    instagram: { name: 'Bloom',           deep: '#A855F7', mid: '#FF4696', light: '#FFCD46' },
  };

  // ---------- Settings (saved in this browser, edited in the cog menu) ----------
  const DEFAULTS = {
    // light from above (no visible water surface: only rays and haze)
    surfaceHeight: 0.12,    // where the rays start (share of the window); fish stay below it
    lightX: 0.6,            // where the light is brightest (0 = left edge, 1 = right edge)
    rayCount: 10,
    rayIntensity: 0.7,
    raySway: 1,             // how fast the rays sway
    rayDepth: 1,            // how deep the rays reach before fading to black
    rayAngle: -14,          // degrees the rays lean (negative = they come from the upper right)
    haze: 0.6,              // soft glowing mist where the rays fall
    darkness: 1,            // how quickly the deep goes black
    grain: 1,               // fine film grain (hides colour banding)
    // currents (the water version of the wind streaks)
    currents: 0.4,
    currentSpeed: 1,
    currentDir: 0,          // degrees: 0 = flows to the right, 90 = down, 180 = to the left
    swirl: 1,               // how strongly the water curls into eddies
    eddies: 3,
    streakLength: 1,
    curls: true,            // now and then a long curling current sweeps by
    curlShape: 'spiral',    // 'spiral' (sweep + loops coiling after it), 'whirl', 'waves', 'eddies', 'eight', 'straight'
    curlTight: 0.5,         // how tight the loops and bends are
    curlSpin: 'mixed',      // which way the loops turn: 'mixed' (both ways), 'cw', 'ccw'
    curlCount: 2,           // how many curling currents at once
    curlSmooth: 0.7,        // how wide and gentle the bends are
    curlFish: true,         // small fish ride the curling currents (with fish traces)
    // traces: what swims or drifts through the water
    traceType: 'flow',      // 'flow' (schools streaming with the currents + vortex), 'fish', 'school', 'bigfish', 'bubbles', 'plankton', 'jellyfish', 'off'
    traceAmount: 1,
    traceSpeed: 1,
    traceSize: 1,
    traceTrail: 1,
    fishColor: '#5F7EA3',
    vortex: 1,              // a school of fish circles the whirlpool in the middle, 0 = none
    // floating specks
    particles: 1,
    particleSize: 1,
    drift: 1,
    // performance
    sharpness: 0.5,         // resolution of the water picture (lower = lighter on the GPU)
    fps: 30,
    // the big whirlpool in the middle
    // the big wind swirl in the middle
    likeEffect: true,       // show the swirl
    collectStyle: 'swirl',  // what is in the middle: 'swirl' (wind swirl), 'blackhole', 'solar' or 'galaxy'
    swirlSize: 1,
    fullness: 260,          // streams in the swirl
    flatness: 0.42,         // 1 = seen from above, smaller = more from the side
    swirlAngle: -18,        // degrees the swirl is turned
    swirlSpeed: 1,          // how fast it turns
    inflow: 1,              // how fast the streams spiral into the centre
    streamLength: 1,
    galaxyView: '3d',       // '3d' = the swirl is a funnel seen in perspective (slow camera sway), '2d' = flat
    eyeSize: 1,             // size of the glowing centre
    tilt: true,             // the swirl leans slightly toward your mouse
    leanAmount: 1,          // how strongly it leans
    intro: true,            // opening animation when a new tab loads
    name: '',               // shown in the greeting
    engine: 'google',
    searchStyle: 'glass',   // search bar look: 'glass' (liquid glass) or 'neon'
    showShortcuts: true,
    orbitSpeed: 1,          // how fast the shortcut stars circle the galaxy
    orbitSize: 1,           // size of their orbit
    orbitSpread: 0.7,       // 0 = all on the galaxy's edge, 1 = spread from near the core to the edge
    // the clock (cog > Clock)
    clockStyle: 'bubbles',  // 'bubbles', 'plankton', 'fish', 'caustic', 'dust', 'minimal'
    clockPos: 'left',       // 'left' (hours over minutes), 'center' (top centre, one line), 'corner' (bottom left, small)
    clockSize: 1,
    clockWeight: 300,       // how thick the digits are (100 thin … 700 bold)
    clockHour12: false,     // 12-hour clock with AM/PM
    clockSeconds: false,
    clockDate: true,
    clockDateFormat: 'long', // 'long' (Monday 14 December), 'short' (Mon 14 Dec), 'numeric' (14.12.2026), 'iso' (2026-12-14)
    clockColorMode: 'preset', // 'preset' (follows the look's light colour) or 'custom'
    clockColor: '#BFE3FF',
    clockGlow: 1,
    clockAnim: 1,           // how lively the clock moves (0 = still)
    clockParticle: 1,       // size of the bubbles / plankton / fish / dust that make the digits (0.4 fine … 2.5 chunky)
    brandColors: true,      // shortcut stars glow in their site's colours
    showGreeting: true,
    preset: 'deepblue',
    colors: { deep: '#0A2A5E', mid: '#3E7CC4', light: '#BFE3FF' },
    // Positions as a share of the window (x: 0 = left edge, 1 = right edge; y: 0 = top, 1 = bottom)
    pos: { center: { x: 0.6, y: 0.52 } },
  };
  const SETTINGS_KEY = 'ntu.settings.v1';
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const num01 = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const CLOCK_ENUMS = {
    clockStyle: ['bubbles', 'plankton', 'fish', 'caustic', 'dust', 'minimal'],
    clockPos: ['left', 'center', 'corner'],
    clockDateFormat: ['long', 'short', 'numeric', 'iso'],
    clockColorMode: ['preset', 'custom'],
  };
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
          } else if (k === 'pos') {
            for (const pk of Object.keys(d)) {
              const p = v && v[pk];
              if (p && isFinite(p.x) && isFinite(p.y)) out.pos[pk] = { x: num01(p.x, 0, 1), y: num01(p.y, 0, 1) };
            }
          } else if (k === 'preset') {
            out.preset = v === 'custom' || PRESETS[v] ? v : 'custom';   // a preset that was removed keeps its colours as Custom
          } else if (k === 'fishColor') {
            if (/^#[0-9a-f]{6}$/i.test(v)) out[k] = v;
          } else if (k === 'traceType') {
            if (['flow', 'fish', 'school', 'bigfish', 'bubbles', 'plankton', 'jellyfish', 'off'].includes(v)) out[k] = v;
          } else if (CLOCK_ENUMS[k]) {
            if (CLOCK_ENUMS[k].includes(v)) out[k] = v;
          } else if (k === 'clockColor') {
            if (/^#[0-9a-f]{6}$/i.test(v)) out[k] = v;
          } else if (k === 'curlShape') {
            if (['spiral', 'whirl', 'waves', 'eddies', 'eight', 'straight'].includes(v)) out[k] = v;
          } else if (k === 'curlSpin') {
            if (['mixed', 'cw', 'ccw'].includes(v)) out[k] = v;
          } else if (typeof v === typeof d && (typeof v !== 'number' || isFinite(v))) {
            out[k] = v;
          }
        }
        // older settings: 24-hour clock, seconds and the dust clock toggle
        if (!('clockHour12' in sv) && sv.h24 === false) out.clockHour12 = true;
        if (!('clockSeconds' in sv) && sv.seconds === true) out.clockSeconds = true;
        if (!('clockStyle' in sv) && sv.dustClock === false) out.clockStyle = 'minimal';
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
  const WHITE = '255, 255, 255';
  const hexArr = (hx) => [1, 3, 5].map((i) => parseInt(hx.slice(i, i + 2), 16));
  const mixArr = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const toHex = (a) => '#' + a.map((v) => v.toString(16).padStart(2, '0')).join('');
  let DEEP = '', MID = '', LIGHT = '';
  let DEEP_A = [0, 0, 0], MID_A = [0, 0, 0], LIGHT_A = [0, 0, 0];
  let BG = '#050505';
  function setPalette() {
    DEEP_A = hexArr(cfg.colors.deep); MID_A = hexArr(cfg.colors.mid); LIGHT_A = hexArr(cfg.colors.light);
    DEEP = DEEP_A.join(', '); MID = MID_A.join(', '); LIGHT = LIGHT_A.join(', ');
    // the deep water: almost black, tinted by the water colour
    BG = toHex(mixArr([2, 3, 6], DEEP_A, 0.1));
    let v = document.getElementById('nt-vars');
    if (!v) {
      v = document.createElement('style');
      v.id = 'nt-vars';
      (document.head || document.documentElement).appendChild(v);
    }
    v.textContent = ':root{--nt-deep:' + DEEP + ';--nt-mid:' + MID + ';--nt-light:' + LIGHT + ';--nt-bg:' + BG + ';}';
  }

  const root = document.documentElement;
  setPalette();


  // ======================================================================
  // New tab page: clock, greeting, search, shortcuts
  // ======================================================================
  const ENGINES = {
    google:     { name: 'Google',     url: 'https://www.google.com/search?q=' },
    duckduckgo: { name: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=' },
    bing:       { name: 'Bing',       url: 'https://www.bing.com/search?q=' },
    startpage:  { name: 'Startpage',  url: 'https://www.startpage.com/do/search?q=' },
    ecosia:     { name: 'Ecosia',     url: 'https://www.ecosia.org/search?q=' },
  };
  const DEFAULT_SHORTCUTS = [
    { name: 'YouTube', url: 'https://www.youtube.com/' },
    { name: 'X', url: 'https://x.com/' },
    { name: 'Instagram', url: 'https://www.instagram.com/' },
    { name: 'Reddit', url: 'https://www.reddit.com/' },
  ];
  const SHORTCUTS_KEY = 'nt.shortcuts.v1';
  const MAX_SHORTCUTS = 12;

  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  let shortcuts;
  try { shortcuts = JSON.parse(localStorage.getItem(SHORTCUTS_KEY)); } catch (e) {}
  if (!Array.isArray(shortcuts)) shortcuts = clone(DEFAULT_SHORTCUTS);
  shortcuts = shortcuts.filter((s) => s && typeof s.url === 'string' && /^https?:\/\//i.test(s.url)).slice(0, MAX_SHORTCUTS);
  function saveShortcuts() {
    try { localStorage.setItem(SHORTCUTS_KEY, JSON.stringify(shortcuts)); } catch (e) {}
  }

  function go(url) { location.href = url; }

  // ----- Clock and greeting -----
  function greetingWord(hr) {
    if (hr < 5) return 'Good night';
    if (hr < 12) return 'Good morning';
    if (hr < 18) return 'Good afternoon';
    return 'Good evening';
  }
  const p2 = (n) => String(n).padStart(2, '0');
  function formatDate(d) {
    const f = cfg.clockDateFormat;
    if (f === 'short') return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    if (f === 'numeric') return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear();
    if (f === 'iso') return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
    return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  }
  function tickClock() {
    const d = new Date();
    let hr = d.getHours();
    let suffix = '';
    if (cfg.clockHour12) { suffix = hr < 12 ? 'AM' : 'PM'; hr = hr % 12 || 12; }
    const lines = [cfg.clockHour12 ? String(hr) : p2(hr), p2(d.getMinutes())];
    const sec = cfg.clockSeconds ? p2(d.getSeconds()) : '';
    const oneLine = cfg.clockPos === 'center' || cfg.clockPos === 'corner';
    // left: hours above minutes; top centre and corner: one line
    $('nt-time').textContent = oneLine ? lines.join(':') + (sec ? ':' + sec : '') : lines.concat(sec ? [sec] : []).join('\n');
    clockFx.show(lines, sec);
    $('nt-ampm').textContent = suffix;
    $('nt-date').textContent = formatDate(d);
    const name = (cfg.name || '').trim();
    $('nt-greet').textContent = greetingWord(d.getHours()) + (name ? ', ' + name : '');
  }

  // ----- Search -----
  function looksLikeUrl(q) {
    if (/\s/.test(q)) return false;
    if (/^https?:\/\//i.test(q)) return true;
    return /^(localhost(:\d+)?|[\w-]+(\.[\w-]+)+)(:\d+)?(\/.*)?$/i.test(q);
  }
  // The search bar opens out of the galaxy's core: press SPACE (or /), or click the core. Esc closes it.
  let searchOpen = false;
  // the glass sheen follows the mouse over the search bar
  $('nt-search').addEventListener('pointermove', (e) => {
    const r = $('nt-search').getBoundingClientRect();
    $('nt-search').style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    $('nt-search').style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  });
  function openSearch() {
    const f = $('nt-search');
    const G = fxApi.getGeom();
    const fw = Math.min(560, window.innerWidth - 40);
    f.style.left = Math.min(Math.max(G.x, fw / 2 + 20), window.innerWidth - fw / 2 - 20) + 'px';
    f.style.top = Math.min(Math.max(G.y, 60), window.innerHeight - 60) + 'px';
    f.classList.add('nt-open');
    searchOpen = true;
    fxApi.glow(1);
    setTimeout(() => $('nt-q').focus(), 60);
  }
  function closeSearch() {
    $('nt-search').classList.remove('nt-open');
    searchOpen = false;
    $('nt-q').blur();
    setTimeout(() => { if (!searchOpen) $('nt-q').value = ''; }, 400);
  }
  function initSearch() {
    const form = $('nt-search');
    const input = $('nt-q');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = input.value.trim();
      if (!q) return;
      if (looksLikeUrl(q)) go(/^https?:\/\//i.test(q) ? q : 'https://' + q);
      else go((ENGINES[cfg.engine] || ENGINES.google).url + encodeURIComponent(q));
    });
    document.addEventListener('keydown', (e) => {
      const t = e.target;
      const typing = t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement || (t && t.isContentEditable);
      if (e.key === 'Escape' && searchOpen) { closeSearch(); return; }
      if (typing || searchOpen || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === ' ' || e.key === '/') {
        e.preventDefault();
        openSearch();
      }
    });
    document.addEventListener('mousedown', (e) => {
      if (searchOpen && !form.contains(e.target)) closeSearch();
    });
    // clicking the galaxy's bright core opens it too
    document.addEventListener('click', (e) => {
      if (searchOpen || (e.target !== document.body && e.target !== document.documentElement)) return;
      const G = fxApi.getGeom();
      if (Math.hypot(e.clientX - G.x, e.clientY - G.y) < Math.max(50, G.radius * 0.16)) openSearch();
    });
  }

  // ----- Shortcuts -----
  function hostOf(url) { try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return url; } }
  // Brand colours for well-known sites: [main, glow]. Other sites keep the theme colours.
  const BRANDS = [
    [/(^|\.)youtube\.com$|(^|\.)youtu\.be$/, '255, 0, 51', '255, 60, 60'],
    [/(^|\.)(x|twitter)\.com$/, '231, 233, 234', '29, 155, 240'],
    [/(^|\.)instagram\.com$/, '225, 48, 108', '247, 119, 55'],
    [/(^|\.)reddit\.com$/, '255, 69, 0', '255, 120, 50'],
    [/(^|\.)facebook\.com$/, '24, 119, 242', '80, 150, 255'],
    [/(^|\.)tiktok\.com$/, '37, 244, 238', '254, 44, 85'],
    [/(^|\.)twitch\.tv$/, '145, 70, 255', '185, 130, 255'],
    [/(^|\.)discord\.(com|gg)$/, '88, 101, 242', '130, 140, 255'],
    [/(^|\.)spotify\.com$/, '30, 215, 96', '30, 185, 84'],
    [/(^|\.)github\.com$/, '240, 246, 252', '139, 148, 158'],
    [/(^|\.)netflix\.com$/, '229, 9, 20', '255, 60, 60'],
    [/(^|\.)linkedin\.com$/, '10, 102, 194', '80, 160, 255'],
    [/(^|\.)pinterest\.com$/, '230, 0, 35', '255, 80, 90'],
    [/(^|\.)whatsapp\.com$/, '37, 211, 102', '18, 140, 126'],
    [/(^|\.)snapchat\.com$/, '255, 252, 0', '255, 230, 80'],
    [/(^|\.)(gmail|mail\.google)\.com$/, '234, 67, 53', '251, 188, 5'],
    [/(^|\.)google\.[a-z.]+$/, '66, 133, 244', '52, 168, 83'],
    [/(^|\.)amazon\.[a-z.]+$/, '255, 153, 0', '255, 190, 80'],
    [/(^|\.)(chatgpt|openai)\.com$/, '16, 163, 127', '120, 220, 190'],
    [/(^|\.)claude\.ai$|(^|\.)anthropic\.com$/, '217, 119, 87', '240, 170, 140'],
    [/(^|\.)wikipedia\.org$/, '235, 235, 235', '160, 160, 160'],
  ];
  function brandOf(url) {
    let host = '';
    try { host = new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return null; }
    const b = BRANDS.find(([re]) => re.test(host));
    return b ? { c: b[1], c2: b[2] } : null;
  }

  let hoverTile = null;      // the shortcut star under the mouse (the orbit slows down for it)
  function tileEvents(t) {
    t.addEventListener('mouseenter', () => { hoverTile = t; });
    t.addEventListener('mouseleave', () => { if (hoverTile === t) hoverTile = null; });
    t.addEventListener('focus', () => { hoverTile = t; });
    t.addEventListener('blur', () => { if (hoverTile === t) hoverTile = null; });
  }
  function renderShortcuts() {
    const box = $('nt-shortcuts');
    box.textContent = '';
    hoverTile = null;
    shortcuts.forEach((s, i) => {
      const a = el('a', 'nt-tile');
      a.href = s.url;
      a.title = s.url;
      a.addEventListener('click', (e) => {
        if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;   // new tab / window: let the browser do it
        e.preventDefault();
        go(s.url);
      });
      a.style.setProperty('--i', String(i));
      const brand = cfg.brandColors !== false && brandOf(s.url);
      if (brand) { a.style.setProperty('--c', brand.c); a.style.setProperty('--c2', brand.c2); }
      a.appendChild(el('span', 'nt-star'));
      a.appendChild(el('span', 'nt-name', s.name || hostOf(s.url)));
      const x = el('button', 'nt-del', '×');
      x.type = 'button';
      x.title = 'Remove';
      x.addEventListener('click', (e) => {
        e.preventDefault(); e.stopPropagation();
        shortcuts.splice(i, 1); saveShortcuts(); renderShortcuts();
      });
      a.appendChild(x);
      tileEvents(a);
      box.appendChild(a);
    });
    if (shortcuts.length < MAX_SHORTCUTS) {
      const add = el('button', 'nt-tile nt-add');
      add.type = 'button';
      add.title = 'Add a shortcut';
      add.style.setProperty('--i', String(shortcuts.length));
      add.appendChild(el('span', 'nt-star'));
      add.appendChild(el('span', 'nt-name', '+ Add'));
      add.addEventListener('click', openAdd);
      tileEvents(add);
      box.appendChild(add);
    }
  }

  // The shortcut stars circle the galaxy slowly, on the same tilted plane as its disc.
  // Stars on the far side are smaller and dimmer.
  let orbitAngle = -Math.PI / 2, orbitLast = 0, orbitHold = 0;
  function orbitLoop(now) {
    requestAnimationFrame(orbitLoop);
    if (now - orbitLast < 30) return;
    const dt = Math.min(100, now - (orbitLast || now));
    orbitLast = now;
    const tiles = $('nt-shortcuts').children;
    if (!tiles.length || !cfg.showShortcuts) return;
    orbitHold += ((hoverTile ? 1 : 0) - orbitHold) * Math.min(1, dt / 220);
    if (!reduceMotion) orbitAngle += dt / 1000 * 0.03 * cfg.orbitSpeed * (1 - orbitHold);
    const spread = Math.min(1, Math.max(0, typeof cfg.orbitSpread === 'number' ? cfg.orbitSpread : 0.7));
    const G = fxApi.getGeom();
    const rr = G.maxR * 1.04 * cfg.orbitSize;
    const ct = Math.cos(G.tilt), st = Math.sin(G.tilt);
    const iw = window.innerWidth, ih = window.innerHeight;
    const n = tiles.length;
    for (let i = 0; i < n; i++) {
      const t = tiles[i];
      // every star has its own orbit; they are mixed with the golden ratio so neighbours sit at
      // different depths, and inner orbits turn a little faster (like real orbits do)
      const frac = n > 1 ? (i * 0.618034) % 1 : 0;
      const ri = rr * (1 - spread * 0.68 * frac);
      const a = orbitAngle * Math.pow(rr / ri, 0.5) + (i / n) * Math.PI * 2;
      const px = Math.cos(a) * ri, py = Math.sin(a) * ri * G.flat;
      const x = Math.min(iw - 50, Math.max(50, G.x + px * ct - py * st));
      const y = Math.min(ih - 56, Math.max(20, G.y + px * st + py * ct));
      const depth = Math.sin(a);                 // +1 in front of the galaxy, -1 behind it
      const near = t === hoverTile;
      const sc = near ? 1.15 : 0.9 + 0.14 * depth;
      t.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%, -11px) scale(' + sc.toFixed(3) + ')';
      t.style.opacity = near ? '1' : (0.6 + 0.4 * (depth + 1) / 2).toFixed(3);
      t.style.zIndex = near ? '5' : (depth > 0 ? '2' : '1');
    }
  }

  function openAdd() {
    const f = $('nt-addform');
    f.classList.add('nt-show');
    $('nt-add-name').value = '';
    $('nt-add-url').value = '';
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
      shortcuts.push({ name, url });
      saveShortcuts();
      renderShortcuts();
      close();
    });
  }

  // ----- Clock: underwater styles (cog > Clock) -----
  //   'bubbles' (default) the digits are made of little bubbles that rise into each new time; bubbles that are no
  //             longer needed float up and fade
  //   'plankton' glowing plankton that pulse in slow waves of light
  //   'fish'     a school of tiny fish that swims into each new digit and idles there
  //   'caustic'  solid digits lit by drifting caustic light (the light pattern on a sea floor)
  //   'dust'     the old glowing dust
  //   'minimal'  thin plain text
  // The particle styles share one engine: each digit is sampled into points, and only the digits that change move.
  // Every particle keeps the style it was born with, so switching styles cross-fades instead of jumping.
  const CLOCK_STYLES = ['bubbles', 'plankton', 'fish', 'caustic', 'dust', 'minimal'];
  const clockFx = (() => {
    const cv = $('nt-dust');
    const c = cv.getContext('2d');
    const off = document.createElement('canvas');
    const oc = off.getContext('2d', { willReadFrequently: true });
    const mask = document.createElement('canvas');          // caustic: the digits, white
    const mc = mask.getContext('2d');
    const PI2 = Math.PI * 2;
    const rr = (a, b) => a + Math.random() * (b - a);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const d = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0, key = '', parts = [], last = 0, busyUntil = 0, started = false, layoutStyle = '';
    let tex = null, texKey = '';
    const mouse = { x: -1e4, y: -1e4 };
    cv.addEventListener('mousemove', (e) => {
      const r = cv.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      busyUntil = performance.now() + 600;
    });
    cv.addEventListener('mouseleave', () => { mouse.x = mouse.y = -1e4; });

    const styleNow = () => (CLOCK_STYLES.includes(cfg.clockStyle) ? cfg.clockStyle : 'bubbles');
    const animNow = () => num01(+cfg.clockAnim || 0, 0, 2) * (still ? 0.2 : 1);
    const custom = () => cfg.clockColorMode === 'custom' && /^#[0-9a-f]{6}$/i.test(cfg.clockColor);
    // the clock's main colour as "r, g, b": your own colour, or the preset's light colour
    function tint() { return custom() ? hexArr(cfg.clockColor).join(', ') : LIGHT; }
    function dustCol() {
      if (custom()) return Math.random() < 0.75 ? tint() : '255, 255, 255';
      const q = Math.random();
      return q < 0.68 ? '255, 244, 228' : (q < 0.84 ? MID : (q < 0.93 ? LIGHT : DEEP));
    }

    const slots = {};          // "line:char" -> { ch, x, y, font, st, parts }
    function layout(lines, sec) {
      const pos = cfg.clockPos;
      const sz = num01(+cfg.clockSize || 1, 0.4, 2) * (pos === 'corner' ? 0.5 : pos === 'center' ? 0.8 : 1);
      const fs = Math.round(Math.min(200, Math.max(84, window.innerHeight * 0.18)) * sz);
      const wt = Math.round(num01(+cfg.clockWeight || 300, 100, 800) / 100) * 100;
      const fam = getComputedStyle(document.body).fontFamily;
      const font = (px) => wt + ' ' + px + 'px ' + fam;
      const pad = Math.round(16 * Math.max(0.6, sz)), sfs = Math.round(fs * 0.42);
      let rows;
      if (pos !== 'center' && pos !== 'corner') {
        // hours above minutes, seconds small below
        const lh = fs * 0.9;
        rows = [
          { text: lines[0], f: font(fs), y: pad + fs * 0.78, size: fs, x: pad, min: 2 },
          { text: lines[1], f: font(fs), y: pad + fs * 0.78 + lh, size: fs, x: pad, min: 2 },
        ];
        if (sec) rows.push({ text: sec, f: font(sfs), y: pad + fs * 0.78 + lh + sfs * 1.2, size: sfs, x: pad + 2, min: 2 });
      } else {
        // one line, seconds small after it
        rows = [{ text: lines[0] + ':' + lines[1], f: font(fs), y: pad + fs * 0.78, size: fs, x: pad, min: 0 }];
        if (sec) rows.push({ text: sec, f: font(sfs), y: pad + fs * 0.78, size: sfs, x: 0, min: 2 });
      }
      rows.forEach((r) => { oc.font = r.f; r.cw = oc.measureText('0').width; r.colw = oc.measureText(':').width * 1.15; });
      const rowW = (r) => Math.max(r.min * r.cw, [...r.text].reduce((s, ch) => s + (ch === ':' ? r.colw : r.cw), 0));
      if (rows[1] && rows[1].x === 0) rows[1].x = rows[0].x + rowW(rows[0]) + fs * 0.1;
      let w = 0;
      rows.forEach((r) => { w = Math.max(w, r.x + rowW(r)); });
      const nw = Math.ceil(w + pad + 8);
      const nh = rows.length > 1 && rows[1].y > rows[0].y
        ? Math.ceil(rows[rows.length - 1].y + rows[rows.length - 1].size * 0.25 + pad)
        : Math.ceil(pad * 2 + fs * 0.9);
      if (nw !== W || nh !== H) {
        W = nw; H = nh;
        cv.width = W * d; cv.height = H * d;
        cv.style.width = W + 'px'; cv.style.height = H + 'px';
        c.setTransform(d, 0, 0, d, 0, 0);
        off.width = W; off.height = H;
        mask.width = W * d; mask.height = H * d;
      }
      const items = [];
      rows.forEach((r, i) => {
        oc.font = r.f;
        let x = r.x;
        for (let j = 0; j < r.text.length; j++) {
          const ch = r.text[j];
          const cell = ch === ':' ? r.colw : r.cw;
          const chw = oc.measureText(ch).width;
          // digits sit centred in equal cells, so a narrow "1" doesn't shift its neighbour
          items.push({ key: i + ':' + j, ch, x: Math.round(x + (cell - chw) / 2), y: Math.round(r.y), font: r.f, size: r.size, cw: cell });
          x += cell;
        }
      });
      return items;
    }
    function samplePoints(it, step) {
      const x0 = Math.max(0, Math.floor(it.x - 4)), y0 = Math.max(0, Math.floor(it.y - it.size));
      const w = Math.min(W - x0, Math.ceil(it.cw + 8)), h = Math.min(H - y0, Math.ceil(it.size * 1.2));
      if (w <= 0 || h <= 0) return [];
      oc.clearRect(0, 0, W, H);
      oc.fillStyle = '#fff';
      oc.font = it.font;
      oc.fillText(it.ch, it.x, it.y);
      const img = oc.getImageData(x0, y0, w, h).data;
      // look at the glyph on a fine grid, then keep points at least about `step` apart (picked in random
      // order), so particles spread evenly along the strokes however thin the digits or big the particles
      const g = Math.max(1.5, Math.min(step * 0.5, it.size / 40));
      const cand = [];
      for (let y = 0; y < h; y += g) {
        for (let x = 0; x < w; x += g) {
          if (img[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 110) cand.push([x0 + x, y0 + y]);
        }
      }
      for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = cand[i]; cand[i] = cand[j]; cand[j] = t; }
      const md = step * 0.9, md2 = md * md, grid = new Map(), pts = [];
      const cellOf = (v) => Math.floor(v / md);
      for (const pt of cand) {
        const cx = cellOf(pt[0]), cy = cellOf(pt[1]);
        let ok = true;
        for (let yy = cy - 1; yy <= cy + 1 && ok; yy++) {
          for (let xx = cx - 1; xx <= cx + 1 && ok; xx++) {
            const list = grid.get(xx + ',' + yy);
            if (list) for (const q of list) { const ddx = q[0] - pt[0], ddy = q[1] - pt[1]; if (ddx * ddx + ddy * ddy < md2) { ok = false; break; } }
          }
        }
        if (!ok) continue;
        const kk = cx + ',' + cy;
        if (!grid.has(kk)) grid.set(kk, []);
        grid.get(kk).push(pt);
        pts.push([pt[0] + (Math.random() - 0.5) * g, pt[1] + (Math.random() - 0.5) * g]);
      }
      return pts;
    }
    // "Particle size": bigger particles sit further apart, so the digits stay readable from fine to chunky
    const partSize = () => num01(+cfg.clockParticle || 1, 0.4, 2.5);
    function stepFor(st, size) {
      const P = partSize();
      if (st === 'bubbles') return Math.max(3.5, size / 18 * P);
      if (st === 'plankton') return Math.max(2.5, size / 32 * P);
      if (st === 'fish') return Math.max(4.5, size / 14 * P);
      return Math.max(2, size / 52 * Math.max(0.6, P));
    }
    function newPart(st, pt, step) {
      const p = { st, x: 0, y: 0, vx: 0, vy: 0, a: 0, dead: false, ph: Math.random() * PI2, f: rr(0.6, 2) };
      if (st === 'bubbles') {
        p.r = rr(0.26, 0.5) * step;
        p.x = pt[0] + rr(-25, 25); p.y = H + rr(10, 60);            // rise from below
      } else if (st === 'plankton') {
        p.s = rr(1, 2.3) * partSize(); p.x = pt[0] + rr(-30, 30); p.y = pt[1] + rr(-30, 30);
      } else if (st === 'fish') {
        p.len = step * rr(1.15, 1.45); p.ang = 0; p.x = -rr(20, 160); p.y = pt[1] + rr(-40, 40);   // swim in from the left
      } else {
        p.col = dustCol(); p.s = (1.1 + Math.random() * 1.2) * partSize();
        if (started) { p.x = pt[0] + (Math.random() - 0.5) * 50; p.y = pt[1] + (Math.random() - 0.5) * 50; }
        else { p.x = Math.random() * W; p.y = Math.random() * H; }
      }
      return p;
    }
    // caustic: the digits as a white mask
    function drawMask(items) {
      mc.setTransform(d, 0, 0, d, 0, 0);
      mc.clearRect(0, 0, W, H);
      mc.fillStyle = '#fff';
      items.forEach((it) => { mc.font = it.font; mc.fillText(it.ch, it.x, it.y); });
    }
    // a tileable caustic light pattern: bright where a few crossing waves cancel out
    function makeTex(rgb) {
      const T = 192, t = document.createElement('canvas');
      t.width = t.height = T;
      const g = t.getContext('2d');
      const img = g.createImageData(T, T);
      const waves = [[2, 1, 0.3], [-1, 3, 1.9], [3, -2, 4.1], [1, 2, 2.7]];
      const [r, gg, b] = rgb.split(',').map((v) => +v);
      for (let y = 0; y < T; y++) {
        for (let x = 0; x < T; x++) {
          let v = 0;
          for (const [kx, ky, ph] of waves) v += Math.cos(PI2 * (kx * x + ky * y) / T + ph);
          const e = Math.exp(-v * v * 2.2);
          const i = (y * T + x) * 4;
          img.data[i] = Math.min(255, r + 60 * e); img.data[i + 1] = Math.min(255, gg + 60 * e); img.data[i + 2] = Math.min(255, b + 60 * e);
          img.data[i + 3] = Math.round(255 * e * e);
        }
      }
      g.putImageData(img, 0, 0);
      return t;
    }

    function show(lines, sec, force) {
      const st = styleNow();
      const k = [lines.join('|'), sec, window.innerHeight, st, cfg.clockPos, cfg.clockSize, cfg.clockWeight, partSize()].join('|');
      if (k === key && !force) return;
      key = k;
      const now = performance.now();
      const sig = st + '|' + partSize();
      if (sig !== layoutStyle) {
        // a new style or particle size: the old particles drift away while the new ones arrive
        Object.keys(slots).forEach((sk) => { slots[sk].parts.forEach((p) => { p.dead = true; }); delete slots[sk]; });
        layoutStyle = sig;
      }
      const items = layout(lines, sec);
      if (st === 'caustic') drawMask(items);
      if (st === 'caustic' || st === 'minimal') {
        Object.keys(slots).forEach((sk) => { slots[sk].parts.forEach((p) => { p.dead = true; }); delete slots[sk]; });
        busyUntil = now + 1500;
        return;
      }
      const seen = {};
      let changed = false;
      items.forEach((it) => {
        seen[it.key] = true;
        const old = slots[it.key];
        if (old && old.ch === it.ch && old.x === it.x && old.y === it.y && old.font === it.font) return;
        changed = true;
        const step = stepFor(st, it.size);
        const pts = samplePoints(it, step);
        // match this digit's old particles to the new shape in reading order, so they flow rather than jump
        const order = (a, b) => (a[0] * 0.55 + a[1]) - (b[0] * 0.55 + b[1]);
        pts.sort(order);
        const live = (old ? old.parts : []).filter((p) => !p.dead).sort((a, b) => order([a.tx, a.ty], [b.tx, b.ty]));
        const mine = [];
        pts.forEach((pt, i) => {
          let p = live[i];
          if (!p) { p = newPart(st, pt, step); parts.push(p); }
          p.tx = pt[0]; p.ty = pt[1];
          p.delay = now + (started ? Math.random() * 350 : Math.random() * 900);
          if (still) { p.x = p.tx; p.y = p.ty; p.a = 1; }
          mine.push(p);
        });
        for (let i = pts.length; i < live.length; i++) live[i].dead = true;   // leftovers drift away
        slots[it.key] = { ch: it.ch, x: it.x, y: it.y, font: it.font, parts: mine };
      });
      Object.keys(slots).forEach((sk) => {
        if (seen[sk]) return;
        slots[sk].parts.forEach((p) => { p.dead = true; });
        delete slots[sk];
        changed = true;
      });
      started = true;
      if (changed) busyUntil = now + 2500;
    }

    function drawFishShape(x, y, ang, len, beat, rgb, alpha) {
      c.save();
      c.translate(x, y);
      c.rotate(ang);
      const bw = len * 0.2, tail = Math.sin(beat) * len * 0.12;
      c.beginPath();
      c.moveTo(len * 0.5, 0);
      c.quadraticCurveTo(len * 0.15, -bw * 1.3, -len * 0.28, tail * 0.4);
      c.lineTo(-len * 0.52, tail - len * 0.17);
      c.lineTo(-len * 0.44, tail * 0.7);
      c.lineTo(-len * 0.52, tail + len * 0.17);
      c.lineTo(-len * 0.28, tail * 0.4);
      c.quadraticCurveTo(len * 0.15, bw * 1.3, len * 0.5, 0);
      c.fillStyle = 'rgba(' + rgb + ', ' + alpha.toFixed(3) + ')';
      c.fill();
      c.restore();
    }

    function frame(now) {
      requestAnimationFrame(frame);
      if (!W) return;
      const st = styleNow();
      if (st === 'minimal' && !parts.length) return;
      const A = animNow();
      const busy = now < busyUntil;
      const lively = A > 0.02 && (st === 'caustic' || st === 'fish' || st === 'plankton' || st === 'bubbles');
      if (now - last < (busy ? 15 : lively ? 33 : 45)) return;
      const k = Math.min(3, (now - (last || now)) / 16.7);
      last = now;
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
      c.clearRect(0, 0, W, H);
      const col = tint();

      if (st === 'caustic') {
        if (texKey !== col) { tex = makeTex(col); texKey = col; }
        // the digits in a soft base tone, then two layers of caustic light drifting different ways
        c.fillStyle = 'rgba(' + col + ', 0.42)';
        c.fillRect(0, 0, W, H);
        c.globalCompositeOperation = 'lighter';
        const t = now * 0.001 * (0.15 + 0.85 * A);
        const pat = c.createPattern(tex, 'repeat');
        c.fillStyle = pat;
        for (const [sx, sy, sc] of [[14, 9, 1], [-11, 13, 1.37]]) {
          c.save();
          c.scale(sc, sc);
          const T = tex.width;
          c.translate(((t * sx) % T + T) % T - T, ((t * sy) % T + T) % T - T);
          c.fillRect(0, 0, W / sc + 2 * T, H / sc + 2 * T);
          c.restore();
        }
        c.globalCompositeOperation = 'destination-in';
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.drawImage(mask, 0, 0);
        c.setTransform(d, 0, 0, d, 0, 0);
        c.globalCompositeOperation = 'source-over';
      }

      const damp = Math.pow(0.82, k);
      let alive = 0;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        const fishy = p.st === 'fish', bub = p.st === 'bubbles';
        if (now >= p.delay && !p.dead) {
          const pull = bub ? 0.04 : fishy ? 0.035 : 0.055;
          p.vx = (p.vx + (p.tx - p.x) * pull * k) * damp;
          p.vy = (p.vy + (p.ty - p.y) * pull * k) * damp;
        } else if (p.dead) {
          if (bub) { p.vy -= 0.09 * k; p.r *= 1 + 0.004 * k; }          // spare bubbles float up
          else if (fishy) { p.vx += 0.12 * k; p.vy *= damp; }            // spare fish swim off
          else { p.vy -= 0.02 * k; p.vx *= damp; }
        }
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 1100) {                                // the mouse scatters them a little
          const dd = Math.sqrt(d2) || 1, f = (1100 - d2) / 1100 * 1.4 * k;
          p.vx += dx / dd * f; p.vy += dy / dd * f;
        }
        p.x += p.vx * k; p.y += p.vy * k;
        p.a = p.dead ? p.a - (bub ? 0.02 : 0.025) * k : Math.min(1, p.a + 0.03 * k);
        if (p.dead && (p.a <= 0 || p.y < -40 || p.x > W + 60)) continue;
        parts[alive++] = p;
        if (p.a <= 0) continue;
        const ph = now * 0.001 * p.f + p.ph;
        if (bub) {
          // a thin ring with a highlight, bobbing gently
          const bx = p.x + Math.sin(ph * 1.3) * 0.9 * A, by = p.y + Math.cos(ph) * 0.6 * A;
          const r = p.r;
          c.globalAlpha = p.a;
          c.beginPath();
          c.arc(bx, by, r, 0, PI2);
          c.fillStyle = 'rgba(' + col + ', 0.1)';
          c.fill();
          c.strokeStyle = 'rgba(' + col + ', 0.85)';
          c.lineWidth = Math.max(0.7, r * 0.2);
          c.stroke();
          c.beginPath();
          c.arc(bx - r * 0.38, by - r * 0.38, Math.max(0.6, r * 0.2), 0, PI2);
          c.fillStyle = 'rgba(255, 255, 255, 0.85)';
          c.fill();
        } else if (p.st === 'plankton') {
          // soft light that pulses in slow waves across the digits
          const pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.0011 * (0.4 + 0.6 * A) - (p.x + p.y) * 0.018 + p.ph * 0.15)) * Math.min(1, 0.3 + A);
          const px = p.x + Math.sin(ph * 0.8) * 0.8 * A, py = p.y + Math.cos(ph * 0.7) * 0.8 * A;
          c.globalCompositeOperation = 'lighter';
          c.globalAlpha = p.a * pulse * 0.16 * (0.4 + 0.6 * num01(+cfg.clockGlow || 0, 0, 2));
          c.fillStyle = 'rgb(' + MID + ')';
          c.beginPath();
          c.arc(px, py, p.s * 3.4, 0, PI2);
          c.fill();
          c.globalAlpha = p.a * pulse;
          c.fillStyle = 'rgb(' + (custom() ? col : (p.ph < 2 ? LIGHT : '235, 252, 255')) + ')';
          c.fillRect(px - p.s / 2, py - p.s / 2, p.s, p.s);
          c.globalCompositeOperation = 'source-over';
        } else if (fishy) {
          // face where they swim; at rest they hover and wiggle, all facing the same way like a school
          const sp = Math.hypot(p.vx, p.vy);
          const want = sp > 0.5 ? Math.atan2(p.vy, p.vx) : Math.sin(ph * 0.6) * 0.25 * A;
          let da = want - p.ang;
          da = Math.atan2(Math.sin(da), Math.cos(da));
          p.ang += da * Math.min(1, 0.18 * k);
          const fx = p.x + Math.sin(ph * 0.9) * 1.6 * A, fy = p.y + Math.cos(ph * 0.75) * 0.9 * A;
          drawFishShape(fx, fy, p.ang, p.len, now * 0.012 * (1 + sp * 0.4) * (0.3 + 0.7 * Math.max(A, 0.3)) + p.ph, col, p.a * 0.92);
        } else {
          const tw = 0.6 + 0.4 * Math.sin(now * 0.0016 * p.f + p.ph);
          const wx = Math.sin(now * 0.0007 * p.f + p.ph) * 0.45 * A, wy = Math.cos(now * 0.0006 * p.f + p.ph * 1.3) * 0.45 * A;
          c.globalCompositeOperation = 'lighter';
          c.globalAlpha = p.a * tw;
          c.fillStyle = 'rgb(' + p.col + ')';
          c.fillRect(p.x + wx - p.s / 2, p.y + wy - p.s / 2, p.s, p.s);
          c.globalCompositeOperation = 'source-over';
        }
      }
      parts.length = alive;
      c.globalAlpha = 1;
    }
    requestAnimationFrame(frame);
    return { show, refresh: () => { key = ''; } };
  })();
  window.addEventListener('resize', () => { clockFx.refresh(); tickClock(); });

  function applyPage() {
    root.classList.toggle('nt-no-shortcuts', !cfg.showShortcuts);
    root.classList.toggle('nt-no-greet', !cfg.showGreeting);
    // clock: style, position, date, and the plain text clock's size / weight / colour / glow
    root.classList.toggle('nt-text-clock', cfg.clockStyle === 'minimal');
    root.classList.toggle('nt-no-date', !cfg.clockDate);
    const cpos = ['left', 'center', 'corner'].includes(cfg.clockPos) ? cfg.clockPos : 'left';
    ['left', 'center', 'corner'].forEach((q) => root.classList.toggle('nt-clock-' + q, cpos === q));
    const cg = num01(+cfg.clockGlow || 0, 0, 2);
    const csz = num01(+cfg.clockSize || 1, 0.4, 2) * (cpos === 'corner' ? 0.5 : cpos === 'center' ? 0.8 : 1);
    const ccol = cfg.clockColorMode === 'custom' && /^#[0-9a-f]{6}$/i.test(cfg.clockColor) ? cfg.clockColor : '#ffffff';
    const tm = $('nt-time');
    tm.style.fontSize = 'calc(clamp(80px, 14vh, 170px) * ' + csz.toFixed(3) + ')';
    tm.style.fontWeight = String(Math.max(100, Math.round(num01(+cfg.clockWeight || 300, 100, 800) / 100) * 100 - 100));
    tm.style.color = ccol;
    tm.style.textShadow = cg > 0
      ? '0 0 ' + (18 * cg).toFixed(1) + 'px rgba(var(--nt-mid), ' + Math.min(0.8, 0.45 * cg).toFixed(2) + '), 0 0 ' + (60 * cg).toFixed(1) + 'px rgba(var(--nt-deep), 0.35)'
      : 'none';
    $('nt-dust').style.filter = cg > 0
      ? 'drop-shadow(0 0 ' + (6 * cg).toFixed(1) + 'px rgba(var(--nt-mid), ' + Math.min(0.85, 0.3 + 0.25 * cg).toFixed(2) + '))' : 'none';
    clockFx.refresh();
    root.classList.toggle('nt-glass', cfg.searchStyle !== 'neon');
    $('nt-q').placeholder = 'Search ' + (ENGINES[cfg.engine] || ENGINES.google).name + ' or type a site';
    tickClock();
  }

  // ======================================================================
  // The water: blue haze and light rays from above (WebGL, drawn small and stretched), current streaks,
  // and fish that flow with the currents and circle the whirlpool (a light 2D canvas on top).
  // Same code as the underwater scripts: tools/sync-newtab.py copies it from scripts/x-underwater.user.js
  // (everything between the <water:scene> marks).
  // ======================================================================
  const OVERLAY = false;
  let off = false;
  function applyMask() {}
  function repaintSky() {}          // (the cog menu calls this when colours change; nothing to redraw here)
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // <water:scene>
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2;
  let w = 0, h = 0;
  const mouse = { x: -1, y: -1, downX: -1, downY: -1, downT: 0 };

  // ======================================================================
  // The water: one WebGL picture (blue haze, light rays, grain), drawn at reduced resolution
  // and stretched by the browser, so it stays light on the GPU and on memory.
  // ======================================================================
  const canvas = document.createElement('canvas');
  canvas.id = 'nt-sky';
  document.body.prepend(canvas);

  const VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';
  const FRAG = `
    precision highp float;
    uniform vec2 uRes;
    uniform float uRayT, uSurf, uLightX, uRays, uRayInt, uHaze, uDepth, uTilt, uGrain, uSeed;
    uniform vec3 uDeep, uMid, uLight;

    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float n1(float x) {
      float i = floor(x), f = fract(x);
      float u = f * f * (3.0 - 2.0 * f);
      return mix(hash(vec2(i, 7.13)), hash(vec2(i + 1.0, 7.13)), u);
    }
    void main() {
      vec2 fc = gl_FragCoord.xy;
      float a = uRes.x / uRes.y;
      vec2 uv = vec2(fc.x / uRes.x, 1.0 - fc.y / uRes.y);   // y = 0 at the top
      vec2 P = vec2(uv.x * a, uv.y);
      float lx = uLightX * a;
      float S = uSurf;

      // where the light comes from: far above, leaning sideways by uTilt
      vec2 src = vec2(lx - uTilt * 1.6, -1.6);
      vec2 lc = vec2(lx, S * 0.55);
      vec2 ldir = normalize(lc - src);

      // ---- deep water: near black, a faint lift where the light falls ----
      float dy = max(0.0, uv.y - S);
      float fall = exp(-dy * 2.3 * uDepth);
      float broad = exp(-pow((P.x - lx) / (a * 0.55), 2.0));
      vec3 col = uDeep * 0.16 * (1.0 - 0.6 * uv.y) + uMid * 0.2 * fall * broad;   // blue haze, lit from above

      // ---- light rays fanning down from above ----
      vec2 d = P - src;
      float ang = atan(d.x, d.y);
      float cang = atan(ldir.x, ldir.y);
      float freq = uRays / 0.45;
      float r1 = n1(ang * freq + uRayT * 0.32);
      float r2 = n1(ang * freq * 2.3 - uRayT * 0.45 + 3.7);
      float r3 = n1(ang * freq * 0.5 + uRayT * 0.12 + 9.1);
      float r4 = n1(ang * freq * 4.1 + uRayT * 0.2 + 1.3);
      float ray = pow(r1 * 0.42 + r2 * 0.3 + r4 * 0.16 + r3 * 0.12, 2.8) * 2.8;
      float ae = (ang - cang) / 0.34;
      float aenv = exp(-ae * ae);
      float along = dot(P - lc, ldir);                           // distance below the surface along the rays
      float renv = smoothstep(-S * 0.5, S * 0.6, along) * exp(-max(along, 0.0) * 2.7 * uDepth);
      // ripples of light walk down the rays
      float flick = 0.85 + 0.15 * sin(along * 9.0 - uRayT * 1.3 + ang * 30.0);
      col += uMid * ray * aenv * renv * flick * uRayInt * 0.42;

      // ---- haze: misty glow where the rays meet ----
      vec2 hc = lc + ldir * (0.26 + S * 0.4);
      vec2 hd = P - hc;
      vec2 hdl = vec2(dot(hd, vec2(ldir.y, -ldir.x)) / 0.26, dot(hd, ldir) / 0.3);
      col += mix(uMid, uLight, 0.25) * exp(-dot(hdl, hdl)) * uHaze * 0.16;
      col += uMid * aenv * renv * uHaze * 0.045;

      // ---- darker at the sides, black in the deep ----
      float vig = 1.0 - 0.45 * pow(abs(uv.x - 0.5) * 2.0, 2.0);
      col *= vig;
      col *= mix(1.0, 0.55, smoothstep(0.55, 1.0, uv.y) * min(uDepth, 1.5));

      // ---- fine grain so the dark gradients do not band ----
      col += (hash(fc + uSeed * 91.7) - 0.5) * uGrain * 0.018;
      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `;

  let gl = null, prog = null, U = {};
  function initGL() {
    gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
    if (!gl) return false;
    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('[Underwater new tab]', gl.getShaderInfoLog(s)); return null; }
      return s;
    };
    const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) { gl = null; return false; }
    prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return false; }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    U = {};
    ['uRes', 'uRayT', 'uSurf', 'uLightX', 'uRays', 'uRayInt', 'uHaze', 'uDepth', 'uTilt',
      'uGrain', 'uSeed', 'uDeep', 'uMid', 'uLight'].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
    return true;
  }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null; });
  canvas.addEventListener('webglcontextrestored', () => { initGL(); resize(); });

  // Without WebGL: a still picture of the same scene (drawn once with the 2D canvas)
  function drawFallback() {
    const c2 = canvas.getContext('2d');
    if (!c2) return;
    canvas.width = Math.round(w * 0.5); canvas.height = Math.round(h * 0.5);
    const W = canvas.width, H = canvas.height, S = cfg.surfaceHeight * H, lx = cfg.lightX * W;
    c2.fillStyle = BG; c2.fillRect(0, 0, W, H);
    c2.globalCompositeOperation = 'lighter';
    for (let i = 0; i < cfg.rayCount; i++) {
      const x = lx + (i / cfg.rayCount - 0.5) * W * 0.7;
      const g = c2.createLinearGradient(0, S * 0.5, 0, H * 0.8);
      g.addColorStop(0, `rgba(${MID}, 0.08)`); g.addColorStop(1, `rgba(${MID}, 0)`);
      c2.fillStyle = g;
      c2.beginPath(); c2.moveTo(x - 6, S * 0.5); c2.lineTo(x + 6, S * 0.5);
      c2.lineTo(x - W * 0.12 + 18, H * 0.8); c2.lineTo(x - W * 0.12 - 18, H * 0.8); c2.fill();
    }
    c2.globalCompositeOperation = 'source-over';
  }

  // ---------- Floating specks and bubbles (a light 2D canvas over the water) ----------
  const specksCv = document.createElement('canvas');
  specksCv.id = 'nt-specks';
  canvas.after(specksCv);
  const sctx = specksCv.getContext('2d');
  let specks = [];
  const bubbles = [];
  const likeFish = [];      // fish that dart away from a like (started by the Like effect code)
  // how bright the water is at a point (roughly what the shader draws), so specks glow in the light
  function lightAt(x, y) {
    const S = cfg.surfaceHeight * h;
    const lean = Math.tan(cfg.rayAngle * Math.PI / 180);
    const cx = cfg.lightX * w + lean * Math.max(0, y - S) * 0.9;
    const dx = (x - cx) / (w * 0.3 + (y - S) * 0.35);
    return Math.exp(-dx * dx) * Math.exp(-Math.max(0, y - S) / (h * 0.45 * cfg.rayDepth));
  }
  function makeSpecks() {
    const n = Math.round(w * h / 14000 * cfg.particles);
    specks = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h, z: 0.3 + Math.random() * 0.7,
      ph: Math.random() * TAU, sp: 0.4 + Math.random() * 0.8,
    }));
  }
  function drawSpecks(dt, time) {
    sctx.clearRect(0, 0, w, h);
    sctx.save();
    if (OVERLAY) {
      // over the page: the water picture goes into this canvas too, and photos and videos are kept clear
      applyMask(sctx, 0, 0, w, h);
      sctx.drawImage(canvas, 0, 0, w, h);
    }
    drawLayer(dt, time);
    sctx.restore();
  }
  // ---------- Like reaction: a like makes the swirls speed up and glow for a while ----------
  // Shapes stay the same; only speed and light rise smoothly, hold, and ease back over "Reaction time".
  // Likes in a row stack up to a cap.
  let likeEnergy = 0, likeLevel = 0, swimT = 0;
  function likeReact() {
    if (cfg.likeReact) likeEnergy = Math.min(3, likeEnergy + 1);
  }
  function updateReact(dt) {
    likeEnergy = Math.max(0, likeEnergy - dt / Math.max(0.5, +cfg.reactTime || 4));
    const e = likeEnergy;
    const target = e < 1 ? e * e * (3 - 2 * e) : 1 + 0.35 * (e - 1);   // later likes add less
    likeLevel += (target - likeLevel) * (1 - Math.exp(-dt / (target > likeLevel ? 0.35 : 0.6)));
    if (!likeEnergy && likeLevel < 1e-4) likeLevel = 0;
  }
  const boostSpeed = () => 1 + (+cfg.reactSpeed || 0) * likeLevel;
  const boostGlow = () => 1 + (+cfg.reactGlow || 0) * likeLevel;
  // a soft halo on the fish ring while it glows
  function drawVortexGlow() {
    const a = (boostGlow() - 1) * 0.14;
    if (!vortex.on || a < 0.004) return;
    const R = vortex.R;
    sctx.save();
    sctx.globalCompositeOperation = 'lighter';
    sctx.translate(vortex.x, vortex.y);
    sctx.scale(1, 0.8);
    const g = sctx.createRadialGradient(0, 0, R * 0.35, 0, 0, R * 1.6);
    g.addColorStop(0, `rgba(${MID}, 0)`);
    g.addColorStop(0.25, `rgba(${MID}, ${(a * 0.35).toFixed(3)})`);
    g.addColorStop(0.52, `rgba(${MID}, ${Math.min(0.6, a * 1.3).toFixed(3)})`);
    g.addColorStop(0.6, `rgba(${LIGHT}, ${Math.min(0.3, a * 0.5).toFixed(3)})`);
    g.addColorStop(0.78, `rgba(${MID}, ${(a * 0.45).toFixed(3)})`);
    g.addColorStop(1, `rgba(${MID}, 0)`);
    sctx.fillStyle = g;
    sctx.beginPath();
    sctx.arc(0, 0, R * 1.6, 0, TAU);
    sctx.fill();
    sctx.restore();
  }
  function drawLayer(dt, time) {
    updateReact(dt);
    swimT += dt * boostSpeed();
    moveEddies(time);
    drawCurrents(dt);
    drawCurl(dt, time);
    const sz = cfg.particleSize, dr = cfg.drift * (reduceMotion ? 0.2 : 1);
    for (const s of specks) {
      flowAt(s.x, s.y, fv);
      s.x += ((Math.sin(time * 0.21 * s.sp + s.ph) * 4) * s.z * dr + fv.x * 0.25 * s.z) * dt;
      s.y += ((Math.cos(time * 0.17 * s.sp + s.ph * 1.3) * 3 - 1.2) * s.z * dr + fv.y * 0.25 * s.z) * dt;
      if (s.x > w + 4) s.x = -4; else if (s.x < -4) s.x = w + 4;
      if (s.y < -4) s.y = h + 4; else if (s.y > h + 4) s.y = -4;
      const l = lightAt(s.x, s.y);
      const tw = 0.6 + 0.4 * Math.sin(time * 1.3 * s.sp + s.ph);
      const al = Math.min(1, (0.05 + 0.55 * l) * tw * s.z * (1 + 0.5 * (boostGlow() - 1)));
      if (al < 0.02) continue;
      sctx.fillStyle = `rgba(${LIGHT}, ${al.toFixed(3)})`;
      const r = (0.5 + s.z * 1.1) * sz;
      sctx.fillRect(s.x - r / 2, s.y - r / 2, r, r);
    }
    drawTraces(dt, time);
    // bubbles from likes: wobble up and fade out high in the water
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.age += dt;
      if (b.age < 0) continue;
      b.vy = Math.max(b.vy - 220 * dt, -b.maxV);
      b.y += b.vy * dt;
      b.x += Math.sin(b.age * b.wf + b.ph) * 22 * dt;
      const top = cfg.surfaceHeight * h;
      if (b.y <= top) {
        bubbles.splice(i, 1);
        continue;
      }
      const l = (0.35 + 0.65 * lightAt(b.x, b.y)) * Math.min(1, (b.y - top) / (h * 0.18));   // fade out high up
      sctx.beginPath();
      sctx.arc(b.x, b.y, b.r, 0, TAU);
      sctx.strokeStyle = `rgba(${LIGHT}, ${(0.55 * l).toFixed(3)})`;
      sctx.lineWidth = 1;
      sctx.stroke();
      sctx.fillStyle = `rgba(${LIGHT}, ${(0.12 * l).toFixed(3)})`;
      sctx.fill();
      sctx.fillStyle = `rgba(255, 255, 255, ${(0.7 * l).toFixed(3)})`;
      sctx.fillRect(b.x - b.r * 0.45, b.y - b.r * 0.5, Math.max(1, b.r * 0.35), Math.max(1, b.r * 0.35));
    }
    drawLikeFish(dt);
  }

  // ---------- Currents: streaks that flow with the water and curl around slowly wandering eddies ----------
  // (the water version of Night Wind's wind streaks; the fish, specks and plankton drift with them too)
  const curVec = () => {
    const a = (cfg.currentDir || 0) * Math.PI / 180;
    return { dx: Math.cos(a), dy: Math.sin(a) };
  };
  let eddies = [];
  function makeEddies() {
    const n = Math.max(0, Math.round(cfg.eddies));
    eddies = Array.from({ length: n }, (_, i) => ({
      bx: (i + 0.5) / n, by: 0.35 + Math.random() * 0.5, ph: Math.random() * TAU,
      R: 120 + Math.random() * 130, dir: Math.random() < 0.5 ? 1 : -1, x: 0, y: 0,
    }));
  }
  function moveEddies(time) {
    for (const e of eddies) {
      e.x = (e.bx + 0.12 * Math.sin(time * 0.05 + e.ph)) * w;
      e.y = (e.by + 0.12 * Math.sin(time * 0.037 + e.ph * 1.7)) * h;
    }
  }
  function flowAt(x, y, out) {
    const { dx, dy } = curVec();
    const base = 45 * cfg.currentSpeed;
    let vx = dx * base, vy = dy * base;
    const S = 95 * cfg.swirl * Math.max(0.3, cfg.currentSpeed);
    for (const e of eddies) {
      const ex = x - e.x, ey = y - e.y;
      const r = Math.hypot(ex, ey) || 1;
      const q = r / e.R;
      if (q > 3) continue;
      const v = S * q * Math.exp(0.5 * (1 - q * q)) * e.dir;
      vx += (-ey / r) * v;
      vy += (ex / r) * v;
    }
    const B = boostSpeed();                                  // a like speeds the water up for a while
    out.x = vx * B; out.y = vy * B;
    vortexFlow(x, y, out);
  }
  let streaks = [];
  function newStreak(anywhere) {
    const { dx, dy } = curVec();
    let x, y;
    if (anywhere || Math.random() < 0.35) { x = Math.random() * w; y = h * (0.12 + Math.random() * 0.88); }
    else if (Math.abs(dx) >= Math.abs(dy)) { x = dx >= 0 ? -20 : w + 20; y = h * (0.12 + Math.random() * 0.88); }
    else { y = dy >= 0 ? -20 : h + 20; x = Math.random() * w; }
    return {
      x, y, hist: [], age: 0, life: 6 + Math.random() * 9,
      col: Math.random() < 0.65 ? 1 : 2,
      a: 0.12 + Math.random() * 0.3, wid: 0.5 + Math.random() * 1, sp: 0.75 + Math.random() * 0.5,
    };
  }
  function makeCurrents() {
    const n = Math.round(Math.min(w * h / 16000, 140) * cfg.currents);
    streaks = Array.from({ length: n }, () => newStreak(true));
  }
  const fv = { x: 0, y: 0 };
  function drawCurrents(dt) {
    const COL = [DEEP, MID, LIGHT];
    const maxHist = Math.round(10 + 26 * Math.max(0.2, cfg.streakLength));
    const k = dt * (reduceMotion ? 0.15 : 1);
    const G = boostGlow();
    sctx.lineCap = 'round';
    sctx.lineJoin = 'round';
    for (let i = 0; i < streaks.length; i++) {
      const p = streaks[i];
      p.age += k;
      flowAt(p.x, p.y, fv);
      p.x += fv.x * k * p.sp;
      p.y += fv.y * k * p.sp;
      p.hist.push(p.x, p.y);
      if (p.hist.length > maxHist * 2) p.hist.splice(0, p.hist.length - maxHist * 2);
      if (p.age > p.life + 1.5 || p.x < -300 || p.x > w + 300 || p.y < -300 || p.y > h + 300) { streaks[i] = newStreak(false); continue; }
      const fade = Math.min(1, p.age / 1.2) * Math.max(0, Math.min(1, (p.life + 1.5 - p.age) / 1.5));
      const glow = 0.45 + 0.75 * lightAt(p.x, p.y);           // brighter where the light falls
      const hs = p.hist, n = hs.length / 2;
      if (n < 2) continue;
      for (let part = 0; part < 3; part++) {
        const from = Math.floor((n - 1) * part / 3), to = Math.floor((n - 1) * (part + 1) / 3);
        if (to <= from) continue;
        sctx.strokeStyle = `rgba(${COL[p.col]}, ${Math.min(1, p.a * fade * glow * G * (0.25 + part * 0.37)).toFixed(3)})`;
        sctx.lineWidth = p.wid * (0.5 + part * 0.35);
        sctx.beginPath();
        sctx.moveTo(hs[from * 2], hs[from * 2 + 1]);
        for (let j = from + 1; j <= to; j++) sctx.lineTo(hs[j * 2], hs[j * 2 + 1]);
        sctx.stroke();
      }
    }
  }
  // ---------- Curling currents: long flowing lines that sweep in, loop and coil, and flow on ----------
  // Each path is built once from its curvature (how fast it turns along its length). The curvature
  // eases in and out everywhere, so the line never kinks. Shapes ("Current shape"):
  //   'spiral'   (default, from the user's sketch) a wide sweep into a big loop, then smaller loops
  //              coiling after it, turning both ways (or all one way = a coil), then it flows on
  //   'whirl'    winds in tighter and tighter into an eye and drains away there
  //   'waves'    long meanders, like a river seen from above
  //   'eddies'   small loops along the way
  //   'eight'    two equal loops turning opposite ways
  //   'straight' a calm line with only a slight bend
  // Every line has a bright head, two fine strands braiding around it, a soft glow near the head,
  // glints along it, a pulse of light running down it, and a few small fish riding it.
  const CURL_DS = 2;                                       // path step in px
  let curlList = [];
  // a window over 0..1 with area 1: soft (smoothsteps meeting = teardrop loops) to flat-topped (round loops)
  function curlWin(x, e) {
    if (x <= 0 || x >= 1) return 0;
    let v = 1;
    if (x < e) { const t = x / e; v = t * t * (3 - 2 * t); }
    else if (x > 1 - e) { const t = (1 - x) / e; v = t * t * (3 - 2 * t); }
    return v / (1 - e);
  }
  function curlSpinSign() {
    return cfg.curlSpin === 'cw' ? 1 : cfg.curlSpin === 'ccw' ? -1 : (Math.random() < 0.5 ? 1 : -1);
  }
  // the turning plan of one path: bumps of curvature (at, W = length, T = total turn in radians).
  // A bump of turn T over length W bends no tighter than a radius of W / (2|T|).
  function curlPlan(shape, tight) {
    const bumps = [];
    // looser = bigger, lazier shapes; smoother = wider, gentler bends
    const size = (1.3 - 0.7 * tight) * (0.85 + 0.3 * num01(+cfg.curlSmooth || 0, 0, 1));
    const mixed = cfg.curlSpin !== 'cw' && cfg.curlSpin !== 'ccw';
    let s = 0;
    if (shape === 'spiral') {
      // The line's heading swings back and forth in big smooth sweeps (like the sketch: a wide bend, a big
      // loop one way, a smaller loop back the other way that cuts through it, then it settles and flows on).
      // With one spin direction the loops all turn the same way and shrink: a tightening coil.
      const d = curlSpinSign(), one = !mixed;
      const swings = [];                                   // [turn in radians, tightest radius]
      swings.push([d * rnd(0.45, 0.85), rnd(260, 380)]);
      if (one) {
        let r = rnd(110, 150) * size;
        const n = tight > 0.6 ? 3 : 2 + (Math.random() < 0.5 ? 1 : 0);
        for (let i = 0; i < n; i++) { swings.push([d * TAU * rnd(1, 1.12), r]); r *= rnd(0.58, 0.7); }
      } else {
        swings.push([d * rnd(3.3, 4.4), rnd(115, 160) * size]);           // big loop
        swings.push([-d * rnd(4.6, 6.1), rnd(55, 85) * size]);            // smaller loop back through it
        if (tight > 0.6 || Math.random() < 0.35 + tight * 0.4) swings.push([d * rnd(2.2, 3.4), rnd(42, 62) * size]);
      }
      let net = 0;
      for (const sw of swings) net += sw[0];
      const rest = net - TAU * Math.round(net / TAU);
      swings.push([-rest * rnd(0.75, 0.9), rnd(150, 240)]);
      swings.push([-rest - swings[swings.length - 1][0], rnd(260, 380)]);
      for (const [T, r] of swings) {
        const W = Math.max(40, 2 * Math.abs(T) * r);
        bumps.push({ at: s, W, T });
        s += W * rnd(0.62, 0.8);                           // each swing starts before the last one ends
      }
      s += bumps[bumps.length - 1].W * 0.3;
    } else if (shape === 'eddies') {
      const n = 3 + (tight > 0.5 ? 1 : 0);
      let d = curlSpinSign();
      s = rnd(80, 200);
      for (let i = 0; i < n; i++) {
        const r = rnd(26, 52) * size, turn = d * TAU * rnd(0.95, 1.05), W = 2 * Math.abs(turn) * r;
        bumps.push({ at: s, W, T: turn });
        // a soft bend between the eddies keeps the line wandering
        const bend = rnd(-0.5, 0.5), bw = rnd(160, 300) * size;
        bumps.push({ at: s + W * 0.8, W: bw, T: bend });
        bumps.push({ at: s + W * 0.8 + bw * 0.9, W: bw, T: -bend });
        s += W + rnd(150, 300) * size;
        if (mixed && Math.random() < 0.5) d = -d;
      }
    } else if (shape === 'whirl') {
      // a line that winds in tighter and tighter into an eye, where it drains away
      const turns = 1.7 + 1.4 * tight + rnd(-0.25, 0.25), L = rnd(1500, 2000) * size, d = curlSpinSign();
      return { bumps: [], len: L, whirl: { d, L, total: TAU * turns }, drain: true };
    } else if (shape === 'eight') {
      // the heading swings one way, all the way back past the start, and home again: a figure-eight
      const d = curlSpinSign(), r = rnd(62, 86) * size, a = Math.PI * rnd(0.72, 0.8);
      for (const T of [d * a, -2 * d * a, 2 * d * a, -d * a]) {
        const W = 2 * Math.abs(T) * r;
        bumps.push({ at: s, W, T });
        s += W * 0.8;
      }
      s += bumps[3].W * 0.2;
    }
    return { bumps, len: s };
  }
  function newCurl() {
    const shape = ['spiral', 'whirl', 'waves', 'eddies', 'eight', 'straight'].includes(cfg.curlShape) ? cfg.curlShape : 'spiral';
    const tight = num01(+cfg.curlTight || 0, 0, 1), sm = num01(+cfg.curlSmooth || 0, 0, 1);
    const e = 0.5;                                         // soft windows: bends start and end with zero bend
    const diag = Math.hypot(w, h);
    const plan = curlPlan(shape, tight);
    // waves and straight lines meander along their whole length
    let waveA = 0, waveK = 0, wavePh = 0;
    if (shape === 'waves' || shape === 'straight') {
      const lam = shape === 'waves' ? rnd(430, 650) * (1.25 - 0.45 * tight) : rnd(900, 1300);
      const maxTurn = shape === 'waves' ? (0.35 + 0.95 * tight) * (1.1 - 0.25 * sm) : 0.07;
      waveK = TAU / lam; waveA = maxTurn * waveK; wavePh = Math.random() * TAU;
      plan.len = diag + 600;
    }
    const wh = plan.whirl;
    const kappa = (s) => {
      let k = waveA ? waveA * Math.sin(s * waveK + wavePh) : 0;
      // whirl: the bend grows steadily (an Euler spiral), so it winds into a point without a kink
      if (wh) k += wh.d * wh.total * 2 / wh.L * num01(s / wh.L, 0, 1);
      for (const b of plan.bumps) k += (b.T / b.W) * curlWin((s - b.at) / b.W, e);
      return k;
    };
    // walk the shape in its own frame (start at 0,0 heading along +x)
    const n = Math.max(2, Math.ceil(plan.len / CURL_DS));
    const fx = new Float32Array(n + 1), fy = new Float32Array(n + 1), fk = new Float32Array(n + 1);
    let x = 0, y = 0, th = waveA ? -(waveA / waveK) * Math.cos(wavePh) : 0;   // meanders keep their mean heading
    for (let i = 0; i <= n; i++) {
      const k = kappa(i * CURL_DS);
      fx[i] = x; fy[i] = y; fk[i] = k;
      th += k * CURL_DS * 0.5;
      x += Math.cos(th) * CURL_DS; y += Math.sin(th) * CURL_DS;
      th += kappa((i + 1) * CURL_DS) * CURL_DS * 0.5;
    }
    const thEnd = th;
    // turn it so it travels with the current, and put the middle of the shape somewhere on screen
    const looped = plan.bumps.length > 0 || !!wh;
    // spirals and eddies travel along the line from start to end; the others enter along the current
    const chord = shape === 'spiral' || shape === 'eddies' ? Math.atan2(fy[n] - fy[0], fx[n] - fx[0]) : 0;
    const rot = (cfg.currentDir || 0) * Math.PI / 180 + rnd(-0.35, 0.35) - (looped ? chord : 0);
    const c = Math.cos(rot), sn = Math.sin(rot);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i <= n; i++) {
      const rx = c * fx[i] - sn * fy[i], ry = sn * fx[i] + c * fy[i];
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    // middle of the shape's box, in the shape's own frame
    const bx = (x0 + x1) / 2, by = (y0 + y1) / 2;
    const mx = c * bx + sn * by, my = -sn * bx + c * by;
    const px = looped ? rnd(0.18, 0.82) * w : w / 2 + rnd(-0.25, 0.25) * w;
    const py = looped ? rnd(0.3, 0.78) * h : h / 2 + rnd(-0.3, 0.3) * h;
    // a straight run in from off screen and out again, along the first and last heading (a whirl ends in its eye)
    const lead = looped ? Math.ceil((diag * 0.75) / CURL_DS) : 0, leadOut = plan.drain ? 0 : lead;
    const total = lead + n + 1 + leadOut;
    const X = new Float32Array(total), Y = new Float32Array(total), K = new Float32Array(total);
    const put = (i, lx, ly, k) => {
      X[i] = px + c * (lx - mx) - sn * (ly - my);
      Y[i] = py + sn * (lx - mx) + c * (ly - my);
      K[i] = k;
    };
    for (let i = 0; i < lead; i++) put(i, -(lead - i) * CURL_DS, 0, 0);
    for (let i = 0; i <= n; i++) put(lead + i, fx[i], fy[i], fk[i]);
    for (let i = 1; i <= leadOut; i++) put(lead + n + i, fx[n] + Math.cos(thEnd) * i * CURL_DS, fy[n] + Math.sin(thEnd) * i * CURL_DS, 0);
    // unit normals for the braiding strands
    const NX = new Float32Array(total), NY = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      const a = Math.max(0, i - 1), b = Math.min(total - 1, i + 1);
      const tx = X[b] - X[a], ty = Y[b] - Y[a], l = Math.hypot(tx, ty) || 1;
      NX[i] = -ty / l; NY[i] = tx / l;
    }
    const glints = [];
    for (let i = lead; i < total - leadOut; i += Math.round(rnd(20, 45))) {
      glints.push({ i, ph: Math.random() * TAU, off: rnd(-7, 7), r: rnd(0.6, 1.5) });
    }
    const fishOn = cfg.curlFish && ['flow', 'fish', 'school'].includes(cfg.traceType);
    const riders = [];
    if (fishOn) {
      const m = Math.round(rnd(3, 7));
      let lag = rnd(18, 40);
      for (let k = 0; k < m; k++) {
        riders.push({ lag, off: rnd(-10, 10), len: rnd(11, 17), ph: Math.random() * TAU, sw: rnd(0.8, 1.2) });
        lag += rnd(16, 38);
      }
    }
    const tail = looped ? Math.min(2600, plan.len + 320) : 760;
    return {
      X, Y, K, NX, NY, total, lead, head: 0, tail: Math.round(tail / CURL_DS), glints, riders,
      sp: rnd(240, 340), seed: Math.random() * 100, ph: Math.random() * TAU,
    };
  }
  function resetCurls() {
    curlList = [];
    if (cfg.curls && !reduceMotion && w) curlList.push(newCurl());
  }
  function strokeCurlStrand(g, hi, lo, offA, offPh, time, widthMul, alphaMul) {
    // one strand from the head (index hi) back to lo, in groups so it can fade along its length
    const GROUP = 8, span = hi - lo;
    if (span < 2) return;
    const off = (i) => offA ? offA * Math.sin(i * CURL_DS / 52 + offPh + time * 0.7) : 0;
    let i = hi;
    let o = off(i), x0 = g.X[i] + g.NX[i] * o, y0 = g.Y[i] + g.NY[i] * o;
    while (i > lo) {
      const end = Math.max(lo, i - GROUP);
      const f = (end + (i - end) / 2 - lo) / span;         // 1 at the head, 0 at the tail end
      sctx.beginPath();
      sctx.moveTo(x0, y0);
      for (let j = i - 1; j >= end; j--) {
        o = off(j);
        x0 = g.X[j] + g.NX[j] * o; y0 = g.Y[j] + g.NY[j] * o;
        sctx.lineTo(x0, y0);
      }
      const mid = (i + end) >> 1;
      const light = 0.5 + 0.7 * lightAt(g.X[mid], g.Y[mid]);
      const pulse = 0.78 + 0.22 * Math.sin(mid * CURL_DS / 70 - time * 2.6 + g.ph);   // light running down the line
      const ease = f * f * (3 - 2 * f);
      sctx.strokeStyle = `rgba(${f > 0.9 ? LIGHT : MID}, ${Math.min(1, 0.6 * alphaMul * ease * light * pulse).toFixed(3)})`;
      sctx.lineWidth = (0.45 + 1.9 * ease) * widthMul;
      sctx.stroke();
      i = end;
    }
  }
  function drawCurl(dt, time) {
    if (!cfg.curls || reduceMotion) { curlList = []; return; }
    const want = Math.max(1, Math.min(5, Math.round(cfg.curlCount || 1)));
    if (curlList.length < want && Math.random() < dt * 0.22 * (curlList.length ? 1 : 2)) curlList.push(newCurl());
    sctx.lineCap = 'round';
    sctx.lineJoin = 'round';
    const speed = Math.max(0.4, cfg.currentSpeed), G = boostGlow();
    for (let q = curlList.length - 1; q >= 0; q--) {
      const g = curlList[q];
      // slower in tight turns, quicker on the straights, and it rushes in from off screen
      const k = Math.abs(g.K[Math.min(g.total - 1, Math.floor(g.head))]);
      const rush = g.head < g.lead * 0.8 ? 1.9 : 1;
      g.head += g.sp * speed * rush * boostSpeed() * (0.6 + 0.4 / (1 + k * 45)) * dt / CURL_DS;
      if (g.head - g.tail >= g.total - 1) { curlList.splice(q, 1); continue; }
      const hi = Math.min(g.total - 1, Math.floor(g.head)), lo = Math.max(0, Math.floor(g.head) - g.tail);
      if (hi <= lo) continue;
      const fl = g.tail;
      // soft glow under the front third of the line
      const gLo = Math.max(lo, hi - Math.round(fl * 0.3));
      if (hi - gLo > 2) {
        sctx.beginPath();
        sctx.moveTo(g.X[hi], g.Y[hi]);
        for (let j = hi - 1; j >= gLo; j -= 2) sctx.lineTo(g.X[j], g.Y[j]);
        sctx.strokeStyle = `rgba(${MID}, ${Math.min(0.5, 0.085 * G * (0.5 + lightAt(g.X[hi], g.Y[hi]))).toFixed(3)})`;
        sctx.lineWidth = 9 + 5 * (G - 1);
        sctx.stroke();
      }
      // the main line and two fine strands braiding around it (the strands lag a little behind the head)
      const loFull = Math.floor(g.head) - fl;
      strokeCurlStrand(g, hi, Math.max(0, loFull), 0, 0, time, 1, G);
      const lag = 10;
      strokeCurlStrand(g, Math.max(0, hi - lag), Math.max(0, loFull + lag), 5.5, g.seed, time, 0.45, 0.55 * G);
      strokeCurlStrand(g, Math.max(0, hi - lag * 2), Math.max(0, loFull + lag * 2), 4, g.seed + 2.3, time, 0.35, 0.45 * G);
      // glints along the line
      for (const s of g.glints) {
        if (s.i > hi || s.i < lo) continue;
        const f = (s.i - lo) / Math.max(1, hi - lo);
        const tw = 0.5 + 0.5 * Math.sin(time * 3.1 + s.ph);
        const x = g.X[s.i] + g.NX[s.i] * s.off, y = g.Y[s.i] + g.NY[s.i] * s.off;
        sctx.fillStyle = `rgba(${LIGHT}, ${(0.55 * f * tw * (0.4 + 0.8 * lightAt(x, y))).toFixed(3)})`;
        sctx.beginPath();
        sctx.arc(x, y, s.r, 0, TAU);
        sctx.fill();
      }
      // small fish riding the current just behind the head
      for (const r of g.riders) {
        const at = g.head - r.lag / CURL_DS;
        if (at < 1 || at > g.total - 2) continue;
        const i = Math.floor(at);
        const wob = r.off + Math.sin(time * 1.7 * r.sw + r.ph) * 2.5;
        const x = g.X[i] + g.NX[i] * wob, y = g.Y[i] + g.NY[i] * wob;
        if (x < -30 || y < -30 || x > w + 30 || y > h + 30) continue;
        const ang = Math.atan2(g.Y[i + 1] - g.Y[i - 1], g.X[i + 1] - g.X[i - 1]);
        drawFish(x, y, ang, r.len * cfg.traceSize, time * 13 * r.sw + r.ph, lightAt(x, y), 0.85, null, 0.9);
      }
    }
  }

  // ---------- Traces: things that move through the water (fish by default), drawn on the specks canvas ----------
  // Types: 'fish' (schools + a few big fish), 'school', 'bigfish', 'bubbles', 'plankton', 'jellyfish', 'off'
  let movers = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const FISH_A = () => hexArr(cfg.fishColor);
  // a mover enters from the left or right edge and swims across with a gently wandering heading
  function edgeStart(m, margin) {
    const fromLeft = Math.random() < 0.5;
    m.x = fromLeft ? -margin : w + margin;
    m.y = h * rnd(0.22, 0.9);
    m.heading = (fromLeft ? 0 : Math.PI) + rnd(-0.3, 0.3);
  }
  function newSchool() {
    const n = Math.max(4, Math.round(rnd(10, 18) * Math.min(1.6, cfg.traceAmount)));
    const s = { kind: 'school', x: 0, y: 0, heading: 0, turn: rnd(0, 100), speed: rnd(38, 60), fish: [] };
    edgeStart(s, 160);
    for (let i = 0; i < n; i++) {
      const f = { ox: rnd(-80, 80), oy: rnd(-38, 38), len: rnd(12, 19), ph: rnd(0, TAU), trail: [] };
      f.x = s.x + f.ox; f.y = s.y + f.oy; f.vx = Math.cos(s.heading) * s.speed; f.vy = 0;
      s.fish.push(f);
    }
    return s;
  }
  function newBigFish() {
    const m = { kind: 'big', heading: 0, turn: rnd(0, 100), speed: rnd(16, 28), len: rnd(55, 95), ph: rnd(0, TAU), trail: [] };
    edgeStart(m, 140);
    m.y = h * rnd(0.3, 0.85);
    return m;
  }
  function newBubbleStream() {
    return { kind: 'stream', x: rnd(0.05, 0.95) * w, rate: rnd(1.5, 4), acc: 0, life: rnd(6, 16), age: 0, list: [] };
  }
  function newMote(anywhere) {
    const m = { kind: 'mote', x: rnd(0, w), y: anywhere ? rnd(0, h) : h + 10, z: rnd(0.4, 1), ph: rnd(0, TAU), trail: [] };
    return m;
  }
  function newJelly(anywhere) {
    return { kind: 'jelly', x: rnd(0.08, 0.92) * w, y: anywhere ? rnd(0.3, 1) * h : h + 80, r: rnd(14, 30), ph: rnd(0, TAU), sp: rnd(0.6, 1.1), trail: [] };
  }
  function makeTraces() {
    movers = [];
    const a = cfg.traceAmount, t = cfg.traceType;
    makeFlow();
    if (t === 'off' || a <= 0) return;
    if (t === 'fish' || t === 'school') for (let i = 0; i < Math.max(1, Math.round((t === 'school' ? 3 : 2) * a)); i++) movers.push(newSchool());
    if (t === 'fish' || t === 'bigfish') for (let i = 0; i < Math.max(1, Math.round((t === 'bigfish' ? 4 : 1.5) * a)); i++) movers.push(newBigFish());
    if (t === 'bubbles') for (let i = 0; i < Math.max(1, Math.round(5 * a)); i++) movers.push(newBubbleStream());
    if (t === 'plankton') for (let i = 0; i < Math.round(140 * a); i++) movers.push(newMote(true));
    if (t === 'jellyfish') for (let i = 0; i < Math.max(1, Math.round(5 * a)); i++) movers.push(newJelly(true));
    // start the swimmers somewhere along their way, not all at the edge
    movers.forEach((m) => {
      if (m.kind !== 'school' && m.kind !== 'big') return;
      const k = rnd(0.1, 0.9) * (w + 300);
      const dx = Math.cos(m.heading) * k, dy = Math.sin(m.heading) * k * 0.3;
      m.x += dx; m.y += dy;
      if (m.fish) m.fish.forEach((f) => { f.x += dx; f.y += dy; });
    });
  }
  // ---------- Fish flow: big schools that stream along the currents and circle a slow vortex ----------
  // Every fish is carried by flowAt() like a wind streak, so the schools bend into curving streams.
  // Depth z: near fish (z ~ 1) are big dark silhouettes, far ones small and pale in the haze.
  let flowFish = [], flowDebt = 0, sortTimer = 0, groupSeq = 0;
  const groups = new Map();
  const vortex = { x: 0, y: 0, R: 160, on: false };
  function moveVortex(time) {
    vortex.on = cfg.traceType === 'flow' && cfg.vortex > 0;
    if (!vortex.on) return;
    // around the whirlpool in the middle, a little wider than it
    const base = Math.min(w * 0.62, h * 1.3) * cfg.swirlSize;
    vortex.R = Math.max(140, base * 0.5 * 0.72) * (0.8 + 0.2 * cfg.vortex);
    vortex.x = cfg.pos.center.x * w + 10 * Math.sin(time * 0.031);
    vortex.y = cfg.pos.center.y * h + 8 * Math.sin(time * 0.023 + 1.3);
  }
  // the vortex pulls fish onto a ring and turns them around it (added to the water flow)
  function vortexFlow(x, y, out) {
    if (!vortex.on) return;
    const ex = x - vortex.x, ey = (y - vortex.y) * 1.25, r = Math.hypot(ex, ey) || 1;
    const q = r / vortex.R;
    if (q > 2.6) return;
    const reach = Math.exp(-Math.max(0, q - 1) * 1.6);
    const B = boostSpeed();
    const spin = 120 * cfg.vortex * Math.max(0.4, cfg.currentSpeed) * reach * B;
    const pull = -70 * (q - 1) * reach * B;
    out.x *= 1 - 0.8 * reach; out.y *= 1 - 0.8 * reach;           // inside the vortex the vortex wins
    out.x += (-ey / r) * spin + (ex / r) * pull;
    out.y += ((ex / r) * spin + (ey / r) * pull) * 0.8;
  }
  function spawnFlowGroup(anywhere, size) {
    const { dx, dy } = curVec();
    let x, y, inV = false;
    if (anywhere && !(vortex.on && Math.random() < 0.45)) { x = rnd(0, w); y = h * rnd(0.2, 0.95); }
    else if (vortex.on && (anywhere || Math.random() < 0.5)) {
      // join the vortex from its rim
      const a = rnd(0, TAU);
      inV = true;
      const rr = anywhere ? rnd(0.8, 1.2) : 1.6;
      x = vortex.x + Math.cos(a) * vortex.R * rr; y = vortex.y + Math.sin(a) * vortex.R * rr * 0.8;
    } else if (Math.abs(dx) >= Math.abs(dy)) { x = dx >= 0 ? -60 : w + 60; y = h * rnd(0.2, 0.95); }
    else { y = dy >= 0 ? -60 : h + 60; x = rnd(0, w); }
    const zc = rnd(0.25, 1);
    const spread = 30 + 50 * zc;
    const groupId = ++groupSeq;
    for (let i = 0; i < size; i++) {
      const z = num01(zc + rnd(-0.12, 0.12), 0.15, 1);
      flowFish.push({
        x: x + rnd(-spread, spread), y: y + rnd(-spread, spread) * 0.6, z, vx: 0, vy: 0, ang: Math.atan2(dy, dx),
        age: anywhere ? rnd(0, 6) : 0, life: inV ? rnd(40, 90) : rnd(16, 32), len: rnd(0.85, 1.15), ph: rnd(0, TAU),
        own: rnd(0.95, 1.05), stray: Math.random() < 0.06, sa: rnd(0, 100), trail: [], g: groupId, ox: rnd(-1, 1) * spread * 1.6, oy: rnd(-1, 1) * spread * 0.55,
      });
    }
  }
  function makeFlow() {
    flowFish = []; flowDebt = 0;
    if (cfg.traceType !== 'flow' || cfg.traceAmount <= 0) return;
    moveVortex(0);
    const total = Math.round(Math.min(w * h / 4500, 320) * cfg.traceAmount);
    while (flowFish.length < total) spawnFlowGroup(true, Math.round(rnd(14, 40)));
    flowFish.sort((a, b) => a.z - b.z);
  }
  const ffv = { x: 0, y: 0 };
  function drawFlow(dt, time) {
    if (!flowFish.length && !flowDebt) return;
    const sp = cfg.traceSpeed * (reduceMotion ? 0.25 : 1), sz = cfg.traceSize;
    const trailLen = Math.round(3 + 14 * cfg.traceTrail);
    const fc = FISH_A();
    const nearC = fc.map((v, i) => Math.round(v * 0.07 + DEEP_A[i] * 0.03));            // dark silhouette
    const farC = fc.map((v, i) => Math.round((v * 0.5 + MID_A[i] * 0.5) * 0.8));          // pale in the haze
    const k = Math.min(1, dt * 1.6);
    const fishGlow = Math.min(0.55, (boostGlow() - 1) * 0.4);   // a like makes the fish light up for a while
    drawVortexGlow();
    // where each school is and where it is going, so its fish keep together (cohesion + alignment)
    groups.clear();
    for (const f of flowFish) {
      let g = groups.get(f.g);
      if (!g) { g = { x: 0, y: 0, vx: 0, vy: 0, n: 0 }; groups.set(f.g, g); }
      g.x += f.x; g.y += f.y; g.vx += f.vx; g.vy += f.vy; g.n++;
    }
    groups.forEach((g) => { g.x /= g.n; g.y /= g.n; g.vx /= g.n; g.vy /= g.n; });
    for (let i = flowFish.length - 1; i >= 0; i--) {
      const f = flowFish[i];
      f.age += dt;
      flowAt(f.x, f.y, ffv);
      vortexFlow(f.x, f.y, ffv);
      // far fish move slower on screen (parallax); a few strays wander off on their own
      const par = 0.45 + 0.55 * f.z;
      let tx = ffv.x * par * f.own * sp, ty = ffv.y * par * f.own * sp;
      const base = 28 * sp * par;
      const hd = Math.hypot(tx, ty) || 1;
      tx += (tx / hd) * base; ty += (ty / hd) * base;
      const g = groups.get(f.g);
      if (g && g.n > 1 && !f.stray) {
        // each fish keeps its own place in the school, laid along the way the school swims
        const gs = Math.hypot(g.vx, g.vy) || 1, cx = g.vx / gs, cy = g.vy / gs;
        const px = g.x + f.ox * cx - f.oy * cy, py = g.y + f.ox * cy + f.oy * cx;
        tx = tx * 0.6 + g.vx * 0.4 + (px - f.x) * 0.5;
        ty = ty * 0.6 + g.vy * 0.4 + (py - f.y) * 0.5;
      }
      if (f.stray) {
        const a = Math.sin(time * 0.4 + f.sa) * 1.3;
        tx += Math.cos(f.ang + a) * 30 * sp; ty += Math.sin(f.ang + a) * 30 * sp;
      }
      f.vx += (tx - f.vx) * k; f.vy += (ty - f.vy) * k;
      f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.vx * f.vx + f.vy * f.vy > 4) {
        let d = Math.atan2(f.vy, f.vx) - f.ang;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        f.ang += d * Math.min(1, dt * 6);
      }
      const gone = f.x < -140 || f.x > w + 140 || f.y < -140 || f.y > h + 140 || f.age > f.life + 2;
      if (gone) { flowFish.splice(i, 1); flowDebt++; continue; }
      const fade = Math.min(1, f.age / 1.5) * Math.max(0, Math.min(1, (f.life + 2 - f.age) / 2));
      const zz = f.z;
      let c = farC.map((v, j) => Math.round(v + (nearC[j] - v) * zz));
      if (fishGlow > 0) c = c.map((v, j) => Math.round(v + (MID_A[j] - v) * fishGlow));
      const alpha = (0.45 + 0.5 * zz) * fade;
      if (cfg.traceTrail > 0) {
        pushTrail(f, trailLen);
        strokeTrail(f.trail, 0.06 * cfg.traceTrail * fade * (0.5 + lightAt(f.x, f.y)), 0.8 + zz);
      }
      drawFish(f.x, f.y, f.ang, (12 + 22 * zz) * f.len * sz, swimT * (7 + 5 * f.own) + f.ph, fishGlow * 1.6, alpha, c, 0.62);
    }
    // swimmers that left come back as a new group upstream (or into the vortex)
    if (flowDebt >= 14) {
      const n = Math.round(rnd(14, Math.min(40, flowDebt)));
      flowDebt -= n;
      spawnFlowGroup(false, n);
    }
    sortTimer += dt;
    if (sortTimer > 1.5) { sortTimer = 0; flowFish.sort((a, b) => a.z - b.z); }
  }

  // gently wandering heading that keeps a swimmer away from the surface and the bottom
  function steer(m, dt, time) {
    m.heading += (Math.sin(time * 0.23 + m.turn) * 0.5 + Math.sin(time * 0.61 + m.turn * 2.1) * 0.25) * dt * 0.5;
    const top = cfg.surfaceHeight * h * 1.3, bot = h * 0.94;
    const dir = Math.cos(m.heading) >= 0 ? 1 : -1;
    if (m.y < top) m.heading += 0.35 * dt * dir;
    if (m.y > bot) m.heading -= 0.35 * dt * dir;
    // never swim straight up or down
    const c = Math.cos(m.heading);
    if (Math.abs(c) < 0.6) m.heading += (c >= 0 ? -1 : 1) * Math.sign(Math.sin(m.heading)) * 0.6 * dt;
  }
  function pushTrail(o, len) {
    o.trail.push(o.x, o.y);
    while (o.trail.length > len * 2) o.trail.splice(0, 2);
  }
  function strokeTrail(tr, alpha, width) {
    if (tr.length < 6 || alpha <= 0.003) return;
    const n = tr.length / 2;
    const parts = 3;
    for (let p = 0; p < parts; p++) {
      const a0 = Math.floor(p * (n - 1) / parts), a1 = Math.floor((p + 1) * (n - 1) / parts);
      sctx.beginPath();
      sctx.moveTo(tr[a0 * 2], tr[a0 * 2 + 1]);
      for (let i = a0 + 1; i <= a1; i++) sctx.lineTo(tr[i * 2], tr[i * 2 + 1]);
      sctx.strokeStyle = `rgba(${MID}, ${(alpha * (p + 1) / parts).toFixed(3)})`;
      sctx.lineWidth = width * (0.4 + 0.6 * (p + 1) / parts);
      sctx.stroke();
    }
  }
  // a fish seen from the side: body, tail that beats, small fin; lit by the light above
  function drawFish(x, y, ang, len, beat, light, alpha, rgb, slim) {
    const fa = FISH_A();
    const k = 0.3 + 0.7 * light;
    const c = rgb || fa.map((v) => Math.round(v * k));
    sctx.save();
    sctx.translate(x, y);
    sctx.rotate(ang);
    if (Math.cos(ang) < 0) sctx.scale(1, -1);       // keep the back on top
    const bw = len * 0.17 * (slim || 1), tail = Math.sin(beat) * len * 0.09;
    sctx.beginPath();
    sctx.moveTo(len * 0.5, 0);
    sctx.bezierCurveTo(len * 0.34, -bw * 1.25, -len * 0.08, -bw * 1.1, -len * 0.3, tail * 0.4 - bw * 0.25);
    sctx.lineTo(-len * 0.52, tail - len * 0.17);
    sctx.lineTo(-len * 0.43, tail * 0.7);
    sctx.lineTo(-len * 0.52, tail + len * 0.15);
    sctx.lineTo(-len * 0.3, tail * 0.4 + bw * 0.25);
    sctx.bezierCurveTo(-len * 0.08, bw * 1.05, len * 0.34, bw * 1.1, len * 0.5, 0);
    sctx.fillStyle = `rgba(${c.join(', ')}, ${alpha.toFixed(3)})`;
    sctx.fill();
    if (light <= 0) { sctx.restore(); return; }
    // a thin lit line along the back
    sctx.beginPath();
    sctx.moveTo(len * 0.42, -bw * 0.55);
    sctx.quadraticCurveTo(len * 0.1, -bw * 1.05, -len * 0.26, -bw * 0.3);
    sctx.strokeStyle = `rgba(${LIGHT}, ${(alpha * 0.45 * light).toFixed(3)})`;
    sctx.lineWidth = Math.max(0.6, len * 0.025);
    sctx.stroke();
    sctx.restore();
  }
  // ---------- Like fish: a fish darts out of the like, swims away from it and fades into the water ----------
  // Smooth on purpose: speed and turning are soft curves (a quick dart easing into a cruise; one soft curl
  // at the start, then a slow wander), so the path never kinks.
  const sstep = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  function drawLikeFish(dt) {
    if (!likeFish.length) return;
    const glow = Math.max(0, +cfg.likeFishGlow || 0), fa = FISH_A(), G = boostGlow();
    sctx.save();
    sctx.lineCap = 'round';
    for (let i = likeFish.length - 1; i >= 0; i--) {
      const f = likeFish[i];
      f.age += dt;
      const t = f.age;
      if (t < 0) continue;                                  // fish of one like start a moment apart
      const v = t < f.burst ? f.v0 + (f.peak - f.v0) * sstep(t / f.burst)
        : f.cruise + (f.peak - f.cruise) * Math.exp(-(t - f.burst) / 0.55);
      const curl = t < f.curlT ? Math.sin(Math.PI * t / f.curlT) ** 2 * f.curl : 0;
      const wander = f.wa * Math.sin(t * f.wf + f.wp) * sstep((t - 0.4) / 1.2);
      f.ang += (curl + wander) * dt;
      // swims more sideways than up or down (eased in, no sudden turn)
      const c = Math.cos(f.ang), need = sstep((0.6 - Math.abs(c)) / 0.35);
      if (need > 0) f.ang += (c >= 0 ? -1 : 1) * Math.sign(Math.sin(f.ang)) * 1.4 * need * dt;
      flowAt(f.x, f.y, fv);
      f.x += (Math.cos(f.ang) * v + fv.x * 0.3) * dt;
      f.y += (Math.sin(f.ang) * v + fv.y * 0.3) * dt;
      f.beat += dt * (5 + v / 15);
      const out = f.x < -90 || f.x > w + 90 || f.y < -90 || f.y > h + 90;
      if (t > f.life || out) { likeFish.splice(i, 1); continue; }
      const fade = sstep(t / 0.18) * sstep((f.life - t) / 1.3);
      const len = f.len * (0.7 + 0.3 * sstep(t / 0.35));
      const l = lightAt(f.x, f.y), k = 0.35 + 0.65 * l, mix = Math.min(1, glow * 0.55);
      const rgb = fa.map((q, j) => Math.round(q * k + (LIGHT_A[j] - q * k) * mix));
      f.trail.push(f.x, f.y);
      while (f.trail.length > 36) f.trail.splice(0, 2);
      strokeTrail(f.trail, (0.1 + 0.12 * glow) * fade, 1 + len * 0.03);
      if (glow > 0) {
        const hr = len * 0.95, a = Math.min(0.5, 0.16 * glow * G) * fade;
        sctx.save();
        sctx.globalCompositeOperation = 'lighter';
        const gr = sctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, hr);
        gr.addColorStop(0, `rgba(${LIGHT}, ${a.toFixed(3)})`);
        gr.addColorStop(0.45, `rgba(${MID}, ${(a * 0.45).toFixed(3)})`);
        gr.addColorStop(1, `rgba(${MID}, 0)`);
        sctx.fillStyle = gr;
        sctx.fillRect(f.x - hr, f.y - hr, hr * 2, hr * 2);
        sctx.restore();
      }
      drawFish(f.x, f.y, f.ang, len, f.beat, 0.5 + 0.6 * glow, 0.92 * fade, rgb, 0.7);
    }
    sctx.restore();
  }
  function drawTraces(dt, time) {
    const sp = cfg.traceSpeed * (reduceMotion ? 0.25 : 1), sz = cfg.traceSize;
    const trailLen = Math.round(4 + 22 * cfg.traceTrail);
    sctx.lineCap = 'round';
    moveVortex(time);
    drawFlow(dt, time);
    for (let mi = movers.length - 1; mi >= 0; mi--) {
      const m = movers[mi];
      if (m.kind === 'school') {
        steer(m, dt * sp, time);
        flowAt(m.x, m.y, fv);                                     // the current carries the school along
        m.x += (Math.cos(m.heading) * m.speed * sp + fv.x * 0.35) * dt;
        m.y += (Math.sin(m.heading) * m.speed * sp * 0.6 + fv.y * 0.35) * dt;
        const ch = Math.cos(m.heading), shh = Math.sin(m.heading);
        let out = true;
        for (const f of m.fish) {
          // each fish swims toward its place in the school, with a little wobble of its own
          const wob = Math.sin(time * 1.7 + f.ph) * 8;
          const tx = m.x + f.ox * ch - (f.oy + wob) * shh, ty = m.y + f.ox * shh + (f.oy + wob) * ch;
          f.vx += ((tx - f.x) * 1.6 - f.vx * 0.9) * dt * Math.max(0.4, sp);
          f.vy += ((ty - f.y) * 1.6 - f.vy * 0.9) * dt * Math.max(0.4, sp);
          f.vx += ch * m.speed * sp * dt * 0.9; f.vy += shh * m.speed * sp * dt * 0.5;
          f.x += f.vx * dt; f.y += f.vy * dt;
          pushTrail(f, trailLen);
          if (f.x > -120 && f.x < w + 120) out = false;
          const l = lightAt(f.x, f.y);
          strokeTrail(f.trail, 0.1 * cfg.traceTrail * (0.4 + l), 1);
          drawFish(f.x, f.y, Math.atan2(f.vy, f.vx), f.len * sz, time * 11 + f.ph, l, 0.5 + 0.4 * l);
        }
        if (out && (m.x < -260 || m.x > w + 260)) movers[mi] = newSchool();
      } else if (m.kind === 'big') {
        steer(m, dt * sp * 0.6, time);
        flowAt(m.x, m.y, fv);
        m.x += (Math.cos(m.heading) * m.speed * sp + fv.x * 0.2) * dt;
        m.y += (Math.sin(m.heading) * m.speed * sp * 0.5 + fv.y * 0.2) * dt;
        pushTrail(m, trailLen * 2);
        const l = lightAt(m.x, m.y);
        strokeTrail(m.trail, 0.1 * cfg.traceTrail * (0.4 + l), 2.2 * sz);
        drawFish(m.x, m.y, m.heading + Math.sin(time * 0.9 + m.ph) * 0.05, m.len * sz, time * 3.2 + m.ph, l * 0.8, 0.42 + 0.35 * l);
        if (m.x < -220 || m.x > w + 220) movers[mi] = newBigFish();
      } else if (m.kind === 'stream') {
        m.age += dt;
        m.acc += dt * m.rate * sp * (m.age < m.life ? 1 : 0);
        while (m.acc >= 1) {
          m.acc -= 1;
          m.list.push({ x: m.x + rnd(-6, 6), y: h + 8, r: rnd(1.2, 3.6) * sz, ph: rnd(0, TAU), vy: rnd(40, 70) });
        }
        const top = cfg.surfaceHeight * h * 0.75;
        for (let i = m.list.length - 1; i >= 0; i--) {
          const b = m.list[i];
          b.vy = Math.min(b.vy + 30 * dt, 150);
          b.y -= b.vy * sp * dt;
          flowAt(b.x, b.y, fv);
          b.x += (Math.sin(time * 3 + b.ph) * 14 + fv.x * 0.3) * dt;
          if (b.y < top) { m.list.splice(i, 1); continue; }
          const l = 0.3 + 0.7 * lightAt(b.x, b.y);
          const stretch = 1 + cfg.traceTrail * 0.6;
          sctx.beginPath();
          sctx.ellipse(b.x, b.y, b.r, b.r * stretch, 0, 0, TAU);
          sctx.fillStyle = `rgba(${LIGHT}, ${(0.08 * l).toFixed(3)})`;
          sctx.fill();
          sctx.strokeStyle = `rgba(${LIGHT}, ${(0.62 * l).toFixed(3)})`;
          sctx.lineWidth = 1.1;
          sctx.stroke();
        }
        if (m.age > m.life && !m.list.length) movers[mi] = newBubbleStream();
      } else if (m.kind === 'mote') {
        // plankton drift on slow swirling currents and leave short glowing traces
        flowAt(m.x, m.y, fv);
        m.x += (fv.x * 0.6 + Math.sin(time * 0.7 + m.ph) * 6) * sp * dt * m.z;
        m.y += (fv.y * 0.6 + Math.cos(time * 0.5 + m.ph) * 5 - 3) * sp * dt * m.z;
        pushTrail(m, trailLen);
        if (m.x < -20 || m.x > w + 20 || m.y < -20 || m.y > h + 20) { movers[mi] = newMote(true); continue; }
        const l = lightAt(m.x, m.y);
        const tw = 0.6 + 0.4 * Math.sin(time * 2 + m.ph);
        strokeTrail(m.trail, (0.12 + 0.3 * l) * cfg.traceTrail * m.z, 1.2 * sz);
        sctx.fillStyle = `rgba(${LIGHT}, ${((0.3 + 0.6 * l) * tw * m.z).toFixed(3)})`;
        sctx.fillRect(m.x - sz * 1.2, m.y - sz * 1.2, 2.4 * sz, 2.4 * sz);
      } else if (m.kind === 'jelly') {
        // a pulsing bell that rises in little pushes, tentacles trailing below
        const pulse = Math.sin(time * 1.6 * m.sp + m.ph);
        m.y -= (8 + Math.max(0, pulse) * 26) * sp * dt;
        m.x += Math.sin(time * 0.3 + m.ph) * 6 * sp * dt;
        if (m.y < cfg.surfaceHeight * h * 0.9) { movers[mi] = newJelly(false); continue; }
        pushTrail(m, trailLen);
        const r = m.r * sz, l = 0.35 + 0.65 * lightAt(m.x, m.y);
        const bx = r * (1 - pulse * 0.12), by = r * (0.75 + pulse * 0.1);
        for (let k = -2; k <= 2; k++) {
          sctx.beginPath();
          const n = m.trail.length / 2;
          for (let i = n - 1, j = 0; i >= 0; i--, j++) {
            const yy = m.y + j * r * 0.16 * (0.6 + cfg.traceTrail * 0.4);
            const xx = m.x + k * bx * 0.3 + Math.sin(j * 0.5 - time * 2.4 + k) * j * 0.35;
            if (j === 0) sctx.moveTo(xx, yy); else sctx.lineTo(xx, yy);
          }
          sctx.strokeStyle = `rgba(${MID}, ${(0.16 * l).toFixed(3)})`;
          sctx.lineWidth = 0.9;
          sctx.stroke();
        }
        const g = sctx.createRadialGradient(m.x, m.y - by * 0.3, 1, m.x, m.y, bx * 1.2);
        g.addColorStop(0, `rgba(${LIGHT}, ${(0.32 * l).toFixed(3)})`);
        g.addColorStop(1, `rgba(${MID}, ${(0.06 * l).toFixed(3)})`);
        sctx.beginPath();
        sctx.ellipse(m.x, m.y, bx, by, 0, Math.PI, TAU);
        sctx.quadraticCurveTo(m.x, m.y + by * 0.25, m.x - bx, m.y);
        sctx.fillStyle = g;
        sctx.fill();
        sctx.strokeStyle = `rgba(${LIGHT}, ${(0.3 * l).toFixed(3)})`;
        sctx.lineWidth = 1;
        sctx.stroke();
      }
    }
  }

  // ---------- Size and drawing ----------
  let scale = 0.5;
  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    scale = num01(cfg.sharpness, 0.25, 1) * dpr;
    specksCv.width = w; specksCv.height = h;
    makeSpecks();
    makeTraces();
    makeEddies();
    makeCurrents();
    if (gl) {
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    } else {
      drawFallback();
    }
  }

  const seed = Math.random() * 40;
  let lastT = 0, rayT = 0, time = 0;
  window.addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  document.addEventListener('pointerdown', (e) => { mouse.downX = e.clientX; mouse.downY = e.clientY; mouse.downT = performance.now(); }, true);

  function draw(t) {
    requestAnimationFrame(draw);
    // nothing is drawn in a hidden tab or while a video (or anything else) is fullscreen
    if (document.hidden || off || document.fullscreenElement) { lastT = t; return; }
    if (lastT && +cfg.fps > 0 && t - lastT < 1000 / cfg.fps - 2) return;   // frame rate setting (0 = Auto)
    const dt = Math.min(0.1, lastT ? (t - lastT) / 1000 : 0.016);
    lastT = t;
    const slow = reduceMotion ? 0.15 : 1;
    time += dt * slow;
    rayT += dt * slow * cfg.raySway;
    if (gl) {
      const f3 = (a) => a.map((v) => v / 255);
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform1f(U.uRayT, rayT + seed);
      gl.uniform1f(U.uSurf, cfg.surfaceHeight);
      gl.uniform1f(U.uLightX, cfg.lightX);
      gl.uniform1f(U.uRays, cfg.rayCount);
      gl.uniform1f(U.uRayInt, cfg.rayIntensity);
      gl.uniform1f(U.uHaze, cfg.haze);
      gl.uniform1f(U.uDepth, cfg.darkness / cfg.rayDepth);
      gl.uniform1f(U.uTilt, Math.tan(cfg.rayAngle * Math.PI / 180));
      gl.uniform1f(U.uGrain, cfg.grain);
      gl.uniform1f(U.uSeed, seed + (cfg.grain ? (time * 7) % 13 : 0));
      gl.uniform3fv(U.uDeep, f3(DEEP_A));
      gl.uniform3fv(U.uMid, f3(MID_A));
      gl.uniform3fv(U.uLight, f3(LIGHT_A));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    drawSpecks(dt, time);
  }

  // </water:scene>

  // ======================================================================
  // The big wind swirl in the middle (the shortcut lights circle it)
  // ======================================================================
  function initLikeEffect() {
    const css2 = document.createElement('style');
    css2.textContent = `
      #nt-galaxy {
        position: fixed; transform: translate(-50%, -50%); z-index: 1; pointer-events: none;
      }
      html.nt-fx-off #nt-galaxy { display: none !important; }
    `;
    document.head.appendChild(css2);

    const sCanvas = document.createElement('canvas');
    sCanvas.id = 'nt-galaxy';
    document.body.appendChild(sCanvas);
    const g = sCanvas.getContext('2d');
    let SSIZE = 600, sd = 1;

    const swirlKey = 'center';
    function sizeGalaxy() {
      const pos = cfg.pos[swirlKey];
      sCanvas.style.left = (pos.x * 100) + '%';
      sCanvas.style.top = (pos.y * 100) + '%';
      const base = Math.min(window.innerWidth * 0.62, window.innerHeight * 1.3);
      SSIZE = Math.round(Math.max(320, Math.min(1800, base * cfg.swirlSize)));
      sCanvas.style.width = SSIZE + 'px';
      sCanvas.style.height = SSIZE + 'px';
      sd = Math.min(window.devicePixelRatio || 1, 2, 2400 / SSIZE);
      sCanvas.width = SSIZE * sd;
      sCanvas.height = SSIZE * sd;
      g.setTransform(sd, 0, 0, sd, 0, 0);
    }
    sizeGalaxy();
    window.addEventListener('resize', sizeGalaxy);

    // Streams circle the centre, slowly spiralling in, and start again at the rim when they reach it
    function makeStreams(seed, n) {
      const rnd = rng(seed);
      const out = [];
      for (let i = 0; i < n; i++) {
        const r = 0.12 + rnd() * 0.88;
        out.push({
          r, th: rnd() * TAU, sp: 0.8 + rnd() * 0.45, len: 0.35 + rnd() * 0.8,
          col: r < 0.35 ? (rnd() < 0.7 ? 2 : 1) : (rnd() < 0.62 ? 1 : (rnd() < 0.55 ? 2 : 0)),   // 0 sky, 1 wind, 2 moonlight
          a: 0.25 + rnd() * 0.5, wisp: rnd() < 0.05,
        });
      }
      return out;
    }
    let streams = [];
    function buildBase() { streams = makeStreams(777, Math.round(cfg.fullness)); }
    buildBase();

    let EYE = null;
    function makeEye() {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const q = c.getContext('2d');
      const gr = q.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,0.95)');
      gr.addColorStop(0.15, `rgba(${LIGHT},0.75)`);
      gr.addColorStop(0.45, `rgba(${MID},0.22)`);
      gr.addColorStop(1, `rgba(${MID},0)`);
      q.fillStyle = gr;
      q.fillRect(0, 0, 128, 128);
      EYE = c;
    }
    makeEye();

    // ----- Collection styles: what the likes build -----
    // 'swirl' (the wind swirl above, the default), or a black hole, a solar system or a spiral galaxy.
    // On the new tab there are no likes: "Fullness" decides how much there is (one group per 20).
    function styleNow() {
      const s = cfg.collectStyle;
      return s === 'blackhole' || s === 'solar' || s === 'galaxy' ? s : 'swirl';
    }
    const mixStr = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(', ');
    const dimRgb = (rgb, k) => rgb.split(',').map((v) => Math.round(parseFloat(v) * k)).join(', ');
    // colours from the night palette: 0 bright moonlight-white, 1 moonlight, 2 wind, 3 night sky
    const SCOLS = () => [mixStr(LIGHT_A, [255, 255, 255], 0.6), LIGHT, MID, mixStr(DEEP_A, MID_A, 0.35)];
    const fOf = (gp) => (gp.dying ? Math.max(0, gp.dying) : 1);
    function rects(cols, sets, alpha) {
      for (let col = 0; col < sets.length; col++) {
        const arr = sets[col];
        if (!arr.length) continue;
        g.fillStyle = 'rgba(' + cols[col] + ',' + alpha + ')';
        g.beginPath();
        for (let i = 0; i < arr.length; i += 3) g.rect(arr[i], arr[i + 1], arr[i + 2], arr[i + 2]);
        g.fill();
      }
    }

    // Black hole: every like adds a ring of glowing grains to the accretion disc
    function bhGrains(gp) {
      if (gp.bh) return gp.bh;
      const rnd = rng(gp.index * 7919 + 4242);
      const out = [];
      for (let i = 0; i < 80; i++) {
        const r = 0.3 + Math.pow(rnd(), 1.3) * 0.72;
        const q = rnd();
        const col = r < 0.45 ? (q < 0.65 ? 0 : 1) : (r < 0.7 ? (q < 0.25 ? 0 : (q < 0.6 ? 1 : 2)) : (q < 0.55 ? 2 : 3));
        out.push({ r, a: rnd() * TAU, s: 0.8 + rnd() * 1.4, col, big: rnd() < 0.03 });
      }
      return (gp.bh = out);
    }
    function drawBlackHole(o) {
      const { R, t, pulse: pl, n, sc } = o;
      const C = SCOLS();
      const rh = R * (0.2 + 0.05 * Math.min(1, n / 40));      // the event horizon grows a little
      const flatD = Math.max(0.12, 0.24 + (o.flat - 0.45) * 0.3);
      const glowA = Math.min(1, Math.min(1, 0.4 + n * 0.04) + pl * 0.6);
      g.save();
      g.rotate(o.rot * 0.6);
      g.globalCompositeOperation = 'lighter';
      // faint jets along the axis
      for (const dir of [-1, 1]) {
        const jl = R * 0.85;
        const jg = g.createLinearGradient(0, 0, 0, dir * jl);
        jg.addColorStop(0, 'rgba(' + MID + ',' + 0.16 * glowA + ')');
        jg.addColorStop(0.4, 'rgba(' + DEEP + ',' + 0.08 * glowA + ')');
        jg.addColorStop(1, 'rgba(' + DEEP + ',0)');
        g.fillStyle = jg;
        for (const wd of [0.12, 0.3]) {
          g.beginPath();
          g.moveTo(-rh * wd * 0.5, 0); g.lineTo(rh * wd * 0.5, 0);
          g.lineTo(rh * wd * 1.6, dir * jl); g.lineTo(-rh * wd * 1.6, dir * jl);
          g.fill();
        }
      }
      // the glow of the whole disc
      g.save();
      g.scale(1, flatD);
      const dg = g.createRadialGradient(0, 0, rh * 0.9, 0, 0, R * 1.08);
      dg.addColorStop(0, 'rgba(' + C[0] + ',' + 0.75 * glowA + ')');
      dg.addColorStop(0.22, 'rgba(' + LIGHT + ',' + 0.45 * glowA + ')');
      dg.addColorStop(0.55, 'rgba(' + MID + ',' + 0.2 * glowA + ')');
      dg.addColorStop(1, 'rgba(' + DEEP + ',0)');
      g.fillStyle = dg;
      g.beginPath(); g.arc(0, 0, R * 1.08, 0, TAU); g.fill();
      g.restore();
      // grains: inner ones orbit faster, the side coming toward you shines brighter
      const mk = () => C.map(() => [[], [], []]);
      const back = mk(), front = mk();
      const bigs = [];
      for (const gp of o.groups) {
        const f = fOf(gp);
        if (f <= 0.001) continue;
        const fl = gp.fresh || 0;
        for (const gr of bhGrains(gp)) {
          const a = gr.a + t * 0.32 * Math.pow(gr.r, -1.5);
          const ca = Math.cos(a), sa = Math.sin(a);
          const x = ca * gr.r * R, y = sa * gr.r * R * flatD;
          const beam = 0.55 + 0.45 * ca;
          const lvl = beam > 0.75 ? 2 : (beam > 0.4 ? 1 : 0);
          const d = gr.s * sc * (0.4 + 0.6 * f) * (1 + fl);
          (sa < 0 ? back : front)[gr.col][lvl].push(x - d / 2, y - d / 2, d);
          if (gr.big && f > 0.5) bigs.push(x, y, sa < 0);
        }
      }
      const LV = [0.35, 0.65, 1];
      const grains = (set) => {
        for (let l = 0; l < 3; l++) rects(C, set.map((s) => s[l]), Math.min(1, LV[l] * (0.75 + pl * 0.6)));
      };
      const sparkle = (wantBack) => {
        for (let i = 0; i < bigs.length; i += 3) {
          if (bigs[i + 2] !== wantBack) continue;
          const tw = 0.6 + 0.4 * Math.sin(t * 3 + i);
          const sz = 7 * sc * tw;
          g.globalAlpha = tw;
          g.drawImage(o.eye, bigs[i] - sz, bigs[i + 1] - sz, sz * 2, sz * 2);
        }
        g.globalAlpha = 1;
      };
      const hotEdge = (from, to) => {
        g.lineWidth = rh * 0.16;
        g.strokeStyle = 'rgba(' + C[0] + ',' + 0.55 * glowA + ')';
        g.beginPath(); g.ellipse(0, 0, R * 0.31, R * 0.31 * flatD, 0, from, to); g.stroke();
        g.lineWidth = rh * 0.45;
        g.strokeStyle = 'rgba(' + LIGHT + ',' + 0.16 * glowA + ')';
        g.beginPath(); g.ellipse(0, 0, R * 0.33, R * 0.33 * flatD, 0, from, to); g.stroke();
      };
      grains(back);
      sparkle(true);
      hotEdge(Math.PI, TAU);
      // event horizon: pure black, it hides the back of the disc
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#000';
      g.beginPath(); g.arc(0, 0, rh, 0, TAU); g.fill();
      g.globalCompositeOperation = 'lighter';
      // the far side of the disc, bent over and under the hole by its gravity
      const lens = (ry, wd, a) => {
        g.lineWidth = wd;
        g.strokeStyle = 'rgba(' + LIGHT + ',' + a * glowA + ')';
        g.beginPath(); g.ellipse(0, 0, rh * 1.55, ry, 0, Math.PI, TAU); g.stroke();
        g.strokeStyle = 'rgba(' + MID + ',' + a * 0.55 * glowA + ')';
        g.beginPath(); g.ellipse(0, 0, rh * 1.45, ry * 0.85, 0, 0, Math.PI); g.stroke();
      };
      lens(rh * 1.4, rh * 0.22, 0.28);
      lens(rh * 1.3, rh * 0.08, 0.5);
      // photon ring
      const pr = g.createRadialGradient(0, 0, rh * 0.98, 0, 0, rh * 1.4);
      pr.addColorStop(0, 'rgba(' + C[0] + ',0)');
      pr.addColorStop(0.1, 'rgba(' + C[0] + ',' + 0.95 * glowA + ')');
      pr.addColorStop(0.35, 'rgba(' + LIGHT + ',' + 0.3 * glowA + ')');
      pr.addColorStop(1, 'rgba(' + MID + ',0)');
      g.fillStyle = pr;
      g.beginPath(); g.arc(0, 0, rh * 1.4, 0, TAU); g.arc(0, 0, rh * 0.98, 0, TAU, true); g.fill();
      hotEdge(0, Math.PI);
      grains(front);
      sparkle(false);
      g.restore();
    }

    // Solar system: the first likes become planets, the next ones moons, then an outer belt
    const PLANETS = 8, MOONS_PER = 2;
    const planetOrbit = (i) => 0.24 + 0.08 * i;
    const planetSpeed = (i) => 0.5 * Math.pow(planetOrbit(i) / 0.24, -1.5);
    function solarBody(gp) {
      if (gp.sol) return gp.sol;
      const i = gp.index, rnd = rng(i * 4271 + 99);
      let b;
      if (i < PLANETS) {
        b = { kind: 'planet', i, ang: rnd() * TAU, size: 3.2 + rnd() * 2.8 + (i === 4 || i === 5 ? 2.6 : 0),
              ci: i % 4, ring: i === 5 || rnd() < 0.2, band: rnd() < 0.5 };
      } else if (i < PLANETS * (1 + MOONS_PER)) {
        b = { kind: 'moon', host: (i - PLANETS) % PLANETS, k: Math.floor((i - PLANETS) / PLANETS),
              ang: rnd() * TAU, w: 1.2 + rnd() * 0.8, size: 1 + rnd() * 0.7 };
      } else {
        const gs = [];
        for (let k = 0; k < 26; k++) gs.push({ r: 0.88 + rnd() * 0.1, a: rnd() * TAU, s: 0.7 + rnd() * 1.1, col: Math.floor(rnd() * 4) });
        b = { kind: 'belt', gs };
      }
      return (gp.sol = b);
    }
    function drawSolar(o) {
      const { R, t, pulse: pl, n, sc, rot: tilt, flat } = o;
      const C = SCOLS();
      const PC = [C[1], C[2], C[3], C[0]];
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      const toScreen = (r, a) => {
        const px = Math.cos(a) * r * R, py = Math.sin(a) * r * R * flat;
        return [px * ct - py * st, px * st + py * ct, Math.sin(a)];
      };
      const bodies = [], planetPos = {}, belt = C.map(() => []);
      g.save();
      g.globalCompositeOperation = 'lighter';
      for (const gp of o.groups) {
        const b = solarBody(gp);
        if (b.kind !== 'planet') continue;
        const f = fOf(gp);
        const p = toScreen(planetOrbit(b.i), b.ang + planetSpeed(b.i) * t);
        planetPos[b.i] = { x: p[0], y: p[1], z: p[2], size: b.size * sc * (0.3 + 0.7 * f), f };
        g.strokeStyle = 'rgba(' + MID + ',' + 0.22 * f + ')';
        g.lineWidth = 1;
        g.beginPath(); g.ellipse(0, 0, planetOrbit(b.i) * R, planetOrbit(b.i) * R * flat, tilt, 0, TAU); g.stroke();
        if (f > 0.001) bodies.push({ z: p[2], b, x: p[0], y: p[1], f, fl: gp.fresh || 0 });
      }
      for (const gp of o.groups) {
        const b = solarBody(gp);
        const f = fOf(gp);
        if (f <= 0.001) continue;
        if (b.kind === 'moon') {
          const host = planetPos[b.host];
          if (!host || host.f < 0.3) continue;
          const d = host.size * (2.2 + b.k * 1.3) + 3;
          const a = b.ang + t * b.w;
          bodies.push({ z: host.z + Math.sin(a) * 0.01, b, x: host.x + Math.cos(a) * d, y: host.y + Math.sin(a) * d * 0.45, f, fl: gp.fresh || 0 });
        } else if (b.kind === 'belt') {
          for (const gr of b.gs) {
            const p = toScreen(gr.r, gr.a + t * 0.05);
            const d = gr.s * sc * f;
            belt[gr.col].push(p[0] - d / 2, p[1] - d / 2, d);
          }
        }
      }
      rects(C, belt, 0.7);
      bodies.sort((p, q) => p.z - q.z);
      const drawBody = (ob) => {
        const isMoon = ob.b.kind === 'moon';
        const base = isMoon ? '225, 228, 240' : PC[ob.b.ci];
        const r = isMoon ? ob.b.size * sc * (0.4 + 0.6 * ob.f) : planetPos[ob.b.i].size;
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = Math.min(1, (isMoon ? 0.25 : 0.45) * ob.f + ob.fl * 0.6);
        const hs = r * 3.2;
        g.drawImage(o.eye, ob.x - hs, ob.y - hs, hs * 2, hs * 2);
        g.globalAlpha = ob.f;
        g.globalCompositeOperation = 'source-over';
        const L = Math.hypot(ob.x, ob.y) || 1;
        const lx = ob.x - (ob.x / L) * r * 0.45, ly = ob.y - (ob.y / L) * r * 0.45;
        const sg = g.createRadialGradient(lx, ly, 0, ob.x, ob.y, r);
        sg.addColorStop(0, 'rgb(' + C[0] + ')');
        sg.addColorStop(0.3, 'rgb(' + base + ')');
        sg.addColorStop(1, 'rgb(' + dimRgb(base, 0.16) + ')');
        g.fillStyle = sg;
        g.beginPath(); g.arc(ob.x, ob.y, r, 0, TAU); g.fill();
        if (!isMoon && ob.b.band) {
          g.strokeStyle = 'rgba(' + dimRgb(base, 0.55) + ',0.6)';
          g.lineWidth = Math.max(0.6, r * 0.18);
          g.beginPath(); g.ellipse(ob.x, ob.y, r * 0.92, r * 0.22, tilt, 0, TAU); g.stroke();
        }
        if (!isMoon && ob.b.ring) {
          g.globalCompositeOperation = 'lighter';
          g.strokeStyle = 'rgba(' + PC[(ob.b.ci + 1) % 4] + ',' + 0.65 * ob.f + ')';
          g.lineWidth = Math.max(0.8, r * 0.22);
          g.beginPath(); g.ellipse(ob.x, ob.y, r * 2.1, r * 0.62, tilt, 0, TAU); g.stroke();
        }
        g.globalAlpha = 1;
      };
      for (const ob of bodies) if (ob.z < 0) drawBody(ob);
      // the sun, in moonlight colours
      g.globalCompositeOperation = 'lighter';
      const sr = R * (0.05 + 0.015 * Math.min(1, n / 30)) * (1 + pl * 0.25);
      const sg = g.createRadialGradient(0, 0, 0, 0, 0, sr * 5);
      sg.addColorStop(0, 'rgba(' + C[0] + ',1)');
      sg.addColorStop(0.2, 'rgba(' + LIGHT + ',0.9)');
      sg.addColorStop(0.45, 'rgba(' + MID + ',0.25)');
      sg.addColorStop(1, 'rgba(' + MID + ',0)');
      g.fillStyle = sg;
      g.beginPath(); g.arc(0, 0, sr * 5, 0, TAU); g.fill();
      g.fillStyle = 'rgb(' + C[0] + ')';
      g.beginPath(); g.arc(0, 0, sr, 0, TAU); g.fill();
      for (const ob of bodies) if (ob.z >= 0) drawBody(ob);
      g.restore();
    }

    // Spiral galaxy: every like adds a streak of dust along one of two spiral arms
    function galaxyDust(gp, count) {
      if (gp.gx && gp.gx.length === count) return gp.gx;
      const rnd = rng(gp.index * 9973 + 12345);
      const out = [];
      const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
      for (let i = 0; i < count; i++) {
        const core = rnd() < 0.18;
        let r, th;
        if (core) { r = Math.pow(rnd(), 1.6) * 0.24; th = rnd() * TAU; }
        else {
          r = 0.12 + Math.pow(rnd(), 0.8) * 0.9;
          const arm = rnd() < 0.5 ? 0 : 1;
          th = arm * Math.PI - 2.6 * Math.log(Math.max(r, 0.12) / 0.12) + gauss() * (0.18 + 0.25 * r);
        }
        const col = r < 0.25 ? (rnd() < 0.6 ? 0 : 1) : (r < 0.6 ? (rnd() < 0.6 ? 2 : 1) : (rnd() < 0.55 ? 3 : 2));
        out.push({ r, th, s: 0.7 + rnd() * 1.3, col });
      }
      return (gp.gx = out);
    }
    let baseDust = null;               // dust the galaxy has before any like
    // ----- 3D view (cog "View": 3D / Flat). Points in the swirl's plane in units of the radius (z up out of it);
    // pitch 0 = straight from above. No mouse: the camera only sways slowly.
    function cam3d(pitch, yaw, roll, F) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const cr = Math.cos(roll), sr = Math.sin(roll);
      return function (x, y, z) {
        const x1 = x * cy - y * sy, y1 = x * sy + y * cy;
        const Y = y1 * cp - z * sp, d = y1 * sp + z * cp;          // d > 0 = nearer to you
        const s = F / (F - d);
        const X = x1 * s, Yp = Y * s;
        return [X * cr - Yp * sr, X * sr + Yp * cr, s, d];
      };
    }
    const gauss3d = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
    // the swirl becomes a funnel: the streams sink as they spiral in, the eye sits at the bottom
    const funnel3d = (rr) => -0.42 * Math.pow(Math.max(0, 1 - rr), 1.7);
    // motes floating over the funnel: they drift past each other as the camera sways
    const motes3d = [];
    for (let i = 0; i < 140; i++) {
      motes3d.push({ r: 0.15 + Math.random() * 0.95, th: Math.random() * TAU, h: 0.04 + Math.random() * 0.4,
        sp: 0.4 + Math.random() * 0.6, s: 0.6 + Math.random() * 1.1, a: 0.2 + Math.random() * 0.4, tw: Math.random() * TAU });
    }
    function view3d(t, rot, flat) {
      const pitch = Math.acos(Math.max(0.15, Math.min(0.95, flat))) + 0.1 * Math.sin(t / 9000);
      const yaw = 0.15 * Math.sin(t / 14000);
      return cam3d(pitch, yaw, rot, 3);
    }

    function drawGalaxy(o) {
      const { R, t, pulse: pl, sc, rot, flat } = o;
      const C = SCOLS();
      const cr = Math.cos(rot), sr = Math.sin(rot);
      const turn = t * 0.12;                                   // the whole disc turns together
      g.save();
      g.globalCompositeOperation = 'lighter';
      const sets = [C.map(() => []), C.map(() => [])];         // dim, bright
      const add = (list, f, fresh) => {
        for (const d of list) {
          const a = d.th + turn;
          if (o.P3) {
            if (d.z3 === undefined) d.z3 = gauss3d() * (0.025 + 0.16 * Math.max(0, 1 - d.r / 0.35));
            const q = o.P3(Math.cos(a) * d.r, Math.sin(a) * d.r, d.z3);
            const sz = d.s * sc * (0.5 + 0.5 * f) * (1 + fresh * 0.8) * q[2] * q[2];
            sets[d.s > 1.5 || fresh > 0.3 ? 1 : 0][d.col].push(q[0] * R - sz / 2, q[1] * R - sz / 2, sz);
            continue;
          }
          const x = Math.cos(a) * d.r * R, y = Math.sin(a) * d.r * R * flat;
          const sz = d.s * sc * (0.5 + 0.5 * f) * (1 + fresh * 0.8);
          sets[d.s > 1.5 || fresh > 0.3 ? 1 : 0][d.col].push(x * cr - y * sr - sz / 2, x * sr + y * cr - sz / 2, sz);
        }
      };
      if (!baseDust || baseDust.length !== o.base) baseDust = galaxyDust({ index: 99991 }, o.base);
      add(baseDust, 0.6, 0);
      for (const gp of o.groups) add(galaxyDust(gp, 70), fOf(gp), gp.fresh || 0);
      rects(C, sets[0], 0.45);
      rects(C, sets[1], 0.9);
      // the bright core
      const core = R * 0.42 * (1 + pl * 0.4);
      g.globalAlpha = 0.75;
      g.rotate(rot); g.scale(1, Math.max(0.35, flat));
      g.drawImage(o.eye, -core, -core, core * 2, core * 2);
      g.restore();
    }

    function drawCollection(style, o) {
      if (style === 'blackhole') drawBlackHole(o);
      else if (style === 'solar') drawSolar(o);
      else drawGalaxy(o);
    }

    // stand-ins for liked gusts, so the other styles have something to show
    let vGroups = [];
    function virtualGroups() {
      const n = Math.max(1, Math.round(cfg.fullness / 20));
      if (vGroups.length !== n) vGroups = Array.from({ length: n }, (_, i) => ({ index: i, fresh: 0, dying: 0 }));
      return vGroups;
    }

    const geom = { tilt: 0, flat: 0.45, radius: 300, maxR: 280 };
    let pulse = 0, lean = { x: 0, y: 0 }, last = 0, styleT = 0;
    const LEVELS = 5;
    let buckets = [];

    function step(t) {
      requestAnimationFrame(step);
      if (document.fullscreenElement || (+cfg.fps > 0 && t - last < 1000 / cfg.fps - 2)) return;   // frame rate setting
      const dt = Math.min(0.1, last ? (t - last) / 1000 : 0.016);
      last = t;
      if (document.hidden || !cfg.likeEffect) return;
      const S = SSIZE, c = S / 2, R = c * 0.92;
      g.clearRect(0, 0, S, S);
      const r = sCanvas.getBoundingClientRect();
      let tx = 0, ty = 0;
      if (cfg.tilt && mouse.x >= 0) {
        tx = Math.max(-1, Math.min(1, (mouse.x - (r.left + c)) / (window.innerWidth * 0.6)));
        ty = Math.max(-1, Math.min(1, (mouse.y - (r.top + c)) / (window.innerHeight * 0.6)));
      }
      lean.x += (tx - lean.x) * Math.min(1, dt * 2);
      lean.y += (ty - lean.y) * Math.min(1, dt * 2);
      const rot = cfg.swirlAngle * Math.PI / 180 + lean.x * 0.14 * cfg.leanAmount;
      const flat = Math.max(0.15, Math.min(1, cfg.flatness + lean.y * 0.1 * cfg.leanAmount));
      geom.tilt = rot; geom.flat = flat; geom.radius = R; geom.maxR = R;
      const cr = Math.cos(rot), sr = Math.sin(rot);
      const P3 = cfg.galaxyView !== '2d' ? view3d(t, rot, flat) : null;
      const proj = P3 ? (a, rr) => {
        const q = P3(Math.cos(a) * rr, Math.sin(a) * rr, funnel3d(rr));
        return [c + q[0] * R, c + q[1] * R];
      } : (a, rr) => {
        const x = Math.cos(a) * rr * R, y = Math.sin(a) * rr * R * flat;
        return [c + x * cr - y * sr, c + x * sr + y * cr];
      };
      const k = reduceMotion ? 0.15 : 1;
      const spin = cfg.swirlSpeed * k * 0.8, drain = 0.018 * cfg.inflow * k;
      pulse = Math.max(0, pulse - dt * 0.8);

      const style = styleNow();
      if (style !== 'swirl') {
        styleT += dt * spin;
        const vg = virtualGroups();
        g.save();
        g.translate(c, c);
        drawCollection(style, { P3, R, rot, flat, t: styleT, pulse, n: vg.length, groups: vg, eye: EYE,
          sc: Math.max(0.8, S / 600), base: Math.round(cfg.fullness) });
        g.restore();
        return;
      }

      // soft dark well under the swirl
      const well = g.createRadialGradient(c, c, 0, c, c, R);
      well.addColorStop(0, `rgba(${DEEP}, ${0.3 + pulse * 0.2})`);
      well.addColorStop(0.7, `rgba(${DEEP}, 0.08)`);
      well.addColorStop(1, `rgba(${DEEP}, 0)`);
      g.save();
      g.translate(c, c); g.rotate(rot); g.scale(1, flat); g.translate(-c, -c);
      g.fillStyle = well;
      g.beginPath(); g.arc(c, c, R, 0, TAU); g.fill();
      g.restore();
      if (P3) {                         // faint rings of the funnel wall so the depth reads, and floating motes
        g.save();
        g.lineWidth = 0.8;
        for (let k = 1; k <= 7; k++) {
          const rr = k / 7.4;
          g.strokeStyle = `rgba(${MID}, ${0.05 + 0.05 * (1 - rr) + pulse * 0.04})`;
          g.beginPath();
          for (let j = 0; j <= 64; j++) { const p = proj(j / 64 * TAU + t / 4000 * (1 - rr), rr); if (j) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }
          g.stroke();
        }
        g.globalCompositeOperation = 'lighter';
        g.fillStyle = `rgb(${LIGHT})`;
        for (const m of motes3d) {
          m.th += dt * spin * 0.35 * m.sp * (0.4 + 0.4 / (m.r + 0.2));
          const q = P3(Math.cos(m.th) * m.r, Math.sin(m.th) * m.r, funnel3d(m.r) + m.h);
          const sz = m.s * q[2] * q[2] * Math.max(0.7, S / 420);
          g.globalAlpha = Math.max(0, m.a * (0.55 + 0.45 * Math.sin(t / 900 + m.tw)) * Math.min(1, (1.12 - m.r) / 0.2));
          g.fillRect(c + q[0] * R - sz / 2, c + q[1] * R - sz / 2, sz, sz);
        }
        g.restore();
      }

      buckets = [];
      for (let i = 0; i < 3 * LEVELS; i++) buckets.push([]);
      const wisps = [];
      for (const s of streams) {
        const omega = spin * (0.35 + 0.55 / (s.r + 0.18)) * s.sp;
        s.th += omega * dt;
        s.r -= drain * s.sp * (0.6 + 0.4 / (s.r + 0.3)) * dt;
        if (s.r < 0.07) s.r = 1 + Math.random() * 0.08;
        const edge = Math.min(1, (1.05 - s.r) / 0.15) * Math.min(1, (s.r - 0.07) / 0.12);
        const a = Math.max(0, Math.min(1, s.a * edge * (1 + pulse * 0.5)));
        const lvl = Math.min(LEVELS - 1, Math.floor(a * LEVELS));
        buckets[s.col * LEVELS + lvl].push(s);
        if (s.wisp) wisps.push([s, a]);
      }
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.lineCap = 'round';
      const cols = [DEEP, MID, LIGHT];
      const lenK = cfg.streamLength;
      const wid = Math.max(0.8, S / 700);
      for (let ci = 0; ci < 3; ci++) {
        for (let l = 0; l < LEVELS; l++) {
          const list = buckets[ci * LEVELS + l];
          if (!list.length) continue;
          g.strokeStyle = `rgba(${cols[ci]}, ${(l + 0.5) / LEVELS})`;
          g.lineWidth = wid * (ci === 2 ? 0.9 : (ci === 1 ? 1.3 : 1.7));
          g.beginPath();
          for (const s of list) {
            const L = s.len * lenK * (0.6 + 0.6 / (s.r + 0.4));
            let [x, y] = proj(s.th, s.r);
            g.moveTo(x, y);
            for (let j = 1; j <= 7; j++) {
              const f = j / 7;
              [x, y] = proj(s.th - L * f, Math.min(1.08, s.r * (1 + 0.12 * L * f)));
              g.lineTo(x, y);
            }
          }
          g.stroke();
        }
      }
      for (const [s, a] of wisps) {
        if (a <= 0.02) continue;
        const [x, y] = proj(s.th, s.r);
        const sz = (10 + 8 * a) * wid;
        g.globalAlpha = Math.min(1, a * 1.3);
        g.drawImage(EYE, x - sz / 2, y - sz / 2, sz, sz);
      }
      g.globalAlpha = 0.6 + pulse * 0.4;
      const eye = R * 0.3 * cfg.eyeSize * (1 + pulse * 0.5);
      if (P3) { const e0 = proj(0, 0); g.translate(e0[0], e0[1]); g.rotate(rot); g.scale(1, 0.55 + 0.35 * flat); }
      else { g.translate(c, c); g.rotate(rot); g.scale(1, Math.max(0.35, flat)); }
      g.drawImage(EYE, -eye, -eye, eye * 2, eye * 2);
      g.restore();
    }
    requestAnimationFrame(step);

    function getGeom() {
      const r = sCanvas.getBoundingClientRect();
      // With "Show the whirlpool" off the canvas is display:none and has no box (0,0 = top left),
      // so take its saved spot, size, angle and flatness from the settings instead: shortcuts and the
      // search keep circling the centre on the same ring as when it shows.
      if (!r.width) {
        const pos = cfg.pos[swirlKey], R = (SSIZE / 2) * 0.92;
        return { x: pos.x * window.innerWidth, y: pos.y * window.innerHeight,
          tilt: cfg.swirlAngle * Math.PI / 180, flat: Math.max(0.15, Math.min(1, cfg.flatness)),
          radius: R, maxR: R };
      }
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, tilt: geom.tilt, flat: geom.flat,
        radius: geom.radius, maxR: geom.maxR || (SSIZE / 2) * 0.92 };
    }
    return {
      sizeGalaxy, refreshInfo: () => {}, refreshPalette: makeEye, resetGalaxy: buildBase, reshape: buildBase,
      buildBase, getGeom, glow: (v) => { pulse = Math.max(pulse, v); }, getKey: () => swirlKey,
    };
  }
  const fxApi = initLikeEffect();

  // Apply every setting that is more than a number read live while drawing
  function applyCfg() {
    applyPage();
    document.documentElement.classList.toggle('nt-fx-off', !cfg.likeEffect);
    fxApi.sizeGalaxy();
    fxApi.refreshInfo();
  }


  // ======================================================================
  // Cog button (top right) + settings menu
  // ======================================================================
  function initSettings() {
    const SVG = 'http://www.w3.org/2000/svg';
    const Z_UI = 50;
    const st = document.createElement('style');
    st.textContent = `
      #nt-cog {
        position: fixed; top: 16px; right: 16px; z-index: ${Z_UI}; width: 36px; height: 36px;
        border-radius: 50%; border: 1px solid #2a2a2a; background: rgba(10,10,10,0.85); color: #d0d0d0;
        display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0;
        backdrop-filter: blur(6px); opacity: 0.55; transition: opacity .15s, transform .4s, color .15s;
      }
      #nt-cog:hover, #nt-cog.igm-open { opacity: 1; color: rgb(var(--nt-mid)); transform: rotate(60deg); }
      #nt-menu {
        position: fixed; top: 56px; right: 12px; z-index: ${Z_UI}; width: 316px; box-sizing: border-box;
        max-height: calc(100vh - 72px); overflow-y: auto; padding: 0 14px 14px; display: none;
        background: rgba(10,10,10,0.94); border: 1px solid #2a2a2a; border-radius: 14px; color: #fff;
        font: 13px -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        backdrop-filter: blur(8px); scrollbar-width: thin; user-select: none;
      }
      #nt-menu.igm-show { display: block; }
      #nt-menu .igm-title {
        position: sticky; top: 0; margin: 0 -14px; padding: 12px 14px 10px; background: rgba(10,10,10,0.97);
        font-weight: 800; font-size: 14px; border-bottom: 2px solid transparent;
        border-image: linear-gradient(90deg, rgb(var(--nt-deep)), rgb(var(--nt-mid)), rgb(var(--nt-light))) 1;
      }
      #nt-menu .igm-sec {
        margin: 14px 0 4px; font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase;
        color: rgb(var(--nt-mid));
      }
      #nt-menu .igm-row { display: flex; align-items: center; justify-content: space-between; padding: 5px 0; gap: 10px; }
      #nt-menu .igm-lab { color: #c8c8c8; }
      #nt-menu .igm-val { color: #fff; font-weight: 700; font-variant-numeric: tabular-nums; }
      #nt-menu input[type=range] { width: 100%; margin: 0 0 4px; accent-color: rgb(var(--nt-mid)); }
      #nt-menu select {
        background: #161616; color: #fff; border: 1px solid #333; border-radius: 8px; padding: 4px 6px; font-size: 12px;
      }
      #nt-menu .igm-text {
        width: 150px; background: #161616; color: #fff; border: 1px solid #333; border-radius: 8px;
        padding: 5px 8px; font-size: 12px; outline: none;
      }
      #nt-menu .igm-text:focus { border-color: rgb(var(--nt-mid)); }
      #nt-menu input[type=color] { width: 34px; height: 24px; border: 1px solid #333; border-radius: 6px; padding: 0; background: none; cursor: pointer; }
      #nt-menu .igm-sw {
        width: 38px; height: 22px; border-radius: 11px; border: 0; background: #333; position: relative; cursor: pointer; padding: 0;
        flex: none; transition: background .15s;
      }
      #nt-menu .igm-sw::after {
        content: ''; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%;
        background: #fff; transition: transform .15s;
      }
      #nt-menu .igm-sw.igm-on { background: rgb(var(--nt-mid)); }
      #nt-menu .igm-sw.igm-on::after { transform: translateX(16px); }
      #nt-menu .igm-btns { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
      #nt-menu .igm-btn {
        background: #1a1a1a; color: #e6e6e6; border: 1px solid #333; border-radius: 8px; padding: 6px 10px;
        font-size: 12px; cursor: pointer;
      }
      #nt-menu .igm-btn:hover { border-color: rgb(var(--nt-mid)); color: #fff; }
      #nt-menu .igm-btn.igm-danger:hover { border-color: #ff4d4d; color: #ff8a8a; }
      #nt-menu .igm-note { color: #7a7a7a; font-size: 11px; margin: 2px 0 0; }
      #nt-move {
        position: fixed; z-index: ${Z_UI + 100}; width: 120px; height: 120px; margin: -60px 0 0 -60px; border-radius: 50%;
        border: 2px dashed rgb(var(--nt-light)); cursor: grab; touch-action: none;
        background: rgba(255,255,255,0.04); box-shadow: 0 0 24px rgba(255,255,255,0.15);
      }
      #nt-movebar {
        position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); z-index: ${Z_UI + 100};
        display: flex; align-items: center; gap: 12px; padding: 8px 8px 8px 16px; border-radius: 12px;
        background: rgba(10,10,10,0.94); border: 1px solid #2a2a2a; color: #fff;
        font: 13px -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      }
      #nt-movebar button {
        background: rgb(var(--nt-mid)); color: #fff; border: 0; border-radius: 8px; padding: 6px 14px;
        font-weight: 700; cursor: pointer;
      }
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
    cog.id = 'nt-cog';
    cog.type = 'button';
    cog.title = 'Underwater settings';
    cog.setAttribute('aria-label', 'Underwater settings');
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
    menu.id = 'nt-menu';
    menu.appendChild(h('div', 'igm-title', '≋ Underwater settings'));

    // ----- Simple / Advanced (user, Dec 2026) -----
    // Simple shows only the main rows; every hidden setting keeps its value and keeps working (presets and
    // Reset still cover all of them). The choice is shared by every look on this site.
    const MODE_KEY = 'rice.menuMode';
    let menuMode = 'simple';
    try { if (localStorage.getItem(MODE_KEY) === 'advanced') menuMode = 'advanced'; } catch (e) {}
    const SIMPLE = new Set(['galaxyView', 'likeEffect', 'collectStyle', 'galaxySize', 'swirlSize', 'clockStyle', 'clockPos', 'clockHour12', 'clockDate', 'showGreeting', 'showShortcuts', 'intro', 'engine', 'traceType', 'curls']);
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
    const deg = (v) => Math.round(v) + '°';
    const int = (v) => String(Math.round(v));
    const retrace = () => makeTraces();

    // ----- Light rays -----
    section('Light rays');
    addSlider('Light position', 'lightX', 0, 1, 0.01, (v) => (v < 0.4 ? 'Left ' : v > 0.6 ? 'Right ' : 'Middle ') + pct(v), () => {});
    addSlider('Number of rays', 'rayCount', 4, 40, 1, int, () => {});
    addSlider('Ray brightness', 'rayIntensity', 0, 2.5, 0.05, pct, () => {});
    addSlider('Ray sway', 'raySway', 0, 3, 0.05, x2, () => {});
    addSlider('Ray depth', 'rayDepth', 0.4, 2.5, 0.05, x2, () => {});
    addSlider('Ray angle', 'rayAngle', -40, 40, 1, deg, () => {});
    addSlider('Haze', 'haze', 0, 2.5, 0.05, pct, () => {});
    addSlider('Darkness of the deep', 'darkness', 0.4, 2.5, 0.05, x2, () => {});

    // ----- Currents -----
    section('Currents');
    addSlider('Current streaks', 'currents', 0, 2.5, 0.1, x2, () => makeCurrents());
    addSlider('Current strength', 'currentSpeed', 0.1, 3, 0.05, x2, () => {});
    addSlider('Current direction', 'currentDir', 0, 359, 1, deg, () => {});
    addSlider('Swirl', 'swirl', 0, 2.5, 0.05, x2, () => {});
    addSlider('Eddies', 'eddies', 0, 8, 1, int, () => makeEddies());
    addSlider('Streak length', 'streakLength', 0.2, 2.5, 0.05, x2, () => {});
    addToggle('Curling currents', 'curls', resetCurls);
    addSelect('Current shape', 'curlShape', [['spiral', 'Spiral'], ['whirl', 'Whirl (winds into an eye)'], ['waves', 'Gentle waves'],
      ['eddies', 'Swirl eddies'], ['eight', 'Figure-eight'], ['straight', 'Straight']], resetCurls);
    addSlider('Shape tightness', 'curlTight', 0, 1, 0.05, pct, resetCurls);
    addSelect('Spin direction', 'curlSpin', [['mixed', 'Both ways'], ['cw', 'Clockwise'], ['ccw', 'Counter-clockwise']], resetCurls);
    addSlider('How many at once', 'curlCount', 1, 5, 1, (v) => String(Math.round(v)), () => {});
    addSlider('Current smoothness', 'curlSmooth', 0, 1, 0.05, pct, resetCurls);
    addToggle('Fish ride the currents', 'curlFish', resetCurls);

    // ----- Traces (what swims through the water, like the wind streaks of the wind scripts) -----
    section('Traces');
    addSelect('Trace type', 'traceType', [['flow', 'Fish flow (streams + vortex)'], ['fish', 'Fish (schools + big fish)'], ['school', 'Schools of small fish'],
      ['bigfish', 'Big slow fish'], ['bubbles', 'Bubble streams'], ['plankton', 'Glowing plankton'],
      ['jellyfish', 'Jellyfish'], ['off', 'None']], retrace);
    addSlider('Amount', 'traceAmount', 0, 2.5, 0.05, x2, retrace);
    addSlider('Speed', 'traceSpeed', 0.1, 3, 0.05, x2, () => {});
    addSlider('Size', 'traceSize', 0.4, 2.5, 0.05, x2, () => {});
    addSlider('Trail length', 'traceTrail', 0, 2.5, 0.05, x2, () => {});
    addSlider('Fish around the whirlpool', 'vortex', 0, 2.5, 0.05, x2, () => {});
    {
      const r = h('div', 'igm-row');
      r.appendChild(h('span', 'igm-lab', 'Fish colour'));
      const ci = document.createElement('input');
      ci.type = 'color';
      ci.addEventListener('input', () => { cfg.fishColor = ci.value; saveCfg(); });
      syncers.push(() => { ci.value = cfg.fishColor; });
      r.appendChild(ci);
      menu.appendChild(r);
    }

    // ----- Floating specks -----
    section('Floating specks');
    addSlider('Specks', 'particles', 0, 3, 0.05, x2, () => makeSpecks());
    addSlider('Speck size', 'particleSize', 0.4, 3, 0.05, x2, () => {});
    addSlider('Water drift', 'drift', 0, 3, 0.05, x2, () => {});

    // ----- Look and speed -----
    section('Look and speed');
    addSlider('Film grain', 'grain', 0, 3, 0.1, x2, () => {});
    addSlider('Sharpness', 'sharpness', 0.25, 1, 0.05, pct, () => resize());
    addSelect('Frame rate', 'fps', [['0', 'Auto (screen rate)'], ['60', '60 fps'], ['30', '30 fps'], ['20', '20 fps'], ['15', '15 fps (lightest)']], () => { cfg.fps = +cfg.fps || 0; saveCfg(); });
    addToggle('Opening animation', 'intro', () => {});

    // ----- Swirl -----
    section('Whirlpool');
    addToggle('Show the whirlpool', 'likeEffect', applyCfg);
    addSelect('Collection style', 'collectStyle',
      [['swirl', 'Whirlpool'], ['blackhole', 'Black hole'], ['solar', 'Solar system'], ['galaxy', 'Spiral galaxy']], () => {});
    addSlider('Whirlpool size', 'swirlSize', 0.5, 1.6, 0.05, x2, applyCfg);
    let baseTimer = 0;
    addSlider('Fullness', 'fullness', 40, 600, 10, (v) => String(Math.round(v)), () => {
      clearTimeout(baseTimer);
      baseTimer = setTimeout(() => fxApi.buildBase(), 150);
    });
    addSelect('View', 'galaxyView', [['3d', '3D'], ['2d', 'Flat (2D)']], () => {});
    addSlider('Seen from above', 'flatness', 0.15, 1, 0.01, pct, () => {});
    addSlider('Whirlpool angle', 'swirlAngle', -90, 90, 1, (v) => Math.round(v) + '°', () => {});
    addSlider('Turning speed', 'swirlSpeed', 0, 4, 0.1, x2, () => {});
    addSlider('Pull to the centre', 'inflow', 0, 3, 0.05, x2, () => {});
    addSlider('Stream length', 'streamLength', 0.3, 2.5, 0.05, x2, () => {});
    addSlider('Glowing centre', 'eyeSize', 0, 2, 0.05, x2, () => {});
    addToggle('Leans toward mouse', 'tilt', () => {});
    addSlider('Lean strength', 'leanAmount', 0, 3, 0.1, x2, () => {});
    addButtons([
      ['Move whirlpool here', () => startMove('center')],
      ['Reset position', () => {
        cfg.pos.center = clone(DEFAULTS.pos.center);
        saveCfg(); applyCfg();
      }],
    ]);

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
      const paint = () => { setPalette(); fxApi.refreshPalette(); repaintSky(); };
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
      [['deep', 'Water'], ['mid', 'Light rays'], ['light', 'Highlights']].forEach(([key, label]) => {
        const r = h('div', 'igm-row');
        r.appendChild(h('span', 'igm-lab', label));
        const ci = document.createElement('input');
        ci.type = 'color';
        let tm = 0;
        ci.addEventListener('input', () => {
          cfg.colors[key] = ci.value;
          cfg.preset = 'custom';
          setPalette(); fxApi.refreshPalette(); saveCfg(); sel.value = 'custom';
          clearTimeout(tm); tm = setTimeout(repaintSky, 120);   // moon and cloud pictures
        });
        colorInputs[key] = ci;
        syncers.push(() => { ci.value = cfg.colors[key]; });
        r.appendChild(ci);
        menu.appendChild(r);
      });
    }

    // ----- Clock -----
    section('Clock');
    addSelect('Clock style', 'clockStyle', [['bubbles', 'Bubbles'], ['plankton', 'Glowing plankton'], ['fish', 'Fish school'],
      ['caustic', 'Caustic light'], ['dust', 'Glowing dust'], ['minimal', 'Minimal thin']], applyPage);
    addSlider('Particle size', 'clockParticle', 0.4, 2.5, 0.05, x2, applyPage);
    addSelect('Position', 'clockPos', [['left', 'Left, stacked'], ['center', 'Top centre'], ['corner', 'Bottom corner']], applyPage);
    addSlider('Size', 'clockSize', 0.5, 1.6, 0.05, pct, applyPage);
    addSlider('Thickness', 'clockWeight', 100, 700, 100, (v) => String(Math.round(v)), applyPage);
    addToggle('12-hour clock (AM/PM)', 'clockHour12', applyPage);
    addToggle('Show seconds', 'clockSeconds', applyPage);
    addToggle('Show date', 'clockDate', applyPage);
    addSelect('Date format', 'clockDateFormat', [['long', 'Monday 14 December'], ['short', 'Mon 14 Dec'],
      ['numeric', '14.12.2026'], ['iso', '2026-12-14']], applyPage);
    addSelect('Clock colour', 'clockColorMode', [['preset', 'Follows the look'], ['custom', 'My own colour']], applyPage);
    {
      const r = h('div', 'igm-row');
      r.appendChild(h('span', 'igm-lab', 'Own colour'));
      const ci = document.createElement('input');
      ci.type = 'color';
      ci.addEventListener('input', () => { cfg.clockColor = ci.value; cfg.clockColorMode = 'custom'; saveCfg(); syncAll(); applyPage(); });
      syncers.push(() => { ci.value = cfg.clockColor; });
      r.appendChild(ci);
      menu.appendChild(r);
    }
    addSlider('Glow', 'clockGlow', 0, 2, 0.05, x2, applyPage);
    addSlider('Animation', 'clockAnim', 0, 2, 0.05, x2, applyPage);

    // ----- New tab -----
    section('New tab');
    {
      const row = h('div', 'igm-row');
      row.appendChild(h('span', 'igm-lab', 'Your name'));
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.placeholder = 'for the greeting';
      inp.maxLength = 30;
      inp.className = 'igm-text';
      inp.addEventListener('input', () => { cfg.name = inp.value; saveCfg(); applyPage(); });
      syncers.push(() => { inp.value = cfg.name; });
      row.appendChild(inp);
      menu.appendChild(row);
    }
    addToggle('Greeting', 'showGreeting', applyPage);
    {
      const row = h('div', 'igm-row');
      row.appendChild(h('span', 'igm-lab', 'Search with'));
      const sel = document.createElement('select');
      Object.keys(ENGINES).forEach((k) => {
        const o = h('option', null, ENGINES[k].name); o.value = k; sel.appendChild(o);
      });
      sel.addEventListener('change', () => { cfg.engine = sel.value; saveCfg(); applyPage(); });
      syncers.push(() => { sel.value = ENGINES[cfg.engine] ? cfg.engine : 'google'; });
      row.appendChild(sel);
      row.dataset.k = 'engine';
      menu.appendChild(row);
    }
    {
      const row = h('div', 'igm-row');
      row.appendChild(h('span', 'igm-lab', 'Search bar look'));
      const sel = document.createElement('select');
      [['glass', 'Liquid glass'], ['neon', 'Neon glow']].forEach(([v, t]) => {
        const o = h('option', null, t); o.value = v; sel.appendChild(o);
      });
      sel.addEventListener('change', () => { cfg.searchStyle = sel.value; saveCfg(); applyPage(); });
      syncers.push(() => { sel.value = cfg.searchStyle === 'neon' ? 'neon' : 'glass'; });
      row.appendChild(sel);
      row.dataset.k = 'searchStyle';
      menu.appendChild(row);
    }
    addToggle('Shortcut stars', 'showShortcuts', applyPage);
    addToggle('Stars in site colours', 'brandColors', renderShortcuts);
    addSlider('Orbit speed', 'orbitSpeed', 0, 4, 0.1, x2, () => {});
    addSlider('Orbit size', 'orbitSize', 0.5, 1.5, 0.05, x2, () => {});
    addSlider('Orbits inside the galaxy', 'orbitSpread', 0, 1, 0.05, pct, () => {});
    addButtons([['Restore default shortcuts', () => { shortcuts = clone(DEFAULT_SHORTCUTS); saveShortcuts(); renderShortcuts(); }]]);

    // ----- My presets: the new tab keeps its own, separate from the YouTube / X / Instagram ones -----
    section('My presets');
    {
      const LOCAL_KEY = 'ntu.presets.v1';
      // settings that make up a look; site-only things like positions stay out
      const SHARE = Object.keys(DEFAULTS).filter((k) => k !== 'pos' && k !== 'name' && k !== 'fps');   // the whole look, clock and orbits too (not the frame rate)
      const cleanList = (a) => (Array.isArray(a) ? a.filter((p) => p && typeof p.name === 'string' && p.s && typeof p.s === 'object') : []);
      let saved = [];
      try { saved = cleanList(JSON.parse(localStorage.getItem(LOCAL_KEY))); } catch (e) {}
      let synced = false;      // true once the sync script has answered
      const storeLocal = () => { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(saved)); } catch (e) {} };
      const sendOp = () => {};   // not shared with the sites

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
          } else if (typeof v === typeof d && (typeof v !== 'number' || isFinite(v))) {
            cfg[k] = v;
          }
        });
        setPalette(); fxApi.refreshPalette(); resize();
        saveCfg(); applyCfg(); syncAll(); fxApi.reshape();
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
          ? 'Shared with your other sites by Star Presets Sync.'
          : 'New tab presets are kept apart from the YouTube, X and Instagram ones. Codes work between new tabs.';
      };
      showStatus();

      // Preset codes: copy here, paste on another site (or the new tab page)
      const codeRow = h('div', 'igm-row');
      const codeIn = textInput('Paste a preset code');
      codeRow.appendChild(codeIn);
      menu.appendChild(codeRow);
      const toCode = (p) => 'NTWATER1:' + btoa(unescape(encodeURIComponent(JSON.stringify({ name: p.name, s: p.s }))));
      const fromCode = (t) => {
        const m = String(t).trim().match(/^NTWATER1:([A-Za-z0-9+/=]+)$/);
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
      fillPick();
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
      setPalette(); fxApi.refreshPalette(); resize();
      saveCfg(); applyCfg(); syncAll();
    }, true]]);
    menu.appendChild(h('div', 'igm-note', 'Saved in this browser.'));

    document.body.appendChild(menu);
    document.body.appendChild(cog);

    // ----- Move the galaxy by dragging a handle -----
    function startMove(key) {
      closeMenu();
      const handle = h('div', null);
      handle.id = 'nt-move';
      const bar = h('div', null);
      bar.id = 'nt-movebar';
      bar.appendChild(h('span', null, 'Drag the circle where you want the whirlpool'));
      const done = h('button', null, 'Done');
      done.type = 'button';
      bar.appendChild(done);
      const place = () => {
        handle.style.left = (cfg.pos[key].x * 100) + '%';
        handle.style.top = (cfg.pos[key].y * 100) + '%';
      };
      place();
      let dragging = false;
      handle.addEventListener('pointerdown', (e) => {
        dragging = true;
        handle.setPointerCapture(e.pointerId);
        handle.style.cursor = 'grabbing';
        e.preventDefault();
      });
      handle.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        cfg.pos[key] = {
          x: num01(e.clientX / window.innerWidth, 0.03, 0.97),
          y: num01(e.clientY / window.innerHeight, 0.03, 0.97),
        };
        place();
        fxApi.sizeGalaxy();
      });
      const stop = () => { dragging = false; handle.style.cursor = 'grab'; };
      handle.addEventListener('pointerup', stop);
      handle.addEventListener('pointercancel', stop);
      done.addEventListener('click', () => {
        saveCfg();
        handle.remove();
        bar.remove();
      });
      document.body.appendChild(handle);
      document.body.appendChild(bar);
    }

    // ----- Open / close -----
    function openMenu() { syncAll(); applyMenuMode(); menu.classList.add('igm-show'); cog.classList.add('igm-open'); }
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
  
  // ---------- Start ----------
  // opening animation: the galaxy swirls in, then the clock, date and shortcut stars appear
  if (cfg.intro && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('nt-intro');
    setTimeout(() => root.classList.remove('nt-intro'), 4500);
  }
  initGL();
  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(draw);

  initSearch();
  initAddForm();
  renderShortcuts();
  setInterval(tickClock, 1000);
  initSettings();

  requestAnimationFrame(orbitLoop);

})();
