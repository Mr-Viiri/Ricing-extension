// Pinterest Gem Cave 1.0 (Dec 2026): made from the Underwater look of this site. Edit this file directly.

(function () {
  'use strict';
  if (window.top !== window) return;

  // <site:setup> how the water sits on this site
  // The water is drawn OVER the page with "screen" (so it only shows on dark parts) and kept off photos and videos.
  // Pinterest is white, so the page is turned dark first (see "Dark Pinterest" below).
  const SITE = 'pinterest.com';
  const OVERLAY = true;
  const Z_SKY = 2147482000;
  const COG_AT = 'top';           // the cog sits in the top right
  const DIM_TARGET = '';          // no "Dim behind posts" here
  const SITE_DEFAULTS = {
    overlayCave: 0.5,             // a little less rock between the pins
    darkMode: 'auto',             // 'auto' = darken Pinterest unless it is already dark, 'on', 'off'
  };
  const SITE_ENUMS = { darkMode: ['auto', 'on', 'off'] };
  function siteMenu(addSelect) {  // extra cog menu rows only this site has
    addSelect('Dark Pinterest', 'darkMode', [['auto', 'Auto'], ['on', 'Always'], ['off', 'Off']], () => recheckDark());
  }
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
    for (const r of mediaRects) {
      if (c.roundRect) c.roundRect(r.left - ox, r.top - oy, r.width, r.height, 16);
      else c.rect(r.left - ox, r.top - oy, r.width, r.height);
    }
    c.clip('evenodd');
  }
  function parseColor(str) {
    const m = (str || '').match(/[\d.]+/g);
    if (!m || m.length < 3) return null;
    const n = m.map(Number);
    return { a: n.length > 3 ? n[3] : 1, l: (0.2126 * n[0] + 0.7152 * n[1] + 0.0722 * n[2]) / 255 };
  }
  const CHROME_BOTTOM = '';            // a bar fixed at the bottom of the window ('' = none): the lake stays above it
  // </site:setup>

  // ---------- Colour presets (cave rock / light / highlights) ----------
  // The same list is used on every gem cave site, so saved looks move between sites.
  const PRESETS = {
    bluecave:  { name: 'Blue Cave',      deep: '#0B3A5C', mid: '#5AB9EB', light: '#C8F0FF' },
    amethyst:  { name: 'Amethyst Geode', deep: '#2E1A5C', mid: '#B48CFF', light: '#F1E4FF' },
    emerald:   { name: 'Emerald Grotto', deep: '#0B3F34', mid: '#4FE0A8', light: '#DFFFEF' },
    ruby:      { name: 'Ruby Depths',    deep: '#3F0E22', mid: '#FF5C8A', light: '#FFE0EA' },
    topaz:     { name: 'Topaz Hollow',   deep: '#3A270C', mid: '#FFB547', light: '#FFF1CF' },
    moonstone: { name: 'Moonstone',      deep: '#26303F', mid: '#B9C8E0', light: '#F4F6FF' },
    aurora:    { name: 'Aurora Teal',    deep: '#053931', mid: '#48A89A', light: '#CBEFEB' },
    frost:     { name: 'Frost Crystal',  deep: '#1B3550', mid: '#9FD8FF', light: '#FFFFFF' },
  };

  // ---------- Settings (saved in this browser, edited in the cog menu) ----------
  const DEFAULTS = {
    // light from above (there is no visible water surface: only rays and haze)
    surfaceHeight: 0.1,     // where the rays start (share of the window); fish and bubbles stay below it
    lightX: 0.55,           // where the light is brightest (0 = left edge, 1 = right edge)
    // light rays
    rayCount: 10,
    rayIntensity: 1,
    raySway: 1,             // how fast the rays sway
    rayDepth: 1,            // how deep the rays reach before fading to black
    rayAngle: -14,          // degrees the rays lean (negative = they come from the upper right)
    haze: 0.8,              // soft glowing mist where the rays fall
    // water
    darkness: 1,            // how quickly the deep goes black
    grain: 1,               // fine film grain (hides colour banding)
    // currents (the water version of Night Wind's wind streaks)
    currents: 0,            // how many current streaks (faint; the fish are the main flow)
    currentSpeed: 1,
    currentDir: 0,          // degrees: 0 = flows to the right, 90 = down, 180 = to the left
    swirl: 1,               // how strongly the water curls into eddies
    eddies: 3,
    streakLength: 1,
    curls: false,           // now and then a long curling current sweeps by
    curlShape: 'spiral',    // 'spiral' (sweep + loops coiling after it), 'whirl', 'waves', 'eddies', 'eight', 'straight'
    curlTight: 0.5,         // how tight the loops and bends are
    curlSpin: 'mixed',      // which way the loops turn: 'mixed' (both ways), 'cw', 'ccw'
    curlCount: 2,           // how many curling currents at once
    curlSmooth: 0.7,        // how round and gentle the loops are (0 = teardrop loops, 1 = round and soft)
    curlFish: true,         // small fish ride the curling currents (with fish traces)
    // traces: what swims or drifts through the water (like the wind streaks of the wind scripts)
    traceType: 'plankton',     // 'flow' (schools streaming with the currents + vortex), 'fish' (schools + big fish), 'school', 'bigfish', 'bubbles', 'plankton', 'jellyfish', 'off'
    traceAmount: 0.5,
    traceSpeed: 1,
    traceSize: 1,
    traceTrail: 1,          // length of the soft traces they leave
    fishColor: '#5F7EA3',
    vortex: 1,              // fish flow: strength of the slowly turning fish vortex, 0 = none
    vortexX: 0.8,           // where the vortex turns (0 = left edge, 1 = right edge)
    // particles
    particles: 0.7,          // amount of floating specks
    particleSize: 1,
    drift: 1,               // how fast the water drifts
    // like effect
    likeEffect: false,      // bubbles rise from where you clicked
    bubbles: 1,             // amount of bubbles per like
    likeReact: true,        // a like makes the swirls (fish vortex, currents) speed up and glow for a while
    reactSpeed: 0.5,        // how much faster at the peak (1.5 = +150%)
    reactGlow: 1,           // how much brighter at the peak
    reactTime: 4,           // seconds until it has eased back to normal
    likeFish: false,        // a fish darts out of the like and swims away from it
    likeFishCount: 1,       // fish per like (1-5)
    likeFishSize: 1.2,
    likeFishSpeed: 1,
    likeFishGlow: 1,        // 0 = a dark fish like the others, higher = lit in the theme's light colour
    // the cave
    caveLight: 1,           // how bright the cavern behind is (lower keeps the page easier to read)
    waterLevel: 0.76,       // where the lake starts (share of the window)
    reflection: 0.6,        // how clearly the cave shows in the lake
    drips: 1,               // water dripping from the stalactites
    overlayCave: 0.6,       // (photo sites, drawn over the page) how much of the rock shows
    // the gems
    gems: 1,                // how many gems are set in the rock
    gemSize: 1,
    gemGlow: 1,
    gemSparkle: 1,          // how often a gem in the wall catches the light
    gemSet: 'jewels',       // 'jewels', 'theme', 'sapphire', 'amethyst', 'emerald', 'ruby', 'topaz', 'diamond' or 'custom'
    gemColA: '#ff508c',     // custom gem colours (gemSet 'custom')
    gemColB: '#46c8ff',
    gemColC: '#ffc850',
    gemVary: 1,             // how much the gem sizes vary
    gemCluster: 0.3,        // 0 = spread out, more = gems grow in clusters and veins of one colour
    gemShine: 1,            // how bright the facets are
    gemPulse: 0.5,          // the gems in the wall slowly breathe their glow
    gemFallSpeed: 1,        // how fast a liked gem falls
    gemCut: 'mixed',        // 'mixed' or one cut
    shimmer: true,          // water light thrown up from the lake onto the rock walls (1.24.0)
    shimmerStrength: 0.6,
    shimmerSpeed: 1,
    shimmerSize: 1,         // size of the light net
    shimmerWidth: 1,        // thickness of its lines
    shimmerReach: 0.6,      // how far up the walls it climbs (share of the cave height)
    shimmerColor: 'theme',  // 'theme', 'white', 'gems' or 'custom'
    shimmerCol: '#9fe8ff',
    shimmerLike: true,      // a like stirs the lake: the light brightens and quickens for a moment
    ceilShape: 'domes',     // the ceiling's outline: 'domes' (user's pick, 1.23.0), 'vault', 'rugged' or 'ledges'
    likeGem: true,          // a like knocks a gem out of the wall into the lake
    gemsPerLike: 1,
    postDim: 0.3,           // dark veil behind the posts so text stays readable over the light
    // performance
    sharpness: 0.5,         // resolution of the water picture (lower = lighter on the GPU)
    fps: 30,
    menuAnim: 'cascade',    // settings menu opening: 'cascade', 'smooth' or 'off'
    preset: 'bluecave',
    colors: { deep: '#0B3A5C', mid: '#5AB9EB', light: '#C8F0FF' },
    ...SITE_DEFAULTS,
  };
  const SETTINGS_KEY = 'pc.settings.v1';
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const num01 = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const ENUMS = { menuAnim: ['cascade', 'smooth', 'off'], traceType: ['flow', 'fish', 'school', 'bigfish', 'bubbles', 'plankton', 'jellyfish', 'off'],
    curlShape: ['spiral', 'whirl', 'waves', 'eddies', 'eight', 'straight'], curlSpin: ['mixed', 'cw', 'ccw'],
    gemSet: ['jewels', 'theme', 'sapphire', 'amethyst', 'emerald', 'ruby', 'topaz', 'diamond', 'custom'],
    ceilShape: ['vault', 'rugged', 'ledges', 'domes'],
    shimmerColor: ['theme', 'white', 'gems', 'custom'],
    gemCut: ['mixed', 'round', 'oval', 'emerald', 'princess', 'cushion', 'pear', 'marquise', 'heart', 'trillion', 'hexagon', 'brilliant', 'raw'], ...SITE_ENUMS };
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
    let v = document.getElementById('pc-vars');
    if (!v) {
      v = document.createElement('style');
      v.id = 'pc-vars';
      (document.head || document.documentElement).appendChild(v);
    }
    v.textContent = ':root{--pc-deep:' + DEEP + ';--pc-mid:' + MID + ';--pc-light:' + LIGHT + ';--pc-bg:' + BG + ';}';
    if (onPalette) onPalette();
  }

  if (document.getElementById('pc-water')) return;
  setPalette();

  // <site:styles>
  // </site:styles>

  const baseCss = document.createElement('style');
  baseCss.textContent = `
    #pc-cave, #pc-water, #pc-specks {
      position: fixed; inset: 0; width: 100vw; height: 100vh;
      z-index: ${Z_SKY}; pointer-events: none;
    }
    #pc-water { background: transparent; mix-blend-mode: screen; }
    #pc-shine { position: fixed; inset: 0; width: 100vw; height: 100vh; z-index: ${Z_SKY}; pointer-events: none; mix-blend-mode: screen; filter: blur(1.2px); }
    html.pc-off #pc-shine { display: none !important; }
    #pc-cave { background: var(--pc-bg); opacity: 0; transition: opacity .8s ease; }
    #pc-cave.pc-ready { opacity: 1; }
    ${OVERLAY ? '#pc-cave, #pc-water { display: none !important; } #pc-specks { mix-blend-mode: screen; }' : ''}
    html.pc-off #pc-cave, html.pc-off #pc-water, html.pc-off #pc-specks { display: none !important; }
  `;
  document.head.appendChild(baseCss);

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2;
  let w = 0, h = 0;
  const mouse = { x: -1, y: -1, downX: -1, downY: -1, downT: 0 };

  // ======================================================================
  // The water: one WebGL picture (blue haze, light rays, grain), drawn at reduced resolution
  // and stretched by the browser, so it stays light on the GPU and on memory.
  // ======================================================================
  const canvas = document.createElement('canvas');
  canvas.id = 'pc-water';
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
      vec3 col = uMid * 0.05 * fall * broad;   // only light: the cave below shows through ("screen")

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
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('[Gem cave]', gl.getShaderInfoLog(s)); return null; }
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
  specksCv.id = 'pc-specks';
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
      if (caveReady) { sctx.globalAlpha = num01(+cfg.overlayCave, 0, 1); sctx.drawImage(caveCv, 0, 0, w, h); if (cfg.shimmer && shMask) { sctx.globalCompositeOperation = 'lighter'; sctx.drawImage(shineCv, 0, 0, w, h); sctx.globalCompositeOperation = 'source-over'; } sctx.globalAlpha = 1; }
      sctx.globalCompositeOperation = 'lighter';
      sctx.drawImage(canvas, 0, 0, w, h);
      sctx.globalCompositeOperation = 'source-over';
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
    drawGems(dt, time);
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
    const m = Math.min(w, h);
    vortex.R = m * 0.2 * (0.6 + 0.4 * cfg.vortex);
    vortex.x = (cfg.vortexX + 0.06 * Math.sin(time * 0.031)) * w;
    vortex.y = (0.55 + 0.08 * Math.sin(time * 0.023 + 1.3)) * h;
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

  // ======================================================================
  // The gem cave: rock walls and a ceiling of stalactites around a lit cavern, a still lake for a floor
  // and gems set in the rock. Painted on its own canvas (#pc-cave) whenever the size or the colours change,
  // a few rows at a time so the page never stalls; the light rays above are screened over it.
  // A like knocks a gem out of the wall: it shakes loose, falls, splashes into the lake and sinks to the bed.
  // ======================================================================
  const caveCv = document.createElement('canvas');
  caveCv.id = 'pc-cave';
  canvas.before(caveCv);
  const cctx = caveCv.getContext('2d');
  const rockCv = document.createElement('canvas');          // the cave without its gems (gems are baked on top)
  const rctx = rockCv.getContext('2d');

  const GEM_SETS = {
    jewels: [[255, 80, 140], [180, 120, 255], [70, 200, 255], [80, 240, 160], [255, 200, 80], [255, 110, 80]],
    sapphire: [[60, 120, 255], [90, 160, 255], [40, 90, 220], [130, 190, 255]],
    amethyst: [[170, 110, 255], [200, 140, 255], [140, 80, 220], [220, 170, 255]],
    emerald: [[60, 220, 140], [90, 240, 170], [40, 180, 110], [140, 255, 200]],
    ruby: [[255, 60, 110], [255, 90, 130], [220, 40, 80], [255, 140, 170]],
    topaz: [[255, 190, 70], [255, 160, 60], [255, 215, 120], [240, 140, 50]],
    diamond: [[220, 240, 255], [240, 250, 255], [200, 225, 255], [255, 255, 255]],
  };
  const hexOr = (v, d) => (/^#[0-9a-f]{6}$/i.test(v) ? hexArr(v) : d);
  const gemCols = () => (cfg.gemSet === 'custom'
    ? [hexOr(cfg.gemColA, [255, 80, 140]), hexOr(cfg.gemColB, [70, 200, 255]), hexOr(cfg.gemColC, [255, 200, 80])]
    : cfg.gemSet === 'theme'
    ? [MID_A, LIGHT_A, mixArr(MID_A, LIGHT_A, 0.5), mixArr(MID_A, [255, 255, 255], 0.35)]
    : GEM_SETS[cfg.gemSet] || GEM_SETS.jewels);
  const gemCol = (g) => { const c = gemCols(); return c[g.ci % c.length]; };
  const rgbK = (c, k, a) => 'rgba(' + Math.min(255, Math.round(c[0] * k)) + ', ' + Math.min(255, Math.round(c[1] * k)) + ', '
    + Math.min(255, Math.round(c[2] * k)) + ', ' + (+a).toFixed(3) + ')';

  // ---- gem cuts, seen face-on: outline + table, facets between them shaded by the light ----
  const ring = (n, fx, fy) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU - Math.PI / 2; return [Math.cos(a) * fx, Math.sin(a) * fy]; });
  const CUTS = {
    round: ring(16, 1, 1),
    oval: ring(16, 0.75, 1),
    emerald: [[-0.38, -1], [0.38, -1], [0.62, -0.76], [0.62, 0.76], [0.38, 1], [-0.38, 1], [-0.62, 0.76], [-0.62, -0.76]],
    princess: [[-0.8, -0.8], [0, -0.84], [0.8, -0.8], [0.84, 0], [0.8, 0.8], [0, 0.84], [-0.8, 0.8], [-0.84, 0]],
    cushion: ring(12, 0.9, 0.9).map(([a, b]) => [Math.sign(a) * Math.pow(Math.abs(a), 0.7) * 0.85, Math.sign(b) * Math.pow(Math.abs(b), 0.7) * 0.85]),
    pear: (() => { const p = [[0, -1.15]]; for (let i = 0; i <= 12; i++) { const a = -0.45 + i / 12 * (Math.PI + 0.9); p.push([Math.cos(a) * 0.72, 0.25 + Math.sin(a) * 0.72]); } return p; })(),
    marquise: (() => { const p = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, y = -Math.cos(a); p.push([Math.sign(Math.sin(a)) * 0.6 * Math.pow(1 - y * y, 0.85), y]); } return p; })(),
    heart: (() => { const p = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; p.push([Math.pow(Math.sin(a), 3), -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]); } return p; })(),
    trillion: [[0, -1], [0.25, -0.55], [0.95, 0.6], [0.5, 0.7], [-0.5, 0.7], [-0.95, 0.6], [-0.25, -0.55]],
    hexagon: ring(6, 1, 1),
  };
  const CUT_NAMES = Object.keys(CUTS).concat(['brilliant', 'raw']);
  const tracePoly = (g, pts) => { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); };
  function sparkle(g, x, y, s, a) {
    if (s < 0.5 || a <= 0) return;
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = 'rgba(255, 255, 255, ' + a.toFixed(3) + ')';
    g.beginPath();
    g.moveTo(x, y - s);
    g.quadraticCurveTo(x, y, x + s, y);
    g.quadraticCurveTo(x, y, x, y + s);
    g.quadraticCurveTo(x, y, x - s, y);
    g.quadraticCurveTo(x, y, x, y - s);
    g.fill();
    g.restore();
  }
  const pulseSprites = new Map();   // one soft glow picture per gem colour, reused every frame
  function pulseSprite(col) {
    const key = col.join(',');
    let c = pulseSprites.get(key);
    if (!c) {
      if (pulseSprites.size > 24) pulseSprites.clear();
      c = document.createElement('canvas'); c.width = c.height = 64;
      const q = c.getContext('2d'), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, rgbK(col, 1, 0.55)); gr.addColorStop(0.35, rgbK(col, 1, 0.18)); gr.addColorStop(1, rgbK(col, 1, 0));
      q.fillStyle = gr; q.fillRect(0, 0, 64, 64);
      pulseSprites.set(key, c);
    }
    return c;
  }
  function glowAt(g, x, y, r, col, a) {
    a *= +cfg.gemGlow;
    if (a <= 0.01) return;
    g.save();
    g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(x, y, 0, x, y, r * 3.2);
    gr.addColorStop(0, rgbK(col, 1, Math.min(1, 0.55 * a)));
    gr.addColorStop(0.35, rgbK(col, 1, Math.min(1, 0.18 * a)));
    gr.addColorStop(1, rgbK(col, 1, 0));
    g.fillStyle = gr;
    g.fillRect(x - r * 3.3, y - r * 3.3, r * 6.6, r * 6.6);
    g.restore();
  }
  function crystal(g, cx, by, cw, ch, col, lean) {
    g.save();
    g.translate(cx, by);
    g.rotate(lean);
    g.fillStyle = rgbK(col, 0.55, 0.95);
    tracePoly(g, [[-cw / 2, 0], [-cw / 2, -ch], [0, -ch - cw * 0.9], [0, 0]]); g.fill();
    g.fillStyle = rgbK(col, 1.05, 0.95);
    tracePoly(g, [[cw / 2, 0], [cw / 2, -ch], [0, -ch - cw * 0.9], [0, 0]]); g.fill();
    g.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -ch - cw * 0.9); g.stroke();
    g.restore();
  }
  // a brilliant seen from the side: crown, table and pavilion
  function brilliant(g, r, col, L) {
    const n = 8, top = [], mid = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU;
      top.push([Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.275 - r * 0.25]);
      mid.push([Math.cos(a) * r, -r * 0.05 + Math.sin(a) * r * 0.08]);
    }
    const tip = [0, r * 1.05];
    for (let i = 0; i < n; i++) {
      const a = mid[i], b = mid[(i + 1) % n];
      g.fillStyle = rgbK(col, (0.45 + 0.55 * Math.abs(Math.sin(i * 1.7 + L))) * 0.9, 1);
      tracePoly(g, [a, b, tip]); g.fill();
    }
    for (let i = 0; i < n; i++) {
      g.fillStyle = rgbK(col, 0.7 + 0.6 * Math.abs(Math.cos(i * 1.3 + L * 1.4)), 1);
      tracePoly(g, [mid[i], mid[(i + 1) % n], top[(i + 1) % n], top[i]]); g.fill();
    }
    g.fillStyle = rgbK(col, 1.5, 0.9);
    tracePoly(g, top); g.fill();
    g.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    g.lineWidth = 0.8;
    g.beginPath();
    top.forEach((p, i) => { g.moveTo(p[0], p[1]); g.lineTo(mid[i][0], mid[i][1]); g.lineTo(tip[0], tip[1]); });
    g.stroke();
  }
  // one gem: g = canvas, r = radius in px, L = light angle (turns the bright facets), al = opacity
  function cutGem(g, cx, cy, r, col, rot, L, al, cut) {
    const sh = +cfg.gemShine;
    if (sh > 0 && sh !== 1) col = col.map((v) => Math.min(255, v * sh));   // Facet shine
    glowAt(g, cx, cy, r, col, al);
    g.save();
    g.translate(cx, cy);
    g.rotate(rot);
    g.globalAlpha = al;
    if (cut === 'brilliant') {
      brilliant(g, r, col, L);
    } else if (cut === 'raw') {
      crystal(g, -r * 0.35, r * 0.7, r * 0.55, r * 0.9, col, -0.35);
      crystal(g, r * 0.3, r * 0.7, r * 0.5, r * 0.7, col, 0.4);
      crystal(g, 0, r * 0.8, r * 0.7, r * 1.1, col, 0);
    } else {
      const o = CUTS[cut] || CUTS.round, tb = o.map(([a, b]) => [a * 0.52, b * 0.52 - 0.04]), n = o.length;
      g.scale(r, r);
      g.fillStyle = rgbK(col, 0.45, 1);
      tracePoly(g, o); g.fill();
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const mx = (o[i][0] + o[j][0]) / 2, my = (o[i][1] + o[j][1]) / 2;
        g.fillStyle = rgbK(col, 0.55 + 0.75 * Math.max(0, Math.cos(Math.atan2(my, mx) - L)), 1);
        tracePoly(g, [o[i], o[j], tb[j], tb[i]]); g.fill();
      }
      const tg = g.createLinearGradient(-0.5, -0.5, 0.5, 0.5);
      tg.addColorStop(0, rgbK(col, 1.7, 1));
      tg.addColorStop(0.5 + 0.3 * Math.sin(L), rgbK(col, 1.1, 1));
      tg.addColorStop(1, rgbK(col, 0.8, 1));
      g.fillStyle = tg;
      tracePoly(g, tb); g.fill();
      for (let i = 0; i < n; i += 2) {
        const j = (i + 1) % n;
        g.fillStyle = rgbK(col, 0.9 + 0.6 * Math.max(0, Math.sin(i + L * 1.3)), 0.55);
        tracePoly(g, [tb[i], tb[j], [0, -0.02]]); g.fill();
      }
      const ig = g.createRadialGradient(-0.15, -0.2, 0, 0, 0, 0.6);
      ig.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
      ig.addColorStop(0.4, rgbK(col, 1.6, 0.25));
      ig.addColorStop(1, rgbK(col, 1, 0));
      g.fillStyle = ig;
      tracePoly(g, tb); g.fill();
      g.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      g.lineWidth = 0.03;
      g.beginPath();
      for (let i = 0; i < n; i++) { g.moveTo(o[i][0], o[i][1]); g.lineTo(tb[i][0], tb[i][1]); }
      g.stroke();
      tracePoly(g, tb); g.stroke();
      g.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      g.lineWidth = 0.04;
      tracePoly(g, o); g.stroke();
    }
    g.restore();
  }

  // ---- noise for the rock ----
  const hsh = (i, j) => { let q = i * 374761393 + j * 668265263; q = Math.imul(q ^ (q >>> 13), 1274126177); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; };
  const vn = (px, py) => {
    const i = Math.floor(px), j = Math.floor(py), fx = px - i, fy = py - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = hsh(i, j), b = hsh(i + 1, j), c = hsh(i, j + 1), d = hsh(i + 1, j + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
  const fbm = (px, py, o) => { let v = 0, amp = 0.5, f = 1; for (let k = 0; k < o; k++) { v += amp * vn(px * f + k * 17.3, py * f - k * 9.1); f *= 2.03; amp *= 0.5; } return v; };
  const ridged = (px, py) => { let v = 0, amp = 0.55, f = 1; for (let k = 0; k < 5; k++) { const n = 1 - Math.abs(vn(px * f + 31 * k, py * f + 7 * k) * 2 - 1); v += amp * n * n; f *= 2.1; amp *= 0.48; } return v; };
  const STAL = Array.from({ length: 26 }, (_, k) => ({ u: hsh(k, 3), wd: 0.006 + hsh(k, 4) * 0.02, len: 0.06 + hsh(k, 5) * 0.22, drip: hsh(k, 6) < 0.6 }));
  const stal = (u) => { let m = 0; for (const s of STAL) { const t2 = 1 - Math.abs(u - s.u) / s.wd; if (t2 > 0) m = Math.max(m, s.len * Math.pow(t2, 1.6)); } return m; };
  // The ceiling's lower edge (share of the height), uneven like real rock; the stalactites hang from it.
  // It drops down at both sides to meet the walls, so the cavern reads as a vault, not a flat lid.
  const LEDGES = Array.from({ length: 7 }, (_, k) => ({ u: 0.08 + 0.84 * (k + 0.2 + 0.6 * hsh(k, 51)) / 7, wd: 0.04 + hsh(k, 52) * 0.07, d: 0.07 + hsh(k, 53) * 0.11 }));
  const ceilEdge = (u) => {
    const kind = cfg.ceilShape, side = Math.pow(Math.abs(u - 0.5) * 2, 2.2);   // 0 in the middle, 1 at the walls
    const lumps = 0.035 * fbm(u * 7, 1.3, 3) + 0.014 * fbm(u * 24, 4.1, 3) + 0.005 * vn(u * 80, 2.2);
    if (kind === 'vault') return 0.03 + 0.22 * side + 0.035 * Math.sin(u * 11 + 1) * (1 - side) + lumps * 1.3;   // a high arch with lumps
    if (kind === 'rugged') return 0.06 + 0.14 * side + 0.16 * Math.max(0, fbm(u * 5, 3.3, 4) - 0.3) + 0.05 * Math.abs(vn(u * 16, 6.6) - 0.5) * 2 + lumps * 1.4;
    if (kind === 'ledges') {                           // heavy masses of rock hanging lower here and there
      let m = 0;
      for (const l of LEDGES) { const x = (u - l.u) / l.wd; if (Math.abs(x) < 1) m = Math.max(m, l.d * Math.pow(1 - x * x, 0.45)); }
      return 0.05 + 0.12 * side + m + lumps;
    }
    // domes (default): a row of bell-shaped pockets between rock ribs
    const p = u * 9 + 0.8 * fbm(u * 3, 5.5, 2), q = p - Math.floor(p);
    return 0.06 + 0.13 * side + 0.12 * Math.pow(Math.abs(q - 0.5) * 2, 2.5) * (0.6 + 0.8 * hsh(Math.floor(p), 61)) + lumps * 0.8;
  };
  const ceilAt = (u) => ceilEdge(u) + stal(u);
  const wallEdge = (u, v) => { const ex = (u - 0.5) / 0.37, ey = (v - 0.47) / 0.5; return ex * ex + ey * ey - (1 + 0.5 * (fbm(u * 3.2, v * 3.2, 4) - 0.5)); };
  const hgt = (u, v) => ridged(u * 7, v * 5) * 0.75 + fbm(u * 22, v * 22, 3) * 0.25;

  // Rock formations further back in the cavern: stalagmites rising from the lake, curtains hanging from the
  // ceiling and two pillars where both have grown together. Two layers: the far one deep in the mist, the
  // nearer one darker with the edges that face the light lit up. The middle is kept open (the page sits there).
  const cones = (n, s0, uAt, wd0, wd1, h0, h1) => Array.from({ length: n }, (_, k) => ({
    u: uAt(hsh(k, s0)), wd: wd0 + hsh(k, s0 + 1) * (wd1 - wd0), ht: h0 + hsh(k, s0 + 2) * (h1 - h0) }));
  const sides = (r) => (r < 0.5 ? 0.1 + r * 0.52 : 0.64 + (r - 0.5) * 0.52);
  const BACK = {
    farUp: cones(34, 11, (r) => r, 0.01, 0.04, 0.03, 0.24),
    farDn: cones(26, 21, (r) => r, 0.008, 0.03, 0.08, 0.3),
    midUp: cones(9, 31, sides, 0.025, 0.07, 0.1, 0.36),
    midDn: cones(7, 41, sides, 0.018, 0.05, 0.08, 0.26),
  };
  // two columns where a stalactite and a stalagmite met: wide at both ends, narrow in the middle
  const PILLARS = [{ u: 0.235, wd: 0.055, waist: 0.6 }, { u: 0.8, wd: 0.065, waist: 0.52 }];
  // height of a layer per column (share of the cavern), with a low rubble mound along the water for the up layers
  function profile(list, SW, mound, s) {
    const P = new Float32Array(SW);
    for (let i = 0; i < SW; i++) {
      const u = i / SW;
      let m = mound ? mound * (0.3 + fbm(u * 7 + s, 2.7 + s, 3)) : 0;
      for (const c of list) { const t = 1 - Math.abs(u - c.u) / c.wd; if (t > 0) m = Math.max(m, c.ht * (0.5 * t * t * t + 0.5 * Math.pow(t, 0.75))); }
      P[i] = m;
    }
    return P;
  }
  const slope = (P, i) => P[Math.min(P.length - 1, i + 1)] - P[Math.max(0, i - 1)];

  // The rock's light terms per pixel don't depend on the colours: worked out once per size (in slices) and kept.
  let field = null, caveJob = 0, caveTimer = 0, caveReady = false;
  let WATER = 0, tips = [], wallGems = [], restGems = [], fallGems = [], ripples = [], chips = [], drops = [], twinkles = [];
  function buildField(SW, SH, LX, job, done) {
    const n = SW * SH, F = { SW, SH, LX, CS: cfg.ceilShape, A: new Float32Array(n), S: new Float32Array(n), RD: new Float32Array(n),
      SP: new Float32Array(n), PU: new Float32Array(n), CR: new Float32Array(n), DK: new Float32Array(n),
      FS: new Float32Array(n), N: new Float32Array(n) };
    let j = 0;
    const step = () => {
      if (job !== caveJob) return;                         // a newer paint took over
      const until = performance.now() + 10;
      for (; j < SH && performance.now() < until; j++) {
        const v = j / SH;
        for (let i = 0; i < SW; i++) {
          const u = i / SW, k = j * SW + i;
          F.N[k] = fbm(u * 11, v * 11, 3);                   // texture for the formations further back
          const inside = Math.max(wallEdge(u, v) * 2.2, (ceilAt(u) - v) * 14);
          if (inside < -0.06) continue;                    // open cavern: A stays 0
          const e = 0.0025, h0 = hgt(u, v), hx = hgt(u + e, v) - h0, hy = hgt(u, v + e) - h0;
          let nx = -hx / e * 0.045, ny = -hy / e * 0.045, nz = 1;
          const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
          let lx = LX - u, ly = 0.42 - v, lz = 0.35;
          const ll = Math.hypot(lx, ly, lz); lx /= ll; ly /= ll; lz /= ll;
          const dif = Math.max(0, nx * lx + ny * ly + nz * lz);
          const rim = Math.exp(-Math.max(0, inside) * 9) * (0.35 + 0.9 * fbm(u * 9, v * 9, 3));
          F.A[k] = Math.min(1, (inside + 0.06) / 0.06);
          F.S[k] = dif * (0.35 + 0.65 * h0);
          F.RD[k] = rim * dif;
          F.SP[k] = Math.pow(dif, 18) * rim;
          F.PU[k] = Math.max(0, v - 0.55) * Math.max(0, Math.abs(u - 0.5) - 0.25) * 6;
          F.CR[k] = fbm(u * 14 + 5, v * 14, 3);
          F.DK[k] = Math.min(1, Math.max(0, inside) * 0.7);
          F.FS[k] = fbm(u * 46, v * 3.5, 3);                 // flowstone: streaks running down the walls
        }
      }
      if (j < SH) setTimeout(step, 0); else done(F);
    };
    step();
  }
  // Fixed bars of the site over the cave (a player bar at the bottom): the lake stays above them.
  let chromeBottom = 0;
  function measureChrome() {
    let b = 0;
    if (CHROME_BOTTOM) {
      for (const el of document.querySelectorAll(CHROME_BOTTOM)) {
        const r = el.getBoundingClientRect();
        if (r.width > w * 0.5 && r.height > 20 && r.height < h * 0.3 && r.bottom >= h - 4) b = Math.max(b, h - r.top);
      }
    }
    return Math.round(b);
  }
  if (CHROME_BOTTOM) {
    setInterval(() => {
      if (document.hidden || off || !caveReady) return;
      if (Math.abs(measureChrome() - chromeBottom) > 8) queueCave(true);
    }, 2500);
  }
  let rockLum = null, rockSW = 1, rockSH = 1;
  // paint the cave in the current colours from the light terms (fast; the slow part is buildField)
  function composeRock(F) {
    const W = w, H = h, D = DEEP_A, M = MID_A, L = LIGHT_A, k = Math.max(0, +cfg.caveLight), LX = F.LX, SW = F.SW, SH = F.SH;
    const DM = mixArr(D, M, 0.5), ML = mixArr(M, L, 0.5), COLS = gemCols(), AC = COLS[1 % COLS.length], DM3 = mixArr(D, M, 0.3);
    chromeBottom = measureChrome();
    WATER = Math.round((H - chromeBottom) * num01(+cfg.waterLevel || 0.76, 0.5, 0.97));
    const wl = WATER / H, lit = 0.55 + 0.45 * k;
    const fUp = profile(BACK.farUp, SW, 0.05, 1), fDn = profile(BACK.farDn, SW, 0.03, 2);
    const mUp = profile(BACK.midUp, SW, 0.03, 3), mDn = profile(BACK.midDn, SW, 0, 4);
    const STREAK = Float32Array.from({ length: SW }, (_, i) => 0.7 + 0.6 * fbm(i / SW * 90, 0.5, 2));   // grooves down the formations
    const RUF = Float32Array.from({ length: SW }, (_, i) => (vn(i / SW * 140, 4.2) - 0.5) * 0.006);         // and a crumbly outline
    rockCv.width = W; rockCv.height = H;
    const p = rctx;
    const rc = document.createElement('canvas');
    rc.width = SW; rc.height = SH;
    const rx = rc.getContext('2d'), img = rx.createImageData(SW, SH), Dt = img.data;
    const fog = [0, 0, 0], col = [0, 0, 0];
    for (let j = 0; j < SH; j++) {
      const v0 = j / SH, under = v0 > wl, v = under ? 2 * wl - v0 : v0;   // under the water: the mirrored mist only
      const mist = Math.exp(-Math.max(0, wl - v) / 0.05);
      for (let i = 0; i < SW; i++) {
        const u = i / SW, q = (j * SW + i) * 4, kk = j * SW + i, N = F.N[kk], streak = STREAK[i];
        // the cavern air: dark, lifted where the light falls, misty above the water, a shaft from the ceiling
        const gx = (u - LX) / 0.34, gy = (v - 0.34) / 0.36, gl = Math.exp(-(gx * gx + gy * gy));
        const sx = (u - LX) / 0.035, sky = Math.exp(-sx * sx - v / 0.07) * k;
        for (let c = 0; c < 3; c++) {
          fog[c] = D[c] * 0.2 + 3 + DM[c] * 0.45 * gl * k + ML[c] * 0.12 * gl * gl * k
            + ML[c] * 0.11 * mist * k * (0.35 + 0.65 * gl) + L[c] * 0.3 * sky;
          col[c] = fog[c];
        }
        if (!under) {
          const ru = (N - 0.5) * 0.03 + RUF[i];            // rough edges
          const towards = LX > u ? 1 : -1, pxv = 1.2 / SH, pxu = 1.2 / SW;
          // far layer (cov = how much of this pixel it covers, so the edges stay smooth)
          const fu = wl - v - fUp[i] * wl + ru, fd = fDn[i] * wl - v + ru;
          const fcu = Math.min(1, Math.max(0, 0.5 - fu / pxv)), fcd = Math.min(1, Math.max(0, 0.5 + fd / pxv));
          if (fcu > 0 || fcd > 0) {
            const up = fcu >= fcd, cov = Math.max(fcu, fcd), ld = Math.max(0, -(up ? slope(fUp, i) : slope(fDn, i)) * towards * SW * 0.08);
            const rim = up ? 0.7 * Math.exp(Math.min(0, fu) / 0.01) + 0.4 * Math.exp(Math.min(0, fu) / 0.05) : 0.4 * Math.exp(-Math.max(0, fd) / 0.04);
            const sh = (0.35 + 0.55 * Math.min(1, ld) * lit + 0.6 * rim * lit + 0.35 * (N - 0.5)) * streak;
            const f = Math.min(0.9, 0.5 + 0.35 * mist);
            for (let c = 0; c < 3; c++) col[c] += ((D[c] * 0.3 + DM3[c] * 0.6 * sh) * (1 - f) + fog[c] * f - col[c]) * cov;
          }
          // nearer layer
          const mu = wl - v - mUp[i] * wl + ru, md = mDn[i] * wl - v + ru;
          const mcu = Math.min(1, Math.max(0, 0.5 - mu / pxv)), mcd = Math.min(1, Math.max(0, 0.5 + md / pxv));
          if (mcu > 0 || mcd > 0) {
            const up = mcu >= mcd, cov = Math.max(mcu, mcd), ld = Math.max(0, -(up ? slope(mUp, i) : slope(mDn, i)) * towards * SW * 0.06);
            const rim = up ? Math.exp(Math.min(0, mu) / 0.007) + 0.45 * Math.exp(Math.min(0, mu) / 0.06)
              : Math.exp(-Math.max(0, md) / 0.007) + 0.3 * Math.exp(-Math.max(0, md) / 0.05);
            const sh = (0.2 + 0.7 * Math.min(1, ld) * lit * (0.4 + 0.6 * gl) + 0.45 * rim * lit + 0.45 * (N - 0.5)) * streak;
            const f = 0.22 + 0.45 * mist;
            for (let c = 0; c < 3; c++) col[c] += ((D[c] * 0.25 + DM3[c] * 0.7 * sh + M[c] * 0.12 * rim * gl * k) * (1 - f) + fog[c] * f - col[c]) * cov;
          }
          // the two columns
          for (const c of PILLARS) {
            const t = (v - c.waist) / (v < c.waist ? c.waist : 1 - c.waist), hw = c.wd * (0.16 + 0.84 * Math.pow(Math.abs(t), 1.5));
            const x = (u - c.u) / hw + (N - 0.5) * 0.5 + RUF[i] * 8;
            const cov = Math.min(1, Math.max(0, (1 - Math.abs(x)) * hw / pxu + 0.5));
            if (cov <= 0) continue;
            const side = x * (LX > c.u ? 1 : -1);              // 1 = the side facing the light
            const sh = (0.18 + 0.55 * Math.max(0, side) * lit * (0.5 + 0.5 * gl) + 0.6 * Math.exp((Math.min(1, side) - 1) / 0.1) * lit + 0.4 * (N - 0.5)) * streak;
            const f = 0.18 + 0.4 * mist;
            for (let c2 = 0; c2 < 3; c2++) col[c2] += ((D[c2] * 0.25 + DM3[c2] * 0.75 * sh) * (1 - f) + fog[c2] * f - col[c2]) * cov;
          }
        }
        // the rock walls and ceiling in front
        const a = under ? 0 : F.A[kk];
        if (a) {
          const s = F.S[kk] * lit, rd = F.RD[kk] * lit, sp = F.SP[kk] * lit, pu = F.PU[kk], cr = F.CR[kk], dk = F.DK[kk], fs = 0.7 + 0.6 * F.FS[kk];
          for (let c = 0; c < 3; c++) {
            const r = (D[c] * 0.3 + 4 + DM3[c] * 1.15 * s * fs + M[c] * 0.6 * rd + L[c] * 0.7 * sp + AC[c] * 0.18 * pu + DM[c] * 0.2 * cr) * (1 - dk * 0.35)
              + L[c] * 0.22 * sky * (0.5 + N);
            col[c] = col[c] * (1 - a) + r * a;
          }
        }
        const dz = Math.random() * 2 - 1;                  // a little noise so the dark gradients don't band
        Dt[q] = col[0] + dz; Dt[q + 1] = col[1] + dz; Dt[q + 2] = col[2] + dz;
        Dt[q + 3] = a > 0.98 ? 255 : 254;                  // 254 marks everything but solid rock (placeGems reads it)
      }
    }
    rx.putImageData(img, 0, 0);
    rockLum = Dt; rockSW = SW; rockSH = SH;
    shineMask();
    p.imageSmoothingQuality = 'high';
    p.drawImage(rc, 0, 0, W, H);
    // drops of light on the stalactite tips
    tips = [];
    p.globalCompositeOperation = 'lighter';
    for (const s of STAL) {
      const tx = s.u * W, ty = ceilAt(s.u) * H;
      if (!s.drip || ty > H * 0.5) continue;
      tips.push({ x: tx, y: ty - 4 });
      const g2 = p.createRadialGradient(tx, ty - 6, 0, tx, ty - 6, 10);
      g2.addColorStop(0, rgbK(L, 0.9, 0.55 * Math.min(1.5, k))); g2.addColorStop(1, rgbK(L, 0.9, 0));
      p.fillStyle = g2; p.fillRect(tx - 10, ty - 16, 20, 20);
    }
    p.globalCompositeOperation = 'source-over';
    // the gems' own colours glowing low on both walls
    let gr = p.createRadialGradient(W * 0.04, H * 0.7, 0, W * 0.04, H * 0.7, 200);
    gr.addColorStop(0, rgbK(COLS[1 % COLS.length], 0.75, 0.3 * k)); gr.addColorStop(1, rgbK(COLS[1 % COLS.length], 0.75, 0));
    p.fillStyle = gr; p.fillRect(0, 0, W, H);
    gr = p.createRadialGradient(W * 0.96, H * 0.62, 0, W * 0.96, H * 0.62, 220);
    gr.addColorStop(0, rgbK(COLS[0], 0.75, 0.22 * k)); gr.addColorStop(1, rgbK(COLS[0], 0.75, 0));
    p.fillStyle = gr; p.fillRect(0, 0, W, H);
    // the floor is a still lake: the cave mirrored in it, gently rippled and darker with depth
    const deep = H - WATER;
    if (deep > 0) {
      // (copied out first: drawing a canvas into itself row by row is slow)
      const RH = Math.min(deep, WATER), src = document.createElement('canvas');
      src.width = W; src.height = RH;
      src.getContext('2d').drawImage(rockCv, 0, WATER - RH, W, RH, 0, 0, W, RH);
      p.globalAlpha = num01(+cfg.reflection, 0, 1);
      for (let y = WATER; y < H; y += 2) {
        const d = y - WATER, sy = RH - d - 2;
        if (sy < 0) break;
        const off = Math.sin(d * 0.33 + 1.7) * Math.min(5, 0.6 + d * 0.035) + Math.sin(d * 0.09) * Math.min(3, d * 0.02);
        p.drawImage(src, 0, sy, W, 2, off - 6, y, W + 12, 2);
      }
      p.globalAlpha = 1;
      src.width = src.height = 0;
      gr = p.createLinearGradient(0, WATER, 0, H);
      gr.addColorStop(0, rgbK(mixArr(D, M, 0.25), 0.9, 0.1)); gr.addColorStop(0.45, rgbK(D, 0.3, 0.45)); gr.addColorStop(1, rgbK(D, 0.12, 0.9));
      p.fillStyle = gr; p.fillRect(0, WATER, W, deep);
      // where the lake meets the rock: a soft sheen, only bright under the light
      p.save();
      p.translate(W * LX, WATER);
      p.scale(1, 0.045);
      gr = p.createRadialGradient(0, 0, 0, 0, 0, W * 0.42);
      gr.addColorStop(0, rgbK(ML, 1, 0.3 * Math.min(1.5, k))); gr.addColorStop(0.4, rgbK(ML, 1, 0.1 * Math.min(1.5, k))); gr.addColorStop(1, rgbK(ML, 1, 0));
      p.fillStyle = gr; p.fillRect(-W, -W * 0.45, W * 2, W * 0.9);
      p.restore();
      gr = p.createLinearGradient(0, 0, W, 0);
      for (let t = 0; t <= 10; t++) { const x = t / 10, dx = (x - LX) / 0.22; gr.addColorStop(x, rgbK(L, 1, (0.03 + 0.3 * Math.exp(-dx * dx)) * Math.min(1.5, k))); }
      p.fillStyle = gr; p.fillRect(0, WATER - 0.5, W, 1);
    }
  }
  // gems set in the dark rock (same places every time for this window size)
  function placeGems() {
    wallGems = []; restGems = []; fallGems = [];
    if (!rockLum) return;
    let seed = 7;
    const srnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const want = Math.min(260, Math.round(95 * Math.max(0, +cfg.gems) * (w * h) / (1280 * 720)));
    const sz = Math.max(0.3, +cfg.gemSize || 1), gap = 14 * sz;
    for (let tries = 0; wallGems.length < want && tries < want * 220; tries++) {
      let gx = srnd() * w, gy = 8 + srnd() * (WATER - 22), par = null;
      const cl = Math.max(0, +cfg.gemCluster || 0);
      if (cl > 0 && wallGems.length && srnd() < Math.min(0.92, cl * 0.75)) {   // grow next to a gem already there
        par = wallGems[Math.floor(srnd() * wallGems.length)];
        gx = par.x + (srnd() - 0.5) * gap * 4.5; gy = par.y + (srnd() - 0.5) * gap * 3;
        if (gy < 8 || gy > WATER - 14) continue;
      }
      const ri = Math.floor(gy / h * rockSH) * rockSW + Math.floor(gx / w * rockSW), q = ri * 4;
      if (rockLum[q + 3] !== 255) continue;                // only on the rock, not in the open cavern
      if (rockLum[q] * 0.3 + rockLum[q + 1] * 0.59 + rockLum[q + 2] * 0.11 > 90) continue;   // and not on its lit edges
      const gp = par ? gap * 0.6 : gap;
      if (wallGems.some((g) => Math.abs(g.x - gx) < gp && Math.abs(g.y - gy) < gp)) continue;
      const vary = Math.max(0, +cfg.gemVary), rr = srnd(), cc = Math.floor(srnd() * 6);
      wallGems.push({ x: gx, y: gy, r: Math.max(2, (5.75 + (rr - 0.5) * 4.5 * vary)) * sz, ci: par && srnd() < cl ? par.ci : cc, rot: (srnd() - 0.5) * 1.2, ph: srnd() * 6,
        cut: cfg.gemCut === 'mixed' || !CUT_NAMES.includes(cfg.gemCut) ? CUT_NAMES[Math.floor(srnd() * CUT_NAMES.length)] : cfg.gemCut, gone: false });
    }
  }
  // the cave canvas = rock + gems in the wall (holes where they fell) + the gems lying on the lake bed
  function bakeGems() {
    if (!caveReady) return;
    caveCv.width = w; caveCv.height = h;
    cctx.drawImage(rockCv, 0, 0);
    for (const g of wallGems) {
      cctx.fillStyle = 'rgba(2, 8, 16, ' + (g.gone ? 0.6 : 0.55) + ')';
      cctx.beginPath();
      if (g.gone) cctx.ellipse(g.x, g.y, g.r * 0.9, g.r * 0.6, g.rot, 0, TAU);
      else cctx.ellipse(g.x, g.y + 2, g.r * 1.2, g.r * 0.9, g.rot, 0, TAU);
      cctx.fill();
      if (!g.gone) cutGem(cctx, g.x, g.y, g.r, gemCol(g), g.rot, g.ph, 0.95, g.cut);
    }
    for (const g of restGems) cutGem(cctx, g.x, g.y, g.r, gemCol(g), g.rot, g.x * 0.01, 0.5, g.cut);
    if (WATER < h) {                                       // the lake water over the sunk gems
      const gr = cctx.createLinearGradient(0, WATER, 0, h);
      gr.addColorStop(0, rgbK(DEEP_A, 0.3, 0)); gr.addColorStop(1, rgbK(DEEP_A, 0.12, 0.35));
      cctx.fillStyle = gr; cctx.fillRect(0, WATER, w, h - WATER);
    }
  }
  // paint again: keep the light terms when only the colours changed
  function paintCave(regem) {
    const job = ++caveJob;
    const rq = Math.min(0.5, 720 / Math.max(1, w));
    const SW = Math.max(16, Math.round(w * rq)), SH = Math.max(16, Math.round(h * rq)), LX = num01(+cfg.lightX, 0.2, 0.8);
    const finish = (F) => {
      if (job !== caveJob) return;
      field = F;
      composeRock(F);
      caveReady = true;
      if (regem || !wallGems.length) placeGems();
      bakeGems();
      caveCv.classList.add('pc-ready');
    };
    if (field && field.SW === SW && field.SH === SH && field.LX === LX && field.CS === cfg.ceilShape) finish(field);
    else buildField(SW, SH, LX, job, finish);
  }
  function queueCave(regem) {
    clearTimeout(caveTimer);
    caveTimer = setTimeout(() => paintCave(regem), caveReady ? 120 : 0);
  }
  onPalette = () => queueCave(false);

  // ---- a like: the nearest gems shake loose and fall into the lake ----
  function dropGems(p) {
    let left = wallGems.filter((g) => !g.gone);
    if (!left.length) {                                    // every gem has fallen: the walls fill up again
      wallGems.forEach((g) => { g.gone = false; });
      restGems = [];
      left = wallGems.slice();
    }
    const n = Math.max(1, Math.min(5, Math.round(+cfg.gemsPerLike || 1)));
    for (let i = 0; i < n && left.length; i++) {
      left.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
      const g = left.splice(Math.floor(Math.random() * Math.min(6, left.length)), 1)[0];
      g.gone = true;
      const bed = WATER + (h - WATER) * (0.25 + Math.random() * 0.6);
      if (reduceMotion) {
        restGems.push({ x: g.x, y: bed, r: g.r * 1.4, ci: g.ci, rot: g.rot % 0.6, cut: g.cut });
        continue;
      }
      fallGems.push({ x: g.x, y: g.y, vx: (g.x < w / 2 ? 1 : -1) * (25 + Math.random() * 45), vy: 0, r: g.r * 1.4, ci: g.ci, cut: g.cut,
        rot: g.rot, vr: (Math.random() - 0.5) * 6, shake: 0.55 + i * 0.12, b: 0, sunk: false, bed });
      for (let c = 0; c < 8; c++) chips.push({ x: g.x, y: g.y, vx: (Math.random() - 0.5) * 60, vy: Math.random() * 30, r: 1.5 + Math.random() * 2,
        rot: 0, col: mixArr(DEEP_A, [120, 130, 150], 0.6), life: 1, g: 650 });
    }
    if (restGems.length > 80) restGems.splice(0, restGems.length - 80);
    bakeGems();
  }
  function resetGems() {
    wallGems.forEach((g) => { g.gone = false; });
    restGems = []; fallGems = [];
    bakeGems();
  }

  // ---- what moves in the cave, drawn on the specks canvas every frame ----
  let twinkleDebt = 0, dripDebt = 0;
  function drawGems(dt, time) {
    if (!caveReady) return;
    const g = sctx, k = Math.max(0, +cfg.caveLight), glow = boostGlow();
    // the lake surface shimmers
    if (WATER < h) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 26; i++) {
        const yy = WATER + 6 + i * i * 0.55 * (h - WATER) / 240;
        if (yy > h) break;
        const ww = w * (0.2 + 0.5 * ((i * 37) % 11) / 11);
        g.fillStyle = rgbK(MID_A, 1, (0.05 + 0.03 * Math.sin(time * 1.5 + i)) * Math.min(1.5, k) * glow);
        g.fillRect(w * cfg.lightX - ww / 2 + Math.sin(time * 0.8 + i * 1.7) * 30, yy, ww, 1.2);
      }
      g.restore();
    }
    // gems in the wall breathe their glow slowly (Glow pulse)
    if (+cfg.gemPulse > 0 && +cfg.gemGlow > 0 && wallGems.length) {
      const P = +cfg.gemPulse * +cfg.gemGlow * glow, sp = reduceMotion ? 0.15 : 1;
      g.save();
      g.globalCompositeOperation = 'lighter';
      for (const gm of wallGems) {
        if (gm.gone) continue;
        const q = 0.5 + 0.5 * Math.sin(time * (0.5 + (gm.ph % 1) * 0.6) * sp + gm.ph * 3);
        const a = 0.32 * P * q * q;
        if (a < 0.02) continue;
        g.globalAlpha = Math.min(1, a);
        const R = gm.r * 3.2;
        g.drawImage(pulseSprite(gemCol(gm)), gm.x - R, gm.y - R, R * 2, R * 2);
      }
      g.restore();
    }
    // gems in the wall catch the light now and then
    if (!reduceMotion && wallGems.length) {
      twinkleDebt += dt * 6 * Math.max(0, +cfg.gemSparkle) * glow;
      while (twinkleDebt >= 1) {
        twinkleDebt--;
        const gm = wallGems[Math.floor(Math.random() * wallGems.length)];
        if (!gm.gone && twinkles.length < 40) twinkles.push({ gm, t: 0, life: 0.7 + Math.random() * 0.5 });
      }
    }
    for (let i = twinkles.length - 1; i >= 0; i--) {
      const tw = twinkles[i];
      tw.t += dt;
      if (tw.t >= tw.life || tw.gm.gone) { twinkles.splice(i, 1); continue; }
      const s = Math.sin(Math.PI * tw.t / tw.life);
      glowAt(g, tw.gm.x, tw.gm.y, tw.gm.r, gemCol(tw.gm), 0.6 * s);
      sparkle(g, tw.gm.x - tw.gm.r * 0.3, tw.gm.y - tw.gm.r * 0.4, tw.gm.r * 2.2 * s, 0.95 * s);
    }
    // water dripping from the stalactites
    if (!reduceMotion && tips.length && +cfg.drips > 0) {
      dripDebt += dt * 0.5 * +cfg.drips;
      while (dripDebt >= 1) {
        dripDebt--;
        const tp = tips[Math.floor(Math.random() * tips.length)];
        if (drops.length < 20) drops.push({ x: tp.x, y: tp.y, vy: 0, hang: 0.5 + Math.random() * 0.6 });
      }
    }
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      if (d.hang > 0) {                                   // a drop swells on the tip before it lets go
        d.hang -= dt;
        g.fillStyle = rgbK(LIGHT_A, 1, 0.5);
        g.beginPath(); g.arc(d.x, d.y + 1, 1.2 + (1 - Math.max(0, d.hang)) * 0.8, 0, TAU); g.fill();
        continue;
      }
      d.vy += 900 * dt;
      d.y += d.vy * dt;
      if (d.y >= WATER) {
        drops.splice(i, 1);
        if (WATER < h) {
          ripples.push({ x: d.x, r: 1, life: 0.55, sp: 28 });
          for (let c = 0; c < 3; c++) chips.push({ x: d.x, y: WATER, vx: (Math.random() - 0.5) * 50, vy: -40 - Math.random() * 60, r: 0.9, rot: 0, col: LIGHT_A, life: 0.5, g: 500 });
        }
        continue;
      }
      g.fillStyle = rgbK(LIGHT_A, 1, 0.55);
      g.fillRect(d.x - 0.6, d.y - Math.min(10, d.vy * 0.02), 1.2, Math.min(10, d.vy * 0.02) + 1.5);
    }
    // falling gems
    for (let i = fallGems.length - 1; i >= 0; i--) {
      const f = fallGems[i], col = gemCols()[f.ci % gemCols().length];
      if (f.shake > 0) {
        f.shake -= dt;
        cutGem(g, f.x + (Math.random() - 0.5) * 3, f.y, f.r, col, f.rot, time * 3, 1, f.cut);
        continue;
      }
      const fdt = dt * Math.max(0.2, +cfg.gemFallSpeed || 1);
      f.vy += (f.sunk ? 20 : 650) * fdt;
      if (f.sunk) f.vy = Math.min(f.vy, 30);
      f.x += f.vx * fdt; f.y += f.vy * fdt; f.rot += f.vr * fdt;
      if (!f.sunk && f.y > WATER) {
        f.sunk = true; f.y = WATER; f.vy = 18; f.vx *= 0.2; f.vr *= 0.2;
        ripples.push({ x: f.x, r: 2, life: 1, sp: 48 });
        for (let c = 0; c < 10; c++) chips.push({ x: f.x, y: f.y, vx: (Math.random() - 0.5) * 90, vy: -30 - Math.random() * 90, r: 1.2 + Math.random() * 1.5, rot: 0, col: mixArr(MID_A, LIGHT_A, 0.6), life: 0.8, g: 450 });
      }
      if (f.sunk && f.y >= f.bed) {
        fallGems.splice(i, 1);
        restGems.push({ x: f.x, y: f.bed, r: f.r, ci: f.ci, rot: f.rot % 0.6, cut: f.cut });
        bakeGems();
        continue;
      }
      cutGem(g, f.x, f.y, f.r, col, f.rot, time * 4, f.sunk ? 0.6 : 1, f.cut);
      glowAt(g, f.x, f.y, f.r, col, 0.6);
    }
    // rings on the lake
    for (let i = ripples.length - 1; i >= 0; i--) {
      const q = ripples[i];
      q.r += q.sp * dt; q.life -= dt * 0.36;
      if (q.life <= 0) { ripples.splice(i, 1); continue; }
      g.strokeStyle = rgbK(mixArr(MID_A, LIGHT_A, 0.5), 1, q.life * 0.7);
      g.lineWidth = 1.5;
      for (const m of [1, 0.65, 0.35]) { g.beginPath(); g.ellipse(q.x, WATER + 2, q.r * m, q.r * m * 0.18, 0, 0, TAU); g.stroke(); }
    }
    // chips of stone and splashes
    for (let i = chips.length - 1; i >= 0; i--) {
      const s = chips[i];
      s.vy += s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt * 0.6; s.rot += dt * 6;
      if (s.life <= 0) { chips.splice(i, 1); continue; }
      g.save();
      g.translate(s.x, s.y); g.rotate(s.rot);
      g.globalAlpha = s.life;
      g.fillStyle = rgbK(s.col, 1.2, 1);
      tracePoly(g, [[0, -s.r], [s.r * 0.6, 0], [0, s.r], [-s.r * 0.6, 0]]); g.fill();
      g.restore();
    }
  }

  // ---------- Lake shimmer (1.24.0): moving water light on the rock walls ----------
  // Drawn at 1/3 size, only where the cave is solid rock (rockLum alpha 255), fading up from the lake.
  const shineCv = document.createElement('canvas');
  shineCv.id = 'pc-shine';
  caveCv.after(shineCv);
  const shctx = shineCv.getContext('2d');
  const SHQ = 3;
  let shMask = null, shW = 0, shH = 0, shImg = null, shWater = 0, shT = 0, shKick = 0, shAcc = 0, shDirty = false;
  const shHash = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
  function shineMask() {
    shMask = null;
    if (!rockLum) return;
    shW = Math.max(1, Math.ceil(w / SHQ)); shH = Math.max(1, Math.ceil(h / SHQ));
    shineCv.width = shW; shineCv.height = shH;
    shImg = shctx.createImageData(shW, shH);
    let a = new Float32Array(shW * shH), b = new Float32Array(shW * shH);
    for (let y = 0; y < shH; y++) for (let x = 0; x < shW; x++) {
      const q = (Math.min(rockSH - 1, Math.floor(y / shH * rockSH)) * rockSW + Math.min(rockSW - 1, Math.floor(x / shW * rockSW))) * 4;
      a[y * shW + x] = rockLum[q + 3] === 255 ? Math.min(1, 0.35 + (rockLum[q] * 0.3 + rockLum[q + 1] * 0.59 + rockLum[q + 2] * 0.11) / 70) : 0;
    }
    const r = 3;
    for (let pass = 0; pass < 2; pass++) {                 // soften twice (box blur across, then down) so the edges fade in
      for (let y = 0; y < shH; y++) { let s = 0; const o = y * shW;
        for (let x = -r; x < shW + r; x++) { if (x + r < shW) s += a[o + x + r]; if (x - r - 1 >= 0) s -= a[o + x - r - 1]; if (x >= 0 && x < shW) b[o + x] = s / (2 * r + 1); } }
      for (let x = 0; x < shW; x++) { let s = 0;
        for (let y = -r; y < shH + r; y++) { if (y + r < shH) s += b[(y + r) * shW + x]; if (y - r - 1 >= 0) s -= b[(y - r - 1) * shW + x]; if (y >= 0 && y < shH) a[y * shW + x] = s / (2 * r + 1); } }
    }
    for (let i = 0; i < a.length; i++) a[i] = Math.min(1, Math.max(0, (a[i] - 0.35) / 0.5));
    shMask = a;
    shWater = Math.round(WATER / SHQ);
    shDirty = true;
  }
  function shineColor() {
    const c = cfg.shimmerColor;
    if (c === 'white') return [235, 245, 255];
    if (c === 'custom') return hexOr(cfg.shimmerCol, [159, 232, 255]);
    if (c === 'gems') { const g = gemCols()[0]; return g.map((v) => Math.round(v * 0.7 + 255 * 0.3)); }
    return LIGHT_A.map((v) => Math.round(v * 0.8 + 255 * 0.2));
  }
  let shPts = null, shI0 = 0, shJ0 = 0, shRows = 0;
  function shineCells(i0, i1, j0, j1, t, k) {             // the moving points of one net layer for this frame
    shI0 = i0; shJ0 = j0; shRows = j1 - j0 + 1;
    const n = (i1 - i0 + 1) * shRows * 2;
    if (!shPts || shPts.length < n) shPts = new Float32Array(n * 2);
    let o = 0;
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      shPts[o++] = i + 0.5 + 0.38 * Math.sin(t * (0.6 + shHash(i, j, 1 + k)) + 6.28 * shHash(i, j, 2 + k));
      shPts[o++] = j + 0.5 + 0.38 * Math.cos(t * (0.5 + shHash(i, j, 3 + k)) + 6.28 * shHash(i, j, 4 + k));
    }
  }
  function shineEdge(u, v) {                              // distance between the nearest two points = bright where it is small
    const i = Math.floor(u), j = Math.floor(v); let f1 = 9, f2 = 9;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      const o = ((i + a - shI0) * shRows + (j + b - shJ0)) * 2;
      const dx = shPts[o] - u, dy = shPts[o + 1] - v, dd = dx * dx + dy * dy;
      if (dd < f1) { f2 = f1; f1 = dd; } else if (dd < f2) f2 = dd;
    }
    return Math.sqrt(f2) - Math.sqrt(f1);
  }
  function drawShine(dt) {
    const on = cfg.shimmer && shMask && caveReady && !off;
    shineCv.style.display = on && !OVERLAY ? '' : 'none';
    if (!on) return;
    shKick = Math.max(0, shKick - dt / 2.5);
    shT += dt * 0.5 * Math.max(0, +cfg.shimmerSpeed || 0) * (1 + shKick * 2) * (reduceMotion ? 0.2 : 1);
    shAcc += dt;
    if (shAcc < 1 / 20 && !shDirty) return;              // 20 updates a second is plenty for slow water light
    shAcc = 0; shDirty = false;
    const S = 34 * Math.max(0.3, +cfg.shimmerSize || 1), SX = 1.6, wd = 0.24 * Math.max(0.3, +cfg.shimmerWidth || 1);
    const reach = Math.max(4, num01(+cfg.shimmerReach, 0.1, 1) * shWater), str = 0.5 * Math.max(0, +cfg.shimmerStrength) * (1 + shKick * 1.6);
    const col = shineColor(), D = shImg.data, top = Math.max(0, Math.floor(shWater - reach)), t = shT;
    D.fill(0);
    const maxU = shW / (S * 0.6 * SX) * 1.9 + 9, maxV = shWater / (S * 0.6) * 1.9 + 5;
    for (let layer = 0; layer < 2; layer++) {
      const sc = layer ? 1.9 : 1, lt = layer ? t * 1.3 : t, lw = layer ? wd * 1.2 : wd, gain = layer ? 0.35 : 0.75;
      shineCells(-3, Math.ceil(maxU) + 2, -3, Math.ceil(maxV) + 2, lt, layer * 5);
      for (let y = top; y < shWater; y++) {
        const near = 1 - (shWater - y) / reach, fade = Math.pow(Math.max(0, near), 1.4), sy = S * (0.6 + 0.4 * (1 - near));
        if (fade <= 0.01) continue;
        for (let x = 0; x < shW; x++) {
          const k = y * shW + x, m = shMask[k] * fade;
          if (m < 0.02) continue;
          let u = x / (sy * SX), v = y / sy;
          u += 0.2 * Math.sin(v * 1.7 + t * 0.6); v += 0.2 * Math.sin(u * 1.3 - t * 0.5);
          if (layer) { u = u * sc + 7; v = v * sc + 3; }
          const l = Math.max(0, 1 - shineEdge(u, v) / lw), I = l * l * gain;
          if (I <= 0) continue;
          const o = k * 4, al = Math.min(255, D[o + 3] + I * m * str * 255 * (layer && D[o + 3] ? 1.6 : 1));
          D[o] = col[0]; D[o + 1] = col[1]; D[o + 2] = col[2]; D[o + 3] = al;
        }
      }
    }
    shctx.putImageData(shImg, 0, 0);
  }
  document.addEventListener('ww-like', () => { if (cfg.shimmerLike) shKick = 1; });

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
    if (caveReady && (caveCv.width !== w || caveCv.height !== h)) caveCv.classList.remove('pc-ready');
    queueCave(true);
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
    drawShine(dt);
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

  // ======================================================================
  // Like effect: a few bubbles rise from where you clicked.
  // Likes come from the separate "Activity Tracker" script as the page events "ww-like" / "ww-unlike".
  // ======================================================================
  // where the like happened: the last click if it was recent, else somewhere low in the middle
  function likePoint() {
    const recent = performance.now() - mouse.downT < 3000 && mouse.downX >= 0;
    return recent ? { x: mouse.downX, y: mouse.downY }
      : { x: w * (0.3 + Math.random() * 0.4), y: h * (0.6 + Math.random() * 0.3) };
  }
  function launchBubbles(p) {
    const sx = p.x, sy = p.y;
    if (reduceMotion) return;
    const n = Math.max(1, Math.round((6 + Math.random() * 5) * cfg.bubbles));
    for (let i = 0; i < n; i++) {
      bubbles.push({
        x: sx + (Math.random() - 0.5) * 26, y: sy + (Math.random() - 0.5) * 16,
        r: 1.5 + Math.random() * 4.5, vy: -20 - Math.random() * 40, maxV: 160 + Math.random() * 120,
        wf: 3 + Math.random() * 4, ph: Math.random() * TAU, age: -Math.random() * 0.5,
      });
    }
  }
  // A fish (or a few) darts out of the like and swims away from it, mostly toward the open side of the
  // screen; drawn by drawLikeFish() with the other fish.
  function launchLikeFish(p) {
    if (reduceMotion || !isFinite(p.x) || !isFinite(p.y)) return;
    const n = Math.max(1, Math.min(5, Math.round(+cfg.likeFishCount || 1)));
    const sp = Math.max(0.2, +cfg.likeFishSpeed || 1), sz = Math.max(0.3, +cfg.likeFishSize || 1);
    const side0 = (p.x < w * 0.5 ? 1 : -1) * (Math.random() < 0.2 ? -1 : 1);
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? -side0 : side0;                      // more than one: they scatter both ways
      likeFish.push({
        x: p.x + rnd(-6, 6), y: p.y + rnd(-5, 5), ang: (side > 0 ? 0 : Math.PI) + rnd(-0.45, 0.45),
        age: -i * 0.07, life: rnd(3.4, 4.6), len: 30 * sz * rnd(0.88, 1.12), beat: Math.random() * TAU,
        v0: 40 * sp, peak: rnd(300, 380) * sp, cruise: rnd(95, 130) * sp, burst: 0.22,
        curl: rnd(0.9, 1.8) * (Math.random() < 0.5 ? -1 : 1), curlT: rnd(0.5, 0.8),
        wa: rnd(0.25, 0.45), wf: rnd(0.9, 1.6), wp: Math.random() * TAU, trail: [],
      });
    }
    if (likeFish.length > 30) likeFish.splice(0, likeFish.length - 30);
  }
  document.addEventListener('ww-like', () => {
    const p = likePoint();
    if (cfg.likeEffect) launchBubbles(p);
    if (cfg.likeFish) launchLikeFish(p);
    if (cfg.likeGem) dropGems(p);
    likeReact();                                              // the swirls speed up and glow for a while
  });

  // <site:extras>
  // ---------- Dark Pinterest ----------
  // Pinterest is white, and the water only shows on a dark page. So the whole page is turned
  // dark with a colour flip (invert + hue turn keeps the colours' hue), and pictures, videos and
  // this script's own parts are flipped back so they look normal.
  // The water is drawn with "screen" on a dark page. Under the flipped page the same result comes
  // from flipping it too and drawing it with "multiply".
  const FLIP = 'invert(1) hue-rotate(180deg)';
  const UNFLIP = 'hue-rotate(180deg) invert(1)';
  const darkStyle = document.createElement('style');
  darkStyle.textContent = `
    html.pc-dark { filter: ${FLIP} !important; background: #fff !important; }
    html.pc-dark img, html.pc-dark video, html.pc-dark iframe {
      filter: ${UNFLIP} !important;
    }
    html.pc-dark #pc-cog, html.pc-dark #pc-menu, html.pc-dark #pc-toast {
      filter: ${UNFLIP} !important;
    }
    html.pc-dark #pc-menu img { filter: none !important; }
    html.pc-dark #pc-specks {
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
        if (e.id && (e.id.indexOf('pc-') === 0 || e.id.indexOf('pc-') === 0)) continue;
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
    root.classList.toggle('pc-dark', !off && (mode === 'on' || (mode === 'auto' && autoLight)));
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

  initGL();
  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(draw);

  // Apply every setting that is more than a number read live while drawing
  const dimCss = document.createElement('style');
  document.head.appendChild(dimCss);
  function applyCfg() {
    // a soft dark veil behind the timeline keeps posts easy to read over the light
    dimCss.textContent = DIM_TARGET && cfg.postDim > 0
      ? `${DIM_TARGET} { background-color: rgba(0, 0, 0, ${cfg.postDim}) !important; }` : '';
  }

  // ======================================================================
  // Cog button (top right) + settings menu
  // ======================================================================
  function initSettings() {
    const SVG = 'http://www.w3.org/2000/svg';
    const Z_UI = 2147483000;
    const st = document.createElement('style');
    st.textContent = `
      #pc-cog {
        position: fixed; ${COG_AT === 'bottom' ? 'bottom: 16px; right: 16px;' : 'top: 12px; right: 12px;'} z-index: ${Z_UI}; width: 36px; height: 36px;
        border-radius: 50%; border: 1px solid #2a2a2a; background: rgba(10,10,10,0.85); color: #d0d0d0;
        display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0;
        backdrop-filter: blur(6px); opacity: 0.55; transition: opacity .15s, transform .4s, color .15s;
      }
      #pc-cog:hover, #pc-cog.igm-open { opacity: 1; color: rgb(var(--pc-mid)); transform: rotate(60deg); }
      #pc-menu {
        position: fixed; ${COG_AT === 'bottom' ? 'bottom: 62px; right: 16px;' : 'top: 56px; right: 12px;'} z-index: ${Z_UI}; width: 316px; box-sizing: border-box;
        max-height: calc(100vh - ${COG_AT === 'bottom' ? 140 : 72}px); overflow-y: auto; padding: 0 14px 14px; display: none;
        background: rgba(10,10,10,0.94); border: 1px solid #2a2a2a; border-radius: 14px; color: #fff;
        font: 13px -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        backdrop-filter: blur(8px); scrollbar-width: thin; user-select: none;
      }
      #pc-menu {
        display: block; visibility: hidden; opacity: 0; pointer-events: none;
        transform: translateY(${COG_AT === 'bottom' ? 8 : -8}px) scale(0.94); transform-origin: ${COG_AT === 'bottom' ? 'bottom' : 'top'} right;
        transition: opacity .22s ease, transform .34s cubic-bezier(.2,.9,.25,1.15), visibility 0s linear .34s;
      }
      #pc-menu.igm-show {
        visibility: visible; opacity: 1; pointer-events: auto; transform: none;
        transition: opacity .22s ease, transform .34s cubic-bezier(.2,.9,.25,1.15), visibility 0s;
      }
      #pc-menu.igm-a-cascade.igm-show > * { animation: pc-menu-in .42s cubic-bezier(.2,.8,.3,1) both; animation-delay: calc(var(--i, 0) * 16ms); }
      #pc-menu.igm-a-cascade.igm-show > .igm-title { animation: none; }
      @keyframes pc-menu-in { from { opacity: 0; transform: translateX(14px); } to { opacity: 1; transform: none; } }
      #pc-menu.igm-a-off, #pc-menu.igm-a-off.igm-show { transition: none; transform: none; }
      #pc-menu .igm-title {
        position: sticky; top: 0; margin: 0 -14px; padding: 12px 14px 10px; background: rgba(10,10,10,0.97);
        font-weight: 800; font-size: 14px; border-bottom: 2px solid transparent;
        border-image: linear-gradient(90deg, rgb(var(--pc-deep)), rgb(var(--pc-mid)), rgb(var(--pc-light))) 1;
      }
      #pc-menu .igm-sec {
        margin: 14px 0 4px; font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase;
        color: rgb(var(--pc-mid));
      }
      #pc-menu .igm-row { display: flex; align-items: center; justify-content: space-between; padding: 5px 0; gap: 10px; }
      #pc-menu .igm-lab { color: #c8c8c8; }
      #pc-menu .igm-val { color: #fff; font-weight: 700; font-variant-numeric: tabular-nums; }
      #pc-menu input[type=range] { width: 100%; box-sizing: border-box; padding: 0; border: 0; background: none; margin: 0 0 4px; accent-color: rgb(var(--pc-mid)); }
      #pc-menu select {
        background: #161616; color: #fff; border: 1px solid #333; border-radius: 8px; padding: 4px 6px; font-size: 12px;
      }
      #pc-menu input[type=color] { width: 34px; height: 24px; border: 1px solid #333; border-radius: 6px; padding: 0; background: none; cursor: pointer; }
      #pc-menu .igm-sw {
        width: 38px; height: 22px; border-radius: 11px; border: 0; background: #333; position: relative; cursor: pointer; padding: 0;
        flex: none; transition: background .15s;
      }
      #pc-menu .igm-sw::after {
        content: ''; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%;
        background: #fff; transition: transform .15s;
      }
      #pc-menu .igm-sw.igm-on { background: rgb(var(--pc-mid)); }
      #pc-menu .igm-sw.igm-on::after { transform: translateX(16px); }
      #pc-menu .igm-btns { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
      #pc-menu .igm-btn {
        background: #1a1a1a; color: #e6e6e6; border: 1px solid #333; border-radius: 8px; padding: 6px 10px;
        font-size: 12px; cursor: pointer;
      }
      #pc-menu .igm-btn:hover { border-color: rgb(var(--pc-mid)); color: #fff; }
      #pc-menu .igm-btn.igm-danger:hover { border-color: #ff4d4d; color: #ff8a8a; }
      #pc-menu .igm-note { color: #7a7a7a; font-size: 11px; margin: 2px 0 0; }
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
    cog.id = 'pc-cog';
    cog.type = 'button';
    cog.title = 'Gem cave settings';
    cog.setAttribute('aria-label', 'Gem cave settings');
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
    menu.id = 'pc-menu';
    menu.appendChild(h('div', 'igm-title', '◆ Gem cave settings'));

    // ----- Simple / Advanced (user, Dec 2026) -----
    // Simple shows only the main rows; every hidden setting keeps its value and keeps working (presets and
    // Reset still cover all of them). The choice is shared by every look on this site.
    const MODE_KEY = 'rice.menuMode';
    let menuMode = 'simple';
    try { if (localStorage.getItem(MODE_KEY) === 'advanced') menuMode = 'advanced'; } catch (e) {}
    const SIMPLE = new Set(['caveLight', 'ceilShape', 'shimmer', 'shimmerStrength', 'shimmerSpeed', 'gemSet', 'gemCut', 'gems', 'gemSize', 'gemGlow', 'gemPulse', 'gemCluster', 'rayIntensity', 'traceType', 'postDim', 'panels', 'darkMode', 'likeGem', 'likeReact', 'overlayCave']);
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
    const rescene = () => resize();
    const retrace = () => makeTraces();


    // ----- The cave -----
    const recave = () => queueCave(false);
    const regem = () => queueCave(true);
    section('Cave');
    addSlider('Cavern light', 'caveLight', 0, 2, 0.05, pct, recave);
    addSelect('Ceiling shape', 'ceilShape', [['domes', 'Domed pockets'], ['vault', 'High vault'], ['rugged', 'Rugged rock'], ['ledges', 'Hanging ledges']], regem);
    addSlider('Lake level', 'waterLevel', 0.55, 0.95, 0.01, pct, recave);
    addSlider('Reflection in the lake', 'reflection', 0, 1, 0.05, pct, recave);
    addSlider('Dripping water', 'drips', 0, 3, 0.1, x2, () => {});
    // ----- Lake shimmer -----
    addToggle('Lake shimmer on the walls', 'shimmer', () => { shDirty = true; });
    addSlider('Shimmer strength', 'shimmerStrength', 0, 1.5, 0.05, pct, () => { shDirty = true; });
    addSlider('Shimmer speed', 'shimmerSpeed', 0, 3, 0.05, x2, () => {});
    addSlider('Shimmer size', 'shimmerSize', 0.4, 2.5, 0.05, x2, () => { shDirty = true; });
    addSlider('Shimmer lines', 'shimmerWidth', 0.4, 2, 0.05, x2, () => { shDirty = true; });
    addSlider('How far up the walls', 'shimmerReach', 0.1, 1, 0.05, pct, () => { shDirty = true; });
    addSelect('Shimmer colour', 'shimmerColor', [['theme', 'Theme light'], ['white', 'White'], ['gems', 'Gem colour'], ['custom', 'Custom']], () => { shDirty = true; });
    {
      const r = h('div', 'igm-row');
      r.appendChild(h('span', 'igm-lab', 'Custom shimmer colour'));
      const ci = document.createElement('input');
      ci.type = 'color';
      ci.addEventListener('input', () => { cfg.shimmerCol = ci.value; cfg.shimmerColor = 'custom'; saveCfg(); syncAll(); shDirty = true; });
      syncers.push(() => { ci.value = cfg.shimmerCol; });
      r.appendChild(ci);
      r.dataset.k = 'shimmerCol';
      menu.appendChild(r);
    }
    addToggle('A like stirs the shimmer', 'shimmerLike', () => {});
    if (OVERLAY) addSlider('Rock over the page', 'overlayCave', 0, 1, 0.05, pct, () => {});

    // ----- Gems -----
    section('Gems');
    addSelect('Gem colours', 'gemSet', [['jewels', 'Jewel box (all colours)'], ['theme', 'Theme colours'], ['sapphire', 'Sapphire'], ['amethyst', 'Amethyst'],
      ['emerald', 'Emerald'], ['ruby', 'Ruby'], ['topaz', 'Topaz'], ['diamond', 'Diamond'], ['custom', 'Custom']], recave);
    [['gemColA', 'Gem colour 1'], ['gemColB', 'Gem colour 2'], ['gemColC', 'Gem colour 3']].forEach(([key, label]) => {
      const r = h('div', 'igm-row');
      r.appendChild(h('span', 'igm-lab', label));
      const ci = document.createElement('input');
      ci.type = 'color';
      let tm = 0;
      ci.addEventListener('input', () => { cfg[key] = ci.value; cfg.gemSet = 'custom'; saveCfg(); syncAll(); clearTimeout(tm); tm = setTimeout(recave, 120); });
      syncers.push(() => { ci.value = cfg[key]; });
      r.appendChild(ci);
      r.dataset.k = key;
      menu.appendChild(r);
    });
    addSelect('Gem cut', 'gemCut', [['mixed', 'Mixed cuts'], ['round', 'Round'], ['oval', 'Oval'], ['emerald', 'Emerald cut'], ['princess', 'Princess'],
      ['cushion', 'Cushion'], ['pear', 'Pear'], ['marquise', 'Marquise'], ['heart', 'Heart'], ['trillion', 'Trillion'], ['hexagon', 'Hexagon'],
      ['brilliant', 'Brilliant (side)'], ['raw', 'Raw crystal']], regem);
    addSlider('Gems in the rock', 'gems', 0, 2.5, 0.05, x2, regem);
    addSlider('Gem size', 'gemSize', 0.5, 2.5, 0.05, x2, regem);
    addSlider('Gem glow', 'gemGlow', 0, 2.5, 0.05, pct, recave);
    addSlider('Sparkle', 'gemSparkle', 0, 3, 0.05, x2, () => {});
    addSlider('Glow pulse', 'gemPulse', 0, 2, 0.05, x2, () => {});
    addSlider('Facet shine', 'gemShine', 0.5, 1.6, 0.05, pct, recave);
    addSlider('Size variety', 'gemVary', 0, 1.6, 0.05, x2, regem);
    addSlider('Clusters', 'gemCluster', 0, 1.2, 0.05, pct, regem);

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
    addSelect('Current shape', 'curlShape', [['spiral', 'Spiral'], ['whirl', 'Whirl (winds into an eye)'], ['waves', 'Gentle waves'], ['eddies', 'Swirl eddies'],
      ['eight', 'Figure-eight'], ['straight', 'Straight']], resetCurls);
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
    addSlider('Fish vortex', 'vortex', 0, 2.5, 0.05, x2, () => {});
    addSlider('Vortex position', 'vortexX', 0.05, 0.95, 0.01, pct, () => {});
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

    // ----- Like effect -----
    section('Like effect');
    addToggle('A gem falls into the lake', 'likeGem', () => {});
    addSlider('Gems per like', 'gemsPerLike', 1, 5, 1, int, () => {});
    addSlider('Fall speed', 'gemFallSpeed', 0.3, 2.5, 0.05, x2, () => {});
    addButtons([['Put the gems back', () => resetGems()]]);
    addToggle('Like bubbles', 'likeEffect', () => {});
    addSlider('Bubbles per like', 'bubbles', 0.3, 3, 0.05, x2, () => {});
    let fishPrevT = 0;
    const previewFish = () => {                                 // one preview fish at a time while you drag
      const now = performance.now();
      if (!cfg.likeFish || now - fishPrevT < 700) return;
      fishPrevT = now;
      launchLikeFish({ x: window.innerWidth * 0.45, y: window.innerHeight * 0.55 });   // (h is the element maker here)
    };
    addToggle('A fish swims away from the like', 'likeFish', previewFish);
    addSlider('Fish per like', 'likeFishCount', 1, 5, 1, (v) => String(Math.round(v)), previewFish);
    addSlider('Like fish size', 'likeFishSize', 0.5, 3, 0.05, x2, previewFish);
    addSlider('Like fish speed', 'likeFishSpeed', 0.4, 2.5, 0.05, x2, previewFish);
    addSlider('Like fish glow', 'likeFishGlow', 0, 2, 0.05, pct, previewFish);
    const previewReact = () => { if (cfg.likeReact) likeEnergy = Math.max(likeEnergy, 1); };
    const plus = (v) => '+' + Math.round(v * 100) + '%';
    addToggle('Like reaction (speeds up and glows)', 'likeReact', previewReact);
    addSlider('Speed boost', 'reactSpeed', 0, 4, 0.1, plus, previewReact);
    addSlider('Glow boost', 'reactGlow', 0, 2, 0.1, plus, previewReact);
    addSlider('Reaction time', 'reactTime', 1, 15, 0.5, (v) => (+v).toFixed(1) + ' s', previewReact);
    addButtons([['Preview a like', () => document.dispatchEvent(new Event('ww-like'))]]);
    menu.appendChild(h('div', 'igm-note', 'A like knocks the gem nearest to it out of the rock. Like reaction: the light, sparkles and plankton glow brighter, then ease back. Likes come from the Activity Tracker script. Without it, only "Preview a like" shows the effect.'));

    // ----- Look and speed -----
    section('Look and speed');
    if (DIM_TARGET) addSlider('Dim behind posts', 'postDim', 0, 0.8, 0.05, pct, applyCfg);
    siteMenu(addSelect);
    addSlider('Film grain', 'grain', 0, 3, 0.1, x2, () => {});
    addSlider('Sharpness', 'sharpness', 0.25, 1, 0.05, pct, rescene);
    addSelect('Frame rate', 'fps', [['0', 'Auto (screen rate)'], ['60', '60 fps'], ['30', '30 fps'], ['20', '20 fps'], ['15', '15 fps (lightest)']], () => { cfg.fps = +cfg.fps || 0; saveCfg(); });
    addSelect('Menu opening', 'menuAnim', [['cascade', 'Smooth + cascade'], ['smooth', 'Smooth'], ['off', 'Instant']], menuAnimClass);
    menu.appendChild(h('div', 'igm-note', 'Lower sharpness or frame rate if your computer gets warm.'));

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
      [['deep', 'Water'], ['mid', 'Light rays'], ['light', 'Highlights']].forEach(([key, label]) => {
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
      const LOCAL_KEY = 'gem.presets.v1';
      // settings that make up a look; site-only things like positions stay out
      const SHARE = ['preset', 'colors', 'caveLight', 'ceilShape', 'shimmer', 'shimmerStrength', 'shimmerSpeed', 'shimmerSize', 'shimmerWidth', 'shimmerReach', 'shimmerColor', 'shimmerCol', 'shimmerLike', 'waterLevel', 'reflection', 'drips', 'gems', 'gemSize', 'gemGlow', 'gemSparkle', 'gemSet', 'gemCut', 'gemColA', 'gemColB', 'gemColC', 'gemVary', 'gemCluster', 'gemShine', 'gemPulse', 'gemFallSpeed', 'likeGem', 'gemsPerLike', 'surfaceHeight', 'lightX',
        'currents', 'currentSpeed', 'currentDir', 'swirl', 'eddies', 'streakLength', 'curls', 'curlShape', 'curlTight', 'curlSpin', 'curlCount', 'curlSmooth', 'curlFish', 'rayCount', 'rayIntensity', 'raySway', 'rayDepth', 'rayAngle', 'haze', 'darkness', 'grain',
        'traceType', 'traceAmount', 'traceSpeed', 'traceSize', 'traceTrail', 'fishColor', 'vortex', 'vortexX', 'particles', 'particleSize',
        'drift', 'likeEffect', 'bubbles', 'likeFish', 'likeFishCount', 'likeFishSize', 'likeFishSpeed', 'likeFishGlow', 'likeReact', 'reactSpeed', 'reactGlow', 'reactTime', 'postDim', 'menuAnim'];
      const cleanList = (a) => (Array.isArray(a) ? a.filter((p) => p && typeof p.name === 'string' && p.s && typeof p.s === 'object') : []);
      let saved = [];
      try { saved = cleanList(JSON.parse(localStorage.getItem(LOCAL_KEY))); } catch (e) {}
      let synced = false;      // true once the sync script has answered
      const storeLocal = () => { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(saved)); } catch (e) {} };
      const sendOp = (op) => document.dispatchEvent(new CustomEvent('gem-presets-op', { detail: JSON.stringify(op) }));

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
          ? 'Shared with your other sites by Water Presets Sync.'
          : 'Saved on this site. Use a preset code below to take a look to another site.';
      };
      showStatus();

      // Preset codes: copy here, paste on another site (or the new tab page)
      const codeRow = h('div', 'igm-row');
      const codeIn = textInput('Paste a preset code');
      codeRow.appendChild(codeIn);
      menu.appendChild(codeRow);
      const toCode = (p) => 'WATER1:' + btoa(unescape(encodeURIComponent(JSON.stringify({ name: p.name, s: p.s }))));
      const fromCode = (t) => {
        const m = String(t).trim().match(/^WATER1:([A-Za-z0-9+/=]+)$/);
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
      document.addEventListener('gem-presets-sync', (e) => {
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
