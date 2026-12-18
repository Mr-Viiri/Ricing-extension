// Frosted glass (1.35.0, user: "blur around" the posts and the menu on X, the songs on YouTube Music, "add them
// also to the other sites"): while any look is on, the parts of the page that sit over the sky get a frosted glass
// behind them, so the sky behind goes soft and they read clearly. One setting for every look, in the add-on's
// Settings ("rice.frost" in storage.local: posts / menus / lists = blur in px, 0 = off, tint = how dark).
// Instagram and Pinterest are left out: there the looks draw the sky OVER the page, so glass under a post can't
// soften it (their photos are already cut out of the sky).
(function () {
  'use strict';
  if (window.top !== window || window.__riceFrost) return;
  window.__riceFrost = true;

  const h = location.hostname;
  const SITE = h === 'music.youtube.com' ? 'ym' : /(^|\.)youtube\.com$/.test(h) ? 'yt' : /(^|\.)(x|twitter)\.com$/.test(h) ? 'x' : null;
  if (!SITE) return;
  // [selector, corner radius] per kind of thing, per site
  const PARTS = {
    yt: {
      posts: ['ytd-rich-item-renderer, ytd-video-renderer, ytd-grid-video-renderer, ytd-compact-video-renderer, yt-lockup-view-model, ' +
        'ytd-reel-item-renderer, ytd-playlist-renderer, ytd-channel-renderer, ytd-comment-thread-renderer, ytd-watch-metadata', 12],
      menus: ['tp-yt-app-drawer #contentContainer, ytd-mini-guide-renderer', 14],
      lists: ['ytd-playlist-panel-video-renderer, ytd-playlist-video-renderer', 8],
    },
    ym: {
      posts: ['ytmusic-two-row-item-renderer', 10],
      menus: ['#guide-wrapper, #mini-guide', 14],
      lists: ['ytmusic-player-queue-item, ytmusic-responsive-list-item-renderer', 8],
    },
    x: {
      posts: ['[data-testid="primaryColumn"] article', 16],
      menus: ['header[role="banner"] nav[role="navigation"]', 18],
      lists: ['[data-testid="UserCell"], [data-testid="conversation"]', 12],
    },
  }[SITE];
  const DEFAULTS = { posts: 10, menus: 10, lists: 10, tint: 0.25 };
  // a look is on when its colour vars are on the page (#<prefix>-vars, see settings.js for the prefixes)
  const LOOK_VARS = ['ys', 'xs', 'yw', 'xw', 'yu', 'xu', 'yn', 'xn'].map((p) => '#' + p + '-vars').join(',');

  const css = document.createElement('style');
  css.id = 'rice-frost';
  let cfg = Object.assign({}, DEFAULTS);
  let lookOn = false;

  const num = (v, lo, hi, d) => (typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
  function render() {
    if (!lookOn) { css.textContent = ''; return; }
    const tint = num(cfg.tint, 0, 0.9, DEFAULTS.tint).toFixed(2);
    let out = '';
    for (const kind of ['posts', 'menus', 'lists']) {
      const b = num(cfg[kind], 0, 40, DEFAULTS[kind]);
      if (!(b > 0) || !PARTS[kind]) continue;
      const [sel, r] = PARTS[kind];
      // the tint is a background-image layer, so the site's own hover / playing-now colours still show under it
      out += `${sel} {
        -webkit-backdrop-filter: blur(${b}px) saturate(1.1) !important; backdrop-filter: blur(${b}px) saturate(1.1) !important;
        background-image: linear-gradient(rgba(0, 0, 0, ${tint}), rgba(0, 0, 0, ${tint})) !important;
        border-radius: ${r}px;
      }\n`;
    }
    css.textContent = out;
  }
  function checkLook() {
    const on = !!document.querySelector(LOOK_VARS);
    if (on !== lookOn) { lookOn = on; render(); }
  }
  function load() {
    browser.storage.local.get('rice.frost').then((o) => {
      const v = o['rice.frost'];
      cfg = Object.assign({}, DEFAULTS, v && typeof v === 'object' ? v : {});
      render();
    }).catch(() => {});
  }
  (document.head || document.documentElement).appendChild(css);
  load();
  checkLook();
  setInterval(() => { if (!document.hidden) checkLook(); }, 1500);
  browser.storage.onChanged.addListener((changes, area) => { if (area === 'local' && changes['rice.frost']) load(); });
})();
