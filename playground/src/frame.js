// Playground page: builds a mock X / YouTube / Instagram / Pinterest page, then loads the real look script and the
// activity tracker into it (copied from the source repos by playground/build.mjs).
// Everything is built with createElement (no innerHTML), like the scripts themselves.
// The mock buttons behave like the real sites' (same tags, aria labels and state changes), so the scripts' own like
// detection sees a real like. The shell (index.html) sends {pg: 'like'} / {pg: 'unlike'} to press one for you.
/* global PG_VERSIONS */
(function () {
  'use strict';

  // ---------- Storage that always works (the viewer's sandbox may block it) ----------
  function ensureStorage(name) {
    try {
      const s = window[name];
      s.setItem('__pg', '1');
      s.removeItem('__pg');
      return;
    } catch (e) { /* blocked: use memory */ }
    const mem = new Map();
    const st = {
      getItem: (k) => (mem.has(String(k)) ? mem.get(String(k)) : null),
      setItem: (k, v) => { mem.set(String(k), String(v)); },
      removeItem: (k) => { mem.delete(String(k)); },
      clear: () => mem.clear(),
      key: (i) => Array.from(mem.keys())[i] || null,
      get length() { return mem.size; },
    };
    try { Object.defineProperty(window, name, { value: st, configurable: true }); } catch (e) { /* nothing to do */ }
  }
  ensureStorage('localStorage');
  ensureStorage('sessionStorage');

  // ---------- Tampermonkey GM_* shims for the Presets Sync scripts ----------
  // Values live in localStorage under "pg.gm.<name>", shared by all playground pages (like Tampermonkey's storage).
  const gmListeners = [];
  function gmGet(name, def) {
    try {
      const raw = localStorage.getItem('pg.gm.' + name);
      return raw === null ? def : JSON.parse(raw);
    } catch (e) { return def; }
  }
  function gmSet(name, value) {
    const old = gmGet(name);
    try { localStorage.setItem('pg.gm.' + name, JSON.stringify(value)); } catch (e) { /* full */ }
    gmListeners.forEach((l) => { if (l.name === name) { try { l.fn(name, old, value, false); } catch (e) { console.error(e); } } });
  }
  function gmListen(name, fn) {
    gmListeners.push({ name, fn });
    return gmListeners.length;
  }
  window.addEventListener('storage', (e) => {
    if (!e.key || e.key.indexOf('pg.gm.') !== 0) return;
    const name = e.key.slice(6);
    let o, n;
    try { o = e.oldValue === null ? undefined : JSON.parse(e.oldValue); } catch (x) { o = undefined; }
    try { n = e.newValue === null ? undefined : JSON.parse(e.newValue); } catch (x) { n = undefined; }
    gmListeners.forEach((l) => { if (l.name === name) { try { l.fn(name, o, n, true); } catch (x) { console.error(x); } } });
  });

  // ---------- Which page is this? frame.html#<site>-<look>-<tracker> ----------
  const SITE_HOSTS = {
    x: { host: 'x.com', path: '/home', search: '', title: 'Home / X' },
    yt: { host: 'www.youtube.com', path: '/watch', search: '?v=pg-aurora01', title: 'YouTube' },
    ig: { host: 'www.instagram.com', path: '/', search: '', title: 'Instagram' },
    pn: { host: 'www.pinterest.com', path: '/', search: '', title: 'Pinterest' },
    // an empty page with only the look on it (runs the X versions, the only site that has every look)
    plain: { host: 'x.com', path: '/home', search: '', title: 'Plain', scripts: 'x' },
  };
  const parts = (location.hash.slice(1) || 'x-stars-1').split('-');
  const site = SITE_HOSTS[parts[0]] ? parts[0] : 'x';
  const look = ['stars', 'wind', 'water', 'off'].includes(parts[1]) ? parts[1] : 'stars';
  const tracker = parts[2] !== '0';
  // 3D galaxy experiment (Plain page only; copies made by experiments/make3d.mjs)
  const g3d = parts[3] === '3d' && site === 'plain' && (look === 'stars' || look === 'wind');
  if (g3d) window.__PG3D = true;
  const S = SITE_HOSTS[site];
  const fakeLocation = {
    hostname: S.host, host: S.host, protocol: 'https:', origin: 'https://' + S.host,
    pathname: S.path, search: S.search, hash: '',
    get href() { return 'https://' + S.host + this.pathname + this.search; },
    toString() { return this.href; },
    assign() {}, replace() {}, reload() { location.reload(); },
  };

  window.PG = {
    site, look, tracker, location: fakeLocation,
    GM_getValue: gmGet, GM_setValue: gmSet, GM_addValueChangeListener: gmListen,
    start,
  };

  // ---------- Small DOM helpers ----------
  const SVGNS = 'http://www.w3.org/2000/svg';
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'text') el.textContent = v;
      else if (k === 'style') el.style.cssText = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) el.append(kid);
    return el;
  }
  function svg(d, attrs) {
    const s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    for (const [k, v] of Object.entries(attrs || {})) s.setAttribute(k, v);
    for (const one of [].concat(d)) {
      const p = document.createElementNS(SVGNS, 'path');
      p.setAttribute('d', one);
      s.append(p);
    }
    return s;
  }
  const ICON = {
    heart: 'M12 20.6s-7.4-4.4-9.3-8.9C1.3 8.3 3.4 4.9 6.8 4.9c2 0 3.4 1.1 4.3 2.5.9-1.4 2.3-2.5 4.3-2.5 3.4 0 5.5 3.4 4.1 6.8-1.9 4.5-9.5 8.9-9.5 8.9z',
    reply: 'M4 5.5h16v10H9l-5 4v-14z',
    repost: 'M7 7h10v4l3-3-3-3v2H5v5h2V7zm10 10H7v-4l-3 3 3 3v-2h12v-5h-2v5z',
    views: 'M4 20V10h2v10H4zm5 0V4h2v16H9zm5 0v-7h2v7h-2zm5 0V8h2v12h-2z',
    bookmark: 'M6 3.5h12v17l-6-4-6 4v-17z',
    share: 'M12 3l5 5h-3v7h-4V8H7l5-5zM4 15h2v4h12v-4h2v6H4v-6z',
    home: 'M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3l9-8z',
    search: 'M10 3a7 7 0 015.6 11.2l5.1 5.1-1.4 1.4-5.1-5.1A7 7 0 1110 3zm0 2a5 5 0 100 10 5 5 0 000-10z',
    bell: 'M12 3a6 6 0 016 6v5l2 3H4l2-3V9a6 6 0 016-6zm-2 16h4a2 2 0 01-4 0z',
    mail: 'M3 5h18v14H3V5zm2 2v.5l7 5 7-5V7H5z',
    person: 'M12 4a4 4 0 110 8 4 4 0 010-8zm-8 16c0-4 4-6 8-6s8 2 8 6H4z',
    plus: 'M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7V4z',
    thumb: 'M2 10h4v11H2V10zm6 11V10l5-7c1.3 0 2.3 1 2 2.5L14.3 9H20a2 2 0 012 2.3l-1.4 7.8A2.4 2.4 0 0118.2 21H8z',
    thumbDown: 'M22 14h-4V3h4v11zm-6-11v11l-5 7c-1.3 0-2.3-1-2-2.5L9.7 15H4a2 2 0 01-2-2.3l1.4-7.8A2.4 2.4 0 015.8 3H16z',
    play: 'M8 5v14l11-7L8 5z',
    compass: 'M12 2a10 10 0 110 20 10 10 0 010-20zm4 6l-6 2-2 6 6-2 2-6z',
    reels: 'M4 4h16v16H4V4zm2 4v10h12V8H6zm3 2l6 3-6 3v-6z',
    comment: 'M12 3c5 0 9 3.6 9 8s-4 8-9 8c-1.2 0-2.4-.2-3.4-.6L4 20l1.3-3.6C3.8 15 3 13.1 3 11c0-4.4 4-8 9-8z',
    send: 'M2 3l20 9-20 9 3-9-3-9zm3.5 2.6L7.3 11H14v2H7.3l-1.8 5.4L17.3 12 5.5 5.6z',
    chat: 'M4 4h16v12H8l-4 4V4z',
    dots: 'M5 10a2 2 0 110 4 2 2 0 010-4zm7 0a2 2 0 110 4 2 2 0 010-4zm7 0a2 2 0 110 4 2 2 0 010-4z',
  };

  // seeded random, so every page looks the same each time
  let seed = 7;
  function rnd() {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const fmt = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K' : String(n));
  const fmtLong = (n) => n.toLocaleString('en-US');

  // A made-up picture (sky, sun, hills or waves) as an SVG data URI, so nothing loads from outside.
  const SCENES = [
    ['#0f2027', '#2c5364', '#f9d976'], ['#ff7e5f', '#feb47b', '#fff3b0'], ['#141e30', '#243b55', '#e0e0ff'],
    ['#42275a', '#734b6d', '#ffd1dc'], ['#134e5e', '#71b280', '#fffbd5'], ['#232526', '#414345', '#ff6b6b'],
    ['#1a2a6c', '#b21f1f', '#fdbb2d'], ['#0b486b', '#f56217', '#ffe29a'], ['#2b5876', '#4e4376', '#c3f0ff'],
    ['#3a1c71', '#d76d77', '#ffaf7b'], ['#000428', '#004e92', '#a8edea'], ['#c94b4b', '#4b134f', '#f8cdda'],
  ];
  function scene(w, hgt, i) {
    const [a, b, c] = SCENES[i % SCENES.length];
    const sunX = Math.round(w * (0.2 + rnd() * 0.6));
    const sunY = Math.round(hgt * (0.25 + rnd() * 0.25));
    const layers = [];
    for (let l = 0; l < 3; l++) {
      const base = hgt * (0.55 + l * 0.14);
      let d = 'M0 ' + hgt + ' L0 ' + Math.round(base);
      const steps = 6 + l * 2;
      for (let s = 1; s <= steps; s++) d += ' L' + Math.round((w * s) / steps) + ' ' + Math.round(base - rnd() * hgt * (0.18 - l * 0.04));
      d += ' L' + w + ' ' + hgt + 'Z';
      layers.push('<path d="' + d + '" fill="' + b + '" opacity="' + (0.45 + l * 0.25) + '"/>');
    }
    const str = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + hgt + '" viewBox="0 0 ' + w + ' ' + hgt + '">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs>' +
      '<rect width="100%" height="100%" fill="url(#g)"/><circle cx="' + sunX + '" cy="' + sunY + '" r="' + Math.round(Math.min(w, hgt) * 0.09) + '" fill="' + c + '" opacity="0.9"/>' +
      layers.join('') + '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(str);
  }
  const AV = ['#e0245e', '#1d9bf0', '#7856ff', '#00ba7c', '#ff7a00', '#f4212e', '#ffd400', '#8b5cf6', '#14b8a6', '#ec4899'];
  function avatar(name, size) {
    return h('div', { class: 'pg-av', style: 'width:' + size + 'px;height:' + size + 'px;background:' + AV[name.length % AV.length] + ';font-size:' + Math.round(size * 0.42) + 'px', text: name[0].toUpperCase() });
  }
  function css(text) { document.head.append(h('style', { text })); }

  const PEOPLE = [
    ['Mira Laine', 'miralaine'], ['Night Owl Photos', 'nightowlpics'], ['Aksel', 'akselbuilds'], ['Sora Tanaka', 'sora_t'],
    ['Pixel Garden', 'pixelgarden'], ['Joona K.', 'joonak'], ['Luna Vega', 'lunavega'], ['Space Facts', 'spacefacts_daily'],
    ['Emil Rask', 'emilrask'], ['Kaia', 'kaia.draws'], ['Northern Lights Hunter', 'auroraseeker'], ['Theo Brandt', 'theob'],
  ];
  const POSTS = [
    'Saw the clearest night sky in months tonight. Orion was so bright it looked fake.',
    'Hot take: dark mode should be the default everywhere. My eyes thank me.',
    'Finished the new desk setup. Purple LEDs, black everything, zero regrets.',
    'Reminder to drink water and look at the moon for a minute today.',
    'Does anyone else rearrange their whole desktop theme instead of doing actual work',
    'The aurora forecast says strong activity tonight. Fingers crossed for clear skies up north!',
    'New wallpaper just dropped. Spiral galaxy, slowly rotating. Can\'t stop staring at it.',
    'Small win: shipped the thing. Going to celebrate with tea and a long walk.',
    'If you need me I\'ll be tweaking colour presets until 3am again.',
    'The Andromeda galaxy is on a collision course with the Milky Way. In about 4.5 billion years, so no rush.',
    'Winter evenings are just one long blue hour and I love it.',
    'Why does every app redesign make the like button smaller',
  ];

  // ---------- Pressing a button like a person would (real pointer + mouse + click events) ----------
  function tapMark(x, y) {
    const m = h('div', { class: 'pg-tap', style: 'left:' + x + 'px;top:' + y + 'px' });
    document.body.append(m);
    setTimeout(() => m.remove(), 700);
  }
  function press(el, dbl) {
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const base = { bubbles: true, cancelable: true, composed: true, view: window, clientX: x, clientY: y, screenX: x, screenY: y, button: 0 };
    const seq = (detail) => {
      el.dispatchEvent(new PointerEvent('pointerdown', Object.assign({ pointerId: 1, pointerType: 'mouse', isPrimary: true, buttons: 1 }, base)));
      el.dispatchEvent(new MouseEvent('mousedown', Object.assign({ detail, buttons: 1 }, base)));
      el.dispatchEvent(new PointerEvent('pointerup', Object.assign({ pointerId: 1, pointerType: 'mouse', isPrimary: true }, base)));
      el.dispatchEvent(new MouseEvent('mouseup', Object.assign({ detail }, base)));
      el.dispatchEvent(new MouseEvent('click', Object.assign({ detail }, base)));
    };
    document.dispatchEvent(new MouseEvent('mousemove', base));
    seq(1);
    if (dbl) { seq(2); el.dispatchEvent(new MouseEvent('dblclick', Object.assign({ detail: 2 }, base))); }
    tapMark(x, y);
  }
  function inView(el) {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.top > 70 && r.bottom < innerHeight - 20;
  }
  // targets(): [{ el, liked }] in page order. Like = the first one not liked yet (scrolls to it if needed).
  let site$ = null;
  function fakeLike(unlike) {
    if (!site$) return;
    if (site$.beforeLike && site$.beforeLike(unlike)) return;
    const list = site$.targets().filter((t) => t.liked === unlike);
    if (!list.length) { if (site$.more && !unlike) { site$.more(); setTimeout(() => fakeLike(unlike), 300); } return; }
    const vis = list.find((t) => inView(t.el));
    const t = vis || list.find((t2) => t2.el.getBoundingClientRect().top > 0) || list[0];
    const go = () => press(t.el, t.dbl);
    if (vis) go();
    else { t.el.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(go, 650); }
  }
  // feeds grow as you scroll, like the real ones
  function endless(addMore) {
    let busy = false;
    window.addEventListener('scroll', () => {
      if (busy || innerHeight + scrollY < document.documentElement.scrollHeight - 900) return;
      busy = true; addMore(); setTimeout(() => { busy = false; }, 200);
    }, { passive: true });
  }

  // =====================================================================================
  // X (dark theme)
  // =====================================================================================
  function buildX() {
    css(`
      html, body { background: #000; color: #e7e9ea; margin: 0; font: 15px/1.35 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
      #react-root, #react-root > div, #react-root > div > div, main[role="main"], header[role="banner"],
      [data-testid="primaryColumn"], [data-testid="sidebarColumn"] { background: #000; }
      .x-wrap { display: flex; justify-content: center; min-height: 100vh; }
      header[role="banner"] { width: 88px; flex: none; display: flex; flex-direction: column; align-items: flex-end; padding: 0 12px; }
      @media (min-width: 1265px) { header[role="banner"] { width: 275px; align-items: flex-start; } .x-nav span { display: inline !important; } }
      .x-navcol { position: sticky; top: 0; display: flex; flex-direction: column; gap: 4px; padding-top: 6px; height: 100vh; }
      .x-logo { width: 50px; height: 50px; display: grid; place-items: center; font: 900 28px system-ui; }
      .x-nav { display: flex; align-items: center; gap: 18px; padding: 12px; border-radius: 99px; font-size: 20px; color: #e7e9ea; cursor: pointer; }
      .x-nav:hover { background: #181818; } .x-nav span { display: none; } .x-nav.on { font-weight: 700; }
      .x-nav svg { width: 26px; height: 26px; fill: currentColor; }
      .x-postbtn { margin-top: 12px; background: #eff3f4; color: #0f1419; font-weight: 700; border: 0; border-radius: 99px; height: 50px; min-width: 50px; padding: 0 22px; font-size: 17px; }
      main[role="main"] { display: flex; gap: 30px; }
      [data-testid="primaryColumn"] { width: min(600px, 100vw - 100px); border-left: 1px solid #2f3336; border-right: 1px solid #2f3336; }
      [data-testid="sidebarColumn"] { width: 350px; flex: none; padding-top: 6px; }
      @media (max-width: 1000px) { [data-testid="sidebarColumn"] { display: none; } }
      .x-tabs { position: sticky; top: 0; z-index: 3; display: flex; background: rgba(0,0,0,.65); backdrop-filter: blur(12px); border-bottom: 1px solid #2f3336; }
      .x-tab { flex: 1; text-align: center; padding: 16px 0; color: #71767b; font-weight: 500; }
      .x-tab.on { color: #e7e9ea; font-weight: 700; box-shadow: inset 0 -4px 0 #1d9bf0; }
      .x-compose { display: flex; gap: 12px; padding: 12px 16px; border-bottom: 1px solid #2f3336; color: #71767b; font-size: 20px; align-items: center; }
      article { display: flex; gap: 12px; padding: 12px 16px; border-bottom: 1px solid #2f3336; }
      article:hover { background: #080808; }
      .x-body { flex: 1; min-width: 0; }
      .x-head { display: flex; gap: 4px; color: #71767b; white-space: nowrap; overflow: hidden; }
      .x-head b { color: #e7e9ea; } .x-head a { color: #71767b; text-decoration: none; }
      .x-text { margin: 2px 0 10px; white-space: pre-wrap; }
      .x-img { width: 100%; border-radius: 16px; border: 1px solid #2f3336; display: block; margin-bottom: 10px; aspect-ratio: 16 / 10; object-fit: cover; }
      .x-acts { display: flex; justify-content: space-between; max-width: 425px; color: #71767b; }
      .x-acts button { background: none; border: 0; color: inherit; display: flex; align-items: center; gap: 4px; font-size: 13px; padding: 6px; border-radius: 99px; cursor: pointer; }
      .x-acts svg { width: 19px; height: 19px; fill: none; stroke: currentColor; stroke-width: 1.8; }
      .x-acts button:hover { color: #1d9bf0; }
      .x-acts button.x-like:hover { color: #f91880; }
      .x-acts button[aria-pressed="true"] { color: #f91880; }
      .x-acts button[aria-pressed="true"] svg { fill: #f91880; stroke: #f91880; }
      .x-acts button.x-pop svg { animation: xpop .35s ease; }
      @keyframes xpop { 40% { transform: scale(1.35); } }
      form[role="search"] input { width: 100%; box-sizing: border-box; background: #202327; border: 1px solid #202327; border-radius: 99px; padding: 12px 20px; color: #e7e9ea; font-size: 15px; }
      .x-box { border: 1px solid #2f3336; border-radius: 16px; margin-top: 16px; padding: 12px 16px; }
      .x-box h2 { font-size: 20px; margin: 0 0 8px; }
      .x-trend { padding: 10px 0; } .x-trend small { color: #71767b; display: block; }
    `);
    const nav = [['home', 'Home'], ['search', 'Explore'], ['bell', 'Notifications'], ['mail', 'Messages'], ['bookmark', 'Bookmarks'], ['person', 'Profile']];
    const header = h('header', { role: 'banner' }, h('div', { class: 'x-navcol' },
      h('div', { class: 'x-logo', text: '𝕏' }),
      nav.map(([ic, label], i) => h('a', { class: 'x-nav' + (i === 0 ? ' on' : '') }, svg(ICON[ic]), h('span', { text: label }))),
      h('button', { class: 'x-postbtn', text: 'Post' })));
    const feed = h('div', { 'aria-label': 'Timeline: Your Home Timeline' });
    const primary = h('div', { 'data-testid': 'primaryColumn' },
      h('div', { class: 'x-tabs' }, h('div', { class: 'x-tab on', text: 'For you' }), h('div', { class: 'x-tab', text: 'Following' })),
      h('div', { class: 'x-compose' }, avatar('You', 40), h('span', { text: 'What is happening?!' })),
      feed);
    const trends = [['Trending in Finland', '#revontulet', '3,214 posts'], ['Space · Trending', 'Andromeda', '18.2K posts'],
      ['Technology · Trending', 'Dark mode', '41K posts'], ['Trending', 'Night sky', '9,870 posts']];
    const sidebar = h('div', { 'data-testid': 'sidebarColumn' },
      h('div', {}, h('div', {}, h('form', { role: 'search' }, h('input', { placeholder: 'Search', 'aria-label': 'Search query' })),
        h('div', { class: 'x-box' }, h('h2', { text: 'Subscribe to Premium' }), h('div', { text: 'Subscribe to unlock new features.' })),
        h('div', { class: 'x-box' }, h('h2', { text: 'What\'s happening' }), trends.map(([a, b, c]) => h('div', { class: 'x-trend' }, h('small', { text: a }), h('b', { text: b }), h('small', { text: c })))),
        h('div', { class: 'x-box' }, h('h2', { text: 'Who to follow' }), PEOPLE.slice(0, 3).map(([n, u]) => h('div', { class: 'x-trend' }, h('b', { text: n }), h('small', { text: '@' + u })))))));
    document.body.append(h('div', { id: 'react-root' }, h('div', {}, h('div', { class: 'x-wrap' }, header,
      h('main', { role: 'main' }, primary, sidebar)))));

    let n = 0;
    function post() {
      const [name, user] = pick(PEOPLE);
      const id = String(1860000000000000000n + BigInt(++n * 7919));
      const likes = Math.floor(rnd() * 4000) + 3;
      const like = h('button', { class: 'x-like', 'aria-pressed': 'false', 'aria-label': likes + ' Likes. Like', 'data-n': likes },
        svg(ICON.heart), h('span', { text: fmt(likes) }));
      const act = (ic, label, num) => h('button', { 'aria-label': num + ' ' + label }, svg(ICON[ic]), h('span', { text: num ? fmt(num) : '' }));
      return h('article', { 'data-testid': 'tweet', role: 'article', tabindex: '0' },
        avatar(name, 40),
        h('div', { class: 'x-body' },
          h('div', { class: 'x-head' }, h('b', { text: name }), h('span', { text: '@' + user + ' ·' }),
            h('a', { href: '/' + user + '/status/' + id }, h('time', { datetime: new Date(Date.now() - n * 3.6e6).toISOString(), text: (n % 23 + 1) + 'h' }))),
          h('div', { class: 'x-text', text: pick(POSTS) }),
          rnd() < 0.45 ? h('img', { class: 'x-img', alt: 'Image', src: scene(600, 375, n) }) : null,
          h('div', { class: 'x-acts', role: 'group' },
            act('reply', 'Replies. Reply', Math.floor(rnd() * 200)), act('repost', 'reposts. Repost', Math.floor(rnd() * 500)),
            like, act('views', 'views', Math.floor(rnd() * 90000) + 200), act('bookmark', 'Bookmark', 0), act('share', 'Share post', 0))));
    }
    const more = () => { for (let i = 0; i < 10; i++) feed.append(post()); };
    more();
    endless(more);
    // X's heart: aria-pressed and the label flip right after the click (the scripts read the state before that)
    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('.x-like');
      if (!b) return;
      const on = b.getAttribute('aria-pressed') !== 'true';
      const num = Number(b.getAttribute('data-n')) + (on ? 1 : 0);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', num + ' Likes. ' + (on ? 'Liked' : 'Like'));
      b.lastChild.textContent = fmt(num);
      b.classList.remove('x-pop'); void b.offsetWidth; if (on) b.classList.add('x-pop');
    });
    return { targets: () => Array.from(feed.querySelectorAll('.x-like')).map((el) => ({ el, liked: el.getAttribute('aria-pressed') === 'true' })), more };
  }

  // =====================================================================================
  // YouTube (dark theme, watch page)
  // =====================================================================================
  function buildYT() {
    document.documentElement.setAttribute('dark', '');
    css(`
      html, body { background: #0f0f0f; color: #f1f1f1; margin: 0; font: 14px/1.4 Roboto, Arial, system-ui, sans-serif; }
      ytd-app, ytd-page-manager, ytd-watch-flexy, #page-manager, #content, #background, ytd-masthead, #masthead-container { display: block; background: #0f0f0f; }
      #masthead-container { position: sticky; top: 0; z-index: 5; }
      ytd-masthead { height: 56px; display: flex; align-items: center; gap: 16px; padding: 0 16px; }
      .yt-logo { display: flex; align-items: center; gap: 4px; font: 700 19px/1 system-ui; letter-spacing: -1px; }
      .yt-logo i { width: 30px; height: 21px; background: #f00; border-radius: 6px; display: grid; place-items: center; }
      .yt-logo i svg { width: 12px; fill: #fff; }
      .yt-search { flex: 1; display: flex; justify-content: center; } .yt-search input { width: min(540px, 60%); background: #121212; border: 1px solid #303030; border-radius: 40px 0 0 40px; padding: 9px 16px; color: #fff; font-size: 16px; }
      .yt-search button { width: 64px; border: 1px solid #303030; border-left: 0; background: #222; border-radius: 0 40px 40px 0; } .yt-search svg { width: 20px; fill: #f1f1f1; }
      .yt-me { display: flex; gap: 14px; align-items: center; } .yt-me svg { width: 24px; fill: #f1f1f1; }
      ytd-watch-flexy { display: block; }
      #columns { display: flex; gap: 24px; padding: 24px; max-width: 1750px; margin: 0 auto; }
      #full-bleed-container { display: none; background: #000; height: min(56.25vw, calc(100vh - 169px)); min-height: 480px; }
      ytd-watch-flexy[theater] #full-bleed-container { display: block; }
      ytd-watch-flexy[theater] #full-bleed-container .yt-player { height: 100%; aspect-ratio: auto; border-radius: 0; }
      ytd-watch-flexy[theater] #full-bleed-container .yt-player img { object-fit: contain; }
      .ytp-size-button { position: absolute; right: 14px; bottom: 22px; width: 36px; height: 28px; background: none; border: 0; cursor: pointer; display: grid; place-items: center; }
      .ytp-size-button svg { width: 26px; fill: none; stroke: #fff; stroke-width: 1.6; }
      .ytp-size-button:hover svg { stroke-width: 2.2; }
      .yt-primary { flex: 1; min-width: 0; } .yt-secondary { width: 402px; flex: none; }
      @media (max-width: 1000px) { .yt-secondary { display: none; } }
      .yt-player { position: relative; aspect-ratio: 16 / 9; border-radius: 12px; overflow: hidden; background: #000; }
      .yt-player img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .yt-bar { position: absolute; left: 12px; right: 12px; bottom: 12px; height: 4px; background: rgba(255,255,255,.3); }
      .yt-bar i { display: block; height: 100%; width: 0; background: #f00; animation: ytp 60s linear infinite; }
      @keyframes ytp { to { width: 100%; } }
      .yt-play { position: absolute; left: 16px; bottom: 26px; width: 26px; fill: #fff; }
      h1 { font-size: 20px; margin: 12px 0 8px; }
      .yt-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
      .yt-ch { display: flex; align-items: center; gap: 12px; flex: 1; min-width: 240px; } .yt-ch small { color: #aaa; display: block; }
      .yt-sub { background: #f1f1f1; color: #0f0f0f; border: 0; border-radius: 99px; padding: 9px 16px; font-weight: 600; }
      .yt-pill { display: flex; background: #272727; border-radius: 99px; overflow: hidden; }
      .yt-pill button, .yt-btn { background: #272727; color: #f1f1f1; border: 0; padding: 0 16px; height: 36px; display: flex; align-items: center; gap: 6px; font-weight: 600; font-size: 14px; cursor: pointer; }
      .yt-btn { border-radius: 99px; } .yt-pill button:hover, .yt-btn:hover { background: #3f3f3f; }
      like-button-view-model button { border-right: 1px solid #444 !important; }
      .yt-pill svg, .yt-btn svg { width: 20px; fill: none; stroke: #f1f1f1; stroke-width: 1.7; }
      button[aria-pressed="true"] svg { fill: #f1f1f1; }
      like-button-view-model, dislike-button-view-model, segmented-like-dislike-button-view-model { display: flex; }
      .yt-desc { background: #272727; border-radius: 12px; padding: 12px; margin: 12px 0 20px; }
      ytd-comment-view-model { display: flex; gap: 14px; margin: 18px 0; } ytd-comment-view-model small { color: #aaa; }
      ytd-comment-engagement-bar { display: flex; gap: 6px; align-items: center; color: #aaa; margin-top: 4px; }
      ytd-comment-engagement-bar button { background: none; border: 0; padding: 4px; } ytd-comment-engagement-bar svg { width: 16px; fill: none; stroke: #aaa; stroke-width: 1.8; }
      ytd-comment-engagement-bar button[aria-pressed="true"] svg { fill: #aaa; }
      ytd-compact-video-renderer { display: flex; gap: 8px; margin-bottom: 10px; cursor: pointer; }
      ytd-compact-video-renderer img { width: 168px; height: 94px; border-radius: 8px; object-fit: cover; flex: none; }
      ytd-compact-video-renderer b { display: block; font-size: 14px; margin-bottom: 4px; } ytd-compact-video-renderer small { color: #aaa; display: block; }
    `);
    const VIDEOS = [
      'Aurora borealis over Lapland, 4K real time', 'Building a black hole simulation in the browser', 'Lo-fi night drive, 2 hours',
      'The scale of the universe, explained', 'I tried ricing my whole desktop for a week', 'Rain on a tent at night, sleep sounds',
      'How spiral galaxies keep their arms', 'Northern lights timelapse, Finland', 'Making a starry sky wallpaper from scratch',
      'Deep sea creatures that glow', 'Moon phases explained in 5 minutes', 'Cosy winter cabin ambience',
    ];
    const like = h('button', { 'aria-pressed': 'false', 'aria-label': 'like this video along with 12,408 other people', title: 'I like this' }, svg(ICON.thumb), h('span', { text: '12K' }));
    const dislike = h('button', { 'aria-pressed': 'false', 'aria-label': 'Dislike this video', title: 'I dislike this' }, svg(ICON.thumbDown));
    const title = h('h1', {});
    const img = h('img', { alt: '' });
    const chName = h('b', {});
    const comments = h('div', {});
    const sizeBtn = h('button', { class: 'ytp-size-button', 'aria-keyshortcuts': 't', 'data-title-no-tooltip': 'Theater mode', title: 'Theater mode (t)' }, svg('M3 6h18v12H3z'));
    const player = h('div', { class: 'yt-player', id: 'movie_player' }, img, svg(ICON.play, { class: 'yt-play' }), sizeBtn, h('div', { class: 'yt-bar' }, h('i', {})));
    const playerHome = h('div', { id: 'player' });
    const fullBleed = h('div', { id: 'full-bleed-container' });
    const related = h('div', {});
    const primary = h('div', { class: 'yt-primary' }, playerHome, title,
      h('div', { class: 'yt-row' },
        h('div', { class: 'yt-ch' }, avatar('Night Sky Channel', 40), h('div', {}, chName, h('small', { text: '482K subscribers' })), h('button', { class: 'yt-sub', text: 'Subscribe' })),
        h('div', { id: 'top-level-buttons-computed', class: 'yt-row' },
          h('segmented-like-dislike-button-view-model', { class: 'yt-pill' },
            h('like-button-view-model', {}, like), h('dislike-button-view-model', {}, dislike)),
          h('button', { class: 'yt-btn' }, svg(ICON.share), h('span', { text: 'Share' })),
          h('button', { class: 'yt-btn', 'aria-label': 'More actions' }, svg(ICON.dots)))),
      h('div', { class: 'yt-desc' }, h('b', { text: '214K views  3 days ago' }), h('div', { text: 'A calm one tonight. Thanks for watching, and leave a like if the sky looked good on your screen too.' })),
      h('h3', { text: '1,204 Comments' }), comments);
    const secondary = h('div', { class: 'yt-secondary' }, related);
    document.body.append(h('ytd-app', {},
      h('div', { id: 'masthead-container' }, h('ytd-masthead', {},
        h('div', { class: 'yt-logo' }, h('i', {}, svg(ICON.play)), h('span', { text: 'YouTube' })),
        h('form', { class: 'yt-search', role: 'search' }, h('input', { placeholder: 'Search' }), h('button', { type: 'button' }, svg(ICON.search))),
        h('div', { class: 'yt-me' }, svg(ICON.plus), svg(ICON.bell), avatar('You', 32)))),
      h('div', { id: 'content' }, h('ytd-page-manager', { id: 'page-manager' }, h('ytd-watch-flexy', { role: 'main' }, fullBleed, h('div', { id: 'columns' }, primary, secondary))))));

    // Theater mode, like YouTube's: ytd-watch-flexy[theater], the player moves into a full-width black band
    const flexy = document.querySelector('ytd-watch-flexy');
    function theater(on) {
      if (on) flexy.setAttribute('theater', ''); else flexy.removeAttribute('theater');
      (on ? fullBleed : playerHome).append(player);
      sizeBtn.title = on ? 'Default view (t)' : 'Theater mode (t)';
      sizeBtn.firstChild.firstChild.setAttribute('d', on ? 'M5 8h14v8H5z' : 'M3 6h18v12H3z');
      try { localStorage.setItem('pg.yt.theater', on ? '1' : '0'); } catch (e) { /* fine */ }
      window.dispatchEvent(new Event('resize'));
    }
    let startTheater = false;
    try { startTheater = localStorage.getItem('pg.yt.theater') === '1'; } catch (e) { /* fine */ }
    theater(startTheater);
    sizeBtn.addEventListener('click', () => theater(!flexy.hasAttribute('theater')));
    document.addEventListener('keydown', (e) => {
      if (e.key !== 't' || e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]'))) return;
      theater(!flexy.hasAttribute('theater'));
    });

    let cur = 0;
    function load(i) {
      cur = i;
      seed = 100 + i;
      PG.location.search = '?v=pg-video' + i;
      title.textContent = VIDEOS[i % VIDEOS.length];
      chName.textContent = pick(['Night Sky Channel', 'Calm Space', 'Aurora Live', 'Desk Setups']);
      img.src = scene(1280, 720, i);
      like.setAttribute('aria-pressed', 'false');
      dislike.setAttribute('aria-pressed', 'false');
      comments.replaceChildren(...[0, 1, 2, 3, 4].map(() => {
        const [name, user] = pick(PEOPLE);
        return h('ytd-comment-view-model', {}, avatar(name, 40), h('div', {},
          h('small', { text: '@' + user + '  2 days ago' }), h('div', { text: pick(POSTS) }),
          h('ytd-comment-engagement-bar', {}, h('button', { 'aria-pressed': 'false', 'aria-label': 'Like this comment' }, svg(ICON.thumb)), h('span', { text: String(Math.floor(rnd() * 300)) }))));
      }));
      related.replaceChildren(...VIDEOS.map((t, j) => j).filter((j) => j !== i).map((j) =>
        h('ytd-compact-video-renderer', { 'data-i': j }, h('img', { src: scene(336, 188, j), alt: '' }),
          h('div', {}, h('b', { text: VIDEOS[j] }), h('small', { text: 'Night Sky Channel' }), h('small', { text: fmt(Math.floor(rnd() * 900000)) + ' views' })))));
      window.scrollTo(0, 0);
    }
    load(0);
    document.addEventListener('click', (e) => {
      const t = e.target;
      const rel = t.closest && t.closest('ytd-compact-video-renderer');
      if (rel) { load(Number(rel.getAttribute('data-i'))); return; }
      const b = t.closest && t.closest('button[aria-pressed]');
      if (!b) return;
      // YouTube updates the button a moment later (the scripts check at 350 ms and later)
      setTimeout(() => {
        const on = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on && b === like) dislike.setAttribute('aria-pressed', 'false');
        if (on && b === dislike) like.setAttribute('aria-pressed', 'false');
      }, 120);
    });
    return {
      targets: () => [{ el: like, liked: like.getAttribute('aria-pressed') === 'true' }],
      // only one like button per video: a second like goes to the next video first
      beforeLike(unlike) {
        if (unlike || like.getAttribute('aria-pressed') !== 'true') return false;
        load((cur + 1) % VIDEOS.length);
        setTimeout(() => press(like), 500);
        return true;
      },
    };
  }

  // =====================================================================================
  // Instagram (dark theme, home feed)
  // =====================================================================================
  function buildIG() {
    css(`
      html, body { background: #000; color: #f5f5f5; margin: 0; font: 14px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
      .ig-app { display: flex; min-height: 100vh; background: #000; }
      .ig-nav { position: fixed; left: 0; top: 0; bottom: 0; width: 72px; border-right: 1px solid #262626; background: #000; padding: 20px 12px; box-sizing: border-box; display: flex; flex-direction: column; gap: 6px; }
      @media (min-width: 1264px) { .ig-nav { width: 244px; } .ig-nav span { display: inline !important; } .ig-word { display: block !important; } }
      .ig-word { display: none; font: italic 600 26px/1 "Brush Script MT", "Segoe Script", cursive; margin: 6px 12px 24px; }
      .ig-nav a { display: flex; gap: 16px; align-items: center; padding: 12px; border-radius: 8px; color: #f5f5f5; font-size: 16px; }
      .ig-nav a:hover { background: #1a1a1a; } .ig-nav span { display: none; }
      .ig-nav svg { width: 24px; height: 24px; fill: none; stroke: #f5f5f5; stroke-width: 1.8; flex: none; }
      .ig-main { flex: 1; display: flex; justify-content: center; gap: 64px; padding: 20px 0 0 72px; }
      @media (min-width: 1264px) { .ig-main { padding-left: 244px; } }
      .ig-feed { width: min(470px, 100vw - 90px); }
      .ig-stories { display: flex; gap: 14px; overflow: hidden; margin-bottom: 20px; }
      .ig-story { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 12px; width: 66px; }
      .ig-ring { padding: 3px; border-radius: 50%; background: linear-gradient(45deg, #feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5); }
      .ig-ring .pg-av { border: 3px solid #000; }
      .ig-post { border-bottom: 1px solid #262626; padding-bottom: 16px; margin-bottom: 16px; }
      .ig-ph { display: flex; align-items: center; gap: 10px; padding: 0 0 10px; } .ig-ph small { color: #a8a8a8; }
      .ig-media { position: relative; border-radius: 4px; overflow: hidden; border: 1px solid #262626; user-select: none; }
      .ig-media img { width: 100%; display: block; aspect-ratio: 4 / 5; object-fit: cover; }
      .ig-big { position: absolute; left: 50%; top: 50%; width: 110px; margin: -55px 0 0 -55px; fill: #fff; opacity: 0; pointer-events: none; filter: drop-shadow(0 4px 18px rgba(0,0,0,.4)); }
      .ig-big.go { animation: igb .9s ease; } @keyframes igb { 15% { opacity: 1; transform: scale(1.15); } 30% { transform: scale(.95); } 70% { opacity: 1; } 100% { opacity: 0; transform: scale(.9) translateY(-30px); } }
      .ig-acts { display: flex; gap: 4px; padding: 6px 0 2px; margin-left: -8px; }
      .ig-acts [role="button"] { padding: 8px; cursor: pointer; display: flex; }
      .ig-acts svg { width: 24px; height: 24px; fill: none; stroke: #f5f5f5; stroke-width: 1.8; }
      .ig-acts svg[aria-label="Unlike"] { stroke: #ff3040; } .ig-acts .ig-pop svg { animation: xpop .35s ease; }
      @keyframes xpop { 40% { transform: scale(1.3); } }
      .ig-save { margin-left: auto; }
      .ig-side { width: 320px; padding-top: 30px; } @media (max-width: 1160px) { .ig-side { display: none; } }
      .ig-sug { display: flex; align-items: center; gap: 12px; margin: 14px 0; } .ig-sug small { color: #a8a8a8; display: block; } .ig-sug a { margin-left: auto; color: #0095f6; font-weight: 600; font-size: 12px; }
    `);
    const nav = [['home', 'Home'], ['search', 'Search'], ['compass', 'Explore'], ['reels', 'Reels'], ['send', 'Messages'], ['heart', 'Notifications'], ['plus', 'Create'], ['person', 'Profile']];
    const feed = h('div', { class: 'ig-feed' },
      h('div', { class: 'ig-stories' }, PEOPLE.slice(0, 8).map(([n, u]) => h('div', { class: 'ig-story' }, h('div', { class: 'ig-ring' }, avatar(n, 56)), h('span', { text: u.slice(0, 10) })))));
    document.body.append(h('div', { id: 'mount_0_0_pg' }, h('div', { class: 'ig-app' },
      h('div', { class: 'ig-nav', role: 'navigation' }, h('div', { class: 'ig-word', text: 'Instagram' }),
        nav.map(([ic, label]) => h('a', { href: '#' }, svg(ICON[ic]), h('span', { text: label })))),
      h('main', { class: 'ig-main', role: 'main' }, feed,
        h('div', { class: 'ig-side' }, h('div', { text: 'Suggested for you', style: 'color:#a8a8a8;font-weight:600' }),
          PEOPLE.slice(4, 9).map(([n, u]) => h('div', { class: 'ig-sug' }, avatar(n, 44), h('div', {}, h('b', { text: u }), h('small', { text: 'Suggested for you' })), h('a', { text: 'Follow' }))))))));

    let n = 0;
    function heartSvg(liked) {
      const s = svg(ICON.heart, { 'aria-label': liked ? 'Unlike' : 'Like', role: 'img', height: '24', width: '24' });
      if (liked) s.firstChild.setAttribute('fill', '#ff3040');
      return s;
    }
    function post() {
      const [name, user] = pick(PEOPLE);
      const likes = Math.floor(rnd() * 9000) + 12;
      const likeBtn = h('div', { role: 'button', tabindex: '0', class: 'ig-like' }, heartSvg(false));
      const big = svg(ICON.heart, { class: 'ig-big' });
      const count = h('b', { text: fmtLong(likes) + ' likes', 'data-n': likes });
      const media = h('div', { class: 'ig-media' }, h('img', { alt: 'Photo by ' + name, src: scene(470, 588, ++n) }), big);
      return h('article', { class: 'ig-post' },
        h('div', { class: 'ig-ph' }, avatar(name, 32), h('b', { text: user }), h('small', { text: '• ' + (n % 20 + 1) + 'h' })),
        media,
        h('section', { class: 'ig-acts' }, likeBtn,
          h('div', { role: 'button', tabindex: '0' }, svg(ICON.comment, { 'aria-label': 'Comment', height: '24', width: '24' })),
          h('div', { role: 'button', tabindex: '0' }, svg(ICON.send, { 'aria-label': 'Share', height: '24', width: '24' })),
          h('div', { role: 'button', tabindex: '0', class: 'ig-save' }, svg(ICON.bookmark, { 'aria-label': 'Save', height: '24', width: '24' }))),
        count,
        h('div', {}, h('b', { text: user + ' ' }), h('span', { text: pick(POSTS) })));
    }
    function setLiked(article, on) {
      const btn = article.querySelector('.ig-like');
      const count = article.querySelector('b[data-n]');
      btn.replaceChildren(heartSvg(on));
      btn.classList.remove('ig-pop'); void btn.offsetWidth; if (on) btn.classList.add('ig-pop');
      count.textContent = fmtLong(Number(count.getAttribute('data-n')) + (on ? 1 : 0)) + ' likes';
    }
    const isLiked = (article) => !!article.querySelector('.ig-like svg[aria-label="Unlike"]');
    const more = () => { for (let i = 0; i < 6; i++) feed.append(post()); };
    more();
    endless(more);
    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('.ig-like');
      if (!b) return;
      const a = b.closest('article');
      setLiked(a, !isLiked(a));
    });
    // double-tap the photo: like + big heart (never unlikes)
    document.addEventListener('dblclick', (e) => {
      const m = e.target.closest && e.target.closest('.ig-media');
      if (!m) return;
      const a = m.closest('article');
      const big = m.querySelector('.ig-big');
      big.classList.remove('go'); void big.getBoundingClientRect(); big.classList.add('go');
      if (!isLiked(a)) setTimeout(() => setLiked(a, true), 120);
    });
    return { targets: () => Array.from(feed.querySelectorAll('article')).map((a) => ({ el: a.querySelector('.ig-like'), liked: isLiked(a) })), more };
  }

  // =====================================================================================
  // Pinterest (light, like the real one: the looks darken it themselves)
  // =====================================================================================
  function buildPN() {
    css(`
      html, body { background: #fff; color: #111; margin: 0; font: 14px/1.35 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
      .pn-top { position: fixed; top: 0; left: 0; right: 0; height: 80px; background: #fff; display: flex; align-items: center; gap: 8px; padding: 0 16px 0 80px; box-sizing: border-box; z-index: 10; }
      .pn-rail { position: fixed; left: 0; top: 0; bottom: 0; width: 72px; border-right: 1px solid #e9e9e9; background: #fff; display: flex; flex-direction: column; align-items: center; gap: 18px; padding-top: 20px; z-index: 11; }
      .pn-rail svg { width: 24px; fill: #111; } .pn-logo { width: 32px; height: 32px; border-radius: 50%; background: #e60023; color: #fff; display: grid; place-items: center; font: 800 20px/1 Georgia, serif; }
      .pn-pill { padding: 12px 16px; border-radius: 99px; font-weight: 600; } .pn-pill.on { background: #111; color: #fff; }
      .pn-search { flex: 1; display: flex; align-items: center; gap: 8px; background: #e9e9e9; border-radius: 16px; height: 48px; padding: 0 16px; color: #767676; }
      .pn-search svg { width: 18px; fill: #767676; } .pn-search input { border: 0; background: none; font-size: 16px; flex: 1; outline: none; }
      .pn-grid { columns: 236px; column-gap: 16px; padding: 92px 16px 16px 88px; }
      [data-test-id="pin"] { break-inside: avoid; margin-bottom: 16px; }
      .pn-card { position: relative; border-radius: 16px; overflow: hidden; cursor: zoom-in; }
      .pn-card img { width: 100%; display: block; }
      .pn-over { position: absolute; inset: 0; background: rgba(0,0,0,.35); opacity: 0; transition: opacity .15s; }
      .pn-card:hover .pn-over { opacity: 1; }
      .pn-board { position: absolute; left: 12px; top: 12px; color: #fff; font-weight: 600; padding: 8px 4px; }
      .pn-save { position: absolute; right: 12px; top: 12px; background: #e60023; color: #fff; border: 0; border-radius: 99px; padding: 12px 16px; font-weight: 600; font-size: 15px; cursor: pointer; }
      .pn-save.pn-saved { background: #111; }
      .pn-react { position: absolute; right: 12px; bottom: 12px; width: 36px; height: 36px; border-radius: 50%; border: 0; background: rgba(255,255,255,.9); display: grid; place-items: center; cursor: pointer; }
      .pn-react svg { width: 18px; fill: none; stroke: #111; stroke-width: 2; }
      .pn-react[aria-pressed="true"] svg { fill: #e60023; stroke: #e60023; }
      .pn-meta { padding: 8px 6px 0; } .pn-meta b { display: block; font-weight: 600; } .pn-meta small { color: #555; display: flex; align-items: center; gap: 6px; margin-top: 4px; }
      .pn-toast { position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%); background: #111; color: #fff; padding: 14px 22px; border-radius: 16px; font-weight: 600; z-index: 20; }
    `);
    const grid = h('div', { class: 'pn-grid', role: 'list' });
    document.body.append(h('div', { id: '__PWS_ROOT__' },
      h('div', { class: 'pn-rail' }, h('div', { class: 'pn-logo', text: 'P' }), svg(ICON.home), svg(ICON.compass), svg(ICON.plus), svg(ICON.bell), svg(ICON.chat)),
      h('div', { class: 'pn-top' }, h('a', { class: 'pn-pill on', text: 'Home' }), h('a', { class: 'pn-pill', text: 'Explore' }), h('a', { class: 'pn-pill', text: 'Create' }),
        h('label', { class: 'pn-search' }, svg(ICON.search), h('input', { placeholder: 'Search' })), avatar('You', 32)),
      grid));
    const TITLES = ['Dark aesthetic room', 'Night sky wallpaper', 'Cosy reading corner', 'Purple desk setup', 'Mountain sunset', 'Aurora phone background',
      'Minimal black interior', 'Galaxy nail art', 'Winter cabin', 'Neon city at night', 'Moon tattoo ideas', 'Star map print'];
    let n = 0;
    function pin() {
      n++;
      const tall = 260 + Math.floor(rnd() * 220);
      const [name] = pick(PEOPLE);
      return h('div', { 'data-test-id': 'pin', 'data-grid-item': 'true', role: 'listitem' },
        h('div', { class: 'pn-card' }, h('img', { alt: '', src: scene(236, tall, n + 3) }),
          h('div', { class: 'pn-over' }, h('div', { class: 'pn-board', text: 'Profile  ▾' }),
            h('button', { class: 'pn-save', 'aria-label': 'Save' }, 'Save')),
          h('button', { class: 'pn-react', 'aria-label': 'React', 'aria-pressed': 'false' }, svg(ICON.heart))),
        h('div', { class: 'pn-meta' }, h('b', { text: pick(TITLES) }), h('small', {}, avatar(name, 22), name)));
    }
    let toastT = null;
    function toast(text) {
      let t = document.querySelector('.pn-toast');
      if (!t) { t = h('div', { class: 'pn-toast', role: 'status', 'aria-live': 'polite' }); document.body.append(t); }
      t.textContent = text; t.hidden = false;
      clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; t.textContent = ''; }, 2600);
    }
    const more = () => { for (let i = 0; i < 16; i++) grid.append(pin()); };
    more(); more();
    endless(more);
    document.addEventListener('click', (e) => {
      const s = e.target.closest && e.target.closest('.pn-save');
      if (s) {
        const on = !s.classList.contains('pn-saved');
        setTimeout(() => {
          s.classList.toggle('pn-saved', on);
          s.textContent = on ? 'Saved' : 'Save';
          s.setAttribute('aria-label', on ? 'Saved' : 'Save');
          if (on) toast('Saved to Profile');
        }, 200);
        return;
      }
      const r = e.target.closest && e.target.closest('.pn-react');
      if (r) setTimeout(() => r.setAttribute('aria-pressed', r.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'), 150);
    });
    return { targets: () => Array.from(grid.querySelectorAll('.pn-save')).map((el) => ({ el, liked: el.classList.contains('pn-saved') })), more };
  }

  // =====================================================================================
  // Plain: nothing but the look's background, and one small heart so likes still work
  // =====================================================================================
  function buildPlain() {
    css(`
      html, body { background: #000; color: #e7e9ea; margin: 0; min-height: 100vh; font: 14px/1.3 system-ui, sans-serif; }
      #react-root, #react-root > div, #react-root > div > div { background: #000; min-height: 100vh; }
      .pl-like { position: fixed; left: 50%; bottom: 22px; transform: translateX(-50%); display: flex; align-items: center; gap: 6px;
        background: rgba(20,20,24,.55); border: 1px solid rgba(255,255,255,.12); color: #bbb; border-radius: 99px; padding: 8px 14px; cursor: pointer; }
      .pl-like svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; }
      .pl-like[aria-pressed="true"] { color: #f91880; } .pl-like[aria-pressed="true"] svg { fill: #f91880; stroke: #f91880; }
    `);
    const holder = h('div', { role: 'group' });
    document.body.append(h('div', { id: 'react-root' }, h('div', {}, h('div', {}, holder))));
    let total = 0;
    // an X style heart; after each press a fresh one takes its place, so you can like again and again
    function fresh() {
      holder.replaceChildren(h('button', { class: 'pl-like', 'aria-pressed': 'false', 'aria-label': total + ' Likes. Like' }, svg(ICON.heart), h('span', { text: String(total) })));
    }
    fresh();
    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('.pl-like');
      if (!b || b.getAttribute('aria-pressed') === 'true') return;
      total++;
      b.setAttribute('aria-pressed', 'true');
      b.setAttribute('aria-label', total + ' Likes. Liked');
      b.lastChild.textContent = String(total);
      setTimeout(fresh, 900);
    });
    return { targets: () => Array.from(holder.querySelectorAll('.pl-like')).map((el) => ({ el, liked: el.getAttribute('aria-pressed') === 'true' })) };
  }

  // ---------- Start: mock page, then the scripts in Tampermonkey's order ----------
  // what the add-on's settings.js needs from the browser API
  const riceListeners = [];
  window.browser = { runtime: { onMessage: { addListener: (fn) => riceListeners.push(fn), removeListener: () => {} } } };

  function start() {
    document.title = S.title;
    css(`
      .pg-av { border-radius: 50%; display: grid; place-items: center; color: #fff; font-weight: 700; flex: none; }
      .pg-tap { position: fixed; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 50%; border: 2px solid rgba(255,255,255,.9);
        box-shadow: 0 0 0 2px rgba(0,0,0,.35); pointer-events: none; z-index: 2147483647; animation: pgtap .7s ease-out forwards; }
      @keyframes pgtap { from { transform: scale(.4); opacity: 1; } to { transform: scale(1.6); opacity: 0; } }
      a { color: inherit; text-decoration: none; }
    `);
    site$ = { x: buildX, yt: buildYT, ig: buildIG, pn: buildPN, plain: buildPlain }[site]();

    const files = [];
    if (look === 'stars') files.push('sync-stars');
    if (look === 'wind') files.push('sync-wind');
    if (look !== 'off') files.push(look + '-' + (S.scripts || site) + (g3d ? '-3d' : ''));
    const needsTracker = look !== 'off';   // the tracker is the only like detector: every look listens to it
    if (tracker || needsTracker) files.push('tracker');
    if (!tracker && needsTracker) css('#activity-tracker { display: none !important; }');
    files.push('rice-settings');
    for (const f of files) {
      const s = document.createElement('script');
      s.src = 'scripts/' + f + '.js';
      s.async = false;
      s.onerror = () => console.error('playground: could not load', s.src);
      document.body.append(s);
    }

    window.addEventListener('message', (e) => {
      const d = e.data;
      if (!d || typeof d !== 'object') return;
      if (d.pg === 'like') fakeLike(false);
      else if (d.pg === 'unlike') fakeLike(true);
      else if (d.pg === 'rice-send') {
        // the add-on menu asks this page's settings.js (Space > / Wind > / Underwater > settings)
        let res;
        for (const fn of riceListeners) { try { const r = fn(d.msg, {}); if (r !== undefined) { res = r; break; } } catch (x) { /* ignore */ } }
        Promise.resolve(res).then((result) => { try { e.source.postMessage({ pg: 'rice-reply', id: d.id, result }, '*'); } catch (x) { /* gone */ } });
      }
    });
    try { parent.postMessage({ pg: 'ready', site, look, tracker }, '*'); } catch (e) { /* not in a frame */ }
  }
})();
