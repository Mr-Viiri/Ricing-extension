// Pinterest Stars + Tracker 1.6, copied from star-userscripts/scripts/pinterest-stars.user.js by tools/build.mjs. Edit it there.

(function () {
  'use strict';

  // ---------- Fixed options (the everyday settings live in the cog menu, top right) ----------
  const BG_COLOR = '#000000';
  // 'overlay' = the sky is drawn over the (darkened) page and kept off pins' images and videos
  const STAR_MODE = 'overlay';
  const CLEAR_PAGE_BACKGROUNDS = true; // only used in 'behind' mode
  const GALAXY_LAYER = 'behind';      // 'behind' = behind the page, 'front' = on top of it
  const BASE_DENSITY = 1 / 9000;      // stars per pixel of screen area at "star amount 1"

  // What counts as a "like" (also switchable in the cog): saving a pin to a board, and the heart
  // reaction on a pin. If yours aren't detected, set DEBUG to true, click the button and read the
  // log in the browser console (F12), then add its label below.
  const DEBUG = false;
  const EXTRA_SAVE_LABELS = [];       // text of the un-saved button, e.g. ['Tallenna']
  const EXTRA_SAVED_LABELS = [];      // text after saving, e.g. ['Tallennettu']

  // ---------- Colour presets (outer / middle / core of the galaxy, and the coloured stars) ----------
  const PRESETS = {
    pinterest: { name: 'Pinterest', purple: '#7A0716', pink: '#E60023', yellow: '#FFD3D8' },
    instagram: { name: 'Instagram', purple: '#A855F7', pink: '#FF4696', yellow: '#FFCD46' },
    fire:      { name: 'Fire',      purple: '#DC2626', pink: '#F97316', yellow: '#FDE047' },
    ocean:     { name: 'Ocean',     purple: '#4F46E5', pink: '#22D3EE', yellow: '#A7F3D0' },
    aurora:    { name: 'Aurora',    purple: '#7C3AED', pink: '#34D399', yellow: '#FDE68A' },
    red:       { name: 'Red',       purple: '#E5484D', pink: '#FF2D2D', yellow: '#FFB3A7' },
    nebula:    { name: 'Nebula', purple: '#6D28D9', pink: '#EC4899', yellow: '#FBCFE8' },
    cosmic:    { name: 'Cosmic Purple', purple: '#312E81', pink: '#8B5CF6', yellow: '#E9D5FF' },
    sunset:    { name: 'Sunset', purple: '#9D174D', pink: '#FB923C', yellow: '#FEF08A' },
    rose:      { name: 'Rose', purple: '#9F1239', pink: '#FB7185', yellow: '#FFE4E6' },
    gold:      { name: 'Gold', purple: '#92400E', pink: '#F59E0B', yellow: '#FFF7D6' },
    emerald:   { name: 'Emerald', purple: '#065F46', pink: '#10B981', yellow: '#D1FAE5' },
    ice:       { name: 'Ice', purple: '#1E3A8A', pink: '#7DD3FC', yellow: '#F0F9FF' },
    vaporwave: { name: 'Vaporwave', purple: '#5B21B6', pink: '#F472B6', yellow: '#67E8F9' },
    neon:      { name: 'Neon', purple: '#FF00E5', pink: '#00F0FF', yellow: '#F5FF00' },
    mono:      { name: 'Mono', purple: '#4B5563', pink: '#D1D5DB', yellow: '#FFFFFF' },
  };

  // ---------- Settings (saved in this browser, edited in the cog menu) ----------
  const DEFAULTS = {
    darkMode: 'auto',       // 'auto' = darken Pinterest unless it is already dark, 'on', 'off'
    countSaves: true,       // saving a pin counts as a like
    countReactions: true,   // the heart reaction on a pin counts as a like
    density: 1,             // star amount
    colorStars: 0.22,       // share of stars that are coloured
    shooting: true,
    glare: 0.5,             // little light spikes on the brightest stars (0 = off)
    menuAnim: 'cascade',    // settings menu opening: 'cascade', 'smooth' or 'off'
    likeEffect: true,
    collectStyle: 'galaxy', // what the likes build: 'galaxy', 'blackhole' or 'solar'
    dust: 170,              // glowing dust dots each collected star turns into
    showCount: true,        // small "✦ 12 stars" counter under the galaxy
    galaxySize: 1.1,
    tilt: true,             // the galaxy leans slightly toward your mouse
    arms: 2,                // spiral arms of the galaxy
    twist: 1,               // how tightly the arms wind
    armWidth: 1,            // arm thickness
    coreSize: 1,            // size of the bright core
    looseDust: 0.18,        // share of dust between the arms
    circles: 1,             // how many times the pieces circle the galaxy (1 to 1.5 at the default)
    pieceSpeed: 1,
    preset: 'pinterest',
    colors: { purple: '#7A0716', pink: '#E60023', yellow: '#FFD3D8' },
    // Galaxy position as a share of the window (x: 0 = left edge, 1 = right edge; y: 0 = top, 1 = bottom)
    pos: { reels: { x: 0.5, y: 0.5 }, home: { x: 0.86, y: 0.80 } },   // 'reels' is unused on Pinterest
  };
  const SETTINGS_KEY = 'pns.settings.v1';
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
          } else if (k === 'darkMode') {
            if (v === 'auto' || v === 'on' || v === 'off') out.darkMode = v;
          } else if (k === 'preset') {
            if (v === 'custom' || PRESETS[v]) out.preset = v;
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
    let v = document.getElementById('pns-vars');
    if (!v) {
      v = document.createElement('style');
      v.id = 'pns-vars';
      (document.head || document.documentElement).appendChild(v);
    }
    v.textContent = ':root{--pns-purple:' + PURPLE + ';--pns-pink:' + PINK + ';--pns-yellow:' + YELLOW + ';}';
  }
  // ---------------------------------------------

  if (window.top !== window) return;
  if (document.getElementById('pns-stars-canvas')) return;
  setPalette();

  const dbg = (...a) => { if (DEBUG) console.log('[pns]', ...a); };
  const root = document.documentElement;
  const OVERLAY = STAR_MODE !== 'behind';
  const Z_SKY = OVERLAY ? 2147482000 : -1;

  // ---------- Keep the sky off videos and photos (overlay mode) ----------
  let mediaRects = [];
  function updateMediaRects() {
    if (!OVERLAY) return;
    const vw = window.innerWidth, vh = window.innerHeight;
    const list = [];
    document.querySelectorAll('video, img').forEach((m) => {
      const r = m.getBoundingClientRect();
      if (r.width < 140 || r.height < 140) return;
      if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return;
      list.push({ left: r.left, top: r.top, width: r.width, height: r.height, right: r.right, bottom: r.bottom });
    });
    // drop rectangles that sit completely inside another one
    mediaRects = list.filter((a, i) => !list.some((b, j) => j !== i &&
      b.left <= a.left + 2 && b.top <= a.top + 2 && b.right >= a.right - 2 && b.bottom >= a.bottom - 2 &&
      (b.width > a.width || b.height > a.height || j < i)));
  }
  setInterval(updateMediaRects, 150);
  function applyMask(c, ox, oy, W, H) {
    if (!mediaRects.length) return;
    c.beginPath();
    c.rect(0, 0, W, H);
    for (const r of mediaRects) c.rect(r.left - ox, r.top - oy, r.width, r.height);
    c.clip('evenodd');
  }

  // ---------- Visibility ----------
  let off = false;
  function isReelsPath() { return false; }
  function applyVisibility() {
    root.classList.toggle('pns-off', off);
  }
  applyVisibility();
  setInterval(applyVisibility, 500);

  // ---------- Page styles ----------
  const style = document.createElement('style');
  style.textContent = `
    ${OVERLAY ? '' : `html:not(.pns-off):not(.pns-light) { background: ${BG_COLOR} !important; }
    html:not(.pns-off):not(.pns-light) body { background: transparent !important; }
    html.pns-light #pns-stars-canvas, html.pns-light #pns-galaxy { display: none !important; }`}
    #pns-stars-canvas {
      position: fixed; inset: 0; width: 100vw; height: 100vh;
      z-index: ${Z_SKY}; pointer-events: none;
      ${OVERLAY ? 'mix-blend-mode: screen;' : ''}
    }
    html.pns-off #pns-stars-canvas, html.pns-off #pns-galaxy, html.pns-off #pns-fx,
    html.pns-off #pns-count { display: none !important; }
    html.pns-fx-off #pns-galaxy, html.pns-fx-off #pns-fx, html.pns-fx-off #pns-count { display: none !important; }
  `;
  document.head.appendChild(style);

  const canvas = document.createElement('canvas');
  canvas.id = 'pns-stars-canvas';
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
      col: Math.random() < cfg.colorStars ? PALETTE[Math.floor(Math.random() * PALETTE.length)] : WHITE,
    }));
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
  // A soft four-point glare, drawn once and stamped onto the brightest stars
  const GLARE = (() => {
    const S = 128, c = S / 2, cv = document.createElement('canvas');
    cv.width = cv.height = S;
    const q = cv.getContext('2d');
    const glow = q.createRadialGradient(c, c, 0, c, c, 14);
    glow.addColorStop(0, 'rgba(255,255,255,0.9)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    q.fillStyle = glow;
    q.fillRect(0, 0, S, S);
    const spike = (ang, len, wid, a) => {
      q.save();
      q.translate(c, c);
      q.rotate(ang);
      const gr = q.createLinearGradient(0, 0, len, 0);
      gr.addColorStop(0, `rgba(255,255,255,${a})`);
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      q.fillStyle = gr;
      q.beginPath();
      q.moveTo(0, -wid); q.lineTo(len, 0); q.lineTo(0, wid);
      q.closePath();
      q.fill();
      q.restore();
    };
    for (let i = 0; i < 4; i++) spike(i * Math.PI / 2, c - 2, 1.6, 1);
    for (let i = 0; i < 4; i++) spike(Math.PI / 4 + i * Math.PI / 2, c * 0.45, 1.1, 0.45);
    return cv;
  })();

  function draw(t) {
    requestAnimationFrame(draw);
    if (off) return;
    if (OVERLAY && t - lastDraw < 30) return;       // about 30 frames per second over the page
    lastDraw = t;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    if (OVERLAY) applyMask(ctx, 0, 0, w, h);
    const time = t / 1000;

    for (const s of stars) {
      // a star used by the like effect is gone for a few seconds, then a new one fades in elsewhere
      if (s.hiddenUntil) {
        if (t < s.hiddenUntil) continue;
        s.hiddenUntil = 0;
        s.x = Math.random() * w;
        s.y = Math.random() * h;
        s.born = t;
      }
      const fade = s.born ? Math.min(1, Math.max(0, (t - s.born) / 2000)) : 1;
      const tw = reduceMotion ? 0.7 : 0.5 + 0.5 * Math.sin(time * s.speed + s.phase);
      const alpha = (0.15 + tw * 0.85) * fade;

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.col}, ${alpha})`;
      ctx.fill();

      if (s.r > 1 && tw > 0.7) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.col}, ${alpha * 0.12})`;
        ctx.fill();
      }

      // glare: the biggest stars flash little light spikes as they twinkle
      if (cfg.glare > 0 && s.r > 1.05 && tw > 0.6) {
        const k = (tw - 0.6) / 0.4;
        const size = s.r * (10 + 16 * cfg.glare) * (0.6 + 0.4 * k);
        ctx.globalAlpha = Math.min(1, k * (0.35 + 0.65 * cfg.glare) * fade);
        ctx.drawImage(GLARE, s.x - size / 2, s.y - size / 2, size, size);
        ctx.globalAlpha = 1;
      }
    }

    if (cfg.shooting && !reduceMotion) {
      if (!shooting && Math.random() < 0.002) spawnShootingStar();
      if (shooting) {
        const tail = 14;
        const ex = shooting.x - shooting.vx * tail;
        const ey = shooting.y - shooting.vy * tail;
        const grad = ctx.createLinearGradient(shooting.x, shooting.y, ex, ey);
        grad.addColorStop(0, `rgba(255, 255, 255, ${shooting.life})`);
        grad.addColorStop(0.4, `rgba(${PINK}, ${shooting.life * 0.6})`);
        grad.addColorStop(1, `rgba(${PURPLE}, 0)`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(shooting.x, shooting.y);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        shooting.x += shooting.vx;
        shooting.y += shooting.vy;
        shooting.life -= 0.012;
        if (shooting.life <= 0 || shooting.x > w + 100 || shooting.y > h + 100) shooting = null;
      }
    }
    ctx.restore();
  }

  // ---------- Colour helpers (and the unused 'behind' mode) ----------
  function parseColor(str) {
    const m = (str || '').match(/[\d.]+/g);
    if (!m || m.length < 3) return null;
    const n = m.map(Number);
    return { a: n.length > 3 ? n[3] : 1, l: (0.2126 * n[0] + 0.7152 * n[1] + 0.0722 * n[2]) / 255 };
  }

  function unclearAll() {
    document.querySelectorAll('[data-pns-clear]').forEach((e) => {
      e.style.removeProperty('background-color');
      e.style.removeProperty('background');
      e.removeAttribute('data-pns-clear');
    });
  }

  function clearBackgrounds() {
    if (OVERLAY || !CLEAR_PAGE_BACKGROUNDS || off) return;
    const vw = window.innerWidth, vh = window.innerHeight;
    const todo = [];
    let foundLight = false, foundDark = false;

    (function walk(el, depth) {
      if (depth > 9) return;
      for (const c of el.children) {
        if (/^(SCRIPT|STYLE|CANVAS|VIDEO|IMG|SVG|NOSCRIPT|LINK|META)$/i.test(c.tagName)) continue;
        if (c.id && c.id.indexOf('pns-') === 0) continue;
        if (c.closest('[role="dialog"]')) continue;            // menus and popups keep their look
        const r = c.getBoundingClientRect();
        const big = r.width >= vw * 0.55 && r.height >= vh * 0.55;
        const atEdge = r.left <= 8 || r.right >= vw - 8;       // like the left menu column
        const side = atEdge && r.height >= vh * 0.8 && r.width >= 48 && r.width < vw * 0.4 && !c.querySelector('video');
        if (!big && !side) continue;
        const bg = parseColor(getComputedStyle(c).backgroundColor);
        if (bg && bg.a >= 0.9) {
          if (bg.l > 0.6) foundLight = true; else foundDark = true;
          todo.push(c);
        }
        walk(c, depth + 1);
      }
    })(document.body, 0);

    if (foundLight && !foundDark) {
      // light page: leave it alone (white text on black would be unreadable)
      root.classList.add('pns-light');
      unclearAll();
      return;
    }
    if (foundDark) root.classList.remove('pns-light');
    for (const c of todo) {
      c.style.setProperty('background-color', 'transparent', 'important');
      c.style.setProperty('background', 'transparent', 'important');
      c.setAttribute('data-pns-clear', '1');
    }
  }
  setInterval(clearBackgrounds, 1200);
  window.addEventListener('resize', clearBackgrounds);
  setTimeout(clearBackgrounds, 300);

  // ---------- Like effect: stars fly into a spiral galaxy ----------
  // Likes are announced with the events "pns-like" / "pns-unlike" (see initLikeDetector below).
  function initLikeEffect() {
    const TAU = Math.PI * 2;
    const BASE_TILT = -0.42;    // major axis rises to the right
    const BASE_FLAT = 0.42;     // 1 = face-on, smaller = more edge-on
    const SPIN = 0.07;          // base rotation speed (radians per second)
    const MAX_CLUSTERS = 80;    // oldest dust is retired beyond this many stars
    const STORE = 'pnStars.collected';
    let GSIZE = 460;            // galaxy canvas size (css px), set from the window size

    const css2 = document.createElement('style');
    css2.textContent = `
      #pns-fx { position: fixed; inset: 0; width: 100vw; height: 100vh; z-index: 2147483000; pointer-events: none; }
      #pns-galaxy {
        position: fixed; transform: translate(-50%, -50%);
        z-index: ${OVERLAY ? Z_SKY : (GALAXY_LAYER === 'front' ? 50 : -1)}; pointer-events: none;
        ${OVERLAY ? 'mix-blend-mode: screen;' : ''}
      }
      #pns-count {
        position: fixed; z-index: ${OVERLAY ? Z_SKY + 100 : 2}; pointer-events: none; display: none;
        transform: translateX(-50%); white-space: nowrap;
        font: 700 11px -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
        letter-spacing: 0.16em; text-transform: uppercase; color: rgba(255,255,255,0.5);
      }
    `;
    document.head.appendChild(css2);

    // Overlay canvas for the flying stars (above the page, so the flight is visible over pins)
    const fxCanvas = document.createElement('canvas');
    fxCanvas.id = 'pns-fx';
    document.body.appendChild(fxCanvas);
    const fx = fxCanvas.getContext('2d');
    let fxW = 0, fxH = 0;
    function sizeFx() {
      const d = Math.min(window.devicePixelRatio || 1, 1.5);
      fxW = window.innerWidth;
      fxH = window.innerHeight;
      fxCanvas.width = fxW * d;
      fxCanvas.height = fxH * d;
      fx.setTransform(d, 0, 0, d, 0, 0);
    }
    sizeFx();

    // The galaxy canvas
    const gCanvas = document.createElement('canvas');
    gCanvas.id = 'pns-galaxy';
    const gd = Math.min(window.devicePixelRatio || 1, 1.5);
    document.body.appendChild(gCanvas);
    const g = gCanvas.getContext('2d');

    const countLabel = document.createElement('div');
    countLabel.id = 'pns-count';
    document.body.appendChild(countLabel);

    let galaxyKey = isReelsPath() ? 'reels' : 'home';
    function sizeGalaxy() {
      const pos = cfg.pos[galaxyKey];
      gCanvas.style.left = (pos.x * 100) + '%';
      gCanvas.style.top = (pos.y * 100) + '%';
      const base = Math.min(window.innerWidth * 0.24, window.innerHeight * 0.5);
      GSIZE = Math.round(Math.max(260, Math.min(520, base)) * cfg.galaxySize);
      gCanvas.style.width = GSIZE + 'px';
      gCanvas.style.height = GSIZE + 'px';
      gCanvas.width = GSIZE * gd;
      gCanvas.height = GSIZE * gd;
      g.setTransform(gd, 0, 0, gd, 0, 0);
      // put the counter just under the galaxy
      const r = gCanvas.getBoundingClientRect();
      const R = (GSIZE / 2) * 0.92;
      countLabel.style.left = (r.left + GSIZE / 2) + 'px';
      countLabel.style.top = (r.top + GSIZE / 2 + R * 0.56 + 14) + 'px';
    }
    sizeGalaxy();
    window.addEventListener('resize', () => { sizeFx(); sizeGalaxy(); });
    // Pinterest changes pages without reloading, so watch the address and move the galaxy
    setInterval(() => {
      const k = isReelsPath() ? 'reels' : 'home';
      if (k !== galaxyKey) { galaxyKey = k; sizeGalaxy(); }
    }, 400);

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
        r = Math.max(0.03, Math.min(1.15, r));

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
    function alive() { return clusters.filter((c) => !c.dead); }

    let collected = 0;
    try { collected = parseInt(sessionStorage.getItem(STORE), 10) || 0; } catch (e) {}
    for (let i = 0; i < collected; i++) clusters.push(makeCluster(i, performance.now() - 10000, true));
    rebuild();

    function refreshInfo() {
      const n = alive().length;
      collected = n;
      countLabel.textContent = '✦ ' + n + (n === 1 ? ' star' : ' stars');
      countLabel.style.display = cfg.showCount && n > 0 ? 'block' : 'none';
      try { sessionStorage.setItem(STORE, String(n)); } catch (e) {}
    }
    refreshInfo();

    function addCluster(landed) {
      const c = makeCluster(alive().length, performance.now(), landed);
      clusters.push(c);
      bucketCluster(c);
      const live = alive();
      if (live.length > MAX_CLUSTERS) live[0].dead = performance.now();
      refreshInfo();
      return c;
    }

    function removeNewest() {
      const live = alive();
      if (!live.length) return;
      live[live.length - 1].dead = performance.now();
      refreshInfo();
    }

    // The galaxy leans a little toward the mouse
    let mxT = 0.5, myT = 0.5, mx = 0.5, my = 0.5;
    document.addEventListener('mousemove', (e) => {
      if (!cfg.tilt) { mxT = 0.5; myT = 0.5; return; }
      mxT = e.clientX / window.innerWidth;
      myT = e.clientY / window.innerHeight;
    }, { passive: true });

    let lastG = 0;
    let lastDrawT = 0;
    let hadContent = false;
    let piecesActive = false;

    function easeOut(u) { return 1 - Math.pow(1 - u, 3); }
    function easeInOut(u) { return u * u * (3 - 2 * u); }

    // The star breaks apart: its pieces fly out, circle the galaxy once or so, then each one
    // spirals onto its own spot and lights up a small clump of dust there.
    function startPieces(c, now) {
      c.pieces.forEach((pc) => {
        pc.t0 = now;
        pc.phi0 = Math.random() * TAU;
        const revs = cfg.circles + Math.random() * 0.5;         // circles around the galaxy (1 to 1.5 by default)
        pc.omega = (3.6 + Math.random() * 1.4) * cfg.pieceSpeed;  // radians per second
        const tLsec = revs * TAU / pc.omega;
        pc.ex = Math.min(320 + Math.random() * 180, tLsec * 400);  // the burst outward
        pc.orbit = tLsec * 1000 - pc.ex;                        // time spent circling
        const tL = pc.ex + pc.orbit;
        pc.landD = (700 + Math.random() * 300) / cfg.pieceSpeed; // the spiral down onto its spot
        pc.rho = 0.86 + Math.random() * 0.14;                   // orbit size, as a share of the galaxy
        // the landing spot turns with its ring, so aim for where it will be when the piece arrives
        const tEnd = now + tL + pc.landD;
        const phiEnd = pc.th + (tEnd / 1000) * SPIN * RINGS[pc.gi].sp;
        const phiS = pc.phi0 + pc.omega * tL / 1000;
        let d = (phiEnd - phiS) % TAU;
        if (d < 0) d += TAU;
        pc.dphi = d;
        // the other styles: fall into the black hole, or fly to the new planet
        pc.tr = null;
        const st = styleNow();
        if (st === 'blackhole') { pc.tr = 0.02; pc.dphi = d + TAU * 1.25; }
        else if (st === 'solar') {
          const tg = solarTarget(c, tEnd);
          let d2 = (tg[1] - phiS) % TAU;
          if (d2 < 0) d2 += TAU;
          pc.tr = tg[0]; pc.dphi = d2;
        }
        pc.landAt = tEnd;
        pc.landed = false;
        pc.e = 0;
        pc.flash = 0;
        pc.trail = [];
      });
    }

    // Position of a flying piece in the galaxy's own plane (units of the galaxy radius)
    function piecePlane(pc, now) {
      const t = Math.max(0, now - pc.t0);
      const tL = pc.ex + pc.orbit;
      let rho, phi;
      if (t < pc.ex) {
        rho = pc.rho * easeOut(t / pc.ex);
        phi = pc.phi0 + pc.omega * t / 1000;
      } else if (t < tL) {
        rho = pc.rho * (1 + 0.025 * Math.sin(t / 260 + pc.phi0));
        phi = pc.phi0 + pc.omega * t / 1000;
      } else {
        const e = easeInOut(Math.min(1, (t - tL) / pc.landD));
        rho = pc.rho + ((pc.tr != null ? pc.tr : pc.r) - pc.rho) * e;
        phi = pc.phi0 + pc.omega * tL / 1000 + pc.dphi * e;
      }
      return [rho * Math.cos(phi), rho * Math.sin(phi)];
    }

    // The flying pieces: small glowing dots, each with a short trail
    function drawPieces(now, tilt, flat) {
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      g.save();
      g.globalCompositeOperation = 'lighter';
      for (const c of clusters) {
        if (c.dead) continue;
        for (const pc of c.pieces) {
          if (pc.landed || !pc.landAt) continue;
          const u = piecePlane(pc, now);
          const px = u[0] * radius;
          const py = u[1] * radius * flat;
          const x = GSIZE / 2 + px * ct - py * st;
          const y = GSIZE / 2 + px * st + py * ct;
          pc.trail.push(x, y);
          if (pc.trail.length > 30) pc.trail.splice(0, 2);

          const vis = Math.min(1, Math.max(0, (now - pc.t0) / 90));
          const rgb = 'rgb(' + COLS[pc.col] + ')';
          g.fillStyle = rgb;
          for (let i = 0; i < pc.trail.length; i += 2) {
            const a = i / pc.trail.length;
            g.globalAlpha = a * 0.5 * vis;
            g.beginPath();
            g.arc(pc.trail[i], pc.trail[i + 1], pc.size * 0.5 * (0.3 + 0.7 * a), 0, TAU);
            g.fill();
          }
          const hs = pc.size * 3.4;                              // glow halo
          g.globalAlpha = 0.95 * vis;
          g.drawImage(SPRITES[pc.col], x - hs, y - hs, hs * 2, hs * 2);
          g.globalAlpha = vis;
          g.fillStyle = rgb;                                     // the piece itself (2-4 px)
          g.beginPath();
          g.arc(x, y, pc.size / 2, 0, TAU);
          g.fill();
          g.fillStyle = 'rgba(255,255,255,0.9)';
          g.beginPath();
          g.arc(x, y, pc.size / 4, 0, TAU);
          g.fill();
        }
      }
      g.restore();
    }

    // ----- Other collection styles: a black hole and a solar system -----
    // They use the same collected stars and the same flight of the pieces; only what the stars
    // become looks different. The spiral galaxy above is left exactly as it is.
    function styleNow() {
      return cfg.collectStyle === 'blackhole' || cfg.collectStyle === 'solar' ? cfg.collectStyle : 'galaxy';
    }
    // how far a collected star has landed (0 to 1) and its landing flash
    function landedOf(c) {
      let e = 0, fl = 0;
      for (const pc of c.pieces) { e += pc.e; if (pc.flash > fl) fl = pc.flash; }
      return [c.pieces.length ? e / c.pieces.length : 1, fl];
    }
    function dimRgb(rgb, k) {
      return rgb.split(',').map((v) => Math.round(parseFloat(v) * k)).join(', ');
    }

    // Black hole: every star adds a ring of glowing grains to the accretion disc
    function bhGrains(c) {
      if (c.bh) return c.bh;
      const rnd = rng(c.index * 7919 + 4242);
      const out = [];
      for (let i = 0; i < 80; i++) {
        const r = 0.3 + Math.pow(rnd(), 1.3) * 0.72;          // share of the disc radius
        const q = rnd();
        const col = r < 0.45 ? (q < 0.65 ? 0 : 1) : (r < 0.7 ? (q < 0.25 ? 0 : (q < 0.6 ? 1 : 2)) : (q < 0.55 ? 2 : 3));
        out.push({ r, a: rnd() * TAU, s: 0.8 + rnd() * 1.4, col, big: rnd() < 0.03 });
      }
      return (c.bh = out);
    }
    function drawBlackHole(now, n, tilt, sizeScale) {
      const R = radius;
      const rh = R * (0.2 + 0.05 * Math.min(1, n / 40));     // the event horizon grows a little
      const flatD = 0.24 + (my - 0.5) * 0.08;
      const glowA = Math.min(1, Math.min(1, 0.4 + n * 0.04) + pulse * 0.6);
      const t = now / 1000;
      g.save();
      g.rotate(tilt * 0.35);

      // faint jets along the axis
      g.globalCompositeOperation = 'lighter';
      for (const dir of [-1, 1]) {
        const jl = R * 0.85;
        const jg = g.createLinearGradient(0, 0, 0, dir * jl);
        jg.addColorStop(0, 'rgba(' + PINK + ',' + 0.16 * glowA + ')');
        jg.addColorStop(0.4, 'rgba(' + PURPLE + ',' + 0.08 * glowA + ')');
        jg.addColorStop(1, 'rgba(' + PURPLE + ',0)');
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
      dg.addColorStop(0, 'rgba(255,240,215,' + 0.75 * glowA + ')');
      dg.addColorStop(0.22, 'rgba(' + YELLOW + ',' + 0.45 * glowA + ')');
      dg.addColorStop(0.55, 'rgba(' + PINK + ',' + 0.2 * glowA + ')');
      dg.addColorStop(1, 'rgba(' + PURPLE + ',0)');
      g.fillStyle = dg;
      g.beginPath(); g.arc(0, 0, R * 1.08, 0, TAU); g.fill();
      g.restore();

      // grains, split into the half behind the hole and the half in front of it.
      // Inner grains orbit faster, and the side coming toward you shines brighter.
      const back = COLS.map(() => [[], [], []]), front = COLS.map(() => [[], [], []]);
      const bigs = [];
      for (const c of clusters) {
        const [e, fl] = landedOf(c);
        const f = c.f * e;
        if (f <= 0.001) continue;
        for (const gr of bhGrains(c)) {
          const a = gr.a + t * 0.32 * Math.pow(gr.r, -1.5);
          const ca = Math.cos(a), sa = Math.sin(a);
          const x = ca * gr.r * R, y = sa * gr.r * R * flatD;
          const beam = 0.55 + 0.45 * ca;                       // Doppler beaming
          const lvl = beam > 0.75 ? 2 : (beam > 0.4 ? 1 : 0);
          const d = gr.s * sizeScale * (0.4 + 0.6 * f) * (1 + fl);
          (sa < 0 ? back : front)[gr.col][lvl].push(x - d / 2, y - d / 2, d);
          if (gr.big && f > 0.5) bigs.push(x, y, sa < 0 ? 0.5 : 1, gr.col);
        }
      }
      const LV = [0.35, 0.65, 1];
      function grains(set) {
        for (let col = 0; col < COLS.length; col++) {
          g.fillStyle = 'rgb(' + COLS[col] + ')';
          for (let l = 0; l < 3; l++) {
            const arr = set[col][l];
            if (!arr.length) continue;
            g.globalAlpha = Math.min(1, LV[l] * (0.75 + pulse * 0.6));
            g.beginPath();
            for (let i = 0; i < arr.length; i += 3) g.rect(arr[i], arr[i + 1], arr[i + 2], arr[i + 2]);
            g.fill();
          }
        }
        g.globalAlpha = 1;
      }
      grains(back);
      const sparkle = (wantBack) => {
        for (let i = 0; i < bigs.length; i += 4) {
          if ((bigs[i + 2] < 1) !== wantBack) continue;
          const tw = 0.6 + 0.4 * Math.sin(now / 400 + i);
          const sz = 6 * sizeScale * tw;
          g.globalAlpha = tw;
          g.drawImage(SPRITES[bigs[i + 3]], bigs[i] - sz, bigs[i + 1] - sz, sz * 2, sz * 2);
        }
        g.globalAlpha = 1;
      };
      sparkle(true);
      const hotEdge = (from, to) => {
        g.lineWidth = rh * 0.16;
        g.strokeStyle = 'rgba(255,238,205,' + 0.55 * glowA + ')';
        g.beginPath(); g.ellipse(0, 0, R * 0.31, R * 0.31 * flatD, 0, from, to); g.stroke();
        g.lineWidth = rh * 0.45;
        g.strokeStyle = 'rgba(' + YELLOW + ',' + 0.16 * glowA + ')';
        g.beginPath(); g.ellipse(0, 0, R * 0.33, R * 0.33 * flatD, 0, from, to); g.stroke();
      };
      hotEdge(Math.PI, TAU);

      // event horizon: pure black, it hides the back of the disc
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#000';
      g.beginPath(); g.arc(0, 0, rh, 0, TAU); g.fill();
      g.globalCompositeOperation = 'lighter';

      // the far side of the disc, bent over and under the hole by its gravity
      const lens = (ry, w, a) => {
        g.lineWidth = w;
        g.strokeStyle = 'rgba(' + YELLOW + ',' + a * glowA + ')';
        g.beginPath(); g.ellipse(0, 0, rh * 1.55, ry, 0, Math.PI, TAU); g.stroke();
        g.strokeStyle = 'rgba(' + PINK + ',' + a * 0.55 * glowA + ')';
        g.beginPath(); g.ellipse(0, 0, rh * 1.45, ry * 0.85, 0, 0, Math.PI); g.stroke();
      };
      lens(rh * 1.4, rh * 0.22, 0.28);
      lens(rh * 1.3, rh * 0.08, 0.5);

      // photon ring
      const pr = g.createRadialGradient(0, 0, rh * 0.98, 0, 0, rh * 1.4);
      pr.addColorStop(0, 'rgba(255,245,225,0)');
      pr.addColorStop(0.1, 'rgba(255,245,225,' + 0.95 * glowA + ')');
      pr.addColorStop(0.35, 'rgba(' + YELLOW + ',' + 0.3 * glowA + ')');
      pr.addColorStop(1, 'rgba(' + PINK + ',0)');
      g.fillStyle = pr;
      g.beginPath(); g.arc(0, 0, rh * 1.4, 0, TAU); g.arc(0, 0, rh * 0.98, 0, TAU, true); g.fill();

      hotEdge(0, Math.PI);
      grains(front);
      sparkle(false);
      g.restore();
    }

    // Solar system: the first stars become planets, the next ones moons, then an outer belt
    const PLANETS = 8, MOONS_PER = 2;
    const PLANET_COLS = () => [PINK, YELLOW, PURPLE, '255, 244, 214', PINK, PURPLE, YELLOW, '255, 244, 214'];
    function planetOrbit(i) { return 0.24 + 0.08 * i; }
    function planetSpeed(i) { return 0.5 * Math.pow(planetOrbit(i) / 0.24, -1.5); }
    function solarBody(c) {
      if (c.sol) return c.sol;
      const i = c.index, rnd = rng(i * 4271 + 99);
      let b;
      if (i < PLANETS) {
        b = { kind: 'planet', i, ang: rnd() * TAU, size: 3.2 + rnd() * 2.8 + (i === 4 || i === 5 ? 2.6 : 0),
              ci: i % 8, ring: i === 5 || rnd() < 0.2, band: rnd() < 0.5 };
      } else if (i < PLANETS * (1 + MOONS_PER)) {
        b = { kind: 'moon', host: (i - PLANETS) % PLANETS, k: Math.floor((i - PLANETS) / PLANETS),
              ang: rnd() * TAU, w: 1.2 + rnd() * 0.8, size: 1 + rnd() * 0.7 };
      } else {
        const gs = [];
        for (let k = 0; k < 26; k++) gs.push({ r: 0.88 + rnd() * 0.1, a: rnd() * TAU, s: 0.7 + rnd() * 1.1, col: Math.floor(rnd() * 4) });
        b = { kind: 'belt', gs };
      }
      return (c.sol = b);
    }
    function planetAngle(i, seedAng, tms) { return seedAng + planetSpeed(i) * tms / 1000; }
    // where a planet sits (in the plane, as a share of the system radius) at time tms
    function planetSeed(i) { return rng(i * 4271 + 99)(); }
    function solarTarget(c, tms) {
      const b = solarBody(c);
      if (b.kind === 'planet') return [planetOrbit(b.i), planetAngle(b.i, b.ang * 1, tms)];
      if (b.kind === 'moon') return [planetOrbit(b.host), planetAngle(b.host, planetSeed(b.host) * TAU, tms)];
      return [0.93, b.gs[0].a + tms / 1000 * 0.05];
    }
    function drawSolar(now, n, tilt, flat, sizeScale) {
      const R = radius;
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      const toScreen = (r, a) => {
        const px = Math.cos(a) * r * R, py = Math.sin(a) * r * R * flat;
        return [px * ct - py * st, px * st + py * ct, Math.sin(a)];
      };
      const bodies = [];             // drawn back to front
      const planetPos = {};
      for (const c of clusters) {
        const b = solarBody(c);
        if (b.kind !== 'planet') continue;
        const [e, fl] = landedOf(c);
        const f = c.f * e;
        const p = toScreen(planetOrbit(b.i), planetAngle(b.i, b.ang, now));
        planetPos[b.i] = { x: p[0], y: p[1], z: p[2], size: b.size * sizeScale * (0.3 + 0.7 * f), f };
        // orbit line
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = 'rgba(' + PURPLE + ',' + 0.22 * f + ')';
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(0, 0, planetOrbit(b.i) * R, planetOrbit(b.i) * R * flat, tilt, 0, TAU);
        g.stroke();
        if (f > 0.001) bodies.push({ z: p[2], b, x: p[0], y: p[1], f, fl });
      }
      const belt = COLS.map(() => []);
      for (const c of clusters) {
        const b = solarBody(c);
        const [e, fl] = landedOf(c);
        const f = c.f * e;
        if (f <= 0.001) continue;
        if (b.kind === 'moon') {
          const host = planetPos[b.host];
          if (!host || host.f < 0.3) continue;
          const d = host.size * (2.2 + b.k * 1.3) + 3;
          const a = b.ang + now / 1000 * b.w;
          const x = host.x + Math.cos(a) * d, y = host.y + Math.sin(a) * d * 0.45;
          bodies.push({ z: host.z + Math.sin(a) * 0.01, b, x, y, f, fl });
        } else if (b.kind === 'belt') {
          for (const gr of b.gs) {
            const p = toScreen(gr.r, gr.a + now / 1000 * 0.05);
            const d = gr.s * sizeScale * f;
            belt[gr.col].push(p[0] - d / 2, p[1] - d / 2, d);
          }
        }
      }
      g.globalCompositeOperation = 'lighter';
      for (let col = 0; col < COLS.length; col++) {
        if (!belt[col].length) continue;
        g.fillStyle = 'rgba(' + COLS[col] + ',0.7)';
        g.beginPath();
        for (let i = 0; i < belt[col].length; i += 3) g.rect(belt[col][i], belt[col][i + 1], belt[col][i + 2], belt[col][i + 2]);
        g.fill();
      }

      bodies.sort((p, q) => p.z - q.z);
      const cols = PLANET_COLS();
      const drawBody = (o) => {
        const isMoon = o.b.kind === 'moon';
        const base = isMoon ? '225, 225, 235' : cols[o.b.ci];
        const r = isMoon ? o.b.size * sizeScale * (0.4 + 0.6 * o.f) : planetPos[o.b.i].size;
        // a soft glow, then a lit sphere (bright toward the sun, dark on the night side)
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = (isMoon ? 0.25 : 0.45) * o.f + o.fl * 0.6;
        const hs = r * 3.2;
        g.drawImage(SPRITES[isMoon ? 0 : [2, 1, 3, 0][o.b.ci % 4]], o.x - hs, o.y - hs, hs * 2, hs * 2);
        g.globalAlpha = o.f;
        g.globalCompositeOperation = 'source-over';
        const L = Math.hypot(o.x, o.y) || 1;
        const lx = o.x - (o.x / L) * r * 0.45, ly = o.y - (o.y / L) * r * 0.45;
        const sg = g.createRadialGradient(lx, ly, 0, o.x, o.y, r);
        sg.addColorStop(0, 'rgb(255, 250, 238)');
        sg.addColorStop(0.3, 'rgb(' + base + ')');
        sg.addColorStop(1, 'rgb(' + dimRgb(base, 0.16) + ')');
        g.fillStyle = sg;
        g.beginPath(); g.arc(o.x, o.y, r, 0, TAU); g.fill();
        if (!isMoon && o.b.band) {
          g.strokeStyle = 'rgba(' + dimRgb(base, 0.55) + ',0.6)';
          g.lineWidth = Math.max(0.6, r * 0.18);
          g.beginPath(); g.ellipse(o.x, o.y, r * 0.92, r * 0.22, tilt, 0, TAU); g.stroke();
        }
        if (!isMoon && o.b.ring) {
          g.globalCompositeOperation = 'lighter';
          g.strokeStyle = 'rgba(' + cols[(o.b.ci + 1) % 8] + ',' + 0.65 * o.f + ')';
          g.lineWidth = Math.max(0.8, r * 0.22);
          g.beginPath(); g.ellipse(o.x, o.y, r * 2.1, r * 0.62, tilt, 0, TAU); g.stroke();
        }
        g.globalAlpha = 1;
      };
      for (const o of bodies) if (o.z < 0) drawBody(o);

      // the sun
      g.globalCompositeOperation = 'lighter';
      const sr = R * (0.05 + 0.015 * Math.min(1, n / 30)) * (1 + pulse * 0.25);
      const flick = 0.92 + 0.08 * Math.sin(now / 300) * Math.sin(now / 470);
      const halo = g.createRadialGradient(0, 0, sr, 0, 0, sr * 9);
      halo.addColorStop(0, 'rgba(' + PINK + ',' + 0.22 * flick + ')');
      halo.addColorStop(0.4, 'rgba(' + PURPLE + ',' + 0.08 * flick + ')');
      halo.addColorStop(1, 'rgba(' + PURPLE + ',0)');
      g.fillStyle = halo;
      g.beginPath(); g.arc(0, 0, sr * 9, 0, TAU); g.fill();
      // slow sun rays
      g.save();
      g.rotate(now / 9000);
      for (let i = 0; i < 6; i++) {
        g.rotate(TAU / 6);
        const ray = g.createLinearGradient(0, 0, sr * 4.5, 0);
        ray.addColorStop(0, 'rgba(' + YELLOW + ',' + 0.22 * flick + ')');
        ray.addColorStop(1, 'rgba(' + YELLOW + ',0)');
        g.fillStyle = ray;
        g.beginPath(); g.moveTo(0, -sr * 0.35); g.lineTo(sr * 4.5, 0); g.lineTo(0, sr * 0.35); g.fill();
      }
      g.restore();
      const co = g.createRadialGradient(0, 0, sr * 0.5, 0, 0, sr * 3);
      co.addColorStop(0, 'rgba(' + YELLOW + ',' + 0.7 * flick + ')');
      co.addColorStop(0.4, 'rgba(' + PINK + ',' + 0.25 * flick + ')');
      co.addColorStop(1, 'rgba(' + PURPLE + ',0)');
      g.fillStyle = co;
      g.beginPath(); g.arc(0, 0, sr * 3, 0, TAU); g.fill();
      const sg = g.createRadialGradient(-sr * 0.2, -sr * 0.2, 0, 0, 0, sr);
      sg.addColorStop(0, 'rgba(255,255,250,1)');
      sg.addColorStop(0.5, 'rgba(255,236,190,1)');
      sg.addColorStop(1, 'rgba(' + YELLOW + ',0.85)');
      g.fillStyle = sg;
      g.beginPath(); g.arc(0, 0, sr, 0, TAU); g.fill();

      for (const o of bodies) if (o.z >= 0) drawBody(o);
      g.globalCompositeOperation = 'lighter';
    }

    function drawGalaxy(now) {
      const dtG = Math.min(100, Math.max(1, now - (lastDrawT || now - 33)));
      lastDrawT = now;
      const k33 = dtG / 33;                                      // keeps the easing the same at 30 and 60 fps

      const before = clusters.length;
      clusters = clusters.filter((c) => !c.dead || now - c.dead < 900);
      if (clusters.length !== before) rebuild();

      if (!clusters.length) {
        if (hadContent) { g.clearRect(0, 0, GSIZE, GSIZE); hadContent = false; radius = 0; }
        piecesActive = false;
        return;
      }
      hadContent = true;

      const n = alive().length;
      const maxR = (GSIZE / 2) * 0.92;
      const style = styleNow();
      const target = style === 'solar' ? maxR * 0.95
        : maxR * (style === 'blackhole' ? 0.5 + 0.5 * (1 - Math.exp(-n / 25)) : 0.30 + 0.70 * (1 - Math.exp(-n / 30)));
      radius += (target - radius) * (1 - Math.pow(0.95, k33));
      const sizeScale = Math.max(0.85, GSIZE / 460);
      pulse *= Math.pow(0.94, k33);
      const ease8 = 1 - Math.pow(0.92, k33);
      mx += (mxT - mx) * ease8;
      my += (myT - my) * ease8;
      const tilt = BASE_TILT + (mx - 0.5) * 0.16;
      const flat = BASE_FLAT + (my - 0.5) * 0.12;

      // landings: a piece that has arrived lights up its dust with a quick flash
      let active = false;
      for (const c of clusters) {
        c.f = c.dead ? Math.max(0, 1 - (now - c.dead) / 900) : 1;
        for (const pc of c.pieces) {
          if (!pc.landed && pc.landAt && now >= pc.landAt) {
            pc.landed = true;
            pc.landT = pc.landAt;
            pulse = Math.max(pulse, 0.45);
          }
          if (pc.landed) {
            const k = Math.min(1, Math.max(0, (now - pc.landT) / 900));
            pc.e = 1 - Math.pow(1 - k, 3);
            pc.flash = k < 1 ? 1 - k : 0;
          } else {
            pc.e = 0;
            pc.flash = 0;
            if (pc.landAt && !c.dead) active = true;
          }
        }
      }
      piecesActive = active;

      g.clearRect(0, 0, GSIZE, GSIZE);
      g.save();
      if (OVERLAY && mediaRects.length) {
        const gr = gCanvas.getBoundingClientRect();
        applyMask(g, gr.left, gr.top, GSIZE, GSIZE);
      }
      g.save();
      g.translate(GSIZE / 2, GSIZE / 2);
      g.rotate(tilt);
      g.scale(1, flat);
      g.globalCompositeOperation = 'lighter';

      if (style !== 'galaxy') {
        g.restore();              // drop the galaxy's own tilt; these styles set up their own
        g.save();
        g.translate(GSIZE / 2, GSIZE / 2);
        g.globalCompositeOperation = 'lighter';
        if (style === 'blackhole') drawBlackHole(now, n, tilt, sizeScale);
        else drawSolar(now, n, tilt, flat, sizeScale);
        g.restore();
        drawPieces(now, tilt, flat);
        g.restore();
        return;
      }

      const ci = Math.min(1, 0.3 + n * 0.035);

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
        g.rotate((now / 1000) * SPIN * ring.sp);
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
        const a = (now / 1000) * SPIN * RINGS[p.gi].sp;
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
            const a = (now / 1000) * SPIN * RINGS[p.gi].sp;
            const ca = Math.cos(a), sa = Math.sin(a);
            const x = (p.x * ca - p.y * sa) * radius;
            const y = (p.x * sa + p.y * ca) * radius;
            g.drawImage(SPRITES[p.col], x - sz, y - sz, sz * 2, sz * 2);
          }
        }
      }

      g.restore();
      drawPieces(now, tilt, flat);
      g.restore();
    }

    function galaxyLoop(now) {
      requestAnimationFrame(galaxyLoop);
      if (off) return;
      // full speed while pieces are flying, otherwise about 30 frames per second
      if (!piecesActive && now - lastG < 33) return;
      lastG = now;
      drawGalaxy(now);
    }
    requestAnimationFrame(galaxyLoop);

    // ----- Flying stars, rings and sparks -----
    const parts = [];
    const rings = [];
    const flights = [];
    let running = false;
    let lastT = 0;

    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

    function burst(x, y, n, speed, life) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU;
        const v = speed * (0.4 + Math.random() * 0.9);
        parts.push({
          x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          age: 0, life: life * (0.6 + Math.random() * 0.6),
          size: 0.8 + Math.random() * 1.8,
          col: Math.random() < 0.3 ? WHITE : pick(PALETTE),
        });
      }
    }

    // The star reaches the galaxy and breaks into 7-10 glowing pieces (no ring, no shockwave)
    function arrive() {
      const c = addCluster(false);
      startPieces(c, performance.now());
    }

    function drawStarCore(x, y, r, col) {
      const glow = col === WHITE ? PINK : col;
      fx.beginPath();
      fx.arc(x, y, r * 3, 0, TAU);
      fx.fillStyle = 'rgba(' + glow + ', 0.25)';
      fx.fill();
      fx.beginPath();
      fx.arc(x, y, r, 0, TAU);
      fx.fillStyle = 'rgb(' + col + ')';
      fx.fill();
    }

    function frame(now) {
      const ms = Math.max(0, Math.min(now - lastT, 50));
      lastT = now;
      const dt = ms / 16.67;
      fx.clearRect(0, 0, fxW, fxH);

      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.age += ms;
        const k = r.age / r.life;
        if (k >= 1) { rings.splice(i, 1); continue; }
        fx.beginPath();
        fx.arc(r.x, r.y, 4 + k * 46, 0, TAU);
        fx.strokeStyle = 'rgba(' + r.col + ', ' + ((1 - k) * 0.8) + ')';
        fx.lineWidth = 2 * (1 - k) + 0.5;
        fx.stroke();
      }

      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.age += ms;
        const k = p.age / p.life;
        if (k >= 1) { parts.splice(i, 1); continue; }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= Math.pow(0.96, dt);
        p.vy *= Math.pow(0.96, dt);
        fx.beginPath();
        fx.arc(p.x, p.y, p.size * (1 - k * 0.5), 0, TAU);
        fx.fillStyle = 'rgba(' + p.col + ', ' + (1 - k) + ')';
        fx.fill();
      }

      for (let i = flights.length - 1; i >= 0; i--) {
        const f = flights[i];
        const el = Math.max(0, now - f.start);

        if (el < f.charge) {
          // the star swells for a moment right where it was
          const k = el / f.charge;
          drawStarCore(f.sx, f.sy, 1.5 + k * 4.5, f.col);
          continue;
        }

        const t = (el - f.charge) / f.dur;
        if (t >= 1) {
          flights.splice(i, 1);
          arrive(f.tx, f.ty);
          continue;
        }
        const e = t * t * (3 - 2 * t);                      // ease in and out
        const u = 1 - e;
        const x = u * u * f.sx + 2 * u * e * f.cx + e * e * f.tx;
        const y = u * u * f.sy + 2 * u * e * f.cy + e * e * f.ty;

        f.trail.push({ x, y });
        if (f.trail.length > 16) f.trail.shift();
        for (let j = 0; j < f.trail.length; j++) {
          const q = f.trail[j];
          const a = j / f.trail.length;
          fx.beginPath();
          fx.arc(q.x, q.y, 4.5 * a, 0, TAU);
          // the trail shifts from purple at the tail through pink to the star's colour
          fx.fillStyle = 'rgba(' + (a < 0.4 ? PURPLE : (a < 0.75 ? PINK : f.col)) + ', ' + (a * 0.5) + ')';
          fx.fill();
        }
        drawStarCore(x, y, 6 - 2.5 * e, f.col);
      }

      if (rings.length || parts.length || flights.length) {
        requestAnimationFrame(frame);
      } else {
        running = false;
        fx.clearRect(0, 0, fxW, fxH);
      }
    }

    function ensureLoop() {
      if (running) return;
      running = true;
      lastT = performance.now();
      requestAnimationFrame(frame);
    }

    function galaxyCenter() {
      const r = gCanvas.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }

    function launchStar() {
      const visible = stars.filter((s) => !s.hiddenUntil && s.x > 0 && s.x < w && s.y > 0 && s.y < h);
      const big = visible.filter((s) => s.r > 0.9);
      const pool = big.length ? big : visible;
      const dest = galaxyCenter();
      if (!pool.length) { arrive(dest.x, dest.y); ensureLoop(); return; }

      const s = pool[Math.floor(Math.random() * pool.length)];
      s.hiddenUntil = performance.now() + 6000 + Math.random() * 4000;
      s.born = 0;
      const col = s.col === WHITE ? pick([WHITE, PINK, PURPLE, YELLOW]) : s.col;

      const dx = dest.x - s.x;
      const dy = dest.y - s.y;
      const len = Math.hypot(dx, dy) || 1;
      const off2 = (Math.random() < 0.5 ? -1 : 1) * (80 + Math.random() * 120);

      flights.push({
        sx: s.x, sy: s.y, tx: dest.x, ty: dest.y,
        cx: (s.x + dest.x) / 2 + (-dy / len) * off2,
        cy: (s.y + dest.y) / 2 + (dx / len) * off2,
        start: performance.now(), charge: 350, dur: 1000, trail: [], col,
      });
      burst(s.x, s.y, 9, 2.4, 500);
      rings.push({ x: s.x, y: s.y, age: 0, life: 500, col });
      ensureLoop();
    }

    document.addEventListener('pns-like', () => {
      if (!cfg.likeEffect) return;
      if (off || reduceMotion) { addCluster(true); pulse = 1; }
      else launchStar();
    });
    document.addEventListener('pns-unlike', () => {
      if (!cfg.likeEffect) return;
      if (flights.length) flights.pop();                    // cancel a star that is still flying
      else removeNewest();
    });

    // Rebuild the landed dust with the current spiral settings (same seeds, so it is the same galaxy)
    let reshapeTimer = 0;
    function reshape() {
      clearTimeout(reshapeTimer);
      reshapeTimer = setTimeout(() => {
        clusters = clusters.map((c) => (c.dead || c.pieces.some((pc) => !pc.landed) ? c : makeCluster(c.index, c.born, true)));
        rebuild();
      }, 120);
    }
    function resetGalaxy() {
      flights.length = 0;
      clusters = [];
      rebuild();
      refreshInfo();
    }
    function refreshPalette() {
      COLS[1] = YELLOW; COLS[2] = PINK; COLS[3] = PURPLE;
      for (let i = 1; i < 4; i++) SPRITES[i] = makeSprite(COLS[i]);
    }
    return { sizeGalaxy, refreshInfo, refreshPalette, resetGalaxy, reshape, getKey: () => galaxyKey };
  }
  const fxApi = initLikeEffect();

  // Apply every setting that is more than a number read live while drawing
  function applyCfg() {
    applyVisibility();
    root.classList.toggle('pns-fx-off', !cfg.likeEffect);
    fxApi.sizeGalaxy();
    fxApi.refreshInfo();
  }

  // ---------- Like detection (the galaxy collects a star for every like) ----------
  // The Activity Tracker script (activity-trackers repo) has its own copy of this, for its counts.
  function initLikeDetector() {
    // ----- Counting likes -----
    const recent = new Map();     // "elementId:delta" -> timestamp
    const elemIds = new WeakMap();
    let elemCounter = 0;
    function elemKey(node) {
      if (!elemIds.has(node)) elemIds.set(node, 'el' + (++elemCounter));
      return elemIds.get(node);
    }

    function registerLike(node, delta) {
      const key = elemKey(node) + ':' + delta;
      const now = Date.now();
      if (recent.has(key) && now - recent.get(key) < 1500) return;
      recent.set(key, now);
      for (const [k, t] of recent) if (now - t > 5000) recent.delete(k);

      dbg('like registered', delta);
      // lets the star galaxy play its like effect
      document.dispatchEvent(new Event(delta > 0 ? 'pns-like' : 'pns-unlike'));
    }

    // What counts as a like on Pinterest (both switchable in the cog):
    //  - saving a pin: the red "Save" button turns into "Saved" (or a "Saved to ..." note pops up)
    //  - the heart reaction on a pin: its "React" button gets pressed
    // Pinterest's markup changes often, so every check is defensive and DEBUG logs what it sees.
    const lowerList = (a) => a.map((s) => String(s).toLowerCase().trim());
    const SAVE_RE = /^(save|tallenna|spara|lagre|gem|speichern|merken|guardar|enregistrer|salva|salvar|opslaan|zapisz|сохранить)$/i;
    const SAVED_RE = /^(saved|tallennettu|sparad|sparat|lagret|gemt|gespeichert|gemerkt|guardado|enregistré|salvato|salvo|opgeslagen|zapisano|сохранено)$/i;
    const SAVED_NOTE_RE = /^(saved to|tallennettu taululle|tallennettu kohteeseen|sparad på|gespeichert auf|guardado en|enregistré dans)\b/i;
    const REACT_RE = /\b(react|reaction|reaktio|reagoi|tykkää|love|heart)\b/i;
    const XSAVE = lowerList(EXTRA_SAVE_LABELS);
    const XSAVED = lowerList(EXTRA_SAVED_LABELS);

    function btnText(b) {
      const aria = (b.getAttribute('aria-label') || '').trim();
      const txt = (b.textContent || '').replace(/\s+/g, ' ').trim();
      return { aria, txt, all: (aria + ' | ' + txt) };
    }
    function saveState(b) {
      const { aria, txt } = btnText(b);
      for (const s of [txt, aria]) {
        if (!s || s.length > 30) continue;
        const l = s.toLowerCase();
        if (SAVED_RE.test(s) || XSAVED.includes(l)) return 'saved';
        if (SAVE_RE.test(s) || XSAVE.includes(l)) return 'save';
      }
      return null;
    }
    function reactState(b) {
      const { aria, txt } = btnText(b);
      const label = aria || txt;
      if (!label || label.length > 60 || !REACT_RE.test(label)) return null;
      const pressed = b.getAttribute('aria-pressed');
      return { pressed: pressed === 'true', hasPressed: pressed !== null, label };
    }
    // the pin's own area, so a "Saved" button that Pinterest re-draws can still be found
    function pinScope(b) {
      return b.closest('[data-test-id="pin"], [data-test-id="closeup-body"], [data-grid-item], [role="listitem"], [role="dialog"]') ||
        b.parentElement && b.parentElement.parentElement || b;
    }
    function savedNoteShowing() {
      const toasts = document.querySelectorAll('[role="alert"], [role="status"], [aria-live], [data-test-id*="toast"]');
      for (const t of toasts) {
        const s = (t.textContent || '').replace(/\s+/g, ' ').trim();
        if (SAVED_NOTE_RE.test(s)) return true;
      }
      return false;
    }

    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      const btn = t.closest('button, [role="button"], a[role="button"]');
      if (!btn || (btn.closest && btn.closest('[id^="pns-"]'))) return;
      const r = btn.getBoundingClientRect();
      if (r.width > 320 || r.height > 120) return;      // a big wrapper, not a button
      if (DEBUG) dbg('click on', btn.tagName, JSON.stringify(btnText(btn).all), 'pressed =', btn.getAttribute('aria-pressed'));

      // ----- saving a pin -----
      const ss = cfg.countSaves ? saveState(btn) : null;
      if (ss) {
        const scope = pinScope(btn);
        const wasNote = savedNoteShowing();
        let done = false;
        const check = () => {
          if (done) return;
          const now = btn.isConnected ? saveState(btn) : null;
          let found = now;
          if (!btn.isConnected && scope.isConnected) {
            for (const b of scope.querySelectorAll('button, [role="button"]')) { const s2 = saveState(b); if (s2) { found = s2; break; } }
          }
          if (ss === 'save' && (found === 'saved' || (!wasNote && savedNoteShowing()))) {
            done = true; dbg('pin saved'); registerLike(scope, 1);
          } else if (ss === 'saved' && found === 'save') {
            done = true; dbg('pin un-saved'); registerLike(scope, -1);
          }
        };
        [400, 1000, 2000, 3500].forEach((ms) => setTimeout(check, ms));
        return;
      }

      // ----- heart reaction -----
      const rs = cfg.countReactions ? reactState(btn) : null;
      if (rs) {
        const scope = pinScope(btn);
        let done = false;
        const check = () => {
          if (done || !btn.isConnected) return;
          const now = reactState(btn);
          if (!now) return;
          if (rs.hasPressed && now.hasPressed) {
            if (!rs.pressed && now.pressed) { done = true; dbg('reaction added'); registerLike(scope, 1); }
            else if (rs.pressed && !now.pressed) { done = true; dbg('reaction removed'); registerLike(scope, -1); }
          } else if (now.label !== rs.label) {
            // no aria-pressed: "React" -> "Remove reaction" / "Reacted ..." style label change
            const removed = /remove|poista|undo/i.test(rs.label) && !/remove|poista|undo/i.test(now.label);
            done = true; dbg('reaction label', rs.label, '->', now.label);
            registerLike(scope, removed ? -1 : 1);
          }
        };
        [500, 1200, 2200].forEach((ms) => setTimeout(check, ms));
      }
    }, true);
  }

  initLikeDetector();

  // ======================================================================
  // Cog button (top right) + settings menu
  // ======================================================================
  function initSettings() {
    const SVG = 'http://www.w3.org/2000/svg';
    const Z_UI = OVERLAY ? Z_SKY + 700 : 1100;
    const st = document.createElement('style');
    st.textContent = `
      #pns-cog {
        position: fixed; top: 12px; right: 12px; z-index: ${Z_UI}; width: 36px; height: 36px;
        border-radius: 50%; border: 1px solid #2a2a2a; background: rgba(10,10,10,0.85); color: #d0d0d0;
        display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0;
        backdrop-filter: blur(6px); opacity: 0.55; transition: opacity .15s, transform .4s, color .15s;
      }
      #pns-cog:hover, #pns-cog.igm-open { opacity: 1; color: rgb(var(--pns-pink)); transform: rotate(60deg); }
      #pns-menu {
        position: fixed; top: 56px; right: 12px; z-index: ${Z_UI}; width: 316px; box-sizing: border-box;
        max-height: calc(100vh - 72px); overflow-y: auto; padding: 0 14px 14px; display: none;
        background: rgba(10,10,10,0.94); border: 1px solid #2a2a2a; border-radius: 14px; color: #fff;
        font: 13px -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        backdrop-filter: blur(8px); scrollbar-width: thin; user-select: none;
      }
      #pns-menu {
        display: block; visibility: hidden; opacity: 0; pointer-events: none;
        transform: translateY(-8px) scale(0.94); transform-origin: top right;
        transition: opacity .22s ease, transform .34s cubic-bezier(.2,.9,.25,1.15), visibility 0s linear .34s;
      }
      #pns-menu.igm-show {
        visibility: visible; opacity: 1; pointer-events: auto; transform: none;
        transition: opacity .22s ease, transform .34s cubic-bezier(.2,.9,.25,1.15), visibility 0s;
      }
      #pns-menu.igm-a-cascade.igm-show > * { animation: pns-menu-in .42s cubic-bezier(.2,.8,.3,1) both; animation-delay: calc(var(--i, 0) * 16ms); }
      #pns-menu.igm-a-cascade.igm-show > .igm-title { animation: none; }
      @keyframes pns-menu-in { from { opacity: 0; transform: translateX(14px); } to { opacity: 1; transform: none; } }
      #pns-menu.igm-a-off, #pns-menu.igm-a-off.igm-show { transition: none; transform: none; }
      #pns-menu .igm-title {
        position: sticky; top: 0; margin: 0 -14px; padding: 12px 14px 10px; background: rgba(10,10,10,0.97);
        font-weight: 800; font-size: 14px; border-bottom: 2px solid transparent;
        border-image: linear-gradient(90deg, rgb(var(--pns-purple)), rgb(var(--pns-pink)), rgb(var(--pns-yellow))) 1;
      }
      #pns-menu .igm-sec {
        margin: 14px 0 4px; font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase;
        color: rgb(var(--pns-pink));
      }
      #pns-menu .igm-row { display: flex; align-items: center; justify-content: space-between; padding: 5px 0; gap: 10px; }
      #pns-menu .igm-lab { color: #c8c8c8; }
      #pns-menu .igm-val { color: #fff; font-weight: 700; font-variant-numeric: tabular-nums; }
      #pns-menu input[type=range] { width: 100%; margin: 0 0 4px; accent-color: rgb(var(--pns-pink)); }
      #pns-menu select {
        background: #161616; color: #fff; border: 1px solid #333; border-radius: 8px; padding: 4px 6px; font-size: 12px;
      }
      #pns-menu input[type=color] { width: 34px; height: 24px; border: 1px solid #333; border-radius: 6px; padding: 0; background: none; cursor: pointer; }
      #pns-menu .igm-sw {
        width: 38px; height: 22px; border-radius: 11px; border: 0; background: #333; position: relative; cursor: pointer; padding: 0;
        flex: none; transition: background .15s;
      }
      #pns-menu .igm-sw::after {
        content: ''; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%;
        background: #fff; transition: transform .15s;
      }
      #pns-menu .igm-sw.igm-on { background: rgb(var(--pns-pink)); }
      #pns-menu .igm-sw.igm-on::after { transform: translateX(16px); }
      #pns-menu .igm-btns { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
      #pns-menu .igm-btn {
        background: #1a1a1a; color: #e6e6e6; border: 1px solid #333; border-radius: 8px; padding: 6px 10px;
        font-size: 12px; cursor: pointer;
      }
      #pns-menu .igm-btn:hover { border-color: rgb(var(--pns-pink)); color: #fff; }
      #pns-menu .igm-btn.igm-danger:hover { border-color: #ff4d4d; color: #ff8a8a; }
      #pns-menu .igm-note { color: #7a7a7a; font-size: 11px; margin: 2px 0 0; }
      #pns-move {
        position: fixed; z-index: ${Z_UI + 100}; width: 120px; height: 120px; margin: -60px 0 0 -60px; border-radius: 50%;
        border: 2px dashed rgb(var(--pns-yellow)); cursor: grab; touch-action: none;
        background: rgba(255,255,255,0.04); box-shadow: 0 0 24px rgba(255,255,255,0.15);
      }
      #pns-movebar {
        position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); z-index: ${Z_UI + 100};
        display: flex; align-items: center; gap: 12px; padding: 8px 8px 8px 16px; border-radius: 12px;
        background: rgba(10,10,10,0.94); border: 1px solid #2a2a2a; color: #fff;
        font: 13px -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      }
      #pns-movebar button {
        background: rgb(var(--pns-pink)); color: #fff; border: 0; border-radius: 8px; padding: 6px 14px;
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
    cog.id = 'pns-cog';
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
    menu.id = 'pns-menu';
    menu.appendChild(h('div', 'igm-title', '✦ Star sky settings'));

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
    const restars = () => { makeStars(); };

    // ----- Sky -----
    section('Sky');
    {
      const row = h('div', 'igm-row');
      row.appendChild(h('span', 'igm-lab', 'Dark Pinterest'));
      const sel = document.createElement('select');
      [['auto', 'Auto'], ['on', 'Always'], ['off', 'Off']].forEach(([v, t]) => {
        const o = h('option', null, t); o.value = v; sel.appendChild(o);
      });
      sel.addEventListener('change', () => { cfg.darkMode = sel.value; saveCfg(); recheckDark(); });
      syncers.push(() => { sel.value = cfg.darkMode; });
      row.appendChild(sel);
      menu.appendChild(row);
      menu.appendChild(h('div', 'igm-note', 'The stars need a dark page. Auto darkens Pinterest unless it is dark already.'));
    }
    addSlider('Star amount', 'density', 0.2, 2.5, 0.1, x2, restars);
    addSlider('Coloured stars', 'colorStars', 0, 0.6, 0.02, pct, restars);
    addToggle('Shooting stars', 'shooting', () => {});
    addSlider('Star glare', 'glare', 0, 1, 0.05, pct, () => {});
    addSelect('Menu opening', 'menuAnim', [['cascade', 'Smooth + cascade'], ['smooth', 'Smooth'], ['off', 'Instant']], menuAnimClass);

    // ----- Like effect -----
    section('Like effect');
    addToggle('Galaxy effect', 'likeEffect', applyCfg);
    addSelect('Collection style', 'collectStyle',
      [['galaxy', 'Spiral galaxy'], ['blackhole', 'Black hole'], ['solar', 'Solar system']], () => {});
    addSlider('Galaxy size', 'galaxySize', 0.5, 1.8, 0.05, x2, applyCfg);
    addSlider('Spiral arms', 'arms', 1, 6, 1, (v) => String(Math.round(v)), reshape);
    addSlider('Arm twist', 'twist', 0.2, 2.5, 0.05, x2, reshape);
    addSlider('Arm thickness', 'armWidth', 0.4, 2.5, 0.05, x2, reshape);
    addSlider('Core size', 'coreSize', 0.5, 2, 0.05, x2, reshape);
    addSlider('Dust between arms', 'looseDust', 0, 0.5, 0.02, pct, reshape);
    addSlider('Dust per star', 'dust', 60, 400, 10, (v) => String(Math.round(v)), reshape);
    addSlider('Circles around the galaxy', 'circles', 0.5, 3, 0.25, (v) => String(v), () => {});
    addSlider('Piece speed', 'pieceSpeed', 0.5, 2, 0.1, x2, () => {});
    addToggle('Galaxy leans toward mouse', 'tilt', () => {});
    addToggle('Star counter', 'showCount', applyCfg);
    addButtons([
      ['Preview a like', () => document.dispatchEvent(new Event('pns-like'))],
      ['Move galaxy here', () => startMove()],
      ['Reset position', () => {
        const k = fxApi.getKey();
        cfg.pos[k] = clone(DEFAULTS.pos[k]);
        saveCfg(); applyCfg();
      }],
      ['Empty galaxy', () => fxApi.resetGalaxy(), true],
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

    // ----- Which likes add a star -----
    section('Likes');
    addToggle('Saving a pin adds a star', 'countSaves', () => {});
    addToggle('Heart reactions add a star', 'countReactions', () => {});

    // ----- My presets (shared between sites by the Star Presets Sync script, or by preset codes) -----
    section('My presets');
    {
      const LOCAL_KEY = 'stars.presets.v1';
      // settings that make up a look; site-only things like positions stay out
      const SHARE = ['preset', 'colors', 'density', 'colorStars', 'shooting', 'glare', 'menuAnim', 'likeEffect', 'collectStyle', 'dust', 'showCount',
        'galaxySize', 'tilt', 'circles', 'pieceSpeed', 'arms', 'twist', 'armWidth', 'coreSize', 'looseDust'];
      const cleanList = (a) => (Array.isArray(a) ? a.filter((p) => p && typeof p.name === 'string' && p.s && typeof p.s === 'object') : []);
      let saved = [];
      try { saved = cleanList(JSON.parse(localStorage.getItem(LOCAL_KEY))); } catch (e) {}
      let synced = false;      // true once the sync script has answered
      const storeLocal = () => { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(saved)); } catch (e) {} };
      const sendOp = (op) => document.dispatchEvent(new CustomEvent('star-presets-op', { detail: JSON.stringify(op) }));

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
        Object.keys(s).forEach((k) => {
          if (!SHARE.includes(k) || !(k in DEFAULTS)) return;
          const v = s[k], d = DEFAULTS[k];
          if (k === 'colors') {
            Object.keys(d).forEach((ck) => { if (v && /^#[0-9a-f]{6}$/i.test(v[ck])) cfg.colors[ck] = v[ck]; });
          } else if (k === 'preset') {
            if (v === 'custom' || PRESETS[v]) cfg.preset = v;
          } else if (typeof v === typeof d && (typeof v !== 'number' || isFinite(v))) {
            cfg[k] = v;
          }
        });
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
          : 'Saved on this site only. Install Star Presets Sync to share them, or use a preset code below.';
      };
      showStatus();

      // Preset codes: copy here, paste on another site (or the new tab page)
      const codeRow = h('div', 'igm-row');
      const codeIn = textInput('Paste a preset code');
      codeRow.appendChild(codeIn);
      menu.appendChild(codeRow);
      const toCode = (p) => 'STAR1:' + btoa(unescape(encodeURIComponent(JSON.stringify({ name: p.name, s: p.s }))));
      const fromCode = (t) => {
        const m = String(t).trim().match(/^STAR1:([A-Za-z0-9+/=]+)$/);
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
      document.addEventListener('star-presets-sync', (e) => {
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
      setPalette(); fxApi.refreshPalette(); makeStars();
      saveCfg(); applyCfg(); syncAll();
    }, true]]);
    menu.appendChild(h('div', 'igm-note', 'Saved in this browser for pinterest.com.'));

    document.body.appendChild(menu);
    document.body.appendChild(cog);

    // ----- Move the galaxy by dragging a handle -----
    function startMove() {
      closeMenu();
      const key = fxApi.getKey();
      const handle = h('div', null);
      handle.id = 'pns-move';
      const bar = h('div', null);
      bar.id = 'pns-movebar';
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
    function menuAnimClass() {
      const a = cfg.menuAnim === 'off' || reduceMotion ? 'off' : (cfg.menuAnim === 'smooth' ? 'smooth' : 'cascade');
      menu.classList.remove('igm-a-off', 'igm-a-smooth', 'igm-a-cascade');
      menu.classList.add('igm-a-' + a);
    }
    function openMenu() {
      syncAll();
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

  // ---------- Dark Pinterest ----------
  // Pinterest is white, and the star sky only shows on a dark page. So the whole page is turned
  // dark with a colour flip (invert + hue turn keeps the colours' hue), and pictures, videos and
  // this script's own parts are flipped back so they look normal.
  // The sky and galaxy are drawn with "screen" on a dark page. Under the flipped page the same
  // result comes from flipping them too and drawing them with "multiply".
  const FLIP = 'invert(1) hue-rotate(180deg)';
  const UNFLIP = 'hue-rotate(180deg) invert(1)';
  const darkStyle = document.createElement('style');
  darkStyle.textContent = `
    html.pns-dark { filter: ${FLIP} !important; background: #fff !important; }
    html.pns-dark img, html.pns-dark video, html.pns-dark iframe {
      filter: ${UNFLIP} !important;
    }
    html.pns-dark #pns-fx, html.pns-dark #pns-count, html.pns-dark #pns-cog,
    html.pns-dark #pns-menu, html.pns-dark #pns-move, html.pns-dark #pns-movebar {
      filter: ${UNFLIP} !important;
    }
    html.pns-dark #pns-menu img { filter: none !important; }
    html.pns-dark #pns-stars-canvas, html.pns-dark #pns-galaxy {
      filter: ${UNFLIP} !important; mix-blend-mode: multiply !important;
    }
  `;
  document.head.appendChild(darkStyle);

  // Is the page already dark by itself? Only the big page layers count (pins have dark
  // placeholder boxes behind their pictures, which must not switch the dark mode off while
  // scrolling). Computed colours ignore our flip, so this stays stable.
  function pageIsLight() {
    const vw = window.innerWidth, vh = window.innerHeight;
    const pts = [[0.5, 0.5], [0.15, 0.8], [0.85, 0.3], [0.5, 0.95]];
    let light = 0, dark = 0;
    for (const [fx, fy] of pts) {
      const els = document.elementsFromPoint(vw * fx, vh * fy);
      let got = null;
      for (const e of els) {
        if (e.id && e.id.indexOf('pns-') === 0) continue;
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
    const on = !off && (mode === 'on' || (mode === 'auto' && autoLight));
    root.classList.toggle('pns-dark', on);
  }
  function recheckDark() {
    if (cfg.darkMode === 'auto' && document.body) {
      if (pageIsLight()) { darkVotes = 0; autoLight = true; }
      else if (++darkVotes >= 3) autoLight = false;
      dbg('dark check: light =', autoLight, 'dark votes =', darkVotes);
    }
    applyDark();
  }
  applyDark();
  setTimeout(recheckDark, 400);
  setInterval(recheckDark, 3000);

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(draw);
})();
