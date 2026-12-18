// Album cover and video on YouTube Music (1.36.0, moved here from the Night city look; user: "the cover removal is only
// for pixel city's settings, move it to [the] universal tab"). While any look is on, the big picture on the player
// page can be smaller, rounded, shadowed, glowing in the look's colours, darker, or gone, and with the cover gone big
// previous / play-pause / next buttons and the song's name, artist and album sit in its place. One setting for every
// look, on the add-on's Settings page ("rice.cover" in storage.local, keys as in DEFAULTS).
(function () {
  'use strict';
  if (window.top !== window || window.__riceCover || location.hostname !== 'music.youtube.com') return;
  window.__riceCover = true;

  const DEFAULTS = { artShow: true, artControls: true, vidShow: true, artVideo: true, artSize: 1, artRound: 6, artShadow: 0.5,
    artGlow: 0, artEdge: 0, artDim: 0 };
  let cfg = Object.assign({}, DEFAULTS);
  let lookOn = false;
  const num01 = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  // the open look's colours (Space has pink / purple, the others light / mid), as "r, g, b"
  const colours = document.createElement('style');
  colours.textContent = ':root { --rc-light: var(--yn-light, var(--yw-light, var(--yu-light, var(--ys-pink, 232, 49, 79)))); ' +
    '--rc-mid: var(--yn-mid, var(--yw-mid, var(--yu-mid, var(--ys-purple, 107, 114, 232)))); }';
  (document.head || document.documentElement).appendChild(colours);

  // The big picture on the player page: the album cover (#song-image > #thumbnail > img) and, for songs that have
  // one, the music video (#song-video > #movie_player > video). Size, corners, shadow, glow, edge, darken, or gone.
  // "Videos get the same look" (artVideo) styles the video like the cover; the video can be hidden on its own (vidShow:
  // the sound keeps playing). #player's own black box and the video's letterbox bars are made see-through.
  const artCss = document.createElement('style');
  document.head.appendChild(artCss);
  function applyArt() {
    if (!lookOn) { artCss.textContent = ''; placeNowPlaying(); return; }
    const P0 = 'ytmusic-player#player';
    const S = P0 + ' #song-image', V = P0 + ' #song-video';
    const k = num01(+cfg.artSize || 1, 0.3, 1), r = Math.max(0, +cfg.artRound || 0);
    const sh = num01(+cfg.artShadow || 0, 0, 1), gl = num01(+cfg.artGlow || 0, 0, 1);
    const ed = num01(+cfg.artEdge || 0, 0, 1), dim = num01(+cfg.artDim || 0, 0, 0.9);
    const shadows = [];
    if (sh > 0) shadows.push(`0 ${Math.round(10 + sh * 20)}px ${Math.round(30 + sh * 50)}px rgba(0, 0, 0, ${(sh * 0.85).toFixed(2)})`);
    if (gl > 0) shadows.push(`0 0 ${Math.round(12 + gl * 48)}px ${Math.round(gl * 6)}px rgba(var(--rc-light), ${(gl * 0.7).toFixed(2)})`);
    if (ed > 0) shadows.push(`0 0 0 ${ed > 0.6 ? 2 : 1}px rgba(var(--rc-mid), ${ed.toFixed(2)})`);
    const shadow = shadows.length ? shadows.join(', ') : 'none', bright = dim > 0 ? `filter: brightness(${(1 - dim).toFixed(2)});` : '';
    let css = P0 + ' { background: transparent !important; }';            // no black box around the picture
    if (!cfg.artShow) css += `${S} { display: none !important; }`;
    else css += `
      ${S} #thumbnail { transform: scale(${k}); transform-origin: center; border-radius: ${r}px !important;
        box-shadow: ${shadow} !important; transition: transform .3s ease, border-radius .3s ease; }
      ${S} #thumbnail img { border-radius: ${r}px !important; ${bright} }`;
    if (!cfg.vidShow) css += `${V} { visibility: hidden !important; }`;
    else if (cfg.artVideo) css += `
      ${V} { transform: scale(${k}); transform-origin: center; transition: transform .3s ease; }
      ${V} .html5-video-player, ${V} .html5-video-container, ${V} .player-wrapper { background: transparent !important; }
      ${V} video { border-radius: ${r}px !important; box-shadow: ${shadow} !important; ${bright} }
      ${V} .html5-video-container { overflow: visible !important; }`;
    artCss.textContent = css;
    placeNowPlaying();
  }

  // With the cover off (artControls): the song's name, artist · album and big previous / play-pause / next buttons sit
  // where the cover was. They press YouTube Music's own buttons in the player bar, and read the song from it.
  const SVGNS = 'http://www.w3.org/2000/svg';
  const svgIcon = (d) => { const s = document.createElementNS(SVGNS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(SVGNS, 'path'); p.setAttribute('d', d); s.appendChild(p); return s; };
  const ICON = { prev: 'M6 5h2v14H6zM20 5v14L9.5 12z', next: 'M16 5h2v14h-2zM4 5v14l10.5-7z', play: 'M7 4.5v15L19.5 12z', pause: 'M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z' };
  const np = document.createElement('div');
  np.id = 'rice-nowplaying';
  const npTitle = document.createElement('div'); npTitle.className = 'rice-np-title';
  const npSub = document.createElement('div'); npSub.className = 'rice-np-sub';
  const npBtns = document.createElement('div'); npBtns.className = 'rice-np-btns';
  const press = (sel) => () => { const b = document.querySelector('ytmusic-player-bar ' + sel); if (b) b.click(); setTimeout(placeNowPlaying, 150); };
  const mkBtn = (cls, label, icon, sel) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'rice-np-b ' + cls; b.title = label;
    b.setAttribute('aria-label', label); b.appendChild(svgIcon(icon)); b.addEventListener('click', press(sel)); npBtns.appendChild(b); return b; };
  mkBtn('rice-np-prev', 'Previous', ICON.prev, '.previous-button');
  const npPlay = mkBtn('rice-np-play', 'Play / pause', ICON.pause, '#play-pause-button');
  mkBtn('rice-np-next', 'Next', ICON.next, '.next-button');
  np.append(npTitle, npSub, npBtns);
  document.body.appendChild(np);
  const npCss = document.createElement('style');
  npCss.textContent = `
    #rice-nowplaying { position: fixed; z-index: 5; display: none; flex-direction: column; align-items: center; justify-content: center;
      gap: 10px; text-align: center; pointer-events: none; font-family: "YouTube Sans", Roboto, Arial, sans-serif; color: #fff; }
    #rice-nowplaying.rice-np-on { display: flex; }
    .rice-np-title { font-size: clamp(22px, 3vw, 40px); font-weight: 700; line-height: 1.15; max-width: 100%; overflow-wrap: anywhere;
      text-shadow: 0 0 14px rgba(var(--rc-light), 0.55), 0 2px 18px rgba(0, 0, 0, 0.8); }
    .rice-np-sub { font-size: clamp(14px, 1.4vw, 18px); color: rgba(255, 255, 255, 0.75); max-width: 100%;
      text-shadow: 0 0 10px rgba(var(--rc-mid), 0.5), 0 1px 10px rgba(0, 0, 0, 0.9); }
    .rice-np-btns { display: flex; align-items: center; gap: 22px; margin-top: 14px; pointer-events: auto; }
    .rice-np-b { display: grid; place-items: center; width: 64px; height: 64px; border-radius: 50%; padding: 0; cursor: pointer;
      color: #fff; background: rgba(0, 0, 0, 0.35); border: 1px solid rgba(var(--rc-mid), 0.45);
      -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);
      box-shadow: 0 0 18px rgba(var(--rc-mid), 0.25); transition: transform .15s, box-shadow .2s, background .2s; }
    .rice-np-b svg { width: 30px; height: 30px; fill: currentColor; }
    .rice-np-play { width: 88px; height: 88px; border-color: rgba(var(--rc-light), 0.7); box-shadow: 0 0 26px rgba(var(--rc-light), 0.4); }
    .rice-np-play svg { width: 42px; height: 42px; }
    .rice-np-b:hover { transform: scale(1.07); background: rgba(var(--rc-mid), 0.25); box-shadow: 0 0 28px rgba(var(--rc-light), 0.55); }
    .rice-np-b:focus-visible { outline: 2px solid rgb(var(--rc-light)); outline-offset: 3px; }
  `;
  document.head.appendChild(npCss);
  let npPaused = null;
  function placeNowPlaying() {
    const player = document.querySelector('ytmusic-player#player');
    const vid = player && player.querySelector('#song-video');
    const videoShown = vid && cfg.vidShow && getComputedStyle(vid).display !== 'none';
    const r = player && player.getBoundingClientRect();
    const on = lookOn && !cfg.artShow && cfg.artControls && r && r.width > 160 && r.height > 160 && !videoShown &&
      player.getAttribute('player-ui-state') !== 'MINIPLAYER';
    np.classList.toggle('rice-np-on', !!on);
    if (!on) return;
    np.style.left = r.left + 'px'; np.style.top = r.top + 'px'; np.style.width = r.width + 'px'; np.style.height = r.height + 'px';
    const bar = document.querySelector('ytmusic-player-bar');
    const title = bar && bar.querySelector('.title'), by = bar && bar.querySelector('.byline');
    const tt = title ? title.textContent.trim() : '', bt = by ? by.textContent.replace(/\s+/g, ' ').trim() : '';
    if (npTitle.textContent !== tt) npTitle.textContent = tt;
    if (npSub.textContent !== bt) npSub.textContent = bt;
    const v = document.querySelector('video'), paused = v ? v.paused : false;
    if (paused !== npPaused) {
      npPaused = paused;
      npPlay.replaceChildren(svgIcon(paused ? ICON.play : ICON.pause));
      npPlay.title = paused ? 'Play' : 'Pause';
    }
  }
  setInterval(() => { if (!document.hidden) placeNowPlaying(); }, 400);
  window.addEventListener('resize', placeNowPlaying);

  const LOOK_VARS = '#ys-vars, #yw-vars, #yu-vars, #yn-vars';
  function checkLook() {
    const on = !!document.querySelector(LOOK_VARS);
    if (on !== lookOn) { lookOn = on; applyArt(); }
  }
  function load() {
    browser.storage.local.get('rice.cover').then((o) => {
      const v = o['rice.cover'];
      cfg = Object.assign({}, DEFAULTS, v && typeof v === 'object' ? v : {});
      applyArt();
    }).catch(() => {});
  }
  load();
  checkLook();
  setInterval(() => { if (!document.hidden) checkLook(); }, 1500);
  browser.storage.onChanged.addListener((changes, area) => { if (area === 'local' && changes['rice.cover']) load(); });
})();
