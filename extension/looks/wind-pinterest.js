// Pinterest Night Wind 1.9, copied from wind-water-userscripts/scripts/pinterest-night-wind.user.js by tools/build.mjs. Edit it there.

(function () {
  'use strict';

  // ---------- Colour presets (sky / wind / moonlight) ----------
  // The same list on every wind & water site, so saved looks move between sites.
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
    moonSize: 1,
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
    menuAnim: 'cascade',    // settings menu opening: 'cascade', 'smooth' or 'off'
    fps: 30,                // frame rate: 0 = Auto (screen rate), or 60 / 30 / 20 / 15
    darkMode: 'auto',       // 'auto' = darken Pinterest unless it is already dark, 'on', 'off'
    // like effect (wind swirl)
    likeEffect: true,
    collectStyle: 'swirl',  // what the likes build: 'swirl' (wind swirl), 'blackhole', 'solar' or 'galaxy'
    swirlSize: 0.9,
    swirlSpeed: 1,          // how fast the swirl turns
    inflow: 1,              // how fast the streams spiral into the centre
    windPerLike: 40,        // streams each liked post adds
    streamLength: 1,        // length of the swirling streams
    calmFlow: 110,          // faint streams the swirl has even before any like
    flatness: 0.45,         // 1 = seen from above, smaller = more from the side
    eyeSize: 1,             // size of the glowing centre
    flightSpeed: 1,         // speed of the wisp that flies in
    tilt: true,             // the swirl leans slightly toward your mouse
    showCount: true,        // small "12 gusts" counter under the swirl
    // like reaction: a like makes the swirl (or the other style) spin faster and glow, then it eases back
    likeReact: true,
    reactSpeed: 1.5,        // extra turning speed at the peak (1.5 = two and a half times as fast)
    reactGlow: 1,           // extra glow at the peak
    reactTime: 4,           // seconds it takes to ease back to normal
    // spiral galaxy style
    arms: 2,                // spiral arms
    twist: 1,               // how tightly the arms wind
    armWidth: 1,            // arm thickness
    coreSize: 1,            // size of the bright core
    looseDust: 0.18,        // share of dust between the arms
    dust: 70,               // dust grains each like adds
    galaxyBase: 110,        // dust the galaxy has before any like
    // black hole style
    bhSize: 1,              // size of the event horizon
    bhDisc: 1,              // width of the glowing disc
    bhGlow: 1,              // brightness of the disc and the photon ring
    bhGrains: 80,           // glowing grains each like adds to the disc
    bhJets: true,           // faint jets along the axis
    // solar system style
    solarPlanets: 8,        // the first likes become planets...
    solarMoons: 2,          // ...the next ones their moons, the rest an outer belt
    sunSize: 1,
    solarOrbits: true,      // thin orbit lines
    solarBelt: true,        // the outer belt of dust
    preset: 'moonlight',
    colors: { deep: '#1E2A5A', mid: '#7FA7FF', light: '#F4F1DE' },
    // Positions as a share of the window (x: 0 = left edge, 1 = right edge; y: 0 = top, 1 = bottom)
    pos: { main: { x: 0.86, y: 0.8 }, moon: { x: 0.9, y: 0.22 } },
  };
  const SETTINGS_KEY = 'pw.settings.v1';
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const num01 = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const ENUMS = { sky: ['aurora', 'clouds', 'none'], auroraStyle: ['curtains', 'veil', 'windblown', 'corona'], auroraColors: ['classic', 'icy', 'pink', 'fire', 'rice', 'custom'], menuAnim: ['cascade', 'smooth', 'off'], moonMode: ['live', 'manual'], darkMode: ['auto', 'on', 'off'], collectStyle: ['swirl', 'blackhole', 'solar', 'galaxy'], currentShape: ['spiral', 'whirl', 'waves', 'eddies', 'figure8', 'straight'], currentSpin: ['random', 'cw', 'ccw'] };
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
          } else if (ENUMS[k]) {
            if (ENUMS[k].includes(v)) out[k] = v;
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
    let v = document.getElementById('pw-vars');
    if (!v) {
      v = document.createElement('style');
      v.id = 'pw-vars';
      (document.head || document.documentElement).appendChild(v);
    }
    v.textContent = ':root{--pw-deep:' + DEEP + ';--pw-mid:' + MID + ';--pw-light:' + LIGHT + ';--pw-bg:' + SKY_MID + ';}';
  }

  if (window.top !== window) return;
  if (document.getElementById('pw-sky')) return;
  setPalette();

  // <site:setup>
  // The sky is drawn OVER the page with "screen" (so it only shows on dark parts) and kept off photos and videos.
  const OVERLAY = true;
  const Z_SKY = 2147482000;
  let off = false;                // true = the look is switched off on this page
  const root = document.documentElement;
  let mediaRects = [];
  // live lists: cheaper than searching the page again every time
  const mediaEls = [document.getElementsByTagName('img'), document.getElementsByTagName('video')];
  function updateMediaRects() {
    if (document.hidden || off) return;
    const vw = window.innerWidth, vh = window.innerHeight;
    const list = [];
    for (const els of mediaEls) {
      for (let i = 0; i < els.length; i++) {
        const r = els[i].getBoundingClientRect();
        if (r.width < 140 || r.height < 140) continue;
        if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
        list.push({ left: r.left, top: r.top, width: r.width, height: r.height, right: r.right, bottom: r.bottom });
      }
    }
    // drop rectangles that sit completely inside another one
    mediaRects = list.filter((a, i) => !list.some((b, j) => j !== i &&
      b.left <= a.left + 2 && b.top <= a.top + 2 && b.right >= a.right - 2 && b.bottom >= a.bottom - 2 &&
      (b.width > a.width || b.height > a.height || j < i)));
  }
  setInterval(updateMediaRects, 150);
  // while scrolling, measure again once per frame, so photos never show the sky for a moment
  let maskQueued = false;
  window.addEventListener('scroll', () => {
    if (maskQueued) return;
    maskQueued = true;
    requestAnimationFrame(() => { maskQueued = false; updateMediaRects(); });
  }, { capture: true, passive: true });
  function applyMask(c, ox, oy, W, H) {
    if (!mediaRects.length) return;
    c.beginPath();
    c.rect(0, 0, W, H);
    for (const r of mediaRects) c.rect(r.left - ox, r.top - oy, r.width, r.height);
    c.clip('evenodd');
  }
  function parseColor(str) {
    const m = (str || '').match(/[\d.]+/g);
    if (!m || m.length < 3) return null;
    const n = m.map(Number);
    return { a: n.length > 3 ? n[3] : 1, l: (0.2126 * n[0] + 0.7152 * n[1] + 0.0722 * n[2]) / 255 };
  }
  // </site:setup>

  // <site:styles>
  const style = document.createElement('style');
  style.textContent = `
    html.pw-fx-off #pw-swirl, html.pw-fx-off #pw-fx, html.pw-fx-off #pw-count { display: none !important; }
    html.pw-off #pw-sky, html.pw-off #pw-swirl, html.pw-off #pw-fx, html.pw-off #pw-count { display: none !important; }
    #pw-sky {
      position: fixed; inset: 0; width: 100vw; height: 100vh;
      z-index: ${Z_SKY}; pointer-events: none; mix-blend-mode: screen;
    }
  `;
  document.head.appendChild(style);
  // </site:styles>

  // ======================================================================
  // Night sky: faint stars, the moon, northern lights and swirling wind (one canvas behind the page)
  // ======================================================================
  const canvas = document.createElement('canvas');
  canvas.id = 'pw-sky';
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
      const cg = m.createRadialGradient(x, y, 0, x, y, cr);
      cg.addColorStop(0, `rgba(${mixArr(LIGHT_A, DEEP_A, 0.5).join(',')}, 0.22)`);
      cg.addColorStop(1, `rgba(${mixArr(LIGHT_A, DEEP_A, 0.5).join(',')}, 0)`);
      m.fillStyle = cg;
      m.beginPath(); m.arc(x, y, cr, 0, TAU); m.fill();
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
  const HIST_RATE = OVERLAY ? 30 : 60;            // tail points per second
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
    if (document.hidden || off) return;
    ctx.save();
    if (OVERLAY) { ctx.clearRect(0, 0, w, h); applyMask(ctx, 0, 0, w, h); }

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
    ctx.restore();
  }

  // ======================================================================
  // Like effect: a wisp of wind flies into a swirl, which gathers a gust for every liked post.
  // Likes come from the separate "Activity Tracker" script (Mr-Viiri/activity-trackers) as the page events "ww-like" / "ww-unlike".
  // ======================================================================
  function initLikeEffect() {
    const BASE_ROT = -0.28;      // the swirl's long axis rises a little to the right
    const MAX_LIKES = 80;        // the oldest gusts fade away beyond this many
    const STORE = 'pwSwirl.collected';
    let SSIZE = 420;             // swirl canvas size (css px), set from the window size

    const css2 = document.createElement('style');
    css2.textContent = `
      #pw-fx { position: fixed; inset: 0; width: 100vw; height: 100vh; z-index: ${OVERLAY ? 2147483000 : 6}; pointer-events: none; }
      #pw-swirl {
        position: fixed; transform: translate(-50%, -50%);
        z-index: ${Z_SKY}; pointer-events: none;
        ${OVERLAY ? 'mix-blend-mode: screen;' : ''}
      }
      #pw-count {
        position: fixed; z-index: ${OVERLAY ? Z_SKY + 100 : 6}; pointer-events: none; display: none;
        transform: translateX(-50%); white-space: nowrap;
        font: 700 11px -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
        letter-spacing: 0.16em; text-transform: uppercase; color: rgba(255,255,255,0.5);
      }
    `;
    document.head.appendChild(css2);

    // overlay canvas for the flying wisp (above the page, so the flight is visible)
    const fxCanvas = document.createElement('canvas');
    fxCanvas.id = 'pw-fx';
    document.body.appendChild(fxCanvas);
    const fx = fxCanvas.getContext('2d');
    let fxW = 0, fxH = 0;
    function sizeFx() {
      const d = Math.min(window.devicePixelRatio || 1, 1.5);
      fxW = window.innerWidth; fxH = window.innerHeight;
      fxCanvas.width = fxW * d; fxCanvas.height = fxH * d;
      fx.setTransform(d, 0, 0, d, 0, 0);
    }
    sizeFx();

    const sCanvas = document.createElement('canvas');
    sCanvas.id = 'pw-swirl';
    const sd = Math.min(window.devicePixelRatio || 1, 1.5);
    document.body.appendChild(sCanvas);
    const g = sCanvas.getContext('2d');

    const countLabel = document.createElement('div');
    countLabel.id = 'pw-count';
    document.body.appendChild(countLabel);

    const swirlKey = 'main';
    function sizeSwirl() {
      const pos = cfg.pos[swirlKey];
      sCanvas.style.left = (pos.x * 100) + '%';
      sCanvas.style.top = (pos.y * 100) + '%';
      const base = Math.min(window.innerWidth * 0.24, window.innerHeight * 0.5);
      SSIZE = Math.round(Math.max(240, Math.min(500, base)) * cfg.swirlSize);
      sCanvas.style.width = SSIZE + 'px';
      sCanvas.style.height = SSIZE + 'px';
      sCanvas.width = SSIZE * sd;
      sCanvas.height = SSIZE * sd;
      g.setTransform(sd, 0, 0, sd, 0, 0);
      const r = sCanvas.getBoundingClientRect();
      countLabel.style.left = (r.left + SSIZE / 2) + 'px';
      countLabel.style.top = (r.top + SSIZE / 2 + (SSIZE / 2) * 0.92 * Math.max(0.3, cfg.flatness) + 18) + 'px';
    }
    sizeSwirl();
    window.addEventListener('resize', () => { sizeFx(); sizeSwirl(); });

    // ----- The streams -----
    // Every stream circles the centre, slowly spiralling in; when it reaches the centre it starts
    // again at the rim, so the swirl keeps flowing. Each like adds its own seeded set of streams.
    let likes = 0;
    try { likes = Math.max(0, Math.min(9999, parseInt(sessionStorage.getItem(STORE), 10) || 0)); } catch (e) {}
    const saveCount = () => { try { sessionStorage.setItem(STORE, String(likes)); } catch (e) {} };

    function makeStreams(seed, n, faint) {
      const rnd = rng(seed);
      const out = [];
      for (let i = 0; i < n; i++) {
        const r = 0.14 + rnd() * 0.86;
        out.push({
          r, th: rnd() * TAU, sp: 0.8 + rnd() * 0.45,
          len: (0.35 + rnd() * 0.8),
          col: r < 0.35 ? (rnd() < 0.7 ? 2 : 1) : (rnd() < 0.68 ? 1 : (rnd() < 0.5 ? 2 : 0)),   // 0 sky, 1 wind, 2 moonlight
          a: (faint ? 0.18 : 0.45) + rnd() * (faint ? 0.2 : 0.4),
          wid: faint ? 0.6 + rnd() * 0.6 : 0.8 + rnd() * 1.1,
          wisp: false,
        });
      }
      return out;
    }
    let calm = [];
    let groups = [];       // one group per like: { index, streams, fresh, dying }
    function buildCalm() { calm = makeStreams(777, Math.round(cfg.calmFlow), true); }
    function groupFor(index, fresh) {
      const streams = makeStreams(index * 7919 + 101, Math.round(cfg.windPerLike), false);
      // the first stream of every gust carries a glowing wisp
      if (streams.length) { streams[0].wisp = true; streams[0].r = 0.92; }
      if (fresh) streams.forEach((s) => { s.r = 0.75 + Math.random() * 0.3; });   // a new gust enters at the rim
      return { index, streams, fresh: fresh ? 1 : 0, dying: 0 };
    }
    function rebuild() {
      buildCalm();
      groups = [];
      const from = Math.max(0, likes - MAX_LIKES);
      for (let i = from; i < likes; i++) groups.push(groupFor(i, false));
      refreshInfo();
    }
    function refreshInfo() {
      const show = cfg.likeEffect && cfg.showCount && likes > 0;
      countLabel.style.display = show ? 'block' : 'none';
      const word = styleNow() === 'swirl' ? ['〰 ', ' gust', ' gusts'] : ['✦ ', ' star', ' stars'];
      countLabel.textContent = word[0] + likes + (likes === 1 ? word[1] : word[2]);
      sizeSwirl();
    }

    // eye glow sprite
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
    // All of them use the same gusts: one group per like, seeded by its number, so they come back the same.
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

    // ----- Draw loop -----
    let pulse = 0, lean = { x: 0, y: 0 }, last = 0, styleT = 0;
    // like reaction: `energy` jumps up on every like (stacking, capped) and runs down over reactTime;
    // `boost` follows it smoothly, so the speed-up and the glow swell in and fade out without a jump
    let energy = 0, boost = 0;
    function react() {
      if (cfg.likeReact === false) return;
      energy = Math.min(1.6, energy + 1);
    }
    const COLS = () => [DEEP, MID, LIGHT];
    // streams are grouped into a few colour/brightness buckets, so each bucket is one path
    const LEVELS = 5;
    let buckets = [];
    function resetBuckets() {
      buckets = [];
      for (let c = 0; c < 3; c++) for (let l = 0; l < LEVELS; l++) buckets.push([]);
    }
    resetBuckets();

    function step(t) {
      requestAnimationFrame(step);
      if (!frameDue(t, last)) return;
      const dt = Math.min(0.1, last ? (t - last) / 1000 : 0.016);
      last = t;
      if (document.hidden || !cfg.likeEffect || off) return;
      const S = SSIZE, c = S / 2, R = c * 0.92;
      g.clearRect(0, 0, S, S);
      const r = sCanvas.getBoundingClientRect();
      g.save();
      if (OVERLAY) applyMask(g, r.left, r.top, S, S);

      // lean toward the mouse
      let tx = 0, ty = 0;
      if (cfg.tilt && mouse.x >= 0) {
        tx = Math.max(-1, Math.min(1, (mouse.x - (r.left + c)) / (window.innerWidth * 0.6)));
        ty = Math.max(-1, Math.min(1, (mouse.y - (r.top + c)) / (window.innerHeight * 0.6)));
      }
      lean.x += (tx - lean.x) * Math.min(1, dt * 2);
      lean.y += (ty - lean.y) * Math.min(1, dt * 2);
      const rot = BASE_ROT + lean.x * 0.18;
      const flat = Math.max(0.2, Math.min(1, cfg.flatness + lean.y * 0.12));
      const cr = Math.cos(rot), sr = Math.sin(rot);
      const proj = (a, rr) => {
        const x = Math.cos(a) * rr * R, y = Math.sin(a) * rr * R * flat;
        return [c + x * cr - y * sr, c + x * sr + y * cr];
      };

      const k = reduceMotion ? 0.15 : 1;
      energy = Math.max(0, energy - dt / Math.max(0.5, cfg.reactTime || 4));
      const target = energy > 1 ? 1 + (energy - 1) * 0.5 : energy * energy * (3 - 2 * energy);   // eased, soft cap
      boost += (target - boost) * Math.min(1, dt * (target > boost ? 5 : 2.5));
      if (cfg.likeReact === false) boost = energy = 0;
      const speedUp = 1 + (cfg.reactSpeed || 0) * boost;
      const glowUp = (cfg.reactGlow || 0) * boost;
      const spin = cfg.swirlSpeed * k * speedUp, drain = 0.022 * cfg.inflow * k * (1 + 0.35 * (speedUp - 1));
      const lenK = cfg.streamLength;
      pulse = Math.max(0, pulse - dt * 0.8);

      // another collection style than the wind swirl: draw it and stop here
      const style = styleNow();
      if (style !== 'swirl') {
        styleT += dt * spin;
        for (let i = groups.length - 1; i >= 0; i--) {
          const gp = groups[i];
          gp.fresh = Math.max(0, gp.fresh - dt / 3);
          if (gp.dying) { gp.dying -= dt / 0.8; if (gp.dying <= 0) groups.splice(i, 1); }
        }
        g.translate(c, c);
        drawCollection(style, { R, rot, flat, t: styleT, pulse: Math.min(1.6, pulse + glowUp * 0.8), n: likes, groups, eye: EYE,
          sc: Math.max(0.7, S / 420), base: Math.round(cfg.calmFlow) });
        g.restore();
        return;
      }

      // soft dark well under the swirl, and a faint rim
      const well = g.createRadialGradient(c, c, 0, c, c, R);
      well.addColorStop(0, `rgba(${DEEP}, ${0.28 + pulse * 0.2 + glowUp * 0.12})`);
      well.addColorStop(0.7, `rgba(${DEEP}, 0.08)`);
      well.addColorStop(1, `rgba(${DEEP}, 0)`);
      g.save();
      g.translate(c, c); g.rotate(rot); g.scale(1, flat); g.translate(-c, -c);
      g.fillStyle = well;
      g.beginPath(); g.arc(c, c, R, 0, TAU); g.fill();
      g.restore();

      resetBuckets();
      const wisps = [];
      const advance = (s, mult, fresh) => {
        const omega = spin * (0.35 + 0.55 / (s.r + 0.18)) * s.sp;   // faster near the centre
        s.th += omega * dt;
        s.r -= drain * s.sp * (0.6 + 0.4 / (s.r + 0.3)) * dt;
        if (s.r < 0.08) s.r = 1 + Math.random() * 0.08;              // back out to the rim
        const edge = Math.min(1, (1.05 - s.r) / 0.15) * Math.min(1, (s.r - 0.08) / 0.12);
        const a = Math.max(0, Math.min(1, s.a * edge * mult * (1 + fresh * 0.8) * (1 + glowUp * 0.7)));
        const lvl = Math.min(LEVELS - 1, Math.floor(a * LEVELS));
        if (lvl > 0 || a > 0.04) buckets[s.col * LEVELS + lvl].push(s);
        if (s.wisp) wisps.push([s, a]);
      };
      for (const s of calm) advance(s, 1, 0);
      for (let i = groups.length - 1; i >= 0; i--) {
        const gp = groups[i];
        gp.fresh = Math.max(0, gp.fresh - dt / 3);
        let mult = 1;
        if (gp.dying) {
          gp.dying -= dt / 0.8;
          if (gp.dying <= 0) { groups.splice(i, 1); continue; }
          mult = gp.dying;
        }
        for (const s of gp.streams) advance(s, mult, gp.fresh);
      }

      g.save();
      g.globalCompositeOperation = 'lighter';
      g.lineCap = 'round';
      const cols = COLS();
      for (let ci = 0; ci < 3; ci++) {
        for (let l = 0; l < LEVELS; l++) {
          const list = buckets[ci * LEVELS + l];
          if (!list.length) continue;
          const alpha = (l + 0.5) / LEVELS;
          g.strokeStyle = `rgba(${cols[ci]}, ${alpha})`;
          g.lineWidth = ci === 2 ? 0.9 : (ci === 1 ? 1.3 : 1.7);
          g.beginPath();
          for (const s of list) {
            // the stream trails behind its head and a little further out, so it reads as a spiral
            const L = s.len * lenK * (0.6 + 0.6 / (s.r + 0.4));
            const N = 6;
            let [x, y] = proj(s.th, s.r);
            g.moveTo(x, y);
            for (let j = 1; j <= N; j++) {
              const f = j / N;
              [x, y] = proj(s.th - L * f, Math.min(1.08, s.r * (1 + 0.12 * L * f)));
              g.lineTo(x, y);
            }
          }
          g.stroke();
        }
      }
      // glowing wisps riding the streams (one per liked post)
      for (const [s, a] of wisps) {
        if (a <= 0.02) continue;
        const [x, y] = proj(s.th, s.r);
        const sz = 10 + 8 * a;
        g.globalAlpha = Math.min(1, a * 1.3);
        g.drawImage(EYE, x - sz / 2, y - sz / 2, sz, sz);
      }
      g.globalAlpha = 1;
      // the bright centre
      const eye = R * 0.32 * cfg.eyeSize * (1 + pulse * 0.6 + glowUp * 0.35) * (0.8 + Math.min(1, groups.length / 30) * 0.4);
      g.globalAlpha = Math.min(1, 0.55 + pulse * 0.45 + glowUp * 0.3);
      g.translate(c, c); g.rotate(rot); g.scale(1, Math.max(0.35, flat));
      if (glowUp > 0.01) {                       // like reaction: a soft glow over the whole swirl
        const hr = R * 0.95;
        g.globalAlpha = Math.min(0.5, glowUp * 0.28);
        g.drawImage(EYE, -hr, -hr, hr * 2, hr * 2);
        g.globalAlpha = Math.min(1, 0.55 + pulse * 0.45 + glowUp * 0.3);
      }
      g.drawImage(EYE, -eye, -eye, eye * 2, eye * 2);
      g.restore();
      g.restore();
    }
    requestAnimationFrame(step);

    // ----- The wisp that flies in -----
    const flights = [];
    const sparks = [];
    let fxRunning = false;
    function swirlCenter() {
      const r = sCanvas.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    function fxFrame(t) {
      fx.clearRect(0, 0, fxW, fxH);
      fx.save();
      fx.globalCompositeOperation = 'lighter';
      for (let i = flights.length - 1; i >= 0; i--) {
        const f = flights[i];
        const p = Math.min(1, (t - f.start) / f.dur);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;   // ease in-out
        const dest = swirlCenter();
        // a curving path that loops once around the destination before landing
        const bx = f.sx + (dest.x - f.sx) * e + f.nx * Math.sin(e * Math.PI) * f.bend;
        const by = f.sy + (dest.y - f.sy) * e + f.ny * Math.sin(e * Math.PI) * f.bend;
        const loopR = 60 * Math.max(0, (e - 0.55) / 0.45) * (1 - e) * 4;
        const la = e * TAU * 1.5;
        const x = bx + Math.cos(la) * loopR, y = by + Math.sin(la) * loopR * 0.5;
        f.trail.push(x, y);
        if (f.trail.length > 60) f.trail.splice(0, 2);
        const n = f.trail.length / 2;
        for (let j = 1; j < n; j++) {
          const k = j / n;
          fx.strokeStyle = `rgba(${j > n - 4 ? LIGHT : MID}, ${0.8 * k})`;
          fx.lineWidth = 0.6 + 2.6 * k;
          fx.beginPath();
          fx.moveTo(f.trail[(j - 1) * 2], f.trail[(j - 1) * 2 + 1]);
          fx.lineTo(f.trail[j * 2], f.trail[j * 2 + 1]);
          fx.stroke();
        }
        fx.drawImage(EYE, x - 13, y - 13, 26, 26);
        if (p >= 1) {
          flights.splice(i, 1);
          arrive();
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.age += 16;
        if (s.age > s.life) { sparks.splice(i, 1); continue; }
        s.x += s.vx; s.y += s.vy; s.vx *= 0.94; s.vy *= 0.94;
        fx.fillStyle = `rgba(${LIGHT}, ${1 - s.age / s.life})`;
        fx.fillRect(s.x - 1, s.y - 1, 2, 2);
      }
      fx.restore();
      if (flights.length || sparks.length) requestAnimationFrame(fxFrame);
      else { fxRunning = false; fx.clearRect(0, 0, fxW, fxH); }
    }
    function ensureFx() {
      if (fxRunning) return;
      fxRunning = true;
      requestAnimationFrame(fxFrame);
    }
    function burst(x, y, n) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU, v = 1 + Math.random() * 2.5;
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 400 + Math.random() * 300 });
      }
    }
    function arrive() {
      groups.push(groupFor(likes, true));
      likes++;
      saveCount();
      while (groups.length > MAX_LIKES) groups.shift();
      pulse = 1;
      react();
      refreshInfo();
    }
    function launch() {
      const recent = performance.now() - mouse.downT < 3000 && mouse.downX >= 0;
      const sx = recent ? mouse.downX : Math.random() * window.innerWidth;
      const sy = recent ? mouse.downY : window.innerHeight * (0.2 + Math.random() * 0.6);
      const dest = swirlCenter();
      const dx = dest.x - sx, dy = dest.y - sy, len = Math.hypot(dx, dy) || 1;
      flights.push({
        sx, sy, nx: -dy / len, ny: dx / len, bend: (Math.random() < 0.5 ? -1 : 1) * (60 + Math.random() * 90),
        start: performance.now(), dur: (900 + Math.min(700, len * 0.6)) / Math.max(0.3, cfg.flightSpeed), trail: [],
      });
      burst(sx, sy, 12);
      ensureFx();
    }

    document.addEventListener('ww-like', () => {
      if (!cfg.likeEffect) return;
      if (reduceMotion) arrive();
      else launch();
    });
    document.addEventListener('ww-unlike', () => {
      if (!cfg.likeEffect) return;
      if (flights.length) { flights.pop(); return; }
      if (!likes) return;
      likes--;
      saveCount();
      const gp = groups.find((q) => q.index === likes && !q.dying);
      if (gp) gp.dying = 1;
      refreshInfo();
    });

    function resetSwirl() {
      flights.length = 0;
      likes = 0;
      saveCount();
      rebuild();
    }
    function refreshPalette() { makeEye(); }
    rebuild();
    return { sizeSwirl, refreshInfo, refreshPalette, resetSwirl, reshape: rebuild, getKey: () => swirlKey };
  }
  const fxApi = initLikeEffect();

  // Apply every setting that is more than a number read live while drawing
  function applyCfg() {
    document.documentElement.classList.toggle('pw-fx-off', !cfg.likeEffect);
    fxApi.sizeSwirl();
    fxApi.refreshInfo();
  }

  // <site:extras>
  // ---------- Dark Pinterest ----------
  // Pinterest is white, and the night sky only shows on a dark page. So the whole page is turned
  // dark with a colour flip (invert + hue turn keeps the colours' hue), and pictures, videos and
  // this script's own parts are flipped back so they look normal.
  // The sky is drawn with "screen" on a dark page. Under the flipped page the same result comes
  // from flipping it too and drawing it with "multiply".
  const FLIP = 'invert(1) hue-rotate(180deg)';
  const UNFLIP = 'hue-rotate(180deg) invert(1)';
  const darkStyle = document.createElement('style');
  darkStyle.textContent = `
    html.pw-dark { filter: ${FLIP} !important; background: #fff !important; }
    html.pw-dark img, html.pw-dark video, html.pw-dark iframe {
      filter: ${UNFLIP} !important;
    }
    html.pw-dark #pw-fx, html.pw-dark #pw-count, html.pw-dark #pw-cog, html.pw-dark #pw-menu,
    html.pw-dark #pw-move, html.pw-dark #pw-movebar {
      filter: ${UNFLIP} !important;
    }
    html.pw-dark #pw-menu img { filter: none !important; }
    html.pw-dark #pw-sky, html.pw-dark #pw-swirl {
      filter: ${UNFLIP} !important; mix-blend-mode: multiply !important;
    }
  `;
  document.head.appendChild(darkStyle);

  // Is the page already dark by itself? Only the big page layers count (pins have dark
  // placeholder boxes behind their pictures, which must not switch the dark mode off while scrolling).
  function pageIsLight() {
    const vw = window.innerWidth, vh = window.innerHeight;
    const pts = [[0.5, 0.5], [0.15, 0.8], [0.85, 0.3], [0.5, 0.95]];
    let light = 0, dark = 0;
    for (const [fx, fy] of pts) {
      const els = document.elementsFromPoint(vw * fx, vh * fy);
      let got = null;
      for (const e of els) {
        if (e.id && (e.id.indexOf('pw-') === 0 || e.id.indexOf('pw-') === 0)) continue;
        if (e.closest && e.closest('[data-test-id="pin"], [data-grid-item], [role="listitem"], [role="dialog"]')) continue;
        const r = e.getBoundingClientRect();
        if (e !== root && e !== document.body && (r.width < vw * 0.6 || r.height < vh * 0.5)) continue;
        const c = parseColor(getComputedStyle(e).backgroundColor);
        if (c && c.a >= 0.9) { got = c.l > 0.5; break; }
      }
      if (got === null) got = true;         // see-through all the way down = white page
      if (got) light++; else dark++;
    }
    return light >= dark;
  }
  let autoLight = true;
  let darkVotes = 0;                        // the page must look dark several times in a row
  function applyDark() {
    const mode = cfg.darkMode;
    root.classList.toggle('pw-dark', !off && (mode === 'on' || (mode === 'auto' && autoLight)));
  }
  function recheckDark() {
    if (cfg.darkMode === 'auto' && document.body) {
      if (pageIsLight()) { darkVotes = 0; autoLight = true; }
      else if (++darkVotes >= 3) autoLight = false;
    }
    applyDark();
  }
  applyDark();
  setTimeout(recheckDark, 400);
  setInterval(() => { if (!document.hidden) recheckDark(); }, 3000);
  // </site:extras>

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(draw);

  // ======================================================================
  // Cog button (top right) + settings menu
  // ======================================================================
  // ======================================================================
  // Cog button (top right) + settings menu
  // ======================================================================
  function initSettings() {
    const SVG = 'http://www.w3.org/2000/svg';
    const Z_UI = 2147483000;
    const st = document.createElement('style');
    st.textContent = `
      #pw-cog {
        position: fixed; top: 12px; right: 12px; z-index: ${Z_UI}; width: 36px; height: 36px;
        border-radius: 50%; border: 1px solid #2a2a2a; background: rgba(10,10,10,0.85); color: #d0d0d0;
        display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0;
        backdrop-filter: blur(6px); opacity: 0.55; transition: opacity .15s, transform .4s, color .15s;
      }
      #pw-cog:hover, #pw-cog.igm-open { opacity: 1; color: rgb(var(--pw-mid)); transform: rotate(60deg); }
      #pw-menu {
        position: fixed; top: 56px; right: 12px; z-index: ${Z_UI}; width: 316px; box-sizing: border-box;
        max-height: calc(100vh - 72px); overflow-y: auto; padding: 0 14px 14px; display: none;
        background: rgba(10,10,10,0.94); border: 1px solid #2a2a2a; border-radius: 14px; color: #fff;
        font: 13px -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        backdrop-filter: blur(8px); scrollbar-width: thin; user-select: none;
      }
      #pw-menu {
        display: block; visibility: hidden; opacity: 0; pointer-events: none;
        transform: translateY(-8px) scale(0.94); transform-origin: top right;
        transition: opacity .22s ease, transform .34s cubic-bezier(.2,.9,.25,1.15), visibility 0s linear .34s;
      }
      #pw-menu.igm-show {
        visibility: visible; opacity: 1; pointer-events: auto; transform: none;
        transition: opacity .22s ease, transform .34s cubic-bezier(.2,.9,.25,1.15), visibility 0s;
      }
      #pw-menu.igm-a-cascade.igm-show > * { animation: pw-menu-in .42s cubic-bezier(.2,.8,.3,1) both; animation-delay: calc(var(--i, 0) * 16ms); }
      #pw-menu.igm-a-cascade.igm-show > .igm-title { animation: none; }
      @keyframes pw-menu-in { from { opacity: 0; transform: translateX(14px); } to { opacity: 1; transform: none; } }
      #pw-menu.igm-a-off, #pw-menu.igm-a-off.igm-show { transition: none; transform: none; }
      #pw-menu .igm-title {
        position: sticky; top: 0; margin: 0 -14px; padding: 12px 14px 10px; background: rgba(10,10,10,0.97);
        font-weight: 800; font-size: 14px; border-bottom: 2px solid transparent;
        border-image: linear-gradient(90deg, rgb(var(--pw-deep)), rgb(var(--pw-mid)), rgb(var(--pw-light))) 1;
      }
      #pw-menu .igm-sec {
        margin: 14px 0 4px; font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase;
        color: rgb(var(--pw-mid));
      }
      #pw-menu .igm-row { display: flex; align-items: center; justify-content: space-between; padding: 5px 0; gap: 10px; }
      #pw-menu .igm-lab { color: #c8c8c8; }
      #pw-menu .igm-val { color: #fff; font-weight: 700; font-variant-numeric: tabular-nums; }
      #pw-menu input[type=range] { width: 100%; box-sizing: border-box; padding: 0; border: 0; background: none; margin: 0 0 4px; accent-color: rgb(var(--pw-mid)); }
      #pw-menu select {
        background: #161616; color: #fff; border: 1px solid #333; border-radius: 8px; padding: 4px 6px; font-size: 12px;
      }
      #pw-menu input[type=color] { width: 34px; height: 24px; border: 1px solid #333; border-radius: 6px; padding: 0; background: none; cursor: pointer; }
      #pw-menu .igm-sw {
        width: 38px; height: 22px; border-radius: 11px; border: 0; background: #333; position: relative; cursor: pointer; padding: 0;
        flex: none; transition: background .15s;
      }
      #pw-menu .igm-sw::after {
        content: ''; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%;
        background: #fff; transition: transform .15s;
      }
      #pw-menu .igm-sw.igm-on { background: rgb(var(--pw-mid)); }
      #pw-menu .igm-sw.igm-on::after { transform: translateX(16px); }
      #pw-menu .igm-btns { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
      #pw-menu .igm-btn {
        background: #1a1a1a; color: #e6e6e6; border: 1px solid #333; border-radius: 8px; padding: 6px 10px;
        font-size: 12px; cursor: pointer;
      }
      #pw-menu .igm-btn:hover { border-color: rgb(var(--pw-mid)); color: #fff; }
      #pw-menu .igm-btn.igm-danger:hover { border-color: #ff4d4d; color: #ff8a8a; }
      #pw-menu .igm-note { color: #7a7a7a; font-size: 11px; margin: 2px 0 0; }
      #pw-move {
        position: fixed; z-index: ${Z_UI + 100}; width: 120px; height: 120px; margin: -60px 0 0 -60px; border-radius: 50%;
        border: 2px dashed rgb(var(--pw-light)); cursor: grab; touch-action: none;
        background: rgba(255,255,255,0.04); box-shadow: 0 0 24px rgba(255,255,255,0.15);
      }
      #pw-movebar {
        position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); z-index: ${Z_UI + 100};
        display: flex; align-items: center; gap: 12px; padding: 8px 8px 8px 16px; border-radius: 12px;
        background: rgba(10,10,10,0.94); border: 1px solid #2a2a2a; color: #fff;
        font: 13px -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      }
      #pw-movebar button {
        background: rgb(var(--pw-mid)); color: #fff; border: 0; border-radius: 8px; padding: 6px 14px;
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
    cog.id = 'pw-cog';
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
    menu.id = 'pw-menu';
    menu.appendChild(h('div', 'igm-title', '☾ Night wind settings'));

    // ----- Simple / Advanced (user, Dec 2026) -----
    // Simple shows only the main rows; every hidden setting keeps its value and keeps working (presets and
    // Reset still cover all of them). The choice is shared by every look on this site.
    const MODE_KEY = 'rice.menuMode';
    let menuMode = 'simple';
    try { if (localStorage.getItem(MODE_KEY) === 'advanced') menuMode = 'advanced'; } catch (e) {}
    const SIMPLE = new Set(['moon', 'sky', 'clouds', 'auroraStyle', 'auroraColors', 'auroraBright', 'auroraSoft', 'auroraSpeed', 'windAmount', 'gusts', 'currentShape', 'panels', 'darkMode', 'likeEffect', 'collectStyle', 'likeReact', 'showCount']);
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

    const reshape = () => fxApi.reshape();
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
    addSelect('Dark Pinterest', 'darkMode', [['auto', 'Auto'], ['on', 'Always'], ['off', 'Off']], () => recheckDark());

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
    addSelect('Menu opening', 'menuAnim', [['cascade', 'Smooth + cascade'], ['smooth', 'Smooth'], ['off', 'Instant']], menuAnimClass);
    addSelect('Frame rate', 'fps', [['0', 'Auto (screen rate)'], ['60', '60 fps'], ['30', '30 fps'], ['20', '20 fps'], ['15', '15 fps (lightest)']], () => { cfg.fps = +cfg.fps || 0; saveCfg(); });

    // ----- Like effect -----
    section('Like effect');
    addToggle('Like effect', 'likeEffect', applyCfg);
    // Rows made inside only() show for those collection styles only (updated live when the style changes).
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
      [['swirl', 'Wind swirl'], ['blackhole', 'Black hole'], ['solar', 'Solar system'], ['galaxy', 'Spiral galaxy']],
      () => { applyCfg(); refreshStyleRows(); });
    const count = (v) => String(Math.round(v));
    only(['swirl'], () => {
      addSlider('Pull to the centre', 'inflow', 0, 3, 0.05, x2, () => {});
      addSlider('Streams per like', 'windPerLike', 10, 120, 5, count, reshape);
      addSlider('Calm streams', 'calmFlow', 0, 300, 10, count, reshape);
      addSlider('Stream length', 'streamLength', 0.3, 2.5, 0.05, x2, () => {});
      addSlider('Glowing centre', 'eyeSize', 0, 2, 0.05, x2, () => {});
    });
    only(['galaxy'], () => {
      addSlider('Spiral arms', 'arms', 1, 6, 1, count, () => {});
      addSlider('Arm twist', 'twist', 0.2, 2.5, 0.05, x2, () => {});
      addSlider('Arm thickness', 'armWidth', 0.4, 2.5, 0.05, x2, () => {});
      addSlider('Core size', 'coreSize', 0.5, 2, 0.05, x2, () => {});
      addSlider('Dust between arms', 'looseDust', 0, 0.5, 0.02, pct, () => {});
      addSlider('Dust per like', 'dust', 20, 200, 5, count, () => {});
      addSlider('Dust before any like', 'galaxyBase', 0, 600, 10, count, () => {});
    });
    only(['blackhole'], () => {
      addSlider('Hole size', 'bhSize', 0.5, 2, 0.05, x2, () => {});
      addSlider('Disc width', 'bhDisc', 0.5, 1.6, 0.05, x2, () => {});
      addSlider('Disc glow', 'bhGlow', 0, 2, 0.05, x2, () => {});
      addSlider('Grains per like', 'bhGrains', 20, 200, 5, count, () => {});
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
    addSlider('Size', 'swirlSize', 0.5, 1.8, 0.05, x2, applyCfg);
    addSlider('Turning speed', 'swirlSpeed', 0.2, 3, 0.05, x2, () => {});
    addSlider('Seen from above', 'flatness', 0.2, 1, 0.05, pct, applyCfg);
    addSlider('Wisp speed', 'flightSpeed', 0.4, 2.5, 0.1, x2, () => {});
    addToggle('Leans toward mouse', 'tilt', () => {});
    addToggle('Like reaction (spins faster and glows)', 'likeReact', () => {});
    addSlider('Speed boost', 'reactSpeed', 0, 4, 0.1, x2, () => {});
    addSlider('Glow boost', 'reactGlow', 0, 2, 0.05, x2, () => {});
    addSlider('Reaction time', 'reactTime', 1, 15, 0.5, (v) => (+v).toFixed(1).replace(/\.0$/, '') + ' s', () => {});
    addToggle('Like counter', 'showCount', applyCfg);
    addButtons([
      ['Preview a like', () => document.dispatchEvent(new Event('ww-like'))],
      ['Move swirl here', () => startMove(fxApi.getKey())],
      ['Reset position', () => {
        const k = fxApi.getKey();
        cfg.pos[k] = clone(DEFAULTS.pos[k]);
        saveCfg(); applyCfg();
      }],
      ['Empty swirl', () => fxApi.resetSwirl(), true],
    ]);
    menu.appendChild(h('div', 'igm-note', 'Likes come from the Activity Tracker script (activity-trackers repo). Without it, only "Preview a like" feeds the swirl.'));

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
    // ----- My presets (shared between sites by the Wind & Water Presets Sync script, or by preset codes) -----
    section('My presets');
    {
      const LOCAL_KEY = 'ww.presets.v1';
      // settings that make up a look; site-only things like positions stay out
      const SHARE = ['preset', 'colors', 'moon', 'moonMode', 'moonSize', 'moonPhase', 'moonGlow', 'sky', 'clouds', 'cloudSpeed', 'cloudOpacity', 'auroraStyle', 'auroraColors', 'auroraTop', 'auroraBody', 'auroraHem', 'auroraBright', 'auroraY', 'auroraHeight', 'auroraBands', 'auroraSpeed', 'auroraRays', 'auroraSoft', 'auroraFlicker', 'auroraWidth', 'auroraX', 'auroraTilt', 'auroraFolds', 'auroraWave', 'auroraShift', 'auroraFringe', 'auroraGlow', 'auroraPulse', 'auroraStorms', 'auroraFlare',
        'windAmount', 'windSpeed', 'windDir', 'swirl', 'eddies', 'trail', 'leaves', 'gusts', 'currentShape', 'currentTight', 'currentSpin', 'currentAmount', 'stars', 'menuAnim',
        'likeEffect', 'collectStyle', 'likeReact', 'reactSpeed', 'reactGlow', 'reactTime', 'arms', 'twist', 'armWidth', 'coreSize', 'looseDust', 'dust', 'galaxyBase', 'bhSize', 'bhDisc',
        'bhGlow', 'bhGrains', 'bhJets', 'solarPlanets', 'solarMoons', 'sunSize', 'solarOrbits', 'solarBelt', 'swirlSize', 'swirlSpeed', 'inflow', 'windPerLike', 'streamLength', 'calmFlow', 'flatness',
        'eyeSize', 'flightSpeed', 'tilt', 'showCount'];
      const cleanList = (a) => (Array.isArray(a) ? a.filter((p) => p && typeof p.name === 'string' && p.s && typeof p.s === 'object') : []);
      let saved = [];
      try { saved = cleanList(JSON.parse(localStorage.getItem(LOCAL_KEY))); } catch (e) {}
      let synced = false;      // true once the sync script has answered
      const storeLocal = () => { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(saved)); } catch (e) {} };
      const sendOp = (op) => document.dispatchEvent(new CustomEvent('ww-presets-op', { detail: JSON.stringify(op) }));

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
          ? 'Shared with your other sites by Wind & Water Presets Sync.'
          : 'Saved on this site only. Install Wind & Water Presets Sync to share them, or use a preset code below.';
      };
      showStatus();

      // Preset codes: copy here, paste on another site (or the new tab page)
      const codeRow = h('div', 'igm-row');
      const codeIn = textInput('Paste a preset code');
      codeRow.appendChild(codeIn);
      menu.appendChild(codeRow);
      const toCode = (p) => 'WIND1:' + btoa(unescape(encodeURIComponent(JSON.stringify({ name: p.name, s: p.s }))));
      const fromCode = (t) => {
        const m = String(t).trim().match(/^WIND1:([A-Za-z0-9+/=]+)$/);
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
      document.addEventListener('ww-presets-sync', (e) => {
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
      setPalette(); fxApi.refreshPalette(); repaintSky(); makeStars(); makeClouds(); makeEddies(); makeWind();
      saveCfg(); applyCfg(); syncAll();
    }, true]]);
    menu.appendChild(h('div', 'igm-note', 'Saved in this browser for pinterest.com.'));

    document.body.appendChild(menu);
    document.body.appendChild(cog);

    // ----- Move the swirl or the moon by dragging a handle -----
    function startMove(key) {
      closeMenu();
      const handle = h('div', null);
      handle.id = 'pw-move';
      const bar = h('div', null);
      bar.id = 'pw-movebar';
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
        fxApi.sizeSwirl();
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
