// copied from wind-water-userscripts/firefox-newtab/newtab.html by tools/build.mjs. Edit it there.

(function () {
  'use strict';

  // ---------- Colour presets (night sky / wind / moonlight), the same list as the night wind scripts ----------
  const PRESETS = {
    moonlight: { name: 'Moonlight',       deep: '#1E2A5A', mid: '#7FA7FF', light: '#F4F1DE' },
    ocean:     { name: 'Ocean',           deep: '#0B3D91', mid: '#1FA2FF', light: '#C9F5FF' },
    lagoon:    { name: 'Lagoon',          deep: '#0F766E', mid: '#2DD4BF', light: '#F0FDFA' },
    deepsea:   { name: 'Deep Sea',        deep: '#0B1E4D', mid: '#3B82F6', light: '#93C5FD' },
    glacier:   { name: 'Glacier',         deep: '#1E3A8A', mid: '#7DD3FC', light: '#F0F9FF' },
    storm:     { name: 'Storm',           deep: '#1F2937', mid: '#64748B', light: '#E2E8F0' },
    biolum:    { name: 'Bioluminescence', deep: '#0E7490', mid: '#22D3EE', light: '#A3E635' },
    kelp:      { name: 'Kelp Forest',     deep: '#14532D', mid: '#4ADE80', light: '#ECFCCB' },
    coral:     { name: 'Coral Reef',      deep: '#9F1239', mid: '#FB7185', light: '#FDE68A' },
    sunset:    { name: 'Sunset Tide',     deep: '#6D28D9', mid: '#F97316', light: '#FDE68A' },
    autumn:    { name: 'Autumn Wind',     deep: '#7C2D12', mid: '#EA580C', light: '#FCD34D' },
    sakura:    { name: 'Sakura Breeze',   deep: '#831843', mid: '#F472B6', light: '#FCE7F3' },
    red:       { name: 'Red Tide',        deep: '#7F1D1D', mid: '#FF2D2D', light: '#FFD9CC' },
    instagram: { name: 'Bloom',           deep: '#A855F7', mid: '#FF4696', light: '#FFCD46' },
    mono:      { name: 'Mono',            deep: '#374151', mid: '#D1D5DB', light: '#FFFFFF' },
  };

  // ---------- Settings (saved in this browser, edited in the cog menu) ----------
  const DEFAULTS = {
    // moon
    moon: true,
    moonMode: 'live',       // 'live' = the real moon phase of today, 'manual' = the phase slider
    moonSize: 1.4,
    moonPhase: 0.8,         // manual phase: 0 = new moon, 0.5 = full moon, 1 = new again (0.25 waxing half, 0.75 waning half)
    moonGlow: 0.6,          // halo around the moon
    // northern lights (replaced the clouds in 1.19.0)
    sky: 'aurora',          // what fills the sky: 'aurora' (northern lights), 'clouds' or 'none' (1.21.0)
    // clouds (when sky is 'clouds')
    clouds: 0.6,            // amount
    cloudSpeed: 1,
    cloudOpacity: 0.55,
    auroraStyle: 'curtains', // 'curtains', 'veil' (moonlit veil), 'windblown' or 'corona' (rays from overhead)
    auroraColors: 'classic', // 'classic', 'icy', 'pink', 'fire', 'rice' (the look's colours) or 'custom'
    auroraTop: '#9646d7',    // custom colours: top, middle and lower edge
    auroraBody: '#28e496',
    auroraHem: '#c3ffd7',
    auroraBright: 1,
    auroraY: 0.24,          // where the lower edge hangs: share of the window height from the top
    auroraHeight: 1,        // curtain length
    auroraBands: 2,
    auroraSpeed: 1,
    auroraRays: 1,          // shimmering rays
    auroraFringe: 0.25,      // pink lower edge (grows when they flare)
    auroraGlow: 1,          // glow on the sky around them
    auroraPulse: true,      // bright patches that drift along
    auroraStorms: true,     // now and then a burst
    auroraFlare: 1,         // how much a like makes them flare
    auroraSoft: 0.7,        // softness: 0 = crisp rays, more = smoother, hazier lights
    auroraWidth: 1,         // how much of the sky they cover
    auroraX: 0,             // side to side: -0.5 = left, 0.5 = right
    auroraTilt: 0,          // the band slopes: -1 = rises to the left, 1 = rises to the right
    auroraFolds: 1,         // how deeply the curtains fold
    auroraWave: 1,          // how much the band waves up and down
    auroraShift: 1,         // colour shifts along the lights, 0 = one colour
    auroraFlicker: 0.5,     // rays flickering on and off
    // wind
    windAmount: 1,          // how many wind streaks
    windSpeed: 1,           // wind strength
    windDir: 0,             // degrees: 0 = blows to the right, 90 = down, 180 = to the left
    swirl: 1,               // how strongly the wind curls into eddies
    eddies: 3,              // number of slowly wandering eddies the wind swirls around
    trail: 1,               // length of the wind streaks
    leaves: 0,              // share of the wind that carries leaves, 0 = none
    gusts: true,            // now and then a long wind current sweeps by
    currentShape: 'spiral', // shape of those currents: 'spiral' (loops), 'whirl', 'waves', 'eddies', 'figure8' or 'straight'
    currentTight: 1,        // how tightly they curl
    currentSpin: 'random',  // which way they curl: 'random', 'cw' (clockwise) or 'ccw'
    currentAmount: 1,       // how often they come (more = several at once)
    stars: 0.5,             // faint stars, 0 = none
    // the big wind swirl in the middle
    likeEffect: true,       // show the swirl
    collectStyle: 'swirl',  // what is in the middle: 'swirl' (wind swirl), 'blackhole', 'solar' or 'galaxy'
    arms: 2, twist: 1, armWidth: 1, coreSize: 1, looseDust: 0.18, dust: 70,          // spiral galaxy style
    bhSize: 1, bhDisc: 1, bhGlow: 1, bhGrains: 80, bhJets: true,                     // black hole style
    solarPlanets: 8, solarMoons: 2, sunSize: 1, solarOrbits: true, solarBelt: true,  // solar system style
    swirlSize: 1,
    fullness: 260,          // streams in the swirl
    flatness: 0.42,         // 1 = seen from above, smaller = more from the side
    swirlAngle: -18,        // degrees the swirl is turned
    swirlSpeed: 1,          // how fast it turns
    inflow: 1,              // how fast the streams spiral into the centre
    streamLength: 1,
    galaxyView: '3d',       // '3d' = the swirl is a funnel seen in perspective (slow camera sway), '2d' = flat
    eyeSize: 1,             // size of the glowing centre
    tilt: false,            // the swirl leans slightly toward your mouse (off by default, user asked)
    leanAmount: 1,          // how strongly it leans
    intro: true,            // opening animation when a new tab loads
    fps: 30,                // frame rate: 0 = Auto (screen rate), or 60 / 30 / 20 / 15
    name: '',               // shown in the greeting
    clockStyle: 'dust',     // 'dust' (wind-blown dust), 'moonlit', 'leaves', 'mist' or 'thin'
    clockPos: 'left',       // 'left' (hours over minutes), 'center' (top centre) or 'corner' (small, top left)
    clockHour12: false,     // 12-hour clock with AM/PM
    clockSeconds: false,
    clockDate: true,
    clockDateFormat: 'long', // 'long' Monday 14 December, 'short' Mon 14 Dec, 'full' (with the year), 'numeric' 14.12.2026, 'iso'
    clockSize: 1,
    clockWeight: 300,       // font weight (100 thin ... 700 bold); dust, leaves and mist use it for their shapes
    clockParticle: 1,       // size of the dust grains, leaves and mist puffs (0.4 fine ... 2.5 chunky)
    clockColor: 'preset',   // 'preset' = follows the look, 'custom' = clockCustom
    clockCustom: '#ffffff',
    clockGlow: 1,
    clockAnim: 1,           // how lively the clock moves (0 = still)
    engine: 'google',
    searchStyle: 'glass',   // search bar look: 'glass' (liquid glass) or 'neon'
    showShortcuts: true,
    orbitSpeed: 1,          // how fast the shortcut stars circle the galaxy
    orbitSize: 1,           // size of their orbit
    orbitSpread: 0.7,       // 0 = all on the galaxy's edge, 1 = spread from near the core to the edge
    brandColors: true,      // shortcut stars glow in their site's colours
    showGreeting: true,
    preset: 'moonlight',
    colors: { deep: '#1E2A5A', mid: '#7FA7FF', light: '#F4F1DE' },
    // Positions as a share of the window (x: 0 = left edge, 1 = right edge; y: 0 = top, 1 = bottom)
    pos: { center: { x: 0.6, y: 0.52 }, moon: { x: 0.88, y: 0.16 } },
  };
  const SETTINGS_KEY = 'ntw.settings.v1';
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const num01 = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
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
      }
    } catch (e) {}
    return out;
  }
  const cfg = loadCfg();
  // One time only: leaning toward the mouse became opt-in (Dec 2026, user's request). Turn it off once for
  // settings saved before that; after this the cog toggle decides and is never changed again.
  try {
    if (!localStorage.getItem('ntw.leanOptIn.v1')) {
      localStorage.setItem('ntw.leanOptIn.v1', '1');
      if (cfg.tilt) { cfg.tilt = false; localStorage.setItem(SETTINGS_KEY, JSON.stringify(cfg)); }
    }
  } catch (e) { /* storage blocked: defaults apply */ }
  // Settings saved before the clock styles: carry over 24-hour, seconds and the plain (non-dust) clock.
  try {
    const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    if (raw && typeof raw === 'object' && !('clockStyle' in raw)) {
      if (raw.h24 === false) cfg.clockHour12 = true;
      if (raw.seconds === true) cfg.clockSeconds = true;
      if (raw.dustClock === false) cfg.clockStyle = 'thin';
    }
  } catch (e) { /* nothing to carry over */ }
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
  let SKY_TOP = '#05070f', SKY_MID = '#03040a', SKY_LOW = '#020306';
  function setPalette() {
    DEEP_A = hexArr(cfg.colors.deep); MID_A = hexArr(cfg.colors.mid); LIGHT_A = hexArr(cfg.colors.light);
    DEEP = DEEP_A.join(', '); MID = MID_A.join(', '); LIGHT = LIGHT_A.join(', ');
    // the night sky: almost black, tinted by the sky colour (a little lighter low down, like a faint horizon glow)
    SKY_TOP = toHex(mixArr([2, 3, 8], DEEP_A, 0.16));
    SKY_MID = toHex(mixArr([1, 2, 5], DEEP_A, 0.08));
    SKY_LOW = toHex(mixArr([3, 4, 9], DEEP_A, 0.22));
    let v = document.getElementById('nt-vars');
    if (!v) {
      v = document.createElement('style');
      v.id = 'nt-vars';
      (document.head || document.documentElement).appendChild(v);
    }
    v.textContent = ':root{--xw-deep:' + DEEP + ';--nt-mid:' + MID + ';--nt-light:' + LIGHT + ';--nt-bg:' + SKY_MID + ';}';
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
  // ----- Clock -----
  // Styles (cfg.clockStyle): 'dust' wind-blown dust (the digits are glowing dust that blows in on the wind),
  // 'moonlit' soft pale moonlight digits with a small mark of tonight's moon phase, 'leaves' little leaves
  // that flutter into the digits, 'mist' digits of soft mist that drift in and out of view, 'thin' minimal.
  // Position (cfg.clockPos): 'left' (hours over minutes), 'center' (top centre), 'corner' (small, top left).
  const CLOCK_STYLES = ['dust', 'moonlit', 'leaves', 'mist', 'thin'];
  function clockOpts() {
    const style = CLOCK_STYLES.includes(cfg.clockStyle) ? cfg.clockStyle : 'dust';
    const pos = ['left', 'center', 'corner'].includes(cfg.clockPos) ? cfg.clockPos : 'left';
    return { style, pos, particles: style === 'dust' || style === 'leaves' || style === 'mist' };
  }
  const hexRgb = (hx) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hx || ''));
    if (!m) return '255, 255, 255';
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(', ');
  };
  const DATE_FORMATS = {
    long: { weekday: 'long', day: 'numeric', month: 'long' },
    short: { weekday: 'short', day: 'numeric', month: 'short' },
    full: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
  };
  function dateText(d) {
    const p2 = (n) => String(n).padStart(2, '0');
    if (cfg.clockDateFormat === 'numeric') return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear();
    if (cfg.clockDateFormat === 'iso') return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
    return d.toLocaleDateString('en-GB', DATE_FORMATS[cfg.clockDateFormat] || DATE_FORMATS.long);
  }
  // a little picture of tonight's moon beside the Moonlit clock
  let markPhase = -1;
  function drawMoonMark(force) {
    const cv = $('nt-moonmark');
    if (!cv) return;
    const p = typeof moonPhaseNow === 'function' ? moonPhaseNow() : 0.5;
    const fsz = parseFloat(getComputedStyle($('nt-time')).fontSize) || 120;
    const S = Math.round(Math.max(16, Math.min(72, fsz * 0.42)));
    // the canvas has room around the moon for its glow; negative margins keep it in the same place beside the digits
    const pad = 8, T = S + pad * 2, d = 2;
    if (!force && Math.abs(p - markPhase) < 0.002 && cv.width === T * d) return;
    markPhase = p;
    const x = cv.getContext('2d');
    cv.width = cv.height = T * d; cv.style.width = cv.style.height = T + 'px';
    cv.style.margin = 'calc(0.6em - ' + pad + 'px) ' + -pad + 'px ' + -pad + 'px ' + (2 - pad) + 'px';
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, cv.width, cv.height);
    x.setTransform(d, 0, 0, d, T * d / 2, T * d / 2);   // origin = the moon's centre (in device pixels)
    const r = S / 2 - 1;
    // the dark side, softly lit by earthshine, with a faint rim, so the whole moon reads even at a thin crescent
    x.fillStyle = 'rgba(' + LIGHT + ', 0.14)';
    x.beginPath(); x.arc(0, 0, r, 0, Math.PI * 2); x.fill();
    x.strokeStyle = 'rgba(' + LIGHT + ', 0.28)'; x.lineWidth = 1;
    x.beginPath(); x.arc(0, 0, r - 0.5, 0, Math.PI * 2); x.stroke();
    const waxing = p < 0.5, k = Math.cos(p * Math.PI * 2);
    x.fillStyle = 'rgb(' + (cfg.clockColor === 'custom' ? hexRgb(cfg.clockCustom) : LIGHT) + ')';
    x.shadowColor = 'rgba(' + LIGHT + ', 0.8)'; x.shadowBlur = 6;
    x.beginPath();
    x.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, !waxing);
    x.ellipse(0, 0, Math.max(0.01, r * Math.abs(k)), r, 0, Math.PI / 2, -Math.PI / 2, waxing ? k > 0 : k <= 0);
    x.fill();
  }
  function tickClock() {
    const d = new Date();
    const o = clockOpts();
    let hr = d.getHours();
    let suffix = '';
    if (cfg.clockHour12) { suffix = hr < 12 ? 'AM' : 'PM'; hr = hr % 12 || 12; }
    const p2 = (n) => String(n).padStart(2, '0');
    const hh = cfg.clockHour12 ? String(hr) : p2(hr), mm = p2(d.getMinutes()), ss = p2(d.getSeconds());
    const stacked = o.pos === 'left';
    const lines = stacked ? [hh, mm] : [hh + ':' + mm];
    if (cfg.clockSeconds) lines.push(ss);
    // text clocks: seconds smaller, under the minutes (stacked) or after them
    const tEl = $('nt-time');
    const main = stacked ? hh + '\n' + mm : hh + ':' + mm;
    if (tEl.firstChild && tEl.firstChild.nodeType === 3 && tEl.firstChild.nodeValue === main && (!!tEl.children[0]) === !!cfg.clockSeconds) {
      if (cfg.clockSeconds) tEl.children[0].textContent = (stacked ? '' : ':') + ss;
    } else {
      while (tEl.firstChild) tEl.firstChild.remove();
      tEl.appendChild(document.createTextNode(main));
      if (cfg.clockSeconds) {
        const sp = document.createElement('span');
        sp.className = 'nt-sec' + (stacked ? ' nt-sec-under' : '');
        sp.textContent = (stacked ? '' : ':') + ss;
        tEl.appendChild(sp);
      }
    }
    if (o.particles) dustClock.show(lines, stacked);
    if (o.style === 'moonlit') drawMoonMark();
    $('nt-ampm').textContent = suffix;
    $('nt-date').textContent = dateText(d);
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

  // ----- Particle clocks (dust, leaves, mist): the digits are made of little things that flow into each new time -----
  const dustClock = (() => {
    const cv = $('nt-dust');
    const c = cv.getContext('2d');
    const off = document.createElement('canvas');
    const oc = off.getContext('2d', { willReadFrequently: true });
    const d = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0, key = '', parts = [], last = 0, busyUntil = 0, started = false, mode = 'dust', pad = 16;
    const slots = {};          // "row:char" -> { ch, x, y, font, parts }: each digit has its own particles
    const windDir = () => {
      const a = (cfg.windDir || 0) * Math.PI / 180;
      return { dx: Math.cos(a), dy: Math.sin(a) };
    };
    function layout(lines, stacked) {
      const o = clockOpts();
      const posK = o.pos === 'center' ? 0.72 : (o.pos === 'corner' ? 0.4 : 1);
      const fs = Math.round(Math.min(200, Math.max(84, window.innerHeight * 0.18)) * Math.max(0.4, cfg.clockSize || 1) * posK);
      let wt = Math.round(cfg.clockWeight || 300);
      if (mode === 'leaves') wt = Math.max(wt, 500);
      if (mode === 'mist') wt = Math.max(wt, 400);
      const font = (px) => wt + ' ' + px + 'px ' + getComputedStyle(document.body).fontFamily;
      pad = mode === 'mist' ? Math.round(fs * 0.22) : (mode === 'leaves' ? 22 : 16);
      const lh = fs * 0.9, sfs = Math.round(fs * 0.42);
      const rows = [];
      if (stacked) {
        rows.push({ text: lines[0], f: font(fs), y: pad + fs * 0.78, size: fs, x: pad });
        rows.push({ text: lines[1], f: font(fs), y: pad + fs * 0.78 + lh, size: fs, x: pad });
        if (lines[2]) rows.push({ text: lines[2], f: font(sfs), y: pad + fs * 0.78 + lh + sfs * 1.2, size: sfs, x: pad + 2 });
      } else {
        rows.push({ text: lines[0], f: font(fs), y: pad + fs * 0.78, size: fs, x: pad });
        if (lines[1]) rows.push({ text: lines[1], f: font(sfs), y: pad + fs * 0.78, size: sfs, x: 0, after: 0 });
      }
      // fixed cells (widest digit), so the canvas doesn't change size every minute and a "1" doesn't shift things
      let w = 0;
      rows.forEach((r) => {
        oc.font = r.f;
        r.cw = oc.measureText('0').width;
        r.colw = oc.measureText(':').width + r.size * 0.06;
        r.width = [...r.text].reduce((t, ch) => t + (ch === ':' ? r.colw : r.cw), 0);
      });
      if (!stacked && rows[1]) rows[1].x = rows[0].x + rows[0].width + fs * 0.12;
      rows.forEach((r) => { w = Math.max(w, r.x + Math.max(r.width, r.cw * 2)); });
      const nw = Math.ceil(w + pad + 8);
      const nh = Math.ceil(stacked ? pad * 2 + fs * 0.84 + lh + (lines[2] ? sfs * 1.25 : 0) : pad * 2 + fs * 0.9);
      if (nw !== W || nh !== H) {
        W = nw; H = nh;
        cv.width = W * d; cv.height = H * d;
        cv.style.width = W + 'px'; cv.style.height = H + 'px';
        c.setTransform(d, 0, 0, d, 0, 0);
        off.width = W; off.height = H;
      }
      const items = [];
      rows.forEach((r, i) => {
        oc.font = r.f;
        let x = r.x;
        for (let j = 0; j < r.text.length; j++) {
          const ch = r.text[j], cell = ch === ':' ? r.colw : r.cw;
          const cw = oc.measureText(ch).width;
          items.push({ key: i + ':' + j, ch, x: Math.round(x + (cell - cw) / 2), y: Math.round(r.y), font: r.f, size: r.size, cw: cell });
          x += cell;
        }
      });
      return items;
    }
    function samplePoints(it) {
      const x0 = Math.max(0, Math.floor(it.x - 4)), y0 = Math.max(0, Math.floor(it.y - it.size));
      const w = Math.min(W - x0, Math.ceil(it.cw + 8)), h = Math.min(H - y0, Math.ceil(it.size * 1.2));
      if (w <= 0 || h <= 0) return [];
      oc.clearRect(0, 0, W, H);
      oc.fillStyle = '#fff';
      oc.font = it.font;
      oc.fillText(it.ch, it.x, it.y);
      const img = oc.getImageData(x0, y0, w, h).data;
      const per = mode === 'leaves' ? 24 : (mode === 'mist' ? 24 : 58);
      // bigger particles sit a little further apart, fine dust packs closer, so the digits stay readable
      const step = Math.max(2, Math.round(it.size / per * Math.sqrt(psize())));
      const pts = [];
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          if (img[(y * w + x) * 4 + 3] > 110) pts.push([x0 + x + (Math.random() - 0.5) * step * 0.7, y0 + y + (Math.random() - 0.5) * step * 0.7]);
        }
      }
      return pts;
    }
    function psize() { const v = +cfg.clockParticle; return v > 0 ? Math.min(3, Math.max(0.3, v)) : 1; }
    function colour() {
      const q = Math.random();
      if (cfg.clockColor === 'custom') {
        const cu = hexRgb(cfg.clockCustom);
        return q < 0.8 ? cu : (q < 0.92 ? LIGHT : MID);
      }
      if (mode === 'leaves') return q < 0.4 ? LIGHT : (q < 0.75 ? MID : (q < 0.9 ? '255, 244, 228' : DEEP));
      if (mode === 'mist') return q < 0.55 ? '236, 240, 255' : (q < 0.85 ? LIGHT : MID);
      return q < 0.68 ? '255, 244, 228' : (q < 0.84 ? MID : (q < 0.93 ? LIGHT : DEEP));
    }
    function newPart(pt) {
      const p = { x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, a: 0, dead: false, col: colour(),
        s: 1.1 + Math.random() * 1.2, ph: Math.random() * 6.3, f: 0.6 + Math.random() * 1.4, rot: Math.random() * 6.3 };
      if (started) {
        // it blows in on the wind, from the upwind side
        const { dx, dy } = windDir(), far = 60 + Math.random() * 160;
        p.x = pt[0] - dx * far + (Math.random() - 0.5) * 40; p.y = pt[1] - dy * far + (Math.random() - 0.5) * 40;
      }
      return p;
    }
    function show(lines, stacked, force) {
      const m = clockOpts().style;
      const k = lines.join('|') + '|' + stacked + '|' + window.innerHeight + '|' + m + '|' + cfg.clockSize + '|' + cfg.clockWeight + '|' + cfg.clockPos + '|' + psize();
      if (k === key && !force) return;
      key = k;
      if (m !== mode) { mode = m; Object.keys(slots).forEach((sk) => delete slots[sk]); parts.forEach((p) => { p.dead = true; }); }
      const now = performance.now();
      const items = layout(lines, stacked);
      const seen = {};
      let changed = false;
      items.forEach((it) => {
        seen[it.key] = true;
        const old = slots[it.key];
        if (old && old.ch === it.ch && old.x === it.x && old.y === it.y && old.font === it.font) return;
        changed = true;
        const pts = samplePoints(it);
        // match this digit's old particles to the new shape in reading order, so they flow rather than jump
        const order = (a, b) => (a[0] * 0.55 + a[1]) - (b[0] * 0.55 + b[1]);
        pts.sort(order);
        const live = (old ? old.parts : []).filter((p) => !p.dead).sort((a, b) => order([a.tx, a.ty], [b.tx, b.ty]));
        const mine = [];
        pts.forEach((pt, i) => {
          let p = live[i];
          if (!p) { p = newPart(pt); parts.push(p); }
          p.tx = pt[0]; p.ty = pt[1];
          p.delay = now + (started ? Math.random() * 350 : Math.random() * 900);
          if (reduceMotion) { p.x = p.tx; p.y = p.ty; p.a = 1; }
          mine.push(p);
        });
        for (let i = pts.length; i < live.length; i++) live[i].dead = true;   // leftovers blow away
        slots[it.key] = { ch: it.ch, x: it.x, y: it.y, font: it.font, parts: mine };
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
    // soft round sprites for the mist, one per colour
    const sprites = {};
    function sprite(col) {
      if (sprites[col]) return sprites[col];
      const s = document.createElement('canvas');
      s.width = s.height = 64;
      const x = s.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(' + col + ', 1)'); gr.addColorStop(0.4, 'rgba(' + col + ', 0.45)'); gr.addColorStop(1, 'rgba(' + col + ', 0)');
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
      return (sprites[col] = s);
    }
    function frame(now) {
      requestAnimationFrame(frame);
      if (!clockOpts().particles || !W || document.hidden) return;
      const busy = now < busyUntil;
      const anim = Math.max(0, cfg.clockAnim == null ? 1 : cfg.clockAnim);
      if (now - last < (busy ? 15 : (mode === 'dust' ? 45 : 33))) return;
      const k = Math.min(3, (now - (last || now)) / 16.7);
      last = now;
      c.clearRect(0, 0, W, H);
      c.globalCompositeOperation = mode === 'leaves' ? 'source-over' : 'lighter';
      const damp = Math.pow(0.82, k);
      const { dx, dy } = windDir();
      const fsNow = H / 2.2, ps = psize();
      let alive = 0;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (now >= p.delay && !p.dead) {
          p.vx = (p.vx + (p.tx - p.x) * 0.055 * k) * damp;
          p.vy = (p.vy + (p.ty - p.y) * 0.055 * k) * damp;
        } else if (p.dead) {
          p.vx = p.vx * damp + dx * 0.09 * k; p.vy = p.vy * damp + dy * 0.09 * k - 0.015 * k;   // blown away downwind
        }
        p.x += p.vx * k; p.y += p.vy * k;
        p.a = p.dead ? p.a - 0.025 * k : Math.min(1, p.a + 0.03 * k);
        if (p.dead && p.a <= 0) continue;
        parts[alive++] = p;
        if (p.a <= 0) continue;
        if (mode === 'dust') {
          const tw = 1 - Math.min(0.7, 0.4 * anim) * (0.5 - 0.5 * Math.sin(now * 0.0016 * p.f + p.ph));
          const wx = Math.sin(now * 0.0007 * p.f + p.ph) * 0.45 * anim, wy = Math.cos(now * 0.0006 * p.f + p.ph * 1.3) * 0.45 * anim;
          c.globalAlpha = p.a * tw;
          c.fillStyle = 'rgb(' + p.col + ')';
          const sz = p.s * ps;
          c.fillRect(p.x + wx - sz / 2, p.y + wy - sz / 2, sz, sz);
        } else if (mode === 'leaves') {
          // each leaf flutters on its own and swings a little with the wind
          const fl = Math.sin(now * 0.0021 * p.f + p.ph);
          const wx = Math.sin(now * 0.0009 * p.f + p.ph) * 1.4 * anim, wy = Math.cos(now * 0.0008 * p.f + p.ph) * 1.0 * anim;
          const L = (2.4 + p.s * 0.9) * Math.max(0.6, fsNow / 105) * ps;
          c.save();
          c.translate(p.x + wx, p.y + wy);
          c.rotate(p.rot + fl * 0.45 * anim);
          c.scale(1, 0.7 + 0.3 * Math.abs(Math.cos(now * 0.0017 * p.f + p.ph * 2)) * Math.min(1, anim + 0.2));   // turning over
          c.globalAlpha = p.a * 0.92;
          c.fillStyle = 'rgb(' + p.col + ')';
          c.beginPath();
          c.moveTo(-L, 0);
          c.quadraticCurveTo(-L * 0.1, -L * 0.75, L, 0);
          c.quadraticCurveTo(-L * 0.1, L * 0.75, -L, 0);
          c.fill();
          c.restore();
        } else {
          // mist: soft glows; slow bands of light pass over the digits, so they drift in and out of view
          const band = 0.5 + 0.5 * Math.sin(now * 0.00035 * (0.4 + anim) - p.x * 0.012 + p.y * 0.006);
          const br = 1 - Math.min(0.85, 0.55 * anim) * (1 - band);
          const wx = Math.sin(now * 0.0004 * p.f + p.ph) * 2.2 * anim, wy = Math.cos(now * 0.00035 * p.f + p.ph) * 1.6 * anim;
          const R = (4 + p.s * 2.4) * Math.max(0.5, fsNow / 110) * ps;
          c.globalAlpha = p.a * 0.32 * br;
          c.drawImage(sprite(p.col), p.x + wx - R, p.y + wy - R, R * 2, R * 2);
        }
      }
      c.globalAlpha = 1;
      parts.length = alive;
    }
    requestAnimationFrame(frame);
    return {
      show,
      refresh: () => { key = ''; },
      recolor: () => { parts.forEach((p) => { p.col = colour(); }); Object.keys(sprites).forEach((sk) => delete sprites[sk]); },
    };
  })();
  window.addEventListener('resize', () => { dustClock.refresh(); tickClock(); });

  function applyClock() {
    const o = clockOpts();
    const g = Math.max(0, cfg.clockGlow == null ? 1 : cfg.clockGlow);
    const anim = Math.max(0, cfg.clockAnim == null ? 1 : cfg.clockAnim);
    const col = cfg.clockColor === 'custom' ? hexRgb(cfg.clockCustom) : '';
    root.classList.toggle('nt-text-clock', !o.particles);
    CLOCK_STYLES.forEach((s) => root.classList.toggle('nt-clock-' + s, o.style === s));
    ['left', 'center', 'corner'].forEach((p) => root.classList.toggle('nt-clock-at-' + p, o.pos === p));
    root.classList.toggle('nt-no-date', cfg.clockDate === false);
    root.classList.toggle('nt-clock-custom', !!col);
    const st = root.style;
    st.setProperty('--nt-clock-col', col || '255, 255, 255');
    st.setProperty('--nt-clock-scale', String(Math.max(0.4, cfg.clockSize || 1) * (o.pos === 'center' ? 0.72 : (o.pos === 'corner' ? 0.4 : 1))));
    st.setProperty('--nt-clock-weight', String(Math.round(cfg.clockWeight || 300)));
    st.setProperty('--nt-clock-glow', String(g));
    st.setProperty('--nt-clock-speed', anim > 0 ? (7 / anim).toFixed(2) + 's' : '0s');
    root.classList.toggle('nt-clock-still', anim === 0);
    $('nt-dust').style.filter = g > 0 && o.style !== 'mist'
      ? 'drop-shadow(0 0 ' + (6 * g).toFixed(1) + 'px rgba(' + (col || MID) + ', ' + Math.min(0.9, 0.3 + 0.25 * g).toFixed(2) + '))' : 'none';
    dustClock.recolor();
    dustClock.refresh();
    drawMoonMark(true);
  }

  function applyPage() {
    root.classList.toggle('nt-no-shortcuts', !cfg.showShortcuts);
    root.classList.toggle('nt-no-greet', !cfg.showGreeting);
    applyClock();
    root.classList.toggle('nt-glass', cfg.searchStyle !== 'neon');
    $('nt-q').placeholder = 'Search ' + (ENGINES[cfg.engine] || ENGINES.google).name + ' or type a site';
    tickClock();
  }

  // ======================================================================
  // Night sky: faint stars, the moon, northern lights and swirling wind (one canvas behind everything)
  // ======================================================================
  const canvas = document.createElement('canvas');
  canvas.id = 'nt-sky';
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Frame rate setting (cfg.fps): 0 = Auto (the screen's own rate), else the most frames per second.
  // Nothing is drawn while a video (or anything else) is fullscreen.
  function frameDue(t, last) {
    if (document.fullscreenElement) return false;
    const f = +cfg.fps;
    return !(f > 0) || t - last >= 1000 / f - 2;
  }
  const TAU = Math.PI * 2;
  let w = 0, h = 0, dpr = 1;
  const mouse = { x: -1, y: -1, downX: -1, downY: -1, downT: 0 };
  window.addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  document.addEventListener('pointerdown', (e) => { mouse.downX = e.clientX; mouse.downY = e.clientY; mouse.downT = performance.now(); }, true);

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const windVec = () => {
    const a = (cfg.windDir || 0) * Math.PI / 180;
    return { dx: Math.cos(a), dy: Math.sin(a) };
  };

  // ---------- Faint stars ----------
  let stars = [];
  function makeStars() {
    const n = Math.round(w * h / 9000 * cfg.stars);
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h * 0.85, r: Math.random() * 0.9 + 0.25,
      sp: Math.random() * 1.5 + 0.3, ph: Math.random() * TAU,
    }));
  }

  // ---------- Moon (drawn once into its own little canvas, redrawn when the look changes) ----------
  const moonCv = document.createElement('canvas');
  const moonCtx = moonCv.getContext('2d');
  let moonR = 40;
  // The real moon phase right now: time since a known new moon (6 Jan 2000, 18:14 UTC) in synodic months.
  // 0 = new, 0.25 = first quarter (lit on the right), 0.5 = full, 0.75 = last quarter (lit on the left).
  const SYNODIC = 29.530588853;
  function livePhase(at) {
    const days = ((at || Date.now()) - Date.UTC(2000, 0, 6, 18, 14)) / 86400000;
    return ((days / SYNODIC) % 1 + 1) % 1;
  }
  function moonPhaseNow() {
    if (cfg.moonMode !== 'manual') cfg.moonPhase = Math.round(livePhase() * 1000) / 1000;
    return ((cfg.moonPhase % 1) + 1) % 1;
  }
  setInterval(() => { if (cfg.moonMode !== 'manual') renderMoon(); }, 20 * 60000);   // keeps up through the night
  function renderMoon() {
    const base = Math.max(26, Math.min(70, Math.min(w, h) * 0.055));
    moonR = base * Math.max(0.3, cfg.moonSize);
    const S = Math.ceil(moonR * 2 + 8);
    const d = Math.min(window.devicePixelRatio || 1, 2);
    moonCv.width = moonCv.height = Math.ceil(S * d);
    const m = moonCtx;
    m.setTransform(d, 0, 0, d, 0, 0);
    m.clearRect(0, 0, S, S);
    m.save();
    m.translate(S / 2, S / 2);
    const R = moonR;
    // the lit disc: moonlight colour, a little darker toward the edge
    const lit = mixArr(LIGHT_A, [255, 255, 255], 0.35);
    const g = m.createRadialGradient(-R * 0.25, -R * 0.25, R * 0.1, 0, 0, R);
    g.addColorStop(0, `rgb(${lit.join(',')})`);
    g.addColorStop(0.75, `rgb(${LIGHT})`);
    g.addColorStop(1, `rgb(${mixArr(LIGHT_A, DEEP_A, 0.35).join(',')})`);
    m.fillStyle = g;
    m.beginPath(); m.arc(0, 0, R, 0, TAU); m.fill();
    // soft grey "seas" and a few craters (always the same face)
    m.globalCompositeOperation = 'source-atop';
    const rnd = rng(42);
    const seas = [[-0.3, -0.2, 0.38], [0.15, -0.35, 0.25], [0.25, 0.2, 0.3], [-0.1, 0.35, 0.2]];
    seas.forEach(([x, y, r]) => {
      const sg = m.createRadialGradient(x * R, y * R, 0, x * R, y * R, r * R);
      sg.addColorStop(0, `rgba(${mixArr(LIGHT_A, DEEP_A, 0.55).join(',')}, 0.35)`);
      sg.addColorStop(1, `rgba(${mixArr(LIGHT_A, DEEP_A, 0.55).join(',')}, 0)`);
      m.fillStyle = sg;
      m.fillRect(-R, -R, R * 2, R * 2);
    });
    for (let i = 0; i < 9; i++) {
      const a = rnd() * TAU, rr = Math.sqrt(rnd()) * R * 0.8, cr = R * (0.04 + rnd() * 0.08);
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      m.fillStyle = `rgba(${mixArr(LIGHT_A, DEEP_A, 0.5).join(',')}, 0.25)`;
      m.beginPath(); m.arc(x, y, cr, 0, TAU); m.fill();
      m.strokeStyle = 'rgba(255,255,255,0.18)';
      m.lineWidth = 0.8;
      m.beginPath(); m.arc(x + cr * 0.15, y + cr * 0.15, cr, Math.PI * 0.9, Math.PI * 1.9); m.stroke();
    }
    // the phase: shade the unlit part (with a faint earthshine instead of pure black)
    const p = moonPhaseNow();
    const k = Math.cos(p * TAU);                 // 1 = new moon, -1 = full moon
    if (k > -0.995) {
      if (p > 0.5) m.scale(-1, 1);               // waning: lit on the left
      m.filter = 'blur(' + Math.max(0.6, R * 0.03) + 'px)';
      m.fillStyle = `rgba(${mixArr([4, 6, 14], DEEP_A, 0.25).join(',')}, 0.93)`;
      m.beginPath();
      m.moveTo(0, -R - 2);
      m.arc(0, 0, R + 2, -Math.PI / 2, Math.PI / 2, true);
      m.ellipse(0, 0, Math.abs(k) * (R + 2), R + 2, 0, Math.PI / 2, -Math.PI / 2, k > 0);
      m.closePath();
      m.fill();
      m.filter = 'none';
    }
    m.restore();
  }
  const moonLitShare = () => 0.5 * (1 - Math.cos((((cfg.moonPhase % 1) + 1) % 1) * TAU));
  function moonPos() {
    const p = cfg.pos.moon;
    return { x: p.x * w, y: p.y * h };
  }

  // ---------- Clouds (a few soft cloud pictures, reused many times) ----------
  let cloudSprites = [];
  let clouds = [];
  function makeCloudSprite(seed) {
    const rnd = rng(seed);
    const W = 420, H = 170;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const q = c.getContext('2d');
    // a row of soft puffs, taller in the middle
    const n = 16 + Math.floor(rnd() * 10);
    for (let i = 0; i < n; i++) {
      const t = rnd();
      const x = W * (0.12 + t * 0.76);
      const bulge = Math.sin(t * Math.PI);
      const y = H * (0.66 - bulge * 0.22 * (0.6 + rnd() * 0.6));
      const r = H * (0.14 + bulge * 0.2 * rnd() + 0.05);
      const g = q.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(255,255,255,0.55)');
      g.addColorStop(0.6, 'rgba(255,255,255,0.25)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      q.fillStyle = g;
      q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill();
    }
    // colour it: moonlit on top, sky-coloured and darker below
    q.globalCompositeOperation = 'source-atop';
    const tint = q.createLinearGradient(0, H * 0.25, 0, H * 0.85);
    tint.addColorStop(0, `rgb(${mixArr(LIGHT_A, MID_A, 0.25).join(',')})`);
    tint.addColorStop(0.45, `rgb(${mixArr(MID_A, DEEP_A, 0.55).join(',')})`);
    tint.addColorStop(1, `rgb(${mixArr(DEEP_A, [8, 10, 20], 0.55).join(',')})`);
    q.fillStyle = tint;
    q.fillRect(0, 0, W, H);
    return c;
  }
  function makeCloudSprites() {
    cloudSprites = [11, 23, 37, 51, 68, 79].map(makeCloudSprite);
  }
  function newCloud(anywhere, layer) {
    const { dx } = windVec();
    const near = layer === 1;
    const scale = near ? 0.9 + Math.random() * 0.9 : 0.4 + Math.random() * 0.45;
    const cw = 420 * scale;
    return {
      sp: Math.floor(Math.random() * cloudSprites.length), layer, scale,
      x: anywhere ? Math.random() * (w + cw) - cw : (dx >= 0 ? -cw - Math.random() * 200 : w + Math.random() * 200),
      y: (near ? 0.05 + Math.random() * 0.75 : Math.random() * 0.55) * h - 60 * scale,
      v: (near ? 14 : 6) * (0.7 + Math.random() * 0.6),
      a: near ? 0.85 + Math.random() * 0.15 : 0.45 + Math.random() * 0.3,
      flip: Math.random() < 0.5,
    };
  }
  function makeClouds() {
    const n = Math.round(Math.min(18, w / 140) * cfg.clouds);
    clouds = [];
    for (let i = 0; i < n; i++) clouds.push(newCloud(true, i % 3 === 0 ? 1 : 0));
  }
  function drawClouds(layer, dt) {
    if (!cloudSprites.length) return;
    const { dx } = windVec();
    const dirX = dx >= 0 ? 1 : -1;
    const mp = moonPos();
    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      if (c.layer !== layer) continue;
      const cw = 420 * c.scale, ch = 170 * c.scale;
      c.x += dirX * c.v * cfg.cloudSpeed * Math.max(0.3, Math.abs(dx) + 0.3) * dt * (reduceMotion ? 0.2 : 1);
      if ((dirX > 0 && c.x > w + 40) || (dirX < 0 && c.x + cw < -40)) { clouds[i] = newCloud(false, c.layer); continue; }
      // clouds near the moon catch more of its light
      const dist = Math.hypot(c.x + cw / 2 - mp.x, c.y + ch / 2 - mp.y);
      const lit = cfg.moon ? Math.max(0, 1 - dist / (moonR * 9)) * moonLitShare() : 0;
      ctx.globalAlpha = Math.min(1, cfg.cloudOpacity * c.a * (1 + lit * 0.6));
      if (c.flip) {
        ctx.save(); ctx.translate(c.x + cw, c.y); ctx.scale(-1, 1);
        ctx.drawImage(cloudSprites[c.sp], 0, 0, cw, ch);
        ctx.restore();
      } else {
        ctx.drawImage(cloudSprites[c.sp], c.x, c.y, cw, ch);
      }
    }
    ctx.globalAlpha = 1;
  }

  // ---------- Northern lights (they replaced the clouds in 1.19.0; a like makes them flare) ----------
  // Drawn at a third of the size into their own canvas (columns of a soft gradient), then scaled up twice:
  // once blurred for the glow and once sharp. Styles: curtains / veil / windblown / corona.
  const AUR_SETS = {
    classic: [[150, 70, 215], [40, 228, 150], [140, 255, 190], [255, 70, 165]],   // top, body, hem, lower edge
    icy: [[120, 90, 255], [70, 175, 255], [215, 245, 255], [175, 110, 255]],
    pink: [[255, 80, 160], [190, 90, 255], [255, 215, 240], [255, 140, 90]],
    fire: [[255, 55, 70], [255, 140, 60], [255, 228, 180], [255, 60, 150]],
  };
  const AUR_Q = 3;
  const aurCv = document.createElement('canvas'), aurX = aurCv.getContext('2d');
  const aurGlowCv = document.createElement('canvas'), aurGX = aurGlowCv.getContext('2d');
  const aurSoftCv = document.createElement('canvas'), aurSX = aurSoftCv.getContext('2d');   // the soft (blurred) copy
  let aurSprite = null, aurFringe = null, aurCols = null, aurTints = [];
  let aurClock = 0, aurFlare = 0, aurStorm = 0, aurStormT = 0, aurStormNext = 40 + Math.random() * 60;
  const aurSurges = [];
  const aHash = (k) => { let q = Math.imul(k | 0, 374761393) ^ 0x5bd1e995; q = Math.imul(q ^ (q >>> 13), 1274126177); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; };
  const aNoise = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f), a = aHash(i); return a + (aHash(i + 1) - a) * u; };
  const rgbaA = (a, al) => 'rgba(' + a.join(',') + ',' + al + ')';
  function auroraCols() {
    const s = cfg.auroraColors;
    if (AUR_SETS[s]) return AUR_SETS[s];
    if (s === 'rice') {
      return [mixArr(DEEP_A, [170, 90, 255], 0.45), mixArr(MID_A, LIGHT_A, 0.15), mixArr(LIGHT_A, [255, 255, 255], 0.3), mixArr(MID_A, [255, 80, 170], 0.6)];
    }
    const ok = (v, d) => (/^#[0-9a-f]{6}$/i.test(v) ? hexArr(v) : d);
    const top = ok(cfg.auroraTop, AUR_SETS.classic[0]);
    return [top, ok(cfg.auroraBody, AUR_SETS.classic[1]), ok(cfg.auroraHem, AUR_SETS.classic[2]), mixArr(top, [255, 80, 170], 0.5)];
  }
  function makeAuroraSprites() {
    aurCols = auroraCols();
    const [top, body, hem, fr] = aurCols;
    const mk = (H, stops) => {
      const c = document.createElement('canvas');
      c.width = 2; c.height = H;
      const q = c.getContext('2d'), gr = q.createLinearGradient(0, 0, 0, H);
      stops.forEach(([o, col, al]) => gr.addColorStop(o, rgbaA(col, al)));
      q.fillStyle = gr; q.fillRect(0, 0, 2, H);
      return c;
    };
    // three tints of the same curtain: plain, a little towards the top colour, and paler; the bands pick
    // between them in slow patches, so the colour shifts along the lights like it does in real ones
    aurTints = [0, 0.3, -0.25].map((k) => {
      const b = k >= 0 ? mixArr(body, top, k) : mixArr(body, hem, -k);
      return mk(256, [[0, top, 0], [0.28, top, 0.1 + Math.max(0, k) * 0.1], [0.5, mixArr(top, b, 0.6), 0.3], [0.7, b, 0.65], [0.8, mixArr(b, hem, 0.5), 0.8], [0.86, b, 0.35], [0.94, b, 0.06], [1, b, 0]]);
    });
    aurSprite = aurTints[0];
    aurFringe = mk(64, [[0, fr, 0], [0.4, fr, 0.7], [0.7, fr, 0.15], [1, fr, 0]]);
  }
  document.addEventListener('ww-like', () => {
    if (cfg.sky !== 'aurora' || !(cfg.auroraFlare > 0)) return;
    aurFlare = Math.min(2.5, aurFlare + cfg.auroraFlare);
    const dir = Math.random() < 0.5 ? 1 : -1;
    aurSurges.push({ s: dir > 0 ? -0.1 : 1.1, dir, age: 0 });   // a bright wave runs along the lights
    if (aurSurges.length > 4) aurSurges.shift();
  });
  function aurSurgeAt(s) {
    let v = 0;
    for (const sg of aurSurges) { const d = (s - sg.s) / 0.07; v += Math.exp(-d * d) * (1 - sg.age / 3) * 1.8; }
    return v;
  }
  function auroraBand(g, aw, ah, t, k, bands, boost, st) {
    const veil = st === 'veil', wind = st === 'windblown';
    const far = bands > 1 ? k / (bands - 1) : 0;   // 0 = front band
    const x00 = aw * (veil ? -0.05 : -0.06 + 0.22 * ((k * 0.618) % 1));
    const span0 = aw * (veil ? 1.1 : 0.78 + 0.3 * ((k * 0.41 + 0.3) % 1));
    const span = span0 * cfg.auroraWidth;   // Width: how much of the sky they cover; Side to side moves them
    const x0 = x00 + (span0 - span) / 2 + aw * cfg.auroraX;
    const n = Math.ceil(span * 1.4);
    const baseY = ah * (cfg.auroraY + k * 0.065);
    const H0 = ah * (veil ? 0.3 : 0.26) * cfg.auroraHeight * (1 - far * 0.25);
    const fA = span * (veil ? 0.012 : wind ? 0.045 : 0.07) * cfg.auroraFolds;   // how deep the curtain folds
    const dirX = windVec().dx >= 0 ? 1 : -1;
    const drift = wind ? t * 0.9 * (cfg.windSpeed || 1) * -dirX : t * 0.12;
    const rays = cfg.auroraRays * (veil ? 0.35 : 1);
    const R = span / 5 / (1 + cfg.auroraSoft);   // wider rays when softer
    const alpha0 = 0.42 * cfg.auroraBright * (1 - far * 0.4);
    const fringe = Math.min(1, cfg.auroraFringe + aurFlare * 0.35 + aurStorm * 0.5);
    if (wind) { const lean = 0.4 * dirX; g.save(); g.transform(1, 0, -lean, 1, lean * baseY, 0); }
    let px = null;
    for (let i = 0; i <= n; i++) {
      const s = i / n, bx = x0 + s * span;
      const X = bx + Math.sqrt(Math.sin(Math.PI * s)) * (fA * Math.sin(s * 7 + t * 0.21 + k * 2.1) + fA * 0.6 * Math.sin(s * 13.3 - t * 0.33 + k * 4.7));
      const dX = px === null ? span / n : X - px;
      px = X;
      // brighter where the curtain folds and we look along it, dimmer where it faces us
      // folds turned edge-on stack many columns, so they come out brighter by themselves; keep them from burning white
      const turn = Math.min(1, 0.3 + Math.abs(dX) / (span / n));
      const env = Math.pow(Math.sin(Math.PI * s), 1.5);
      const ry = aNoise(s * R + drift + k * 31), ray = ry * ry;
      const fine = aNoise(s * R * 2.2 - drift * 1.6 + k * 7);
      const fl = cfg.auroraFlicker > 0 ? 1 + cfg.auroraFlicker * 0.7 * (aNoise(Math.floor(s * R + drift) * 3.1 + t * 2.4) - 0.5) : 1;   // rays flicker on and off
      const rf = (1 - 0.8 * rays + rays * (1.5 * ray + 0.15 * fine)) * fl;
      const patch = cfg.auroraPulse ? 0.55 + 0.75 * aNoise(s * 5 - t * 0.35 + k * 13) : 1;
      const surge = aurSurgeAt(s);
      const I = env * (veil ? 0.75 : 0.9) * turn * rf * patch * (boost + surge);
      if (I < 0.015) continue;
      const sx = bx * AUR_Q;
      let y = baseY + cfg.auroraWave * (ah * 0.045 * Math.sin(sx * 0.004 + t * 0.1 + k * 2) + ah * 0.02 * Math.sin(sx * 0.011 - t * 0.23 + k)) + cfg.auroraTilt * ah * 0.3 * (bx / aw - 0.5);
      if (veil) y += ah * 0.12 * Math.pow((s - 0.5) * 2, 2);
      const H = H0 * (0.65 + 0.4 * aNoise(s * 3 - t * 0.05 + k * 7) + 0.55 * rays * ray) * (1 + 0.25 * Math.min(1.5, surge + aurFlare * 0.4));
      const wd = Math.max(1, Math.abs(dX) + 0.7);
      g.globalAlpha = Math.min(1, alpha0 * I);
      const tn = 0.8 + ((aNoise(s * 2.5 + t * 0.04 + k * 5) * 1.5 - 0.75) + far * 0.8) * cfg.auroraShift;   // Colour shifts; back bands lean to the top colour
      g.drawImage(aurTints[tn > 1.25 ? 1 : tn < 0.35 ? 2 : 0], X, y - H * 0.84, wd, H);
      const fa = alpha0 * I * Math.min(1, fringe + surge * 0.5) * 0.8;
      if (fa > 0.02) { g.globalAlpha = Math.min(1, fa); g.drawImage(aurFringe, X, y - H * 0.08, wd, H * 0.16); }
    }
    if (wind) g.restore();
  }
  function auroraCorona(g, aw, ah, t, boost) {
    // rays fanning out from a point high overhead, as if the lights were right above you
    const cx = aw * (0.5 + cfg.auroraX + 0.05 * Math.sin(t * 0.03)), cy = ah * (cfg.auroraY - 0.34);
    const N = Math.round(70 + 50 * cfg.auroraRays);
    const L0 = ah * 0.55 * cfg.auroraHeight, alpha0 = 0.42 * cfg.auroraBright;
    const fringe = Math.min(1, cfg.auroraFringe + aurFlare * 0.35 + aurStorm * 0.5);
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N;
      const a = (-1.3 + 2.6 * u) * Math.min(1.3, cfg.auroraWidth) + cfg.auroraTilt * 0.4 + 0.03 * Math.sin(i * 12.9 + t * 0.05);
      const n1 = aNoise(i * 0.37 + t * 0.4), n2 = aNoise(i * 1.31 - t * (0.5 + cfg.auroraFlicker) + 50);
      const patch = cfg.auroraPulse ? 0.55 + 0.75 * aNoise(u * 5 - t * 0.35) : 1;
      const surge = aurSurgeAt(u);
      const I = (0.25 + 0.75 * n1 * n1 + 0.4 * n2) * patch * (boost + surge) * Math.pow(Math.cos(a * 0.9), 0.7);
      if (I < 0.02) continue;
      const r0 = ah * (0.1 + 0.12 * aNoise(i * 0.7 + 9)), L = L0 * (0.55 + 0.6 * n1) * (1 + 0.2 * surge);
      const wd = 1.2 + 2.2 * aNoise(i * 2.1 + 3);
      g.save();
      g.translate(cx, cy); g.rotate(a);
      g.globalAlpha = Math.min(1, alpha0 * I);
      const tn = 0.8 + (aNoise(u * 4 + t * 0.04) * 1.5 - 0.75) * cfg.auroraShift;
      g.drawImage(aurTints[tn > 1.25 ? 1 : tn < 0.35 ? 2 : 0], -wd / 2, r0, wd, L);
      const fa = alpha0 * I * Math.min(1, fringe + surge * 0.5) * 0.8;
      if (fa > 0.02) { g.globalAlpha = Math.min(1, fa); g.drawImage(aurFringe, -wd / 2, r0 + L * 0.84, wd, L * 0.2); }
      g.restore();
    }
  }
  function drawAurora(t, dt) {
    if (cfg.sky !== 'aurora') return;
    if (!aurSprite) makeAuroraSprites();
    const sp = cfg.auroraSpeed * (reduceMotion ? 0.3 : 1);
    aurFlare = Math.max(0, aurFlare - dt * 0.45);
    for (let i = aurSurges.length - 1; i >= 0; i--) {
      const sg = aurSurges[i];
      sg.age += dt; sg.s += sg.dir * dt * 0.42;
      if (sg.age > 3) aurSurges.splice(i, 1);
    }
    // now and then a burst: the lights brighten for a while
    if (cfg.auroraStorms && !reduceMotion) {
      aurStormNext -= dt;
      if (aurStormNext <= 0) { aurStormT = 14; aurStormNext = 45 + Math.random() * 90; }
    }
    if (aurStormT > 0) { aurStormT -= dt; aurStorm = Math.min(1, (14 - aurStormT) / 2.5) * Math.min(1, Math.max(0, aurStormT) / 9); } else aurStorm = 0;
    const boost = 1 + aurFlare * 0.7 + aurStorm * 0.8;
    // 1.29.0: the lights keep their own clock. They used to run on t * speed * (1 + burst), so when a burst came in or
    // faded out the whole time since the page opened got scaled and the lights raced, then slowed back down.
    // A burst now only brightens; it no longer changes the speed.
    aurClock += Math.min(0.1, Math.max(0, dt)) * sp;
    const at = aurClock;
    const aw = Math.ceil(w / AUR_Q), ah = Math.ceil(h / AUR_Q);
    if (aurCv.width !== aw || aurCv.height !== ah) {
      aurCv.width = aw; aurCv.height = ah;
      aurSoftCv.width = aw; aurSoftCv.height = ah;
      aurGlowCv.width = Math.ceil(aw / 4); aurGlowCv.height = Math.ceil(ah / 4);
    }
    const g = aurX;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.clearRect(0, 0, aw, ah);
    g.globalCompositeOperation = 'lighter';
    if (cfg.auroraStyle === 'corona') auroraCorona(g, aw, ah, at, boost);
    else {
      const bands = Math.max(1, Math.min(4, Math.round(cfg.auroraBands)));
      for (let k = bands - 1; k >= 0; k--) auroraBand(g, aw, ah, at, k, bands, boost, cfg.auroraStyle);
    }
    g.globalAlpha = 1;
    aurGX.globalCompositeOperation = 'source-over';
    aurGX.clearRect(0, 0, aurGlowCv.width, aurGlowCv.height);
    aurGX.drawImage(aurCv, 0, 0, aurGlowCv.width, aurGlowCv.height);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // a faint glow over the sky under the lights
    const gl = cfg.auroraGlow * 0.06 * boost * Math.min(1.5, cfg.auroraBright);
    if (gl > 0) {
      const yc = Math.max(0.05, cfg.auroraY) * h, body = aurCols[1];
      const gg = ctx.createLinearGradient(0, yc - h * 0.35, 0, yc + h * 0.15);
      gg.addColorStop(0, rgbaA(body, 0));
      gg.addColorStop(0.65, rgbaA(body, gl));
      gg.addColorStop(1, rgbaA(body, 0));
      ctx.fillStyle = gg;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.globalAlpha = Math.min(1, 0.3 * cfg.auroraGlow);
    if (ctx.globalAlpha > 0) ctx.drawImage(aurGlowCv, 0, 0, w, h);
    ctx.globalAlpha = 1;
    // Softness: blur the small picture before it is scaled up (Firefox and Chrome know canvas filters;
    // elsewhere a few shifted copies do the same job)
    const bl = cfg.auroraSoft * 1.6;
    let pic = aurCv;
    if (bl > 0.05) {
      aurSX.globalCompositeOperation = 'source-over';
      aurSX.clearRect(0, 0, aw, ah);
      if ('filter' in aurSX) {
        aurSX.filter = 'blur(' + bl.toFixed(2) + 'px)';
        aurSX.drawImage(aurCv, 0, 0);
        aurSX.filter = 'none';
      } else {
        aurSX.globalCompositeOperation = 'lighter';
        for (const [ox, oy] of [[-bl, 0], [bl, 0], [0, -bl], [0, bl]]) { aurSX.globalAlpha = 0.25; aurSX.drawImage(aurCv, ox, oy); }
        aurSX.globalAlpha = 1;
      }
      pic = aurSoftCv;
    }
    ctx.drawImage(pic, 0, 0, w, h);
    ctx.restore();
  }

  // ---------- Wind: streaks that follow the wind and curl around slowly wandering eddies ----------
  let eddies = [];
  function makeEddies() {
    const n = Math.max(0, Math.round(cfg.eddies));
    eddies = Array.from({ length: n }, (_, i) => ({
      bx: (i + 0.5) / n, by: 0.25 + Math.random() * 0.5, ph: Math.random() * TAU,
      R: 120 + Math.random() * 130, dir: Math.random() < 0.5 ? 1 : -1, x: 0, y: 0,
    }));
  }
  function moveEddies(time) {
    for (const e of eddies) {
      // each eddy drifts in a slow loop over its own part of the screen
      e.x = (e.bx + 0.12 * Math.sin(time * 0.05 + e.ph)) * w;
      e.y = (e.by + 0.15 * Math.sin(time * 0.037 + e.ph * 1.7)) * h;
    }
  }
  function flowAt(x, y, out) {
    const { dx, dy } = windVec();
    const base = 70 * cfg.windSpeed;
    let vx = dx * base, vy = dy * base;
    const S = 150 * cfg.swirl * Math.max(0.3, cfg.windSpeed);
    for (const e of eddies) {
      const ex = x - e.x, ey = y - e.y;
      const r = Math.hypot(ex, ey) || 1;
      const q = r / e.R;
      if (q > 3) continue;
      const v = S * q * Math.exp(0.5 * (1 - q * q)) * e.dir;   // strongest at the eddy's radius
      vx += (-ey / r) * v;
      vy += (ex / r) * v;
    }
    out.x = vx; out.y = vy;
  }
  let wind = [];
  function newWind(anywhere) {
    const { dx, dy } = windVec();
    let x, y;
    if (anywhere || Math.random() < 0.35) { x = Math.random() * w; y = Math.random() * h; }
    else if (Math.abs(dx) >= Math.abs(dy)) { x = dx >= 0 ? -20 : w + 20; y = Math.random() * h; }
    else { y = dy >= 0 ? -20 : h + 20; x = Math.random() * w; }
    const leaf = Math.random() < cfg.leaves;
    return {
      x, y, hist: [], age: 0, life: 5 + Math.random() * 8, leaf,
      col: Math.random() < 0.6 ? 1 : (Math.random() < 0.6 ? 2 : 0),   // 0 sky, 1 wind, 2 moonlight
      a: 0.18 + Math.random() * 0.4, wid: 0.6 + Math.random() * 1.1, sp: 0.75 + Math.random() * 0.5,
      rot: Math.random() * TAU, spin: (Math.random() - 0.5) * 5, size: 4 + Math.random() * 4,
    };
  }
  function makeWind() {
    const n = Math.round(Math.min(w * h / 14000, 170) * cfg.windAmount);
    wind = Array.from({ length: n }, () => newWind(true));
  }
  const fv = { x: 0, y: 0 };
  const HIST_RATE = 60;            // tail points per second
  function drawWind(dt) {
    const COL = [DEEP, MID, LIGHT];
    const maxHist = Math.round(10 + 26 * Math.max(0.2, cfg.trail));
    const k = dt * (reduceMotion ? 0.15 : 1);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < wind.length; i++) {
      const p = wind[i];
      p.age += k;
      flowAt(p.x, p.y, fv);
      const ox = p.x, oy = p.y;
      p.x += fv.x * k * p.sp;
      p.y += fv.y * k * p.sp;
      // the tail keeps the same length at any frame rate: in-between points for longer frames
      const steps = Math.max(1, Math.min(8, Math.round(dt * HIST_RATE)));
      for (let q = 1; q <= steps; q++) p.hist.push(ox + (p.x - ox) * q / steps, oy + (p.y - oy) * q / steps);
      if (p.hist.length > maxHist * 2) p.hist.splice(0, p.hist.length - maxHist * 2);
      if (p.age > p.life + 1.5 || p.x < -300 || p.x > w + 300 || p.y < -300 || p.y > h + 300) { wind[i] = newWind(false); continue; }
      const fade = Math.min(1, p.age / 1.2) * Math.max(0, Math.min(1, (p.life + 1.5 - p.age) / 1.5));
      const hs = p.hist, n = hs.length / 2;
      if (n < 2) continue;
      // the tail fades out: drawn in three pieces, faint to bright
      for (let part = 0; part < 3; part++) {
        const from = Math.floor((n - 1) * part / 3), to = Math.floor((n - 1) * (part + 1) / 3);
        if (to <= from) continue;
        ctx.strokeStyle = `rgba(${COL[p.col]}, ${p.a * fade * (0.25 + part * 0.37) * (p.leaf ? 0.4 : 1)})`;
        ctx.lineWidth = p.wid * (0.5 + part * 0.35);
        ctx.beginPath();
        ctx.moveTo(hs[from * 2], hs[from * 2 + 1]);
        for (let j = from + 1; j <= to; j++) ctx.lineTo(hs[j * 2], hs[j * 2 + 1]);
        ctx.stroke();
      }
      if (p.leaf) {
        p.rot += p.spin * k;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, 0.3 + 0.7 * Math.abs(Math.sin(p.rot * 0.6)));   // tumbling
        const s = p.size;
        ctx.fillStyle = `rgba(${p.col === 0 ? MID : COL[p.col]}, ${Math.min(1, 0.75 * fade)})`;
        ctx.beginPath();
        ctx.moveTo(-s, 0);
        ctx.quadraticCurveTo(0, -s * 0.75, s, 0);
        ctx.quadraticCurveTo(0, s * 0.75, -s, 0);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // ---------- Wind currents: long flowing ribbons that sweep by now and then ----------
  // Each current's path is built from its bend along the way (heading = running sum of the bend), and every
  // bend rises and falls smoothly, so every shape is one flowing line with no corners. Shapes (cfg.currentShape):
  //   spiral   - (default) a wide sweep, a big loop, a smaller loop the other way, then it glides off downwind
  //   whirl    - comes in on the wind and winds into a tightening whirl that fades at its eye
  //   waves    - a gentle wavy line
  //   eddies   - loops round a few soft eddies and carries on
  //   figure8  - swings left and right in looping figure eights
  //   straight - a straight streak with the faintest wave
  // A current is drawn as a ribbon: a soft glow, a few fine strands that braid a little, and a bright head.
  const CURRENT_SHAPES = ['spiral', 'whirl', 'waves', 'eddies', 'figure8', 'straight'];
  let currents = [];
  function currentShape() {
    return CURRENT_SHAPES.includes(cfg.currentShape) ? cfg.currentShape : 'spiral';
  }
  // smooth bend bumps: each {len, ang} turns the heading by ang over len px (rising and falling like a wave)
  function bendAt(segs, s) {
    for (const g of segs) {
      if (s < g.len) return g.ang ? g.ang * (1 - Math.cos(TAU * s / g.len)) / g.len : 0;
      s -= g.len;
    }
    return 0;
  }
  function newCurrent() {
    const shape = currentShape();
    const tight = Math.max(0.2, cfg.currentTight || 1);
    const spin = cfg.currentSpin === 'cw' ? 1 : cfg.currentSpin === 'ccw' ? -1 : (Math.random() < 0.5 ? 1 : -1);
    const depth = 0.55 + Math.random() * 0.45;               // 1 = near (big, bright), smaller = farther away
    const view = Math.max(0.6, Math.min(1.4, Math.min(w, h) / 900));
    const sc = view * (0.7 + 0.3 * depth) / Math.sqrt(tight);
    const r = () => 0.85 + Math.random() * 0.3;
    const { dx, dy } = windVec();
    const diag = Math.hypot(w, h);
    // start a little outside the window, upwind, at a random spot across the wind
    const across = (Math.random() - 0.5) * Math.min(w, h) * 0.7;
    const back = diag / 2 + 120;
    let x = w / 2 - dx * back - dy * across, y = h / 2 - dy * back + dx * across;
    let a = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.2;
    let segs = null;
    if (shape === 'spiral') {
      // like a ribbon of wind tumbling over itself: sweep, big loop, smaller loop the other way, glide off
      const tilt = 0.3 * spin;
      a -= tilt;
      segs = [
        { len: 60 + Math.random() * Math.max(0, w * 0.75 - 500 * sc), ang: 0 },   // where along the way it tumbles
        { len: 620 * sc, ang: spin * 0.55 * Math.PI * r() },
        { len: 60 * sc, ang: 0 },
        { len: 880 * sc, ang: spin * 1.35 * Math.PI * r() },
        { len: 50 * sc, ang: 0 },
        { len: 720 * sc, ang: -spin * 1.7 * Math.PI * r() },
        { len: 70 * sc, ang: 0 },
      ];
      const sum = segs.reduce((t, g) => t + g.ang, 0);
      segs.push({ len: 560 * sc, ang: tilt - sum });        // the last bend sets it back on the wind
    } else if (shape === 'eddies') {
      segs = [{ len: 200, ang: 0 }];
      for (let n = 0; n < 6; n++) {
        segs.push({ len: (300 + Math.random() * 120) * sc, ang: (n % 2 ? -spin : spin) * TAU });
        segs.push({ len: (380 + Math.random() * 260), ang: 0 });
      }
    }
    const DS = 3;
    const pts = [{ x, y, k: 0 }];
    let total = diag + 600;
    if (shape === 'spiral') total = segs.reduce((t, g) => t + g.len, 0) + diag;
    if (shape === 'whirl') total = 1e9;
    if (shape === 'figure8') total = (diag + 600) * 3;      // loops make slow headway
    const sp0 = back * (0.7 + Math.random() * 0.4);          // whirl: where the winding begins
    const R0 = (150 + Math.random() * 110) * view * (0.7 + 0.3 * depth);
    const shrink = 0.16 / tight, RAMP = 240, REND = 7;
    const wl = (300 + Math.random() * 200) * view / Math.sqrt(tight);
    for (let s = DS; s < total; s += DS) {
      let k = 0;
      if (segs) {
        k = bendAt(segs, s) + 0.0006 * Math.sin(s / 150);
      } else if (shape === 'whirl') {
        if (s > sp0) {
          const u = s - sp0;
          if (u < RAMP) k = (0.5 - 0.5 * Math.cos(Math.PI * u / RAMP)) / R0;   // bend eases in, no corner
          else {
            const rr = R0 - shrink * (u - RAMP);             // rings shrink steadily: a smooth whirl
            if (rr <= REND) break;                           // reached the eye: the line ends here
            k = 1 / rr;
          }
          k *= spin;
        }
      } else if (shape === 'waves') {
        k = spin * 0.0042 * Math.sqrt(tight) * Math.cos(TAU * s / wl);
      } else if (shape === 'figure8') {
        const P = 2 * wl, swing = Math.max(1.2, Math.min(2.1, 1.65 + 0.3 * (tight - 1)));
        k = spin * swing * (TAU / P) * Math.cos(TAU * s / P);
      } else {
        k = 0.0009 * Math.sin(s / 170);
      }
      a += k * DS;
      x += Math.cos(a) * DS; y += Math.sin(a) * DS;
      pts.push({ x, y, k: Math.abs(k) });
      if (pts.length > 5000) break;
      if (shape !== 'whirl' && s > diag * 0.6 && (x < -300 || y < -300 || x > w + 300 || y > h + 300)) break;
    }
    // unit normals, for the strands beside the centre line
    for (let i = 0; i < pts.length; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(pts.length - 1, i + 1)];
      const l = Math.hypot(p1.x - p0.x, p1.y - p0.y) || 1;
      pts[i].nx = -(p1.y - p0.y) / l; pts[i].ny = (p1.x - p0.x) / l;
    }
    const strands = Array.from({ length: 4 }, (_, j) => ({
      off: (j - 1.5) * (2.2 + Math.random() * 1.4), wob: 1.5 + Math.random() * 2.5,
      ph: Math.random() * TAU, fr: 70 + Math.random() * 70, a: 0.35 + Math.random() * 0.4,
    }));
    return { pts, DS, head: 0, sp: (420 + Math.random() * 220) * (0.75 + 0.25 * depth), depth, strands, born: performance.now() };
  }
  function drawCurrent(cu, TAIL) {
    const P = cu.pts, last = P.length - 1, DS = cu.DS;
    const end = Math.min(last, Math.floor(cu.head / DS));
    const tailPts = Math.max(8, Math.round(TAIL * (0.7 + 0.3 * cu.depth) / DS));
    const start = Math.max(0, end - tailPts);
    if (end - start < 2) return;
    const fadeIn = Math.min(1, (performance.now() - cu.born) / 700);
    const fadeOut = cu.head / DS > last ? Math.max(0, 1 - (cu.head / DS - last) / tailPts) : 1;
    const A = 0.62 * cu.depth * fadeIn * (0.4 + 0.6 * fadeOut);
    const STEP = 3;                                          // points per drawn piece
    const fOf = (i) => 1 - (end - i) / tailPts;              // 1 at the head, 0 at the tail end
    // 1) soft glow under the ribbon
    for (let i = end; i > start; i -= STEP * 2) {
      const j = Math.max(start, i - STEP * 2), f = fOf(i);
      ctx.strokeStyle = `rgba(${MID}, ${0.07 * A * f})`;
      ctx.lineWidth = (6 + 6 * f) * cu.depth;
      ctx.beginPath(); ctx.moveTo(P[i].x, P[i].y);
      for (let m = i - 1; m >= j; m--) ctx.lineTo(P[m].x, P[m].y);
      ctx.stroke();
    }
    // 2) fine strands that braid a little, narrowing to the head and the tail
    for (const st of cu.strands) {
      for (let i = end; i > start; i -= STEP) {
        const j = Math.max(start, i - STEP), f = fOf(i);
        const taper = Math.sin(Math.PI * Math.min(1, f * 1.15)) * cu.depth;
        ctx.strokeStyle = `rgba(${MID}, ${A * st.a * f})`;
        ctx.lineWidth = 0.4 + 0.9 * f * cu.depth;
        ctx.beginPath();
        for (let m = i; m >= j; m--) {
          const s = m * DS, o = (st.off + st.wob * Math.sin(s / st.fr + st.ph)) * taper;
          const px = P[m].x + P[m].nx * o, py = P[m].y + P[m].ny * o;
          if (m === i) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }
    // 3) the bright core line, moonlight at the head
    for (let i = end; i > start; i -= STEP) {
      const j = Math.max(start, i - STEP), f = fOf(i);
      ctx.strokeStyle = `rgba(${f > 0.85 ? LIGHT : MID}, ${A * (0.25 + 0.75 * f * f)})`;
      ctx.lineWidth = (0.5 + 1.9 * f) * cu.depth;
      ctx.beginPath(); ctx.moveTo(P[i].x, P[i].y);
      for (let m = i - 1; m >= j; m--) ctx.lineTo(P[m].x, P[m].y);
      ctx.stroke();
    }
    // 4) a small glowing head
    if (cu.head / DS <= last) {
      const hp = P[end], R = 7 * cu.depth;
      const gl = ctx.createRadialGradient(hp.x, hp.y, 0, hp.x, hp.y, R);
      gl.addColorStop(0, `rgba(${LIGHT}, ${0.55 * A})`); gl.addColorStop(1, `rgba(${LIGHT}, 0)`);
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(hp.x, hp.y, R, 0, TAU); ctx.fill();
    }
  }
  function drawCurrents(dt) {
    if (!cfg.gusts || reduceMotion) { currents = []; return; }
    const amount = Math.max(0, cfg.currentAmount == null ? 1 : cfg.currentAmount);
    if (currents.length < Math.ceil(amount * 1.5) && Math.random() < 0.15 * amount * dt) currents.push(newCurrent());
    const TAIL = 520 * Math.max(0.3, cfg.trail);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    currents.sort((p, q) => p.depth - q.depth);             // far ones first
    for (let c = currents.length - 1; c >= 0; c--) {
      const cu = currents[c], last = cu.pts.length - 1;
      const kh = cu.pts[Math.min(last, Math.floor(cu.head / cu.DS))].k;
      // eases off in the loops and speeds up on the straights, like real gusts
      cu.head += cu.sp * dt * Math.max(0.4, cfg.windSpeed) * Math.max(0.45, 1 / (1 + kh * 28));
      if (cu.head / cu.DS - last > TAIL / cu.DS) { currents.splice(c, 1); continue; }
    }
    for (const cu of currents) drawCurrent(cu, TAIL);
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    makeStars();
    renderMoon();
    if (!cloudSprites.length) makeCloudSprites();
    makeClouds();
    makeEddies();
    makeWind();
  }
  // called by the cog menu
  function repaintSky() { renderMoon(); makeCloudSprites(); aurSprite = null; }

  let lastT = 0, skyTime = 0;
  function draw(t) {
    requestAnimationFrame(draw);
    if (!frameDue(t, lastT)) return;
    const dt = Math.min(0.1, lastT ? (t - lastT) / 1000 : 0.016);
    lastT = t;
    skyTime += dt * (reduceMotion ? 0.15 : 1);
    if (document.hidden) return;

    // sky
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, SKY_TOP);
    bg.addColorStop(0.55, SKY_MID);
    bg.addColorStop(1, SKY_LOW);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // stars
    ctx.fillStyle = 'rgb(' + WHITE + ')';
    for (const s of stars) {
      const tw = reduceMotion ? 0.7 : 0.5 + 0.5 * Math.sin(skyTime * s.sp + s.ph);
      ctx.globalAlpha = 0.12 + tw * 0.55;
      ctx.fillRect(s.x, s.y, s.r * 1.4, s.r * 1.4);
    }
    ctx.globalAlpha = 1;

    // moon and its halo
    if (cfg.moon) {
      const mp = moonPos();
      const glow = cfg.moonGlow * (0.35 + 0.65 * moonLitShare());
      if (glow > 0) {
        const hg = ctx.createRadialGradient(mp.x, mp.y, moonR * 0.8, mp.x, mp.y, moonR * (3 + 4 * cfg.moonGlow));
        hg.addColorStop(0, `rgba(${LIGHT}, ${0.35 * glow})`);
        hg.addColorStop(0.35, `rgba(${MID}, ${0.1 * glow})`);
        hg.addColorStop(1, `rgba(${MID}, 0)`);
        ctx.fillStyle = hg;
        ctx.fillRect(0, 0, w, h);
      }
      const S = moonCv.width / Math.min(window.devicePixelRatio || 1, 2);
      ctx.drawImage(moonCv, mp.x - S / 2, mp.y - S / 2, S, S);
    }

    if (cfg.sky === 'clouds') drawClouds(0, dt);
    drawAurora(skyTime, dt);
    moveEddies(skyTime);
    drawWind(dt);
    drawCurrents(dt);
    if (cfg.sky === 'clouds') drawClouds(1, dt);
  }

  // ======================================================================
  // The big wind swirl in the middle (the shortcut lights circle it)
  // ======================================================================
  function initLikeEffect() {
    const css2 = document.createElement('style');
    css2.textContent = `
      #nt-galaxy {
        position: fixed; transform: translate(-50%, -50%); z-index: 1; pointer-events: none;
      }
      html.nt-fx-off #nt-galaxy { visibility: hidden !important; }   /* kept in place: the shortcut lights still orbit its centre */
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
    const opt = (k, d, lo, hi) => { const v = +cfg[k]; return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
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
      const count = Math.round(opt('bhGrains', 80, 20, 200)), disc = opt('bhDisc', 1, 0.5, 1.6);
      const key = count + '|' + disc;
      if (gp.bh && gp.bhKey === key) return gp.bh;
      const rnd = rng(gp.index * 7919 + 4242);
      const out = [];
      for (let i = 0; i < count; i++) {
        const r = 0.3 + Math.pow(rnd(), 1.3) * 0.72 * disc;
        const q = rnd();
        const col = r < 0.45 ? (q < 0.65 ? 0 : 1) : (r < 0.7 ? (q < 0.25 ? 0 : (q < 0.6 ? 1 : 2)) : (q < 0.55 ? 2 : 3));
        out.push({ r, a: rnd() * TAU, s: 0.8 + rnd() * 1.4, col, big: rnd() < 0.03 });
      }
      gp.bhKey = key;
      return (gp.bh = out);
    }
    function drawBlackHole(o) {
      const { R, t, pulse: pl, n, sc } = o;
      const C = SCOLS();
      const rh = R * (0.2 + 0.05 * Math.min(1, n / 40)) * opt('bhSize', 1, 0.5, 2);   // the event horizon grows a little
      const flatD = Math.max(0.12, 0.24 + (o.flat - 0.45) * 0.3);
      const glowA = Math.min(1.6, (Math.min(1, 0.4 + n * 0.04) + pl * 0.6) * opt('bhGlow', 1, 0, 2));
      g.save();
      g.rotate(o.rot * 0.6);
      g.globalCompositeOperation = 'lighter';
      // faint jets along the axis
      for (const dir of (cfg.bhJets === false ? [] : [-1, 1])) {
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
    let PLANETS = 8, MOONS_PER = 2;
    const planetOrbit = (i) => 0.24 + (0.56 / Math.max(1, PLANETS - 1)) * i;
    const planetSpeed = (i) => 0.5 * Math.pow(planetOrbit(i) / 0.24, -1.5);
    function solarBody(gp) {
      const key = PLANETS + '|' + MOONS_PER;
      if (gp.sol && gp.solKey === key) return gp.sol;
      gp.solKey = key;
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
        for (let k = 0; k < 26; k++) gs.push({ r: 0.9 + rnd() * 0.1, a: rnd() * TAU, s: 0.7 + rnd() * 1.1, col: Math.floor(rnd() * 4) });
        b = { kind: 'belt', gs };
      }
      return (gp.sol = b);
    }
    function drawSolar(o) {
      const { R, t, pulse: pl, n, sc, rot: tilt, flat } = o;
      PLANETS = Math.round(opt('solarPlanets', 8, 2, 10)); MOONS_PER = Math.round(opt('solarMoons', 2, 0, 4));
      const C = SCOLS();
      const PC = [C[1], C[2], C[3], C[0]];
      const showOrbits = cfg.solarOrbits !== false, showBelt = cfg.solarBelt !== false;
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
        if (showOrbits) {
          g.strokeStyle = 'rgba(' + MID + ',' + 0.22 * f + ')';
          g.lineWidth = 1;
          g.beginPath(); g.ellipse(0, 0, planetOrbit(b.i) * R, planetOrbit(b.i) * R * flat, tilt, 0, TAU); g.stroke();
        }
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
        } else if (b.kind === 'belt' && showBelt) {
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
      const sr = R * (0.05 + 0.015 * Math.min(1, n / 30)) * (1 + pl * 0.25) * opt('sunSize', 1, 0.4, 2.5);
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
      const arms = Math.round(opt('arms', 2, 1, 6)), twist = opt('twist', 1, 0.2, 2.5), aw = opt('armWidth', 1, 0.4, 2.5);
      const coreK = opt('coreSize', 1, 0.5, 2), loose = opt('looseDust', 0.18, 0, 0.5);
      const key = [count, arms, twist, aw, coreK, loose].join('|');
      if (gp.gx && gp.gxKey === key) return gp.gx;
      const rnd = rng(gp.index * 9973 + 12345);
      const out = [];
      const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
      for (let i = 0; i < count; i++) {
        const core = rnd() < 0.18 * coreK;
        const free = rnd() < loose;                            // loose dust between the arms
        let r, th;
        if (core) { r = Math.pow(rnd(), 1.6) * 0.24 * coreK; th = rnd() * TAU; }
        else {
          r = 0.12 + Math.pow(rnd(), 0.8) * 0.9;
          const arm = Math.floor(rnd() * arms) % arms;
          th = free ? rnd() * TAU
            : arm * TAU / arms - 2.6 * twist * Math.log(Math.max(r, 0.12) / 0.12) + gauss() * (0.18 + 0.25 * r) * aw;
        }
        const col = r < 0.25 ? (rnd() < 0.6 ? 0 : 1) : (r < 0.6 ? (rnd() < 0.6 ? 2 : 1) : (rnd() < 0.55 ? 3 : 2));
        out.push({ r, th, s: (0.7 + rnd() * 1.3) * (free ? 0.8 : 1), col });
      }
      gp.gxKey = key;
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
      if (!baseDust) baseDust = { index: 99991 };
      add(galaxyDust(baseDust, cfg.galaxyBase == null ? Math.round(o.base || 0) : Math.round(opt('galaxyBase', 110, 0, 600))), 0.6, 0);
      const per = Math.round(opt('dust', 70, 20, 200));
      for (const gp of o.groups) add(galaxyDust(gp, per), fOf(gp), gp.fresh || 0);
      rects(C, sets[0], 0.45);
      rects(C, sets[1], 0.9);
      // the bright core
      const core = R * 0.42 * (1 + pl * 0.4) * opt('coreSize', 1, 0.5, 2);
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
      if (!frameDue(t, last)) return;
      const dt = Math.min(0.1, last ? (t - last) / 1000 : 0.016);
      last = t;
      if (document.hidden) return;
      if (!cfg.likeEffect) {
        // swirl switched off: keep its size and angle current anyway, so the shortcut lights orbit where it would be
        geom.tilt = cfg.swirlAngle * Math.PI / 180; geom.flat = Math.max(0.15, Math.min(1, cfg.flatness));
        geom.radius = geom.maxR = (SSIZE / 2) * 0.92;
        return;
      }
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
    cog.title = 'Night wind settings';
    cog.setAttribute('aria-label', 'Night wind settings');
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
    menu.appendChild(h('div', 'igm-title', '☾ Night wind settings'));

    // ----- Simple / Advanced (user, Dec 2026) -----
    // Simple shows only the main rows; every hidden setting keeps its value and keeps working (presets and
    // Reset still cover all of them). The choice is shared by every look on this site.
    const MODE_KEY = 'rice.menuMode';
    let menuMode = 'simple';
    try { if (localStorage.getItem(MODE_KEY) === 'advanced') menuMode = 'advanced'; } catch (e) {}
    const SIMPLE = new Set(['galaxyView', 'likeEffect', 'collectStyle', 'galaxySize', 'swirlSize', 'clockStyle', 'clockPos', 'clockHour12', 'clockDate', 'showGreeting', 'showShortcuts', 'intro', 'engine', 'moon', 'sky', 'clouds', 'auroraStyle', 'auroraColors', 'auroraBright', 'auroraSoft', 'auroraSpeed', 'gusts']);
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
    const remoon = () => renderMoon();
    const rewind = () => makeWind();
    const phaseName = (v) => {
      const p = ((v % 1) + 1) % 1;
      if (p < 0.03 || p > 0.97) return 'New';
      if (Math.abs(p - 0.5) < 0.03) return 'Full';
      if (Math.abs(p - 0.25) < 0.03) return 'First half';
      if (Math.abs(p - 0.75) < 0.03) return 'Last half';
      return (p < 0.5 ? (p < 0.25 ? 'Waxing crescent' : 'Waxing gibbous') : (p > 0.75 ? 'Waning crescent' : 'Waning gibbous'));
    };

    // ----- Moon -----
    section('Moon');
    addToggle('Show the moon', 'moon', () => {});
    addSelect('Moon phase', 'moonMode', [['live', 'Live (the real moon)'], ['manual', 'Manual']], () => { remoon(); syncAll(); });
    addSlider('Phase', 'moonPhase', 0, 1, 0.01, phaseName, () => { cfg.moonMode = 'manual'; remoon(); syncAll(); });
    addSlider('Moon size', 'moonSize', 0.4, 2.5, 0.05, x2, remoon);
    addSlider('Moon glow', 'moonGlow', 0, 1, 0.05, pct, () => {});
    addButtons([
      ['Move moon here', () => startMove('moon')],
      ['Reset moon position', () => { cfg.pos.moon = clone(DEFAULTS.pos.moon); saveCfg(); }],
    ]);

    // ----- Northern lights and sky -----
    section('Sky: northern lights or clouds');
    const reaurora = () => { aurSprite = null; };
    const reclouds = () => makeClouds();
    // only the rows for the chosen sky show (settings.js skips hidden rows too)
    const skyRows = [];
    const skyOnly = (sky, build) => { const n0 = menu.children.length; build(); for (let i = n0; i < menu.children.length; i++) skyRows.push([menu.children[i], sky]); };
    const refreshSkyRows = () => { for (const [el, sky] of skyRows) el.style.display = cfg.sky === sky ? '' : 'none'; };
    addSelect('Sky', 'sky', [['aurora', 'Northern lights'], ['clouds', 'Clouds'], ['none', 'Clear sky']], () => { if (cfg.sky === 'clouds') reclouds(); refreshSkyRows(); });
    skyOnly('clouds', () => {
      addSlider('Cloud amount', 'clouds', 0, 1.5, 0.05, pct, reclouds);
      addSlider('Cloud speed', 'cloudSpeed', 0, 4, 0.1, x2, () => {});
      addSlider('Cloud opacity', 'cloudOpacity', 0.1, 1, 0.05, pct, () => {});
    });
    skyOnly('aurora', () => {
      addSelect('Style', 'auroraStyle', [['curtains', 'Curtains'], ['veil', 'Moonlit veil'], ['windblown', 'Windblown'], ['corona', 'Corona (overhead)']], () => {});
      addSelect('Colours', 'auroraColors', [['classic', 'Classic green'], ['icy', 'Icy blue'], ['pink', 'Pink storm'], ['fire', 'Red sky'], ['rice', 'Match the look'], ['custom', 'Custom']], reaurora);
      [['auroraTop', 'Top colour'], ['auroraBody', 'Middle colour'], ['auroraHem', 'Lower edge colour']].forEach(([key, label]) => {
        const r = h('div', 'igm-row');
        r.appendChild(h('span', 'igm-lab', label));
        const ci = document.createElement('input');
        ci.type = 'color';
        ci.addEventListener('input', () => { cfg[key] = ci.value; cfg.auroraColors = 'custom'; reaurora(); saveCfg(); syncAll(); });
        syncers.push(() => { ci.value = cfg[key]; });
        r.appendChild(ci);
        r.dataset.k = key;
        menu.appendChild(r);
      });
      addSlider('Brightness', 'auroraBright', 0.2, 2, 0.05, pct, () => {});
      addSlider('Height in the sky', 'auroraY', 0.08, 0.6, 0.01, (v) => Math.round((1 - v) * 100) + '%', () => {});
      addSlider('Curtain length', 'auroraHeight', 0.4, 2, 0.05, x2, () => {});
      addSlider('Bands', 'auroraBands', 1, 4, 1, (v) => String(Math.round(v)), () => {});
      addSlider('Speed', 'auroraSpeed', 0, 3, 0.05, x2, () => {});
      addSlider('Rays', 'auroraRays', 0, 2, 0.05, x2, () => {});
      addSlider('Softness', 'auroraSoft', 0, 1.5, 0.05, pct, () => {});
      addSlider('Flicker', 'auroraFlicker', 0, 2, 0.05, x2, () => {});
      addSlider('Width', 'auroraWidth', 0.3, 1.3, 0.05, pct, () => {});
      addSlider('Side to side', 'auroraX', -0.5, 0.5, 0.01, (v) => (Math.abs(v) < 0.01 ? 'Middle' : Math.round(Math.abs(v) * 100) + '% ' + (v < 0 ? 'left' : 'right')), () => {});
      addSlider('Slope', 'auroraTilt', -1, 1, 0.05, (v) => (Math.abs(v) < 0.03 ? 'Level' : (v > 0 ? 'Down to the right ' : 'Down to the left ') + Math.round(Math.abs(v) * 100) + '%'), () => {});
      addSlider('Folds', 'auroraFolds', 0, 2.5, 0.05, x2, () => {});
      addSlider('Waves', 'auroraWave', 0, 2.5, 0.05, x2, () => {});
      addSlider('Colour shifts', 'auroraShift', 0, 1.5, 0.05, pct, () => {});
      addSlider('Pink lower edge', 'auroraFringe', 0, 1, 0.05, pct, () => {});
      addSlider('Sky glow', 'auroraGlow', 0, 2, 0.05, x2, () => {});
      addToggle('Shifting bright patches', 'auroraPulse', () => {});
      addToggle('Bursts now and then', 'auroraStorms', () => {});
      addSlider('Flare on like', 'auroraFlare', 0, 2, 0.05, x2, () => {});
      addButtons([['Preview a burst', () => { aurStormT = 14; }]]);
    });
    refreshSkyRows();
    syncers.push(refreshSkyRows);
    addSlider('Faint stars', 'stars', 0, 1.5, 0.05, pct, () => makeStars());

    // ----- Wind -----
    section('Wind');
    addSlider('Wind streaks', 'windAmount', 0, 2.5, 0.1, x2, rewind);
    addSlider('Wind strength', 'windSpeed', 0.1, 3, 0.05, x2, () => {});
    addSlider('Wind direction', 'windDir', 0, 359, 1, deg, () => { reclouds(); });
    addSlider('Swirl', 'swirl', 0, 2.5, 0.05, x2, () => {});
    addSlider('Eddies', 'eddies', 0, 8, 1, (v) => String(Math.round(v)), () => makeEddies());
    addSlider('Streak length', 'trail', 0.2, 2.5, 0.05, x2, () => {});
    addSlider('Leaves in the wind', 'leaves', 0, 1, 0.05, pct, rewind);
    addToggle('Wind currents', 'gusts', () => { currents = []; });
    addSelect('Current shape', 'currentShape', [['spiral', 'Spiral loops'], ['whirl', 'Whirl'], ['waves', 'Gentle waves'], ['eddies', 'Swirl eddies'], ['figure8', 'Figure eights'], ['straight', 'Straight']], () => { currents = []; });
    addSlider('Curl tightness', 'currentTight', 0.4, 2.5, 0.05, x2, () => { currents = []; });
    addSelect('Curl direction', 'currentSpin', [['random', 'Either way'], ['cw', 'Clockwise'], ['ccw', 'Counter-clockwise']], () => { currents = []; });
    addSlider('Currents', 'currentAmount', 0.2, 3, 0.1, x2, () => {});

    addToggle('Opening animation', 'intro', () => {});
    addSelect('Frame rate', 'fps', [['0', 'Auto (screen rate)'], ['60', '60 fps'], ['30', '30 fps'], ['20', '20 fps'], ['15', '15 fps (lightest)']], () => { cfg.fps = +cfg.fps || 0; saveCfg(); });

    // ----- Swirl -----
    section('Wind swirl');
    addToggle('Show the swirl', 'likeEffect', applyCfg);
    // Rows made inside only() show for those styles only (updated live when the style changes).
    const styleRows = [];
    const only = (styles, build) => {
      const n0 = menu.children.length;
      build();
      for (let i = n0; i < menu.children.length; i++) styleRows.push([menu.children[i], styles]);
    };
    const refreshStyleRows = () => {
      const st = ['blackhole', 'solar', 'galaxy'].includes(cfg.collectStyle) ? cfg.collectStyle : 'swirl';
      for (const [el, styles] of styleRows) el.style.display = styles.includes(st) ? '' : 'none';
    };
    addSelect('Collection style', 'collectStyle',
      [['swirl', 'Wind swirl'], ['blackhole', 'Black hole'], ['solar', 'Solar system'], ['galaxy', 'Spiral galaxy']], refreshStyleRows);
    const count = (v) => String(Math.round(v));
    only(['swirl'], () => {
      addSlider('Pull to the centre', 'inflow', 0, 3, 0.05, x2, () => {});
      addSlider('Stream length', 'streamLength', 0.3, 2.5, 0.05, x2, () => {});
      addSlider('Glowing centre', 'eyeSize', 0, 2, 0.05, x2, () => {});
    });
    only(['galaxy'], () => {
      addSlider('Spiral arms', 'arms', 1, 6, 1, count, () => {});
      addSlider('Arm twist', 'twist', 0.2, 2.5, 0.05, x2, () => {});
      addSlider('Arm thickness', 'armWidth', 0.4, 2.5, 0.05, x2, () => {});
      addSlider('Core size', 'coreSize', 0.5, 2, 0.05, x2, () => {});
      addSlider('Dust between arms', 'looseDust', 0, 0.5, 0.02, pct, () => {});
      addSlider('Dust per group', 'dust', 20, 200, 5, count, () => {});
    });
    only(['blackhole'], () => {
      addSlider('Hole size', 'bhSize', 0.5, 2, 0.05, x2, () => {});
      addSlider('Disc width', 'bhDisc', 0.5, 1.6, 0.05, x2, () => {});
      addSlider('Disc glow', 'bhGlow', 0, 2, 0.05, x2, () => {});
      addSlider('Grains per group', 'bhGrains', 20, 200, 5, count, () => {});
      addToggle('Jets', 'bhJets', () => {});
    });
    only(['solar'], () => {
      addSlider('Planets', 'solarPlanets', 2, 10, 1, count, () => {});
      addSlider('Moons per planet', 'solarMoons', 0, 4, 1, count, () => {});
      addSlider('Sun size', 'sunSize', 0.4, 2.5, 0.05, x2, () => {});
      addToggle('Orbit lines', 'solarOrbits', () => {});
      addToggle('Outer belt', 'solarBelt', () => {});
    });
    syncers.push(refreshStyleRows);
    addSlider('Size', 'swirlSize', 0.5, 1.6, 0.05, x2, applyCfg);
    let baseTimer = 0;
    addSlider('Fullness', 'fullness', 40, 600, 10, (v) => String(Math.round(v)), () => {
      clearTimeout(baseTimer);
      baseTimer = setTimeout(() => fxApi.buildBase(), 150);
    });
    addSelect('View', 'galaxyView', [['3d', '3D'], ['2d', 'Flat (2D)']], () => {});
    addSlider('Seen from above', 'flatness', 0.15, 1, 0.01, pct, () => {});
    addSlider('Angle', 'swirlAngle', -90, 90, 1, (v) => Math.round(v) + '°', () => {});
    addSlider('Turning speed', 'swirlSpeed', 0, 4, 0.1, x2, () => {});
    addToggle('Swirl leans toward mouse', 'tilt', () => {});
    addSlider('Lean strength', 'leanAmount', 0, 3, 0.1, x2, () => {});
    addButtons([
      ['Move swirl here', () => startMove('center')],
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
      [['deep', 'Night sky'], ['mid', 'Wind'], ['light', 'Moonlight']].forEach(([key, label]) => {
        const r = h('div', 'igm-row');
        r.appendChild(h('span', 'igm-lab', label));
        const ci = document.createElement('input');
        ci.type = 'color';
        let tm = 0;
        ci.addEventListener('input', () => {
          cfg.colors[key] = ci.value;
          cfg.preset = 'custom';
          setPalette(); fxApi.refreshPalette(); saveCfg(); sel.value = 'custom';
          clearTimeout(tm); tm = setTimeout(repaintSky, 120);   // moon and northern lights colours
        });
        colorInputs[key] = ci;
        syncers.push(() => { ci.value = cfg.colors[key]; });
        r.appendChild(ci);
        menu.appendChild(r);
      });
    }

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
    addSelect('Clock style', 'clockStyle', [['dust', 'Wind-blown dust'], ['moonlit', 'Moonlit'], ['leaves', 'Drifting leaves'],
      ['mist', 'Mist'], ['thin', 'Minimal thin']], () => { applyPage(); syncAll(); });
    addSelect('Clock position', 'clockPos', [['left', 'Left, stacked'], ['center', 'Top centre'], ['corner', 'Small, top left']], applyPage);
    addSlider('Clock size', 'clockSize', 0.5, 1.8, 0.05, x2, applyPage);
    addSlider('Clock font weight', 'clockWeight', 100, 700, 100, (v) => String(Math.round(v)), applyPage);
    {
      // particle size: only for the clocks made of particles (dust, leaves, mist)
      const before = menu.children.length;
      addSlider('Particle size', 'clockParticle', 0.4, 2.5, 0.05, x2, applyPage);
      const els = Array.prototype.slice.call(menu.children, before);
      syncers.push(() => { const on = ['dust', 'leaves', 'mist'].includes(cfg.clockStyle); els.forEach((e) => { e.style.display = on ? '' : 'none'; }); });
    }
    addToggle('12-hour clock', 'clockHour12', applyPage);
    addToggle('Show seconds', 'clockSeconds', applyPage);
    addSelect('Clock colour', 'clockColor', [['preset', 'From the look'], ['custom', 'Custom colour']], () => { applyPage(); syncAll(); });
    {
      const row = h('div', 'igm-row');
      row.appendChild(h('span', 'igm-lab', 'Custom clock colour'));
      const ci = document.createElement('input');
      ci.type = 'color';
      ci.addEventListener('input', () => { cfg.clockCustom = ci.value; cfg.clockColor = 'custom'; saveCfg(); applyPage(); syncAll(); });
      syncers.push(() => { ci.value = cfg.clockCustom; row.style.display = cfg.clockColor === 'custom' ? '' : 'none'; });
      row.appendChild(ci);
      menu.appendChild(row);
    }
    addSlider('Clock glow', 'clockGlow', 0, 2, 0.05, x2, applyPage);
    addSlider('Clock animation', 'clockAnim', 0, 2, 0.05, x2, applyPage);
    addToggle('Show the date', 'clockDate', applyPage);
    addSelect('Date format', 'clockDateFormat', [['long', 'Monday 14 December'], ['short', 'Mon 14 Dec'],
      ['full', 'Monday 14 December 2026'], ['numeric', '14.12.2026'], ['iso', '2026-12-14']], applyPage);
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
      const LOCAL_KEY = 'ntw.presets.v1';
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
        setPalette(); fxApi.refreshPalette(); repaintSky(); makeStars(); makeClouds(); makeEddies(); makeWind();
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
      const toCode = (p) => 'NTWIND1:' + btoa(unescape(encodeURIComponent(JSON.stringify({ name: p.name, s: p.s }))));
      const fromCode = (t) => {
        const m = String(t).trim().match(/^NTWIND1:([A-Za-z0-9+/=]+)$/);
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
      setPalette(); fxApi.refreshPalette(); repaintSky(); makeStars(); makeClouds(); makeEddies(); makeWind();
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
      bar.appendChild(h('span', null, key === 'moon' ? 'Drag the circle where you want the moon' : 'Drag the circle where you want the wind swirl'));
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
