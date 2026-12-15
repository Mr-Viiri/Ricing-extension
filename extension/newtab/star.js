// copied from star-userscripts/firefox-newtab/newtab.html by tools/build.mjs. Edit it there.

(function () {
  'use strict';

  const GALAXY_LAYER = 'behind';
  const BASE_DENSITY = 1 / 9000;

  // ---------- Colour presets (outer / middle / core of the galaxy, and the coloured stars) ----------
  const PRESETS = {
    instagram: { name: 'Bloom',     purple: '#A855F7', pink: '#FF4696', yellow: '#FFCD46' },
    red:       { name: 'Red',       purple: '#B31217', pink: '#FF2D2D', yellow: '#FFD9CC' },
    fire:      { name: 'Fire',      purple: '#DC2626', pink: '#F97316', yellow: '#FDE047' },
    ocean:     { name: 'Ocean',     purple: '#4F46E5', pink: '#22D3EE', yellow: '#A7F3D0' },
    aurora:    { name: 'Aurora',    purple: '#7C3AED', pink: '#34D399', yellow: '#FDE68A' },
  };

  // ---------- Settings (saved in this browser, edited in the cog menu) ----------
  const DEFAULTS = {
    density: 1,             // star amount
    colorStars: 0.15,       // share of stars that are coloured
    shooting: true,
    fps: 30,                // frame rate: 0 = Auto (screen rate), or 60 / 30 / 20 / 15
    likeEffect: true,
    dust: 260,              // glowing dust dots each collected star turns into
    showCount: true,        // small "✦ 12 stars" counter under the galaxy
    galaxySize: 1,
    baseStars: 70,          // stars the galaxy always has, before any you collect
    galaxyView: '3d',       // '3d' = a real 3D galaxy (thick core, halo, slow camera sway), '2d' = the flat one
    galaxyFlat: 0.42,       // 1 = seen from above, smaller = more from the side
    galaxyAngle: -24,       // degrees the galaxy is turned
    spinSpeed: 1,           // how fast the galaxy turns
    intro: true,            // opening animation when a new tab loads
    nebula: true,           // soft coloured clouds behind the stars
    arms: 2,                // spiral arms of the galaxy
    twist: 1,               // how tightly the arms wind
    armWidth: 1,            // arm thickness
    coreSize: 1,            // size of the bright core
    looseDust: 0.18,        // share of dust between the arms
    name: '',               // shown in the greeting
    // clock (the same setting names are used by the other looks' new tabs)
    clockStyle: 'stardust', // 'stardust' | 'constellation' | 'orbit' | 'glow' | 'minimal' (CLOCK_STYLES)
    clockHour12: false,     // 12-hour clock with AM / PM
    clockSeconds: false,
    clockDate: true,        // show the date under the clock
    clockDateFormat: 'long',// 'long' | 'full' (with the year) | 'short' | 'numeric' | 'iso'
    clockSize: 1,
    clockPos: 'left',       // 'left' (hours over minutes) | 'center' (top centre) | 'corner' (top-left)
    clockWeight: 300,       // font weight of the digits, 100-700
    clockParticle: 1,       // size of the dust / stars the digits are made of (small and fine to chunky)
    clockColor: 'preset', // 'preset' = follows the colour preset, 'custom' = clockCustom
    clockCustom: '#FFD6EA',
    clockGlow: 1,           // 0 = no glow, 2 = lots
    clockAnim: 1,           // twinkle / flow / breathing, 0 = still
    engine: 'google',
    searchStyle: 'glass',   // search bar look: 'glass' (liquid glass) or 'neon'
    showShortcuts: true,
    orbitSpeed: 1,          // how fast the shortcut stars circle the galaxy
    orbitSize: 1,           // size of their orbit
    orbitSpread: 0.7,       // 0 = all on the galaxy's edge, 1 = spread from near the core to the edge
    brandColors: true,     // shortcut stars glow in their site's colours
    showGreeting: true,
    preset: 'instagram',
    colors: { purple: '#A855F7', pink: '#FF4696', yellow: '#FFCD46' },
    // Galaxy position as a share of the window (x: 0 = left edge, 1 = right edge; y: 0 = top, 1 = bottom)
    pos: { center: { x: 0.6, y: 0.5 } },
  };
  const SETTINGS_KEY = 'nt.settings.v1';
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const num01 = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  // Clock choices (cog "Clock" section)
  const CLOCK_STYLES = { stardust: 'Stardust', constellation: 'Constellation', orbit: 'Orbit', glow: 'Glow digits', minimal: 'Minimal' };
  const CLOCK_POS = { left: 'Left side', center: 'Top centre', corner: 'Top-left corner' };
  const DATE_FORMATS = { long: 'Monday 14 December', full: 'Monday 14 December 2026', short: 'Mon 14 Dec', numeric: '14.12.2026', iso: '2026-12-14' };
  // keep clock values inside what the page can draw
  function fixClock(o) {
    if (!CLOCK_STYLES[o.clockStyle]) o.clockStyle = DEFAULTS.clockStyle;
    if (!CLOCK_POS[o.clockPos]) o.clockPos = DEFAULTS.clockPos;
    if (!DATE_FORMATS[o.clockDateFormat]) o.clockDateFormat = DEFAULTS.clockDateFormat;
    if (o.clockColor !== 'custom') o.clockColor = 'preset';
    if (!/^#[0-9a-f]{6}$/i.test(o.clockCustom)) o.clockCustom = DEFAULTS.clockCustom;
    o.clockSize = num01(o.clockSize, 0.4, 2);
    o.clockWeight = num01(Math.round(o.clockWeight / 100) * 100, 100, 700);
    o.clockGlow = num01(o.clockGlow, 0, 2);
    o.clockParticle = num01(o.clockParticle, 0.3, 3);
    o.clockAnim = num01(o.clockAnim, 0, 2);
  }
  // settings and presets from before the clock styles had h24 / seconds / dustClock
  function oldClockKeys(sv, out) {
    if (!sv || typeof sv !== 'object') return;
    if (!('clockHour12' in sv) && typeof sv.h24 === 'boolean') out.clockHour12 = !sv.h24;
    if (!('clockSeconds' in sv) && typeof sv.seconds === 'boolean') out.clockSeconds = sv.seconds;
    if (!('clockStyle' in sv) && typeof sv.dustClock === 'boolean') out.clockStyle = sv.dustClock ? 'stardust' : 'glow';
  }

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
          } else if (typeof v === typeof d && (typeof v !== 'number' || isFinite(v))) {
            out[k] = v;
          }
        }
        oldClockKeys(sv, out);
      }
    } catch (e) {}
    fixClock(out);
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

  // Colours as "r, g, b" strings. They change when the palette changes, so they are read live.
  const WHITE = '255, 255, 255';
  const hex2rgb = (hx) => [1, 3, 5].map((i) => parseInt(hx.slice(i, i + 2), 16)).join(', ');
  let PURPLE = hex2rgb(cfg.colors.purple);
  let PINK = hex2rgb(cfg.colors.pink);
  let YELLOW = hex2rgb(cfg.colors.yellow);
  const PALETTE = [PINK, PURPLE, YELLOW];
  function setPalette() {
    PURPLE = hex2rgb(cfg.colors.purple);
    PINK = hex2rgb(cfg.colors.pink);
    YELLOW = hex2rgb(cfg.colors.yellow);
    PALETTE[0] = PINK; PALETTE[1] = PURPLE; PALETTE[2] = YELLOW;
    let v = document.getElementById('nt-vars');
    if (!v) {
      v = document.createElement('style');
      v.id = 'nt-vars';
      (document.head || document.documentElement).appendChild(v);
    }
    v.textContent = ':root{--nt-purple:' + PURPLE + ';--nt-pink:' + PINK + ';--nt-yellow:' + YELLOW + ';}';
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
  function dateText(d, fmt) {
    if (fmt === 'full') return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    if (fmt === 'short') return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    if (fmt === 'numeric') return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear();
    if (fmt === 'iso') return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
    return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  }
  function tickClock() {
    const d = new Date();
    let hr = d.getHours();
    let suffix = '';
    if (cfg.clockHour12) { suffix = hr < 12 ? 'AM' : 'PM'; hr = hr % 12 || 12; }
    // [hours, minutes, seconds?]: the clock look decides how they are laid out
    const parts = [cfg.clockHour12 ? String(hr) : p2(hr), p2(d.getMinutes())];
    if (cfg.clockSeconds) parts.push(p2(d.getSeconds()));
    clockFx.show(parts);
    $('nt-ampm').textContent = suffix;
    $('nt-date').textContent = dateText(d, cfg.clockDateFormat);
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

  // ----- Clock: five looks (cfg.clockStyle). All of them move on their own, none follow the mouse. -----
  //   stardust       digits made of glowing dust that flows into each new time (canvas #nt-dust)
  //   constellation  digits drawn as stars joined by thin lines; the stars glide into each new digit (canvas)
  //   orbit          analog clock: hour and minute planets (and a seconds moon) on orbit rings round a little sun (canvas)
  //   glow           soft luminous digits that breathe, with sparkles coming and going (text #nt-time)
  //   minimal        thin plain digits (text)
  const CANVAS_CLOCKS = { stardust: true, constellation: true, orbit: true };
  // constellation digits: lines through points in a 1 x 1 box (x right, y down), a star on every point
  const GLYPHS = {
    '0': [[[0.22, 0], [0.78, 0], [1, 0.2], [1, 0.8], [0.78, 1], [0.22, 1], [0, 0.8], [0, 0.2], [0.22, 0]]],
    '1': [[[0.22, 0.2], [0.6, 0], [0.6, 1]]],
    '2': [[[0.02, 0.2], [0.25, 0], [0.78, 0], [1, 0.22], [0.94, 0.44], [0, 1], [1, 1]]],
    '3': [[[0.04, 0.12], [0.3, 0], [0.8, 0], [1, 0.22], [0.8, 0.47], [0.38, 0.49]], [[0.8, 0.47], [1, 0.74], [0.8, 1], [0.25, 1], [0, 0.86]]],
    '4': [[[0.76, 1], [0.76, 0], [0, 0.68], [1, 0.68]]],
    '5': [[[0.96, 0], [0.1, 0], [0.03, 0.46], [0.62, 0.4], [0.96, 0.6], [0.92, 0.88], [0.6, 1], [0.2, 1], [0, 0.86]]],
    '6': [[[0.88, 0.06], [0.55, 0], [0.18, 0.18], [0, 0.6], [0.18, 0.96], [0.62, 1], [0.98, 0.78], [0.86, 0.5], [0.42, 0.44], [0.04, 0.62]]],
    '7': [[[0, 0], [1, 0], [0.62, 0.5], [0.38, 1]]],
    '8': [[[0.5, 0], [0.86, 0.1], [0.84, 0.36], [0.5, 0.47], [0.16, 0.36], [0.14, 0.1], [0.5, 0]],
          [[0.5, 0.47], [0.94, 0.62], [0.9, 0.9], [0.5, 1], [0.1, 0.9], [0.06, 0.62], [0.5, 0.47]]],
    '9': [[[0.12, 0.94], [0.45, 1], [0.82, 0.82], [1, 0.4], [0.82, 0.04], [0.38, 0], [0.02, 0.22], [0.14, 0.5], [0.58, 0.56], [0.96, 0.38]]],
    ':': [[[0.5, 0.3]], [[0.5, 0.8]]],
  };
  const clockFx = (() => {
    const cv = $('nt-dust');
    const c = cv.getContext('2d');
    const off = document.createElement('canvas');
    const oc = off.getContext('2d', { willReadFrequently: true });
    const tbox = $('nt-time');
    const sparks = $('nt-sparks');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0, key = '', last = 0, busyUntil = 0, started = false, style = '', fsNow = 140, orbitR = 0;
    let parts = [];            // stardust: all dust, for drawing
    let slots = {};            // stardust: "h0" / "m1" / "s0"... -> { ch, x, y, font, parts } (each digit has its own dust)
    let cslots = {};           // constellation: same keys -> { ch, sig, nodes, edges, t0, ea0 }
    let fading = [];           // constellation stars that are going away
    let textSig = '';
    const chSpans = {};        // glow / minimal: one span per character

    // colours: 0 digits, 1 glow, 2 accent, 3 second glow. Read every frame, so a preset change shows at once.
    const MAIN = '255, 244, 228';
    function pal() {
      if (cfg.clockColor === 'custom') {
        const cc = hex2rgb(cfg.clockCustom);
        const lite = cc.split(', ').map((v) => Math.round(+v + (255 - v) * 0.6)).join(', ');
        return [cc, cc, lite, cc];
      }
      return [MAIN, PINK, YELLOW, PURPLE];
    }

    const family = () => getComputedStyle(document.body).fontFamily;
    function fontSize() {
      const base = Math.min(200, Math.max(84, window.innerHeight * 0.18));
      const where = cfg.clockPos === 'corner' ? 0.42 : (cfg.clockPos === 'center' ? 0.62 : 1);
      return Math.max(24, Math.round(base * where * cfg.clockSize));
    }
    function setSize(nw, nh) {
      nw = Math.ceil(nw); nh = Math.ceil(nh);
      if (nw === W && nh === H) return;
      W = nw; H = nh;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      off.width = W; off.height = H;
    }

    // Where every character goes. Left: hours over minutes, seconds small below. Centre / corner: one line.
    // The canvas keeps a fixed width per row (widest digits), so it doesn't change size every minute.
    function layout(ln) {
      const fs = fontSize(), sfs = Math.round(fs * 0.42), pad = 16;
      fsNow = fs;
      const font = (px) => cfg.clockWeight + ' ' + px + 'px ' + family();
      const cellW = (px) => { oc.font = font(px); return oc.measureText('0').width; };
      const cw = cellW(fs), scw = cellW(sfs);
      const items = [];
      const add = (k, ch, cx, y, size, w) => {
        oc.font = font(size);
        const gw = oc.measureText(ch).width;
        // digits sit centred in equal cells, so a narrow "1" doesn't shift its neighbour
        items.push({ key: k, ch, cx, x: Math.round(cx + (w - gw) / 2), y: Math.round(y), size, cw: w, font: font(size) });
      };
      const y0 = pad + fs * 0.78;
      if (cfg.clockPos === 'left') {
        const lh = fs * 0.9;
        for (let j = 0; j < ln[0].length; j++) add('h' + j, ln[0][j], pad + j * cw, y0, fs, cw);
        for (let j = 0; j < ln[1].length; j++) add('m' + j, ln[1][j], pad + j * cw, y0 + lh, fs, cw);
        if (ln[2]) for (let j = 0; j < ln[2].length; j++) add('s' + j, ln[2][j], pad + 2 + j * scw, y0 + lh + sfs * 1.2, sfs, scw);
        setSize(cw * Math.max(2, ln[0].length) + pad * 2 + 8, pad * 2 + fs * 0.84 + lh + (ln[2] ? sfs * 1.25 : 0));
      } else {
        oc.font = font(fs);
        const colW = oc.measureText(':').width + fs * 0.06;
        let x = pad;
        for (let j = 0; j < ln[0].length; j++) { add('h' + j, ln[0][j], x, y0, fs, cw); x += cw; }
        add('c0', ':', x, y0 - fs * 0.05, fs, colW); x += colW;
        for (let j = 0; j < ln[1].length; j++) { add('m' + j, ln[1][j], x, y0, fs, cw); x += cw; }
        if (ln[2]) { x += fs * 0.1; for (let j = 0; j < ln[2].length; j++) { add('s' + j, ln[2][j], x, y0, sfs, scw); x += scw; } }
        setSize(x + pad + 4, pad * 2 + fs * 0.84);
      }
      return items;
    }

    // ---- Stardust ----
    function samplePoints(it) {
      const x0 = Math.max(0, Math.floor(it.x - 4)), y0 = Math.max(0, Math.floor(it.y - it.size));
      const w = Math.min(W - x0, Math.ceil(it.cw + 8)), h = Math.min(H - y0, Math.ceil(it.size * 1.2));
      if (w <= 0 || h <= 0) return [];
      oc.clearRect(0, 0, W, H);
      oc.fillStyle = '#fff';
      oc.font = it.font;
      oc.fillText(it.ch, it.x, it.y);
      const img = oc.getImageData(x0, y0, w, h).data;
      const step = Math.max(2, Math.round(it.size / 58 * Math.max(1, 0.35 + cfg.clockParticle * 0.65)));
      const pts = [];
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          if (img[(y * w + x) * 4 + 3] > 110) pts.push([x0 + x + (Math.random() - 0.5) * step * 0.7, y0 + y + (Math.random() - 0.5) * step * 0.7]);
        }
      }
      return pts;
    }
    const dustColour = () => { const q = Math.random(); return q < 0.68 ? 0 : (q < 0.84 ? 1 : (q < 0.93 ? 2 : 3)); };
    function showDust(items, now) {
      const seen = {};
      let changed = false;
      items.forEach((it) => {
        seen[it.key] = true;
        const old = slots[it.key];
        if (old && old.ch === it.ch && old.x === it.x && old.y === it.y && old.font === it.font && old.pk === cfg.clockParticle) return;
        changed = true;
        const pts = samplePoints(it);
        // match this digit's old dust to the new shape in reading order, so it flows rather than jumps
        const order = (a, b) => (a[0] * 0.55 + a[1]) - (b[0] * 0.55 + b[1]);
        pts.sort(order);
        const live = (old ? old.parts : []).filter((p) => !p.dead).sort((a, b) => order([a.tx, a.ty], [b.tx, b.ty]));
        const mine = [];
        pts.forEach((pt, i) => {
          let p = live[i];
          if (!p) {
            p = { x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, a: 0, dead: false,
              ci: dustColour(), s: 1.1 + Math.random() * 1.2, ph: Math.random() * 6.3, f: 0.6 + Math.random() * 1.4 };
            if (started) { p.x = pt[0] + (Math.random() - 0.5) * 50; p.y = pt[1] + (Math.random() - 0.5) * 50; }
            parts.push(p);
          }
          p.tx = pt[0]; p.ty = pt[1];
          p.delay = now + (started ? Math.random() * 350 : Math.random() * 900);
          if (reduceMotion) { p.x = p.tx; p.y = p.ty; p.a = 1; }
          mine.push(p);
        });
        for (let i = pts.length; i < live.length; i++) live[i].dead = true;   // leftovers float away
        slots[it.key] = { ch: it.ch, x: it.x, y: it.y, font: it.font, pk: cfg.clockParticle, parts: mine };
      });
      Object.keys(slots).forEach((sk) => {
        if (seen[sk]) return;
        slots[sk].parts.forEach((p) => { p.dead = true; });
        delete slots[sk];
        changed = true;
      });
      started = true;
      if (changed) busyUntil = now + 2000;
    }
    function drawDust(now, k, P) {
      const A = cfg.clockAnim, PS = cfg.clockParticle;
      const damp = Math.pow(0.82, k);
      let alive = 0;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (now >= p.delay && !p.dead) {
          p.vx = (p.vx + (p.tx - p.x) * 0.055 * k) * damp;
          p.vy = (p.vy + (p.ty - p.y) * 0.055 * k) * damp;
        } else if (p.dead) {
          p.vy -= 0.02 * k; p.vx *= damp;              // leftover dust floats away
        }
        p.x += p.vx * k; p.y += p.vy * k;
        p.a = p.dead ? p.a - 0.025 * k : Math.min(1, p.a + 0.03 * k);
        if (p.dead && p.a <= 0) continue;
        parts[alive++] = p;
        if (p.a <= 0) continue;
        const tw = Math.max(0.05, 1 - A * 0.4 * (1 - Math.sin(now * 0.0016 * p.f + p.ph)));
        const wx = Math.sin(now * 0.0007 * p.f + p.ph) * 0.45 * A, wy = Math.cos(now * 0.0006 * p.f + p.ph * 1.3) * 0.45 * A;
        const ps = p.s * PS;
        c.globalAlpha = p.a * tw;
        c.fillStyle = 'rgb(' + P[p.ci] + ')';
        if (ps > 2.6) {                    // big dust is drawn round
          c.beginPath();
          c.arc(p.x + wx, p.y + wy, ps / 2, 0, 6.283);
          c.fill();
        } else c.fillRect(p.x + wx - ps / 2, p.y + wy - ps / 2, ps, ps);
      }
      parts.length = alive;
    }

    // ---- Constellation ----
    const rnd01 = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    function glyphShape(ch) {
      const nodes = [], edges = [];
      const idx = (p) => {
        for (let i = 0; i < nodes.length; i++) if (Math.abs(nodes[i][0] - p[0]) < 0.01 && Math.abs(nodes[i][1] - p[1]) < 0.01) return i;
        nodes.push(p);
        return nodes.length - 1;
      };
      (GLYPHS[ch] || []).forEach((pl) => {
        let prev = -1;
        pl.forEach((p) => { const i = idx(p); if (prev >= 0 && prev !== i) edges.push([prev, i]); prev = i; });
      });
      return { nodes, edges };
    }
    function showStars(items, now) {
      const seen = {};
      let changed = false;
      items.forEach((it) => {
        seen[it.key] = true;
        const old = cslots[it.key];
        // the digit's box: the height of a capital, a bit narrower than its cell
        const bw = it.ch === ':' ? 0 : it.cw * 0.66, bh = it.size * 0.7;
        const bx = it.cx + (it.cw - bw) / 2, by = it.y - bh;
        const sig = it.ch + '|' + Math.round(bx) + '|' + Math.round(by) + '|' + Math.round(bh);
        if (old && old.sig === sig) return;
        changed = true;
        const shape = glyphShape(it.ch);
        const seed = it.ch.charCodeAt(0) * 31 + it.key.charCodeAt(0) * 7 + (+it.key.slice(1) || 0) * 3;
        const from = old ? old.nodes : null;
        // the new digit's stars start where the old digit's stars are, then glide into place
        const nodes = shape.nodes.map((p, i) => {
          const tx = bx + p[0] * bw, ty = by + p[1] * bh;
          const o = from && from.length ? from[i % from.length] : null;
          return {
            sx: o ? o.x : tx, sy: o ? o.y : ty, x: o ? o.x : tx, y: o ? o.y : ty, tx, ty,
            r: 0.75 + rnd01(seed + i) * 0.9, a0: o ? 1 : 0,
            ci: rnd01(seed + i + 50) < 0.7 ? 0 : (rnd01(seed + i + 90) < 0.6 ? 2 : 1),
            ph: rnd01(seed + i + 20) * 6.3, f: 0.6 + rnd01(seed + i + 40) * 1.2,
          };
        });
        if (from && from.length > nodes.length) fading.push({ s: { nodes: from.slice(nodes.length), edges: [], t0: 0, ea0: 1 }, t0: now });
        cslots[it.key] = { ch: it.ch, sig, nodes, edges: shape.edges, t0: reduceMotion ? 0 : now, ea0: old ? 1 : 0 };
      });
      Object.keys(cslots).forEach((sk) => {
        if (seen[sk]) return;
        fading.push({ s: cslots[sk], t0: now });
        delete cslots[sk];
        changed = true;
      });
      if (changed) busyUntil = now + 1500;
    }
    const sprites = {};
    function sprite(col) {
      let s = sprites[col];
      if (s) return s;
      if (Object.keys(sprites).length > 24) Object.keys(sprites).forEach((sk) => { delete sprites[sk]; });
      s = document.createElement('canvas');
      s.width = s.height = 48;
      const g = s.getContext('2d');
      const gr = g.createRadialGradient(24, 24, 0, 24, 24, 24);
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.12, 'rgba(' + col + ',0.95)');
      gr.addColorStop(0.35, 'rgba(' + col + ',0.3)');
      gr.addColorStop(1, 'rgba(' + col + ',0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 48, 48);
      sprites[col] = s;
      return s;
    }
    const ease = (t) => (t >= 1 ? 1 : 1 - Math.pow(1 - Math.max(0, t), 3));
    function drawStars(now, P) {
      const A = cfg.clockAnim, G = cfg.clockGlow;
      const lw = (0.45 + cfg.clockWeight / 450) * Math.max(0.6, fsNow / 140);    // weight: thicker lines and bigger stars
      const unit = (0.75 + cfg.clockWeight / 600) * Math.max(0.55, fsNow / 120) * cfg.clockParticle;
      const dur = 600 + 450 * Math.min(1.5, A);
      c.lineCap = 'round';
      c.lineJoin = 'round';
      const drawSlot = (s, fadeA) => {
        const e = ease((now - s.t0) / dur);
        s.nodes.forEach((n) => { n.x = n.sx + (n.tx - n.sx) * e; n.y = n.sy + (n.ty - n.sy) * e; });
        const ea = fadeA * (s.ea0 + (1 - s.ea0) * e);
        // lines: a soft wide glow, then the thin bright line
        if (s.edges.length && ea > 0.01) {
          c.beginPath();
          s.edges.forEach(([a, b]) => { c.moveTo(s.nodes[a].x, s.nodes[a].y); c.lineTo(s.nodes[b].x, s.nodes[b].y); });
          if (G > 0) {
            c.globalAlpha = ea * 0.13 * G;
            c.strokeStyle = 'rgb(' + P[3] + ')';
            c.lineWidth = lw * 6;
            c.stroke();
          }
          c.globalAlpha = ea * 0.6;
          c.strokeStyle = 'rgb(' + P[1] + ')';
          c.lineWidth = lw;
          c.stroke();
        }
        s.nodes.forEach((n) => {
          const na = fadeA * (n.a0 + (1 - n.a0) * e);
          if (na <= 0.01) return;
          const tw = Math.max(0.1, 1 - A * 0.45 * (0.5 + 0.5 * Math.sin(now * 0.0021 * n.f + n.ph)));
          const rc = n.r * unit;
          c.globalAlpha = na * tw;
          const gs = rc * (3 + 7 * G);
          c.drawImage(sprite(P[n.ci]), n.x - gs / 2, n.y - gs / 2, gs, gs);
          c.fillStyle = '#fff';
          c.beginPath();
          c.arc(n.x, n.y, rc * 0.6, 0, 6.283);
          c.fill();
          if (n.r > 1.3 && G > 0) {          // the brightest stars get a little cross of light
            c.globalAlpha = na * tw * 0.6 * Math.min(1, G);
            c.fillStyle = 'rgb(' + P[n.ci] + ')';
            const L = rc * (3 + 3 * G);
            c.fillRect(n.x - L, n.y - 0.5, L * 2, 1);
            c.fillRect(n.x - 0.5, n.y - L, 1, L * 2);
          }
        });
      };
      Object.keys(cslots).forEach((sk) => drawSlot(cslots[sk], 1));
      fading = fading.filter((f) => {
        const a = 1 - (now - f.t0) / 500;
        if (a <= 0) return false;
        drawSlot(f.s, a);
        return true;
      });
    }

    // ---- Orbit ----
    function sizeOrbit() {
      const S = Math.round(fontSize() * (cfg.clockPos === 'left' ? 2 : 2.1));
      orbitR = S / 2;
      setSize(S + 36, S + 36);
    }
    function drawOrbit(now, P) {
      const A = cfg.clockAnim, G = cfg.clockGlow;
      const cx = W / 2, cy = H / 2, R = orbitR, u = R / 140;
      const d = new Date();
      const sec = d.getSeconds() + d.getMilliseconds() / 1000, min = d.getMinutes() + sec / 60, hr = (d.getHours() % 12) + min / 60;
      const ang = (f) => f * Math.PI * 2 - Math.PI / 2;
      const lw = (0.4 + cfg.clockWeight / 500) * Math.max(0.6, u);
      // the 12 hour marks: little stars round the outside, the quarters brighter
      for (let i = 0; i < 12; i++) {
        const a = ang(i / 12), q = i % 3 === 0;
        const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
        const tw = Math.max(0.1, 1 - A * 0.4 * (0.5 + 0.5 * Math.sin(now * 0.0017 + i * 1.7)));
        c.globalAlpha = (q ? 1 : 0.6) * tw;
        const gs = (q ? 18 : 11) * u * (0.4 + 0.6 * G) * cfg.clockParticle;
        c.drawImage(sprite(q ? P[2] : P[0]), x - gs / 2, y - gs / 2, gs, gs);
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(x, y, (q ? 1.6 : 1) * Math.max(0.7, u) * cfg.clockParticle, 0, 6.283);
        c.fill();
      }
      // orbit rings
      const rings = [[R * 0.4, P[3]], [R * 0.66, P[1]]];
      if (cfg.clockSeconds) rings.push([R * 0.86, P[2]]);
      c.lineWidth = lw;
      rings.forEach(([r, col]) => {
        c.globalAlpha = 0.24;
        c.strokeStyle = 'rgb(' + col + ')';
        c.beginPath();
        c.arc(cx, cy, r, 0, 6.283);
        c.stroke();
      });
      // the sun in the middle, breathing slowly
      const pulse = 1 + A * 0.07 * Math.sin(now * 0.0012);
      const sg = R * 0.55 * (0.45 + 0.55 * G) * pulse;
      c.globalAlpha = 0.9;
      c.drawImage(sprite(P[2]), cx - sg / 2, cy - sg / 2, sg, sg);
      c.globalAlpha = 1;
      c.fillStyle = 'rgb(255, 250, 235)';
      c.beginPath();
      c.arc(cx, cy, R * 0.045, 0, 6.283);
      c.fill();
      // a planet with a fading trail behind it on its ring; the side facing the sun is lit
      const planet = (r, f, size, col, trail) => {
        const a = ang(f);
        c.lineCap = 'round';
        c.strokeStyle = 'rgb(' + col + ')';
        c.lineWidth = Math.max(1, size * 0.6);
        for (let j = 0; j < 12; j++) {
          const fade = 1 - j / 12;
          c.globalAlpha = 0.45 * fade * fade;
          c.beginPath();
          c.arc(cx, cy, r, a - trail * (j + 1) / 12, a - trail * j / 12);
          c.stroke();
        }
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        const g2 = size * (3 + 5 * G);
        c.globalAlpha = 1;
        c.drawImage(sprite(col), x - g2 / 2, y - g2 / 2, g2, g2);
        c.fillStyle = 'rgb(' + col + ')';
        c.beginPath();
        c.arc(x, y, size, 0, 6.283);
        c.fill();
        c.globalAlpha = 0.75;
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(x - (x - cx) / r * size * 0.4, y - (y - cy) / r * size * 0.4, size * 0.45, 0, 6.283);
        c.fill();
        return [x, y];
      };
      planet(R * 0.4, hr / 12, R * 0.068, P[3], 0.55);
      const mp = planet(R * 0.66, min / 60, R * 0.05, P[1], 0.75);
      // a tiny moon circles the minute planet
      const ma = now * 0.0009;
      c.globalAlpha = 0.9;
      c.fillStyle = 'rgb(' + P[0] + ')';
      c.beginPath();
      c.arc(mp[0] + Math.cos(ma) * R * 0.1, mp[1] + Math.sin(ma) * R * 0.1, Math.max(1, R * 0.014 * cfg.clockParticle), 0, 6.283);
      c.fill();
      if (cfg.clockSeconds) planet(R * 0.86, sec / 60, R * 0.026, P[2], 0.9);
    }

    // ---- Glow digits / Minimal: text, one span per character so only a changed digit animates ----
    function showText(ln) {
      const sig = cfg.clockPos + ln.map((s) => s.length).join(',');
      if (sig !== textSig) {
        textSig = sig;
        while (tbox.firstChild) tbox.firstChild.remove();
        Object.keys(chSpans).forEach((sk) => { delete chSpans[sk]; });
        const fill = (parent, g, text) => {
          for (let j = 0; j < text.length; j++) { const s = el('span', 'nt-ch'); parent.appendChild(s); chSpans[g + j] = s; }
        };
        if (cfg.clockPos === 'left') {
          ln.forEach((t, i) => {
            const row = el('div', 'nt-tl' + (i === 2 ? ' nt-tsec' : ''));
            fill(row, 'hms'[i], t);
            tbox.appendChild(row);
          });
        } else {
          const row = el('div', 'nt-tl');
          fill(row, 'h', ln[0]);
          row.appendChild(el('span', 'nt-colon', ':'));
          fill(row, 'm', ln[1]);
          if (ln[2]) { const sx = el('span', 'nt-tsec'); fill(sx, 's', ln[2]); row.appendChild(sx); }
          tbox.appendChild(row);
        }
      }
      ln.forEach((t, i) => {
        for (let j = 0; j < t.length; j++) {
          const s = chSpans['hms'[i] + j];
          if (!s || s.textContent === t[j]) continue;
          const wasSet = s.textContent !== '';
          s.textContent = t[j];
          if (wasSet && cfg.clockAnim > 0 && !reduceMotion) { s.classList.remove('nt-new'); void s.offsetWidth; s.classList.add('nt-new'); }
        }
      });
    }
    function setSparks() {
      const n = reduceMotion ? 0 : Math.round(4 * cfg.clockAnim);
      while (sparks.children.length > n) sparks.lastChild.remove();
      while (sparks.children.length < n) {
        const s = el('span', 'nt-spark');
        const place = () => { s.style.left = (4 + Math.random() * 92) + '%'; s.style.top = (6 + Math.random() * 88) + '%'; };
        place();
        s.style.animationDelay = (-Math.random() * 3.6).toFixed(2) + 's';    // out of step from the start
        s.addEventListener('animationiteration', place);
        sparks.appendChild(s);
      }
    }

    function show(ln, force) {
      const now = performance.now();
      const st = cfg.clockStyle;
      if (st !== style) {           // a new look starts fresh (the stardust flies in again)
        style = st; key = ''; textSig = '';
        parts = []; slots = {}; cslots = {}; fading = []; started = false;
      }
      const k = st + '|' + ln.join('|') + '|' + window.innerHeight + '|' + cfg.clockSize + '|' + cfg.clockPos + '|' + cfg.clockWeight + '|' + cfg.clockParticle;
      if (k === key && !force) return;
      key = k;
      if (st === 'stardust') showDust(layout(ln), now);
      else if (st === 'constellation') showStars(layout(ln), now);
      else if (st === 'orbit') sizeOrbit();
      else showText(ln);
    }
    function frame(now) {
      requestAnimationFrame(frame);
      const st = cfg.clockStyle;
      if (!CANVAS_CLOCKS[st] || !W || st !== style) return;
      const busy = now < busyUntil;
      const gap = st === 'orbit' ? (cfg.clockSeconds ? 30 : 60) : (busy ? 15 : 45);
      if (now - last < gap) return;
      const k = Math.min(3, (now - (last || now)) / 16.7);
      last = now;
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 1;
      c.clearRect(0, 0, W, H);
      c.globalCompositeOperation = 'lighter';
      const P = pal();
      if (st === 'stardust') drawDust(now, k, P);
      else if (st === 'constellation') drawStars(now, P);
      else drawOrbit(now, P);
      c.globalAlpha = 1;
    }
    requestAnimationFrame(frame);
    return { show, refresh: () => { key = ''; }, setSparks, fontSize };
  })();

  // clock look -> page classes and CSS variables (called from applyPage and on resize)
  function applyClock() {
    Object.keys(CLOCK_STYLES).forEach((s) => root.classList.toggle('nt-cs-' + s, cfg.clockStyle === s));
    Object.keys(CLOCK_POS).forEach((p) => root.classList.toggle('nt-cp-' + p, cfg.clockPos === p));
    root.classList.toggle('nt-no-date', !cfg.clockDate);
    const custom = cfg.clockColor === 'custom', cc = hex2rgb(cfg.clockCustom);
    const rs = root.style;
    rs.setProperty('--nt-cc', custom ? cc : '255, 244, 228');
    rs.setProperty('--nt-cg1', custom ? cc : 'var(--nt-pink)');
    rs.setProperty('--nt-cg2', custom ? cc : 'var(--nt-purple)');
    rs.setProperty('--nt-cglow', String(cfg.clockGlow));
    rs.setProperty('--nt-canim', String(reduceMotion ? 0 : cfg.clockAnim));
    rs.setProperty('--nt-cw', String(cfg.clockWeight));
    rs.setProperty('--nt-cpart', String(cfg.clockParticle));
    rs.setProperty('--nt-cw2', String(Math.max(100, cfg.clockWeight - 100)));
    rs.setProperty('--nt-cfs', clockFx.fontSize() + 'px');
    clockFx.setSparks();
    clockFx.refresh();
  }
  window.addEventListener('resize', () => { applyClock(); tickClock(); });

  function applyPage() {
    root.classList.toggle('nt-no-shortcuts', !cfg.showShortcuts);
    root.classList.toggle('nt-no-greet', !cfg.showGreeting);
    applyClock();
    root.classList.toggle('nt-no-nebula', !cfg.nebula);
    root.classList.toggle('nt-glass', cfg.searchStyle !== 'neon');
    $('nt-q').placeholder = 'Search ' + (ENGINES[cfg.engine] || ENGINES.google).name + ' or type a site';
    tickClock();
  }

  const canvas = document.createElement('canvas');
  canvas.id = 'nt-sky';
  document.body.prepend(canvas);
  const nebula = document.createElement('canvas');
  nebula.id = 'nt-nebula';
  document.body.prepend(nebula);

  // Nebula: a few big soft colour clouds, painted once (the browser blurs and drifts them)
  function paintNebula() {
    const nw = 320, nh = Math.round(320 * window.innerHeight / Math.max(1, window.innerWidth));
    nebula.width = nw; nebula.height = nh;
    const nc = nebula.getContext('2d');
    nc.clearRect(0, 0, nw, nh);
    nc.globalCompositeOperation = 'lighter';
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const g = cfg.pos.center || { x: 0.6, y: 0.5 };
    const blobs = [
      [g.x, g.y, 0.42, PURPLE, 0.16], [g.x + 0.12, g.y - 0.1, 0.3, PINK, 0.08],
      [0.12, 0.2, 0.35, PURPLE, 0.09], [0.9, 0.85, 0.32, PINK, 0.07], [0.3, 0.9, 0.3, YELLOW, 0.035],
    ];
    for (let i = 0; i < 5; i++) blobs.push([rnd(), rnd(), 0.12 + rnd() * 0.2, [PURPLE, PINK, YELLOW][i % 3], 0.03 + rnd() * 0.04]);
    blobs.forEach(([x, y, r, col, a]) => {
      const cx = x * nw, cy = y * nh, rr = r * nw;
      const gr = nc.createRadialGradient(cx, cy, 0, cx, cy, rr);
      gr.addColorStop(0, 'rgba(' + col + ',' + a + ')');
      gr.addColorStop(1, 'rgba(' + col + ',0)');
      nc.fillStyle = gr;
      nc.fillRect(0, 0, nw, nh);
    });
  }

  const ctx = canvas.getContext('2d');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Frame rate setting (cfg.fps): 0 = Auto (the screen's own rate), else the most frames per second.
  // Nothing is drawn while a video (or anything else) is fullscreen.
  function frameDue(t, last) {
    if (document.fullscreenElement) return false;
    const f = +cfg.fps;
    return !(f > 0) || t - last >= 1000 / f - 2;
  }
  let stars = [];
  let shooting = null;
  let w = 0, h = 0, dpr = 1;

  function makeStars() {
    const count = Math.round(w * h * BASE_DENSITY * cfg.density);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.3 + 0.3,
      speed: Math.random() * 1.8 + 0.4,
      phase: Math.random() * Math.PI * 2,
      col: Math.random() < cfg.colorStars ? PINK : WHITE,
    }));
    paintNebula();   // its colours follow the palette too
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    makeStars();
  }

  function spawnShootingStar() {
    shooting = {
      x: Math.random() * w * 0.7,
      y: Math.random() * h * 0.4,
      vx: 9 + Math.random() * 4,
      vy: 4 + Math.random() * 2,
      life: 1,
    };
  }

  let lastDraw = 0;
  function draw(t) {
    requestAnimationFrame(draw);
    if (!frameDue(t, lastDraw)) return;
    const k = lastDraw ? Math.min(4, (t - lastDraw) / 16.67) : 1;   // steps since the last frame
    lastDraw = t;
    ctx.clearRect(0, 0, w, h);
    const time = t / 1000;

    for (const s of stars) {
      const tw = reduceMotion ? 0.7 : 0.5 + 0.5 * Math.sin(time * s.speed + s.phase);
      const alpha = 0.15 + tw * 0.85;
  
      const sx = s.x, sy = s.y;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      if (s.rgbOf !== s.col) { s.rgbOf = s.col; s.rgb = 'rgb(' + s.col + ')'; }
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.rgb;
      ctx.fill();

      if (s.r > 1 && tw > 0.7) {
        ctx.beginPath();
        ctx.arc(sx, sy, s.r * 3, 0, Math.PI * 2);
        ctx.globalAlpha = alpha * 0.12;
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
    if (cfg.shooting && !reduceMotion) {
      if (!shooting && Math.random() < 0.002 * k) spawnShootingStar();
      if (shooting) {
        const tail = 14;
        const grad = ctx.createLinearGradient(
          shooting.x, shooting.y,
          shooting.x - shooting.vx * tail, shooting.y - shooting.vy * tail
        );
        grad.addColorStop(0, `rgba(255, 255, 255, ${shooting.life})`);
        grad.addColorStop(0.4, `rgba(${PINK}, ${shooting.life * 0.6})`);
        grad.addColorStop(1, `rgba(${PURPLE}, 0)`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(shooting.x, shooting.y);
        ctx.lineTo(shooting.x - shooting.vx * tail, shooting.y - shooting.vy * tail);
        ctx.stroke();

        shooting.x += shooting.vx * k;
        shooting.y += shooting.vy * k;
        shooting.life -= 0.012 * k;
        if (shooting.life <= 0 || shooting.x > w + 100 || shooting.y > h + 100) shooting = null;
      }
    }
  }

  // ---------- The galaxy in the middle ----------
  function initLikeEffect() {
    const TAU = Math.PI * 2;
    const SPIN = 0.07;          // base rotation speed (radians per second), times cfg.spinSpeed
    const BASE_INDEX = 100000;  // seeds of the galaxy's own stars (collected stars use 0, 1, 2...)
    // the galaxy's turn so far; summed up so changing the spin speed doesn't make it jump
    let spinAngle = 0, spinLast = performance.now();
    const spinSpeed = () => SPIN * (typeof cfg.spinSpeed === 'number' ? cfg.spinSpeed : 1);
    function spinAt(now) {             // the angle right now (call with the current time)
      if (now > spinLast) { spinAngle += (now - spinLast) / 1000 * spinSpeed(); spinLast = now; }
      return spinAngle;
    }
    const STORE = 'nt.galaxy.collected';
    let GSIZE = 460;            // galaxy canvas size (css px), set from the window size

    const css2 = document.createElement('style');
    css2.textContent = `
      #nt-galaxy-glow {
        position: fixed; transform: translate(-50%, -50%); z-index: 0; pointer-events: none;
        filter: blur(9px) saturate(1.3); opacity: 0.85;
      }
      html.nt-fx-off #nt-galaxy-glow { display: none; }
      #nt-galaxy {
        position: fixed; transform: translate(-50%, -50%);
        z-index: ${GALAXY_LAYER === 'front' ? 6 : 0}; pointer-events: none;
        
      }
      #nt-count { display: none !important; }   /* no collecting on the new tab */
      #nt-count-off {
        position: fixed; z-index: 6; pointer-events: none; display: none;
        transform: translateX(-50%); white-space: nowrap;
        font: 700 11px -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
        letter-spacing: 0.16em; text-transform: uppercase; color: rgba(255,255,255,0.5);
      }
    `;
    document.head.appendChild(css2);

    // The galaxy canvas
    const gCanvas = document.createElement('canvas');
    gCanvas.id = 'nt-galaxy';
    let gd = 1;
    // a soft blurred copy behind it gives the dust its glow (blurred by the browser, so it stays cheap)
    const glowCanvas = document.createElement('canvas');
    glowCanvas.id = 'nt-galaxy-glow';
    document.body.appendChild(glowCanvas);
    const gl = glowCanvas.getContext('2d');
    document.body.appendChild(gCanvas);
    const g = gCanvas.getContext('2d');

    const countLabel = document.createElement('div');
    countLabel.id = 'nt-count';
    document.body.appendChild(countLabel);

    const galaxyKey = 'center';
    function sizeGalaxy() {
      const pos = cfg.pos[galaxyKey];
      gCanvas.style.left = (pos.x * 100) + '%';
      gCanvas.style.top = (pos.y * 100) + '%';
      const base = Math.min(window.innerWidth * 0.7, window.innerHeight * 1.6);
      GSIZE = Math.round(Math.max(320, Math.min(2000, base * cfg.galaxySize)));
      gCanvas.style.width = GSIZE + 'px';
      gCanvas.style.height = GSIZE + 'px';
      // sharp on high-DPI screens, but never a giant canvas
      gd = Math.min(window.devicePixelRatio || 1, 2, 2800 / GSIZE);
      gCanvas.width = GSIZE * gd;
      gCanvas.height = GSIZE * gd;
      g.setTransform(gd, 0, 0, gd, 0, 0);
      for (const k of ['left', 'top', 'width', 'height']) glowCanvas.style[k] = gCanvas.style[k];
      glowCanvas.width = glowCanvas.height = Math.round(GSIZE / 3);
      // put the counter just under the galaxy
      const r = gCanvas.getBoundingClientRect();
      const R = (GSIZE / 2) * 0.92;
      countLabel.style.left = (r.left + GSIZE / 2) + 'px';
      countLabel.style.top = (r.top + GSIZE / 2 + R * 0.56 + 14) + 'px';
    }
    sizeGalaxy();
    window.addEventListener('resize', sizeGalaxy);

    // Soft glow sprites for the brightest stars and the freshly exploded dust
    function makeSprite(rgb) {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const x = c.getContext('2d');
      const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.12, 'rgba(' + rgb + ',0.9)');
      gr.addColorStop(0.4, 'rgba(' + rgb + ',0.25)');
      gr.addColorStop(1, 'rgba(' + rgb + ',0)');
      x.fillStyle = gr;
      x.fillRect(0, 0, 64, 64);
      return c;
    }

    // Dust colours: 0 warm white, 1 yellow, 2 pink, 3 purple
    const COLS = ['255, 244, 214', YELLOW, PINK, PURPLE];
    const SPRITES = COLS.map(makeSprite);

    // ----- Galaxy structure: a spiral with a bright core -----
    // wt = share of the dust, c/w = band centre and width, a = brightness, sp = spin speed.
    // The arm bands all turn at the same speed, so the spiral keeps its shape.
    const RINGS = [
      { c: 0.00, w: 0.26, wt: 0.24, a: 0.95, sp: 1.60 },   // dense core
      { c: 0.30, w: 0.10, wt: 0.15, a: 0.95, sp: 1 },      // spiral arms, inner to outer
      { c: 0.46, w: 0.10, wt: 0.15, a: 0.88, sp: 1 },
      { c: 0.62, w: 0.10, wt: 0.14, a: 0.78, sp: 1 },
      { c: 0.78, w: 0.10, wt: 0.12, a: 0.66, sp: 1 },
      { c: 0.94, w: 0.10, wt: 0.08, a: 0.54, sp: 1 },
      { c: 0.65, w: 0.40, wt: 0.12, a: 0.30, sp: 1 },      // loose dust between the arms
    ];

    function rng(seed) {
      let a = seed >>> 0;
      return function () {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    // Spiral settings from the cog menu
    const inRange = (v, lo, hi, d) => (typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
    function shape() {
      return {
        arms: Math.round(inRange(cfg.arms, 1, 6, 2)),
        twist: inRange(cfg.twist, 0, 3, 1),
        width: inRange(cfg.armWidth, 0.2, 3, 1),
        core: inRange(cfg.coreSize, 0.3, 2.5, 1),
        loose: inRange(cfg.looseDust, 0, 0.6, 0.18),
      };
    }
    function pickRing(rnd, sh) {
      const w = RINGS.map((rg, i) => (i === 0 ? rg.wt * Math.min(1.6, sh.core) : (i === 6 ? sh.loose : rg.wt)));
      let q = rnd() * w.reduce((a, b) => a + b, 0);
      let gi = 0;
      for (; gi < RINGS.length - 1; gi++) {
        if (q < w[gi]) break;
        q -= w[gi];
      }
      return gi;
    }
    // Angle of a spiral arm at radius r: a logarithmic spiral that trails as the galaxy turns
    function armAngle(arm, r, sh) {
      return arm * TAU / sh.arms - sh.twist * 2.6 * Math.log(Math.max(r, 0.12) / 0.12);
    }
    const gauss = (rnd) => (rnd() + rnd() + rnd() - 1.5) / 1.5;   // soft bell curve, -1 to 1

    // Each collected star breaks into 7-10 glowing pieces. Every piece lands on its own spot of a
    // spiral arm and leaves a streak of dust along it. Seeded, so the same galaxy comes back after a reload.
    function makeCluster(index, born, landed) {
      const rnd = rng(index * 9973 + 12345);
      const sh = shape();
      const coreW = RINGS[0].w * sh.core;
      const cluster = { index, parts: [], pieces: [], born, dead: 0, f: 1 };
      const nPieces = 7 + Math.floor(rnd() * 4);                // 7 to 10 pieces
      const firstColor = Math.floor(rnd() * COLS.length);

      for (let i = 0; i < nPieces; i++) {
        const gi = pickRing(rnd, sh);
        const ring = RINGS[gi];
        const arm = Math.floor(rnd() * sh.arms) % sh.arms;
        let r, th;
        if (gi === 0) { r = Math.pow(rnd(), 1.5) * coreW; th = rnd() * TAU; }
        else if (gi === 6) { r = 0.22 + rnd() * 0.85; th = rnd() * TAU; }
        else { r = ring.c + (rnd() + rnd() - 1) * ring.w; th = armAngle(arm, r, sh); }
        r = Math.max(0.03, Math.min(1.1, r));
        cluster.pieces.push({
          gi, arm, r, th,                                        // where it lands (ring-local angle)
          col: (firstColor + i) % COLS.length,                   // colours cycle, so the pieces differ
          size: 2 + rnd() * 2,                                   // 2 to 4 px
          landed: !!landed, landT: landed ? born : 0, landAt: 0, t0: 0,
          e: 0, flash: 0, parts: [], trail: [],
          phi0: 0, omega: 0, ex: 0, orbit: 0, landD: 0, rho: 1, dphi: 0,
        });
      }

      for (let k = 0; k < cfg.dust; k++) {
        const pc = cluster.pieces[k % nPieces];
        const gi = pc.gi;
        let r, th;
        if (gi === 0) {
          r = Math.pow(rnd(), 1.5) * coreW;
          th = rnd() * TAU;
        } else if (gi === 6) {
          r = pc.r + (rnd() + rnd() - 1) * 0.15;
          th = pc.th + (rnd() + rnd() - 1) * 0.5;                // a loose clump around the landing spot
        } else {
          r = pc.r + (rnd() + rnd() - 1) * 0.16;                 // a streak along the arm
          const spread = 0.12 * sh.width / Math.max(r, 0.2);
          th = armAngle(pc.arm, r, sh) + gauss(rnd) * spread;
          r *= 1 + gauss(rnd) * 0.07 * sh.width;
        }
        r = Math.max(gi === 0 ? 0.002 : 0.03, Math.min(1.15, r));   // the core is filled right to the centre

        // half the dust takes its piece's colour, the rest follows the warm-to-cool gradient
        const cq = rnd();
        let col;
        if (rnd() < 0.5) col = pc.col;
        else if (gi === 0) col = cq < 0.45 ? 0 : (cq < 0.8 ? 1 : 2);
        else if (r < 0.55) col = cq < 0.2 ? 0 : (cq < 0.45 ? 1 : (cq < 0.75 ? 2 : 3));
        else col = cq < 0.1 ? 0 : (cq < 0.3 ? 1 : (cq < 0.65 ? 2 : 3));

        const part = {
          x: Math.cos(th) * r, y: Math.sin(th) * r,
          s: gi === 6 ? 0.8 + rnd() * 0.7 : 0.9 + rnd() * 0.9,
          gi, col, ph: rnd() < 0.5 ? 0 : 1,
          bright: rnd() < 0.004, tw: rnd() * TAU, c: cluster, pc,
        };
        cluster.parts.push(part);
        pc.parts.push(part);
      }
      return cluster;
    }

    let clusters = [];
    let buckets = [];       // [ring][colour][phase] -> dust particles
    let brights = [];       // the few big glowing stars
    let radius = 0;         // current galaxy radius (eases toward its target)
    const introStart = cfg.intro && !reduceMotion ? performance.now() : 0;
    let pulse = 0;          // brightness boost when a new star lands

    function resetBuckets() {
      buckets = RINGS.map(() => COLS.map(() => [[], []]));
      brights = [];
    }
    function bucketCluster(c) {
      for (const p of c.parts) {
        if (p.bright) brights.push(p);
        else buckets[p.gi][p.col][p.ph].push(p);
      }
    }
    function rebuild() {
      resetBuckets();
      clusters.forEach(bucketCluster);
    }
    function alive() { return clusters.filter((c) => !c.dead && !c.base); }   // collected stars
    function allAlive() { return clusters.filter((c) => !c.dead); }

    // The galaxy's own stars, so it is full even before you collect any
    function buildBase() {
      clusters = clusters.filter((c) => !c.base);
      const n = Math.round(Math.min(200, Math.max(0, cfg.baseStars || 0)));
      const old = performance.now() - 10000;
      const base = [];
      for (let i = 0; i < n; i++) {
        const c = makeCluster(BASE_INDEX + i, old, true);
        c.base = true;
        base.push(c);
      }
      clusters = base.concat(clusters);
      rebuild();
    }

    let collected = 0;
    try { collected = parseInt(localStorage.getItem(STORE), 10) || 0; } catch (e) {}
    for (let i = 0; i < collected; i++) clusters.push(makeCluster(i, performance.now() - 10000, true));
    buildBase();

    function refreshInfo() {
      const n = alive().length;
      collected = n;
      countLabel.textContent = '✦ ' + n + (n === 1 ? ' star' : ' stars');
      countLabel.style.display = cfg.showCount && n > 0 ? 'block' : 'none';
      try { localStorage.setItem(STORE, String(n)); } catch (e) {}
    }
    refreshInfo();

    // shape of the galaxy on screen, for the orbiting shortcut stars and the search bar
    const geom = { tilt: -0.42, flat: 0.42, radius: 0, maxR: 0 };
    function getGeom() {
      const r = gCanvas.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, tilt: geom.tilt, flat: geom.flat,
        radius: geom.radius, maxR: geom.maxR || (GSIZE / 2) * 0.92 };
    }

    let lastG = 0;
    let lastDrawT = 0;
    let hadContent = false;

    // ----- 3D view (cog "View": 3D / Flat). Points live in the disc's plane in units of the radius
    // (x, y in the disc, z up out of it); pitch 0 = straight from above. No mouse: the camera only sways slowly.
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
    // a cloud of faint stars around the disc (the halo): they drift past each other as the camera sways
    const halo3d = [];
    for (let i = 0; i < 320; i++) {
      const u = Math.random() * 2 - 1, a = Math.random() * TAU, r = 0.35 + Math.pow(Math.random(), 0.7) * 0.7;
      const q = Math.sqrt(1 - u * u);
      halo3d.push({ x: q * Math.cos(a) * r, y: q * Math.sin(a) * r, z: u * r * 0.55, s: 0.6 + Math.random() * 0.9,
        col: Math.floor(Math.random() * 4), tw: Math.random() * TAU, a: 0.18 + Math.random() * 0.35 });
    }
    function z3d(p) {                    // each speck's height above or below the disc (thick in the middle)
      if (p.z3 === undefined) {
        const r = Math.hypot(p.x, p.y);
        const h = p.gi === 0 ? 0.03 + 0.2 * Math.max(0, 1 - r / 0.38) : 0.025 + 0.05 * Math.exp(-r * 3);
        p.z3 = gauss3d() * h;
      }
      return p.z3;
    }
    function drawGalaxy3D(now, tilt, flat, sizeScale, ci, spinNow) {
      const pitch = Math.acos(Math.max(0.12, Math.min(0.97, flat))) + 0.1 * Math.sin(now / 9000);
      const yaw = 0.2 * Math.sin(now / 15000);
      const P = cam3d(pitch, yaw, tilt, 2.6);
      const cp = Math.cos(pitch);
      const R = radius;
      g.save();
      g.translate(GSIZE / 2, GSIZE / 2);
      g.globalCompositeOperation = 'lighter';

      // haze over the disc, seen at the camera's angle
      g.save(); g.rotate(tilt); g.scale(1, Math.max(0.15, cp));
      const haze = g.createRadialGradient(0, 0, 0, 0, 0, R * 1.15);
      haze.addColorStop(0, 'rgba(' + PINK + ',' + (0.10 * ci) + ')');
      haze.addColorStop(0.5, 'rgba(' + PURPLE + ',' + (0.08 * ci) + ')');
      haze.addColorStop(1, 'rgba(90,30,160,0)');
      g.globalAlpha = 1; g.fillStyle = haze; g.beginPath(); g.arc(0, 0, R * 1.15, 0, TAU); g.fill();
      g.restore();

      const ss = Math.min(1.15, sizeScale);
      // dust and stars, split into the far half (behind the core) and the near half (in front of it)
      const pass = (front) => {
        for (let gi = 0; gi < RINGS.length; gi++) {
          const ring = RINGS[gi];
          const ang = spinNow * ring.sp;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          for (let col = 0; col < COLS.length; col++) {
            for (let ph = 0; ph < 2; ph++) {
              const arr = buckets[gi][col][ph];
              if (!arr.length) continue;
              const shimmer = 0.8 + 0.2 * Math.sin(now / 700 + ph * 3.1 + gi);
              g.globalAlpha = Math.min(1, ring.a * shimmer * (1 + pulse * 0.8) * (front ? 1 : 0.72));
              g.fillStyle = 'rgb(' + COLS[col] + ')';
              g.beginPath();
              for (let i = 0; i < arr.length; i++) {
                const p = arr[i];
                const pe = p.pc.e;
                if (pe < 0.001 || p.c.f <= 0) continue;
                const q = P(p.x * ca - p.y * sa, p.x * sa + p.y * ca, z3d(p));
                if ((q[3] >= 0) !== front) continue;
                const d = Math.min(2.8, p.s * ss * p.c.f * (0.35 + 0.65 * pe) * q[2]);
                g.rect(q[0] * R - d / 2, q[1] * R - d / 2, d, d);
              }
              g.fill();
            }
          }
        }
        // halo stars
        const ha = spinNow * 0.35, hc = Math.cos(ha), hs = Math.sin(ha);
        for (const h of halo3d) {
          const q = P(h.x * hc - h.y * hs, h.x * hs + h.y * hc, h.z);
          if ((q[3] >= 0) !== front) continue;
          const edge = Math.max(0, Math.min(1, (1.06 - Math.hypot(q[0], q[1])) / 0.2));
          if (edge <= 0) continue;
          g.globalAlpha = h.a * edge * (0.6 + 0.4 * Math.sin(now / 800 + h.tw)) * Math.min(1, ci * 1.6);
          g.fillStyle = 'rgb(' + COLS[h.col] + ')';
          const d = Math.min(2.2, h.s * ss * q[2]);
          g.fillRect(q[0] * R - d / 2, q[1] * R - d / 2, d, d);
        }
        // big glowing stars
        for (const p of brights) {
          const pe = p.pc.e;
          if (pe < 0.001 || p.c.f <= 0) continue;
          const a = spinNow * RINGS[p.gi].sp;
          const ca = Math.cos(a), sa = Math.sin(a);
          const q = P(p.x * ca - p.y * sa, p.x * sa + p.y * ca, z3d(p));
          if ((q[3] >= 0) !== front) continue;
          const tw = 0.5 + 0.5 * Math.sin(now / 500 + p.tw);
          const sz = (5 + 5 * tw) * sizeScale * q[2];
          g.globalAlpha = (0.35 + 0.65 * tw) * p.c.f * pe;
          g.drawImage(SPRITES[p.col], q[0] * R - sz, q[1] * R - sz, sz * 2, sz * 2);
        }
        // the dust of a piece that just landed sparkles brightly for a moment
        for (const c of clusters) {
          if (c.f <= 0) continue;
          for (const pc of c.pieces) {
            if (pc.flash < 0.02) continue;
            g.globalAlpha = pc.flash * 0.8 * c.f;
            for (const p of pc.parts) {
              if (p.bright) continue;
              const a = spinNow * RINGS[p.gi].sp;
              const ca = Math.cos(a), sa = Math.sin(a);
              const q = P(p.x * ca - p.y * sa, p.x * sa + p.y * ca, z3d(p));
              if ((q[3] >= 0) !== front) continue;
              const sz = (2.5 + 2 * pc.flash) * sizeScale * q[2];
              g.drawImage(SPRITES[p.col], q[0] * R - sz, q[1] * R - sz, sz * 2, sz * 2);
            }
          }
        }
      };
      pass(false);

      // the core is a round bulge (not a flat ellipse) in the middle of the disc
      const core = R * 0.42 * shape().core;
      const bloom = Math.min(1, (0.55 + 0.15 * Math.sin(now / 900)) * ci + pulse * 0.5);
      g.save(); g.rotate(tilt); g.scale(1, 0.55 + 0.3 * cp);
      const cg = g.createRadialGradient(0, 0, 0, 0, 0, core);
      cg.addColorStop(0, 'rgba(255,248,225,' + bloom + ')');
      cg.addColorStop(0.25, 'rgba(' + YELLOW + ',' + (0.5 * ci) + ')');
      cg.addColorStop(0.6, 'rgba(' + PINK + ',' + (0.22 * ci) + ')');
      cg.addColorStop(1, 'rgba(' + PURPLE + ',0)');
      g.globalAlpha = 1; g.fillStyle = cg;
      g.beginPath(); g.arc(0, 0, core, 0, TAU); g.fill();
      // a dark dust lane where the near side of the disc passes in front of the bulge
      g.globalCompositeOperation = 'destination-out';
      g.translate(0, core * 0.16 * Math.sin(pitch) / (0.55 + 0.3 * cp)); g.scale(1, 0.12 + 0.35 * cp);
      const lg = g.createRadialGradient(0, 0, 0, 0, 0, core * 0.95);
      lg.addColorStop(0, 'rgba(0,0,0,0.55)');
      lg.addColorStop(0.6, 'rgba(0,0,0,0.25)');
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = lg; g.beginPath(); g.arc(0, 0, core * 0.95, 0, TAU); g.fill();
      g.restore();
      g.globalCompositeOperation = 'lighter';

      pass(true);
      g.restore();
    }

    function drawGalaxy(now) {
      const dtG = Math.min(100, Math.max(1, now - (lastDrawT || now - 33)));
      lastDrawT = now;
      const k33 = dtG / 33;                                      // keeps the easing the same at 30 and 60 fps

      const before = clusters.length;
      clusters = clusters.filter((c) => !c.dead || now - c.dead < 900);
      if (clusters.length !== before) rebuild();

      if (!clusters.length) {
        if (hadContent) { g.clearRect(0, 0, GSIZE, GSIZE); gl.clearRect(0, 0, glowCanvas.width, glowCanvas.height); hadContent = false; radius = 0; }
        return;
      }
      hadContent = true;

      const n = allAlive().length;
      const maxR = (GSIZE / 2) * 0.92;
      const target = maxR * (0.30 + 0.70 * (1 - Math.exp(-n / 30)));
      // the galaxy is its full size from the first frame (no growing)
      radius = radius ? radius + (target - radius) * (1 - Math.pow(0.95, k33)) : target;
      const sizeScale = Math.min(1.2, Math.max(0.8, GSIZE / 720));   // fine dust, even on a huge galaxy
      pulse *= Math.pow(0.94, k33);
      const tilt = (cfg.galaxyAngle || 0) * Math.PI / 180;
      const flat = Math.min(1, Math.max(0.12, cfg.galaxyFlat));
      // intro: the galaxy swirls into place, fast at first and slowing to its calm turn
      const iu = introStart ? Math.min(1, (now - introStart) / 2600) : 1;
      const spinNow = spinAt(now) - 2.2 * Math.pow(1 - iu, 3);
      if (iu < 1) pulse = Math.max(pulse, 0.9 * (1 - iu));
      geom.tilt = tilt; geom.flat = flat; geom.radius = radius; geom.maxR = maxR;

      // every star is already in place: its dust fades in over 0.9 s after it was added, and fades out when it goes
      for (const c of clusters) {
        c.f = c.dead ? Math.max(0, 1 - (now - c.dead) / 900) : 1;
        for (const pc of c.pieces) {
          const k = Math.min(1, Math.max(0, (now - pc.landT) / 900));
          pc.e = 1 - Math.pow(1 - k, 3);
          pc.flash = k < 1 ? 1 - k : 0;
        }
      }

      g.clearRect(0, 0, GSIZE, GSIZE);
      g.save();
      g.save();
      g.translate(GSIZE / 2, GSIZE / 2);
      g.rotate(tilt);
      g.scale(1, flat);
      g.globalCompositeOperation = 'lighter';

      const ci = Math.min(1, 0.3 + n * 0.035);
      if (cfg.galaxyView !== '2d') {          // 3D: draw without the flat squash, then copy to the glow canvas
        g.restore();
        drawGalaxy3D(now, tilt, flat, sizeScale, ci, spinNow);
        g.restore();
        gl.clearRect(0, 0, glowCanvas.width, glowCanvas.height);
        gl.drawImage(gCanvas, 0, 0, glowCanvas.width, glowCanvas.height);
        return;
      }

      // faint pink-purple nebula haze behind everything
      const haze = g.createRadialGradient(0, 0, 0, 0, 0, radius * 1.15);
      haze.addColorStop(0, 'rgba(' + PINK + ',' + (0.10 * ci) + ')');
      haze.addColorStop(0.5, 'rgba(' + PURPLE + ',' + (0.08 * ci) + ')');
      haze.addColorStop(1, 'rgba(90,30,160,0)');
      g.globalAlpha = 1;
      g.fillStyle = haze;
      g.beginPath();
      g.arc(0, 0, radius * 1.15, 0, TAU);
      g.fill();

      // glowing core: white, then yellow, then pink
      const bloom = Math.min(1, (0.55 + 0.15 * Math.sin(now / 900)) * ci + pulse * 0.5);
      const cg = g.createRadialGradient(0, 0, 0, 0, 0, radius * 0.42 * shape().core);
      cg.addColorStop(0, 'rgba(255,248,225,' + bloom + ')');
      cg.addColorStop(0.25, 'rgba(' + YELLOW + ',' + (0.5 * ci) + ')');
      cg.addColorStop(0.6, 'rgba(' + PINK + ',' + (0.22 * ci) + ')');
      cg.addColorStop(1, 'rgba(' + PURPLE + ',0)');
      g.fillStyle = cg;
      g.beginPath();
      g.arc(0, 0, radius * 0.42 * shape().core, 0, TAU);
      g.fill();

      // the stippled dust, ring by ring (inner rings spin faster)
      for (let gi = 0; gi < RINGS.length; gi++) {
        const ring = RINGS[gi];
        g.save();
        g.rotate(spinNow * ring.sp);
        for (let col = 0; col < COLS.length; col++) {
          for (let ph = 0; ph < 2; ph++) {
            const arr = buckets[gi][col][ph];
            if (!arr.length) continue;
            const shimmer = 0.8 + 0.2 * Math.sin(now / 700 + ph * 3.1 + gi);
            g.globalAlpha = Math.min(1, ring.a * shimmer * (1 + pulse * 0.8));
            g.fillStyle = 'rgb(' + COLS[col] + ')';
            g.beginPath();
            for (let i = 0; i < arr.length; i++) {
              const p = arr[i];
              const pe = p.pc.e;
              if (pe < 0.001 || p.c.f <= 0) continue;           // not landed yet
              const d = p.s * sizeScale * p.c.f * (0.35 + 0.65 * pe);
              g.rect(p.x * radius - d / 2, p.y * radius - d / 2, d, d);
            }
            g.fill();
          }
        }
        g.restore();
      }

      // big glowing stars
      for (const p of brights) {
        const pe = p.pc.e;
        if (pe < 0.001 || p.c.f <= 0) continue;
        const a = spinNow * RINGS[p.gi].sp;
        const ca = Math.cos(a), sa = Math.sin(a);
        const x = (p.x * ca - p.y * sa) * radius;
        const y = (p.x * sa + p.y * ca) * radius;
        const tw = 0.5 + 0.5 * Math.sin(now / 500 + p.tw);
        const sz = (5 + 5 * tw) * sizeScale;
        g.globalAlpha = (0.35 + 0.65 * tw) * p.c.f * pe;
        g.drawImage(SPRITES[p.col], x - sz, y - sz, sz * 2, sz * 2);
      }

      // the dust of a piece that just landed sparkles brightly for a moment
      for (const c of clusters) {
        if (c.f <= 0) continue;
        for (const pc of c.pieces) {
          if (pc.flash < 0.02) continue;
          const sz = (2.5 + 2 * pc.flash) * sizeScale;
          g.globalAlpha = pc.flash * 0.8 * c.f;
          for (const p of pc.parts) {
            if (p.bright) continue;
            const a = spinNow * RINGS[p.gi].sp;
            const ca = Math.cos(a), sa = Math.sin(a);
            const x = (p.x * ca - p.y * sa) * radius;
            const y = (p.x * sa + p.y * ca) * radius;
            g.drawImage(SPRITES[p.col], x - sz, y - sz, sz * 2, sz * 2);
          }
        }
      }

      g.restore();
      g.restore();
      gl.clearRect(0, 0, glowCanvas.width, glowCanvas.height);
      gl.drawImage(gCanvas, 0, 0, glowCanvas.width, glowCanvas.height);
    }

    function galaxyLoop(now) {
      requestAnimationFrame(galaxyLoop);
      if (!frameDue(now, lastG)) return;
      lastG = now;
      drawGalaxy(now);
    }
    requestAnimationFrame(galaxyLoop);

    // Rebuild the landed dust with the current spiral settings (same seeds, so it is the same galaxy)
    let reshapeTimer = 0;
    function reshape() {
      clearTimeout(reshapeTimer);
      reshapeTimer = setTimeout(() => {
        clusters = clusters.map((c) => {
          if (c.dead || c.pieces.some((pc) => !pc.landed)) return c;
          const nc = makeCluster(c.index, c.born, true);
          nc.base = c.base;
          return nc;
        });
        rebuild();
      }, 120);
    }
    function resetGalaxy() {
      clusters = clusters.filter((c) => c.base);
      rebuild();
      refreshInfo();
    }
    function refreshPalette() {
      COLS[1] = YELLOW; COLS[2] = PINK; COLS[3] = PURPLE;
      for (let i = 1; i < 4; i++) SPRITES[i] = makeSprite(COLS[i]);
    }
    function glow(v) { pulse = Math.max(pulse, v); }
    return { sizeGalaxy, refreshInfo, refreshPalette, resetGalaxy, reshape, buildBase, getGeom, glow, getKey: () => galaxyKey };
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
      #nt-cog:hover, #nt-cog.igm-open { opacity: 1; color: rgb(var(--nt-pink)); transform: rotate(60deg); }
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
        border-image: linear-gradient(90deg, rgb(var(--nt-purple)), rgb(var(--nt-pink)), rgb(var(--nt-yellow))) 1;
      }
      #nt-menu .igm-sec {
        margin: 14px 0 4px; font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase;
        color: rgb(var(--nt-pink));
      }
      #nt-menu .igm-row { display: flex; align-items: center; justify-content: space-between; padding: 5px 0; gap: 10px; }
      #nt-menu .igm-lab { color: #c8c8c8; }
      #nt-menu .igm-val { color: #fff; font-weight: 700; font-variant-numeric: tabular-nums; }
      #nt-menu input[type=range] { width: 100%; margin: 0 0 4px; accent-color: rgb(var(--nt-pink)); }
      #nt-menu select {
        background: #161616; color: #fff; border: 1px solid #333; border-radius: 8px; padding: 4px 6px; font-size: 12px;
      }
      #nt-menu .igm-text {
        width: 150px; background: #161616; color: #fff; border: 1px solid #333; border-radius: 8px;
        padding: 5px 8px; font-size: 12px; outline: none;
      }
      #nt-menu .igm-text:focus { border-color: rgb(var(--nt-pink)); }
      #nt-menu input[type=color] { width: 34px; height: 24px; border: 1px solid #333; border-radius: 6px; padding: 0; background: none; cursor: pointer; }
      #nt-menu .igm-sw {
        width: 38px; height: 22px; border-radius: 11px; border: 0; background: #333; position: relative; cursor: pointer; padding: 0;
        flex: none; transition: background .15s;
      }
      #nt-menu .igm-sw::after {
        content: ''; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%;
        background: #fff; transition: transform .15s;
      }
      #nt-menu .igm-sw.igm-on { background: rgb(var(--nt-pink)); }
      #nt-menu .igm-sw.igm-on::after { transform: translateX(16px); }
      #nt-menu .igm-btns { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
      #nt-menu .igm-btn {
        background: #1a1a1a; color: #e6e6e6; border: 1px solid #333; border-radius: 8px; padding: 6px 10px;
        font-size: 12px; cursor: pointer;
      }
      #nt-menu .igm-btn:hover { border-color: rgb(var(--nt-pink)); color: #fff; }
      #nt-menu .igm-btn.igm-danger:hover { border-color: #ff4d4d; color: #ff8a8a; }
      #nt-menu .igm-note { color: #7a7a7a; font-size: 11px; margin: 2px 0 0; }
      #nt-move {
        position: fixed; z-index: ${Z_UI + 100}; width: 120px; height: 120px; margin: -60px 0 0 -60px; border-radius: 50%;
        border: 2px dashed rgb(var(--nt-yellow)); cursor: grab; touch-action: none;
        background: rgba(255,255,255,0.04); box-shadow: 0 0 24px rgba(255,255,255,0.15);
      }
      #nt-movebar {
        position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); z-index: ${Z_UI + 100};
        display: flex; align-items: center; gap: 12px; padding: 8px 8px 8px 16px; border-radius: 12px;
        background: rgba(10,10,10,0.94); border: 1px solid #2a2a2a; color: #fff;
        font: 13px -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      }
      #nt-movebar button {
        background: rgb(var(--nt-pink)); color: #fff; border: 0; border-radius: 8px; padding: 6px 14px;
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
    cog.title = 'Star sky settings';
    cog.setAttribute('aria-label', 'Star sky settings');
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
    menu.appendChild(h('div', 'igm-title', '✦ Star sky settings'));

    // ----- Simple / Advanced (user, Dec 2026) -----
    // Simple shows only the main rows; every hidden setting keeps its value and keeps working (presets and
    // Reset still cover all of them). The choice is shared by every look on this site.
    const MODE_KEY = 'rice.menuMode';
    let menuMode = 'simple';
    try { if (localStorage.getItem(MODE_KEY) === 'advanced') menuMode = 'advanced'; } catch (e) {}
    const SIMPLE = new Set(['galaxyView', 'likeEffect', 'collectStyle', 'galaxySize', 'swirlSize', 'clockStyle', 'clockPos', 'clockHour12', 'clockDate', 'showGreeting', 'showShortcuts', 'intro', 'engine', 'density', 'nebula']);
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
      return sel;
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

    const reshape = () => fxApi.reshape();
    const pct = (v) => Math.round(v * 100) + '%';
    const x2 = (v) => v.toFixed(2).replace(/0$/, '') + '×';
    const restars = () => { makeStars(); };

    // ----- Sky -----
    section('Sky');
    addSlider('Star amount', 'density', 0.2, 2.5, 0.1, x2, restars);
    addSlider('Coloured stars', 'colorStars', 0, 0.6, 0.02, pct, restars);
    addToggle('Shooting stars', 'shooting', () => {});
    addSelect('Frame rate', 'fps', [['0', 'Auto (screen rate)'], ['60', '60 fps'], ['30', '30 fps'], ['20', '20 fps'], ['15', '15 fps (lightest)']], () => { cfg.fps = +cfg.fps || 0; saveCfg(); });
    addToggle('Nebula clouds', 'nebula', applyPage);
    addToggle('Opening animation', 'intro', () => {});

    // ----- Like effect -----
    section('Galaxy');
    addToggle('Show galaxy', 'likeEffect', applyCfg);
    addSlider('Galaxy size', 'galaxySize', 0.5, 1.6, 0.05, x2, applyCfg);
    let baseTimer = 0;
    addSlider('Galaxy fullness', 'baseStars', 0, 150, 5, (v) => String(Math.round(v)), () => {
      clearTimeout(baseTimer);
      baseTimer = setTimeout(() => fxApi.buildBase(), 150);
    });
    addSelect('View', 'galaxyView', [['3d', '3D'], ['2d', 'Flat (2D)']], () => {});
    addSlider('View from above', 'galaxyFlat', 0.15, 1, 0.01, pct, () => {});
    addSlider('Galaxy angle', 'galaxyAngle', -90, 90, 1, (v) => Math.round(v) + '°', () => {});
    addSlider('Spin speed', 'spinSpeed', 0, 4, 0.1, x2, () => {});
    addSlider('Spiral arms', 'arms', 1, 6, 1, (v) => String(Math.round(v)), reshape);
    addSlider('Arm twist', 'twist', 0.2, 2.5, 0.05, x2, reshape);
    addSlider('Arm thickness', 'armWidth', 0.4, 2.5, 0.05, x2, reshape);
    addSlider('Core size', 'coreSize', 0.5, 2, 0.05, x2, reshape);
    addSlider('Dust between arms', 'looseDust', 0, 0.5, 0.02, pct, reshape);
    addSlider('Dust density', 'dust', 60, 400, 10, (v) => String(Math.round(v)), reshape);
    addButtons([
      ['Move galaxy here', () => startMove()],
      ['Reset position', () => {
        const k = fxApi.getKey();
        cfg.pos[k] = clone(DEFAULTS.pos[k]);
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
      const paint = () => { fxApi.refreshPalette(); makeStars(); setPalette(); };
      sel.addEventListener('change', () => {
        cfg.preset = sel.value;
        if (PRESETS[sel.value]) {
          const p = PRESETS[sel.value];
          cfg.colors = { purple: p.purple, pink: p.pink, yellow: p.yellow };
        }
        setPalette(); paint(); saveCfg(); syncAll();
      });
      syncers.push(() => { sel.value = cfg.preset; });
      row.appendChild(sel);
      menu.appendChild(row);
      [['purple', 'Outer glow'], ['pink', 'Middle'], ['yellow', 'Core']].forEach(([key, label]) => {
        const r = h('div', 'igm-row');
        r.appendChild(h('span', 'igm-lab', label));
        const ci = document.createElement('input');
        ci.type = 'color';
        ci.addEventListener('input', () => {
          cfg.colors[key] = ci.value;
          cfg.preset = 'custom';
          setPalette(); paint(); saveCfg(); sel.value = 'custom';
        });
        colorInputs[key] = ci;
        syncers.push(() => { ci.value = cfg.colors[key]; });
        r.appendChild(ci);
        menu.appendChild(r);
      });
    }

    // ----- Clock: its own look, size and place (same setting names as the other looks' new tabs) -----
    section('Clock');
    const clockNow = () => { applyClock(); tickClock(); };
    addSelect('Clock style', 'clockStyle', Object.keys(CLOCK_STYLES).map((k) => [k, CLOCK_STYLES[k]]), clockNow);
    addSelect('Position', 'clockPos', Object.keys(CLOCK_POS).map((k) => [k, CLOCK_POS[k]]), clockNow);
    addSlider('Clock size', 'clockSize', 0.5, 1.8, 0.05, x2, clockNow);
    const WEIGHTS = { 100: 'Thin', 200: 'Extra light', 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'Semibold', 700: 'Bold' };
    addSlider('Font weight', 'clockWeight', 100, 700, 100, (v) => WEIGHTS[v] || String(v), clockNow);
    addSlider('Particle size', 'clockParticle', 0.4, 2.5, 0.05, x2, clockNow);
    addToggle('12-hour clock', 'clockHour12', clockNow);
    addToggle('Show seconds', 'clockSeconds', clockNow);
    addToggle('Show date', 'clockDate', clockNow);
    {
      const today = new Date();
      addSelect('Date format', 'clockDateFormat', Object.keys(DATE_FORMATS).map((k) => [k, dateText(today, k)]), clockNow);
    }
    {
      const row = h('div', 'igm-row');
      row.appendChild(h('span', 'igm-lab', 'Clock colour'));
      const box = h('span', null);
      box.style.cssText = 'display:flex;align-items:center;gap:6px';
      const sel = document.createElement('select');
      [['preset', 'Follows preset'], ['custom', 'Custom']].forEach(([v, t]) => {
        const o = h('option', null, t); o.value = v; sel.appendChild(o);
      });
      const ci = document.createElement('input');
      ci.type = 'color';
      sel.addEventListener('change', () => { cfg.clockColor = sel.value; saveCfg(); clockNow(); });
      ci.addEventListener('input', () => {
        cfg.clockCustom = ci.value;
        cfg.clockColor = 'custom';
        sel.value = 'custom';
        saveCfg(); clockNow();
      });
      syncers.push(() => { sel.value = cfg.clockColor; ci.value = cfg.clockCustom.toLowerCase(); });
      box.appendChild(sel);
      box.appendChild(ci);
      row.appendChild(box);
      menu.appendChild(row);
    }
    addSlider('Glow', 'clockGlow', 0, 2, 0.05, pct, clockNow);
    addSlider('Animation', 'clockAnim', 0, 2, 0.05, pct, clockNow);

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
      const LOCAL_KEY = 'nt.presets.v1';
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
        + '#' + menu.id + ' .igm-text:focus { border-color: rgb(var(--' + menu.id.replace('-menu', '') + '-pink)); }';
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
        oldClockKeys(s, cfg);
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
        fixClock(cfg);
        setPalette(); fxApi.refreshPalette(); makeStars();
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
      const toCode = (p) => 'NTAB1:' + btoa(unescape(encodeURIComponent(JSON.stringify({ name: p.name, s: p.s }))));
      const fromCode = (t) => {
        const m = String(t).trim().match(/^NTAB1:([A-Za-z0-9+/=]+)$/);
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
      setPalette(); fxApi.refreshPalette(); makeStars();
      saveCfg(); applyCfg(); syncAll();
    }, true]]);
    menu.appendChild(h('div', 'igm-note', 'Saved in this browser.'));

    document.body.appendChild(menu);
    document.body.appendChild(cog);

    // ----- Move the galaxy by dragging a handle -----
    function startMove() {
      closeMenu();
      const key = fxApi.getKey();
      const handle = h('div', null);
      handle.id = 'nt-move';
      const bar = h('div', null);
      bar.id = 'nt-movebar';
      bar.appendChild(h('span', null, 'Drag the circle where you want the galaxy'));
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
