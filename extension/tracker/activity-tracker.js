// Activity Tracker 1.1, copied from activity-trackers/scripts/activity-tracker.user.js by tools/build.mjs. Edit it there.

// Replaces Star Activity Tracker and the four night wind Like Trackers. It keeps their storage, so your
// totals, session, position and fold state carry over. Its colours follow the star or night wind look
// when one is installed.
// Likes: the star looks have their own detector for the galaxy, so nothing is sent to them. The night
// wind looks get the page events "ww-like" / "ww-unlike" from here (that is how their wind swirl reacts).

(function () {
  'use strict';
  if (window.top !== window) return;

  // If likes aren't detected, set DEBUG to true, click the button and read the browser console (F12).
  const DEBUG = false;
  const dbg = (...a) => { if (DEBUG) console.log('[activity-tracker]', ...a); };
  // extra button labels for your language, if the built-in ones miss them
  const EXTRA_LIKE_LABELS = [];       // Instagram: label of the empty heart, e.g. ['Tykkää']
  const EXTRA_UNLIKE_LABELS = [];     // Instagram: label of the red heart
  const EXTRA_SAVE_LABELS = [];       // Pinterest: text of the un-saved button, e.g. ['Tallenna']
  const EXTRA_SAVED_LABELS = [];      // Pinterest: text after saving, e.g. ['Tallennettu']

  // ---------- Sites ----------
  // key: storage prefix (the same the star scripts used), pre: the star script's colour variables
  // wind: the night wind look's colour prefix, wt: that site's old night wind Like Tracker settings key
  const SITES = {
    yt: { key: 'ytTracker', star: 'ys.settings.v1', pre: 'ys', wind: 'yw', wt: 'ywLikeTracker.settings.v1', pal: '255, 45, 45|255, 45, 45|255, 217, 204',
          bottom: true, z: 2000, accent: 'pink', time: 'Time on YouTube', likes: 'Videos liked', old: 'yt-tracker' },
    ym: { key: 'ymTracker', star: 'ys.settings.v1', pre: 'ys', wind: 'yw', wt: 'ywLikeTracker.settings.v1', pal: '255, 45, 45|255, 45, 45|255, 217, 204',
          top: 76, z: 2000, accent: 'pink', time: 'Time on YouTube Music', likes: 'Songs liked', old: 'ym-tracker',
          left: (iw) => (iw >= 936 ? 252 : 84) },
    x:  { key: 'xTracker', star: 'xs.settings.v1', pre: 'xs', wind: 'xw', wt: 'xLikeTracker.settings.v1', pal: '179, 18, 23|255, 45, 45|255, 217, 204',
          top: 12, z: 5, accent: 'pink', time: 'Time on X', likes: 'Posts liked', old: 'x-tracker' },
    ig: { key: 'igTracker', star: 'igs.settings.v1', pre: 'igs', wind: 'iw', wt: 'iwLikeTracker.settings.v1', pal: '168, 85, 247|255, 70, 150|255, 205, 70',
          top: 12, z: 2147482500, accent: 'gradient', time: 'Time on Instagram', likes: 'Posts liked', old: 'igs-tracker',
          left: (iw) => (iw >= 1264 ? 256 : (iw >= 768 ? 84 : 12)) },
    pn: { key: 'pnTracker', star: 'pns.settings.v1', pre: 'pns', wind: 'pw', wt: 'pwLikeTracker.settings.v1', pal: '122, 7, 22|230, 0, 35|255, 211, 216',
          top: 92, z: 2147482500, accent: 'gradient', time: 'Time on Pinterest', likes: 'Pins liked', old: 'pns-tracker',
          left: (iw) => (iw >= 900 ? 84 : 12) },
  };
  const host = location.hostname;
  const SITE = host === 'music.youtube.com' ? 'ym' : /(^|\.)youtube\.com$/.test(host) ? 'yt' : /(^|\.)(x|twitter)\.com$/.test(host) ? 'x'
    : /(^|\.)instagram\.com$/.test(host) ? 'ig' : /(^|\.)pinterest\.com$/.test(host) ? 'pn' : null;
  if (!SITE) return;
  const CONF = SITES[SITE];
  CONF.pal = CONF.pal.split('|');

  // ---------- Settings (saved in this browser, set with the cog on the tracker) ----------
  const DEFAULTS = {
    trackerAnim: true,      // smooth animations
    trackerScale: 1,        // size
    trackerBg: 0.85,        // background opacity
    trackerAccent: CONF.accent,  // 'gradient', 'pink' (middle), 'purple' (outer) or 'yellow' (core)
    trackerFade: true,      // fade out until the mouse is over it
    trackerTotals: true,    // show the total dashboard
    trackerSession: true,   // show this session's stats
    trackerLock: false,     // stop it from being dragged
    countVisible: true,     // only count time while the tab is visible
    countSaves: true,       // Pinterest: saving a pin counts as a like
    countReactions: true,   // Pinterest: the heart reaction counts as a like
  };
  const PANEL_WIDTH = 220;
  const SETTINGS_KEY = 'starTracker.settings.v1';   // same key as Star Activity Tracker, so its settings carry over
  function loadCfg() {
    const out = Object.assign({}, DEFAULTS);
    let sv = null;
    try { sv = JSON.parse(localStorage.getItem(SETTINGS_KEY)); } catch (e) {}
    if (!sv || typeof sv !== 'object') {
      // first run: take the tracker settings the star script had
      try { sv = JSON.parse(localStorage.getItem(CONF.star)); } catch (e) {}
      if (!sv || typeof sv !== 'object' || !('trackerAnim' in sv)) {
        // ...or the night wind Like Tracker's (its accents were named deep / mid / light)
        try { sv = JSON.parse(localStorage.getItem(CONF.wt)); } catch (e) { sv = null; }
        if (sv && typeof sv === 'object') {
          sv = Object.assign({}, sv);
          sv.trackerAccent = { deep: 'purple', mid: 'pink', light: 'yellow', gradient: 'gradient' }[sv.trackerAccent] || CONF.accent;
        }
      }
    }
    if (sv && typeof sv === 'object') {
      for (const k of Object.keys(DEFAULTS)) {
        if (k in sv && typeof sv[k] === typeof DEFAULTS[k] && (typeof sv[k] !== 'number' || isFinite(sv[k]))) out[k] = sv[k];
      }
    }
    return out;
  }
  const cfg = loadCfg();
  function saveCfg() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(cfg)); } catch (e) {}
  }
  saveCfg();

  const DETECTORS = {
    yt(count) {
      // ---------- Counting likes ----------
      // A like counts when the like button of a video or Short actually switches on
      // (checked shortly after your click, so a sign-in popup or a failed click is not counted).
      // Comment likes and the dislike button are ignored.
      const recent = new Map();     // "videoId:delta" -> timestamp

      function videoId() {
        const m = location.pathname.match(/^\/shorts\/([\w-]+)/);
        if (m) return m[1];
        return new URLSearchParams(location.search).get('v') || location.pathname;
      }

      function registerLike(delta) {
        const key = videoId() + ':' + delta;
        const now = Date.now();
        if (recent.has(key) && now - recent.get(key) < 1500) return;
        recent.set(key, now);
        for (const [k, tm] of recent) if (now - tm > 5000) recent.delete(k);

        count(delta);
      }

      // The video's like button: <like-button-view-model><button aria-pressed="false" ...>
      // (older layouts: ytd-toggle-button-renderer#like-button)
      function likeButtonFrom(target) {
        if (!target || !target.closest) return null;
        if (target.closest('ytd-comment-engagement-bar, ytd-comment-view-model, ytd-comment-renderer, dislike-button-view-model, #dislike-button')) return null;
        const wrap = target.closest('like-button-view-model, ytd-like-button-renderer, #like-button, #segmented-like-button');
        if (!wrap) return null;
        const btn = wrap.matches('button[aria-pressed]') ? wrap : (target.closest('button[aria-pressed]') || wrap.querySelector('button[aria-pressed]'));
        return btn && btn.hasAttribute('aria-pressed') ? btn : null;
      }

      document.addEventListener('click', (e) => {
        const btn = likeButtonFrom(e.target);
        if (!btn) return;
        const before = btn.getAttribute('aria-pressed');
        const wrap = btn.closest('like-button-view-model, ytd-like-button-renderer, #like-button, #segmented-like-button');
        let done = false;
        [350, 900, 1800].forEach((ms) => setTimeout(() => {
          if (done) return;
          // YouTube sometimes swaps the button element; read the fresh one from the same spot
          const cur = btn.isConnected ? btn : (wrap && wrap.isConnected && wrap.querySelector('button[aria-pressed]'));
          if (!cur) return;
          const after = cur.getAttribute('aria-pressed');
          if (after === before) return;
          done = true;
          if (before === 'false' && after === 'true') registerLike(1);
          else if (before === 'true' && after === 'false') registerLike(-1);
        }, ms));
      }, true);

    },
    ym(count) {
      // ---------- Counting likes (YouTube Music) ----------
      // A like counts when a song's like button really switches on: <ytmusic-like-button-renderer like-status="LIKE">
      // (player bar, the playing song's page, or a song row). Checked shortly after the click, like on YouTube.
      const recent = new Map();     // "song:delta" -> timestamp
      const WRAP = 'ytmusic-like-button-renderer';
      const statusOf = (w) => {
        const st = w.getAttribute('like-status');
        if (st) return st === 'LIKE' ? 'on' : 'off';
        const b = w.querySelector('#button-shape-like button[aria-pressed], .like button[aria-pressed]');
        return b ? (b.getAttribute('aria-pressed') === 'true' ? 'on' : 'off') : null;
      };
      function songId(w) {
        const row = w.closest('ytmusic-responsive-list-item-renderer, ytmusic-two-row-item-renderer');
        const a = row && row.querySelector('a[href*="watch?v="]');
        const m = a && (a.getAttribute('href') || '').match(/[?&]v=([\w-]+)/);
        if (m) return m[1];
        const title = document.querySelector('ytmusic-player-bar .title');
        return new URLSearchParams(location.search).get('v') || (title && title.textContent) || location.pathname;
      }
      function registerLike(id, delta) {
        const key = id + ':' + delta;
        const now = Date.now();
        if (recent.has(key) && now - recent.get(key) < 1500) return;
        recent.set(key, now);
        for (const [k, tm] of recent) if (now - tm > 5000) recent.delete(k);
        count(delta);
      }
      document.addEventListener('click', (e) => {
        const w = e.target && e.target.closest && e.target.closest(WRAP);
        if (!w) return;
        const before = statusOf(w);
        if (!before) return;
        const id = songId(w);
        let done = false;
        [350, 900, 1800].forEach((ms) => setTimeout(() => {
          if (done || !w.isConnected) return;
          const after = statusOf(w);
          if (!after || after === before) return;
          done = true;
          registerLike(id, after === 'on' ? 1 : -1);
        }, ms));
      }, true);
    },
    x(count) {
      // ---------- Counting likes ----------
      // Two detectors feed one counter: the click itself, and the like button
      // changing state (like -> unlike). Duplicates for the same post are ignored.
      const recent = new Map();     // "postId:delta" -> timestamp
      let lastInteraction = 0;

      function postIdFrom(node) {
        const article = node && node.closest && node.closest('article');
        const link = article && article.querySelector('time') && article.querySelector('time').closest('a');
        const m = link && (link.getAttribute('href') || '').match(/status\/(\d+)/);
        return m ? m[1] : 'unknown';
      }

      const elemIds = new WeakMap();
      let elemCounter = 0;
      function elemKey(node) {
        if (!elemIds.has(node)) elemIds.set(node, 'el' + (++elemCounter));
        return elemIds.get(node);
      }

      function registerLike(node, delta) {
        const pid = postIdFrom(node);
        const key = (pid !== 'unknown' ? pid : elemKey(node)) + ':' + delta;
        const now = Date.now();
        if (recent.has(key) && now - recent.get(key) < 1500) return;
        recent.set(key, now);
        for (const [k, t] of recent) if (now - t > 5000) recent.delete(k);

        count(delta);
      }

      function markInteraction() { lastInteraction = Date.now(); }
      ['pointerdown', 'mousedown', 'click', 'keydown', 'touchstart'].forEach((ev) =>
        document.addEventListener(ev, markInteraction, true));

      // Is this element the heart button? New X layout: <button aria-pressed aria-label="123 Likes. Like">
      // Old X layout: data-testid="like" / "unlike". Both are supported.
      function isHeart(btn) {
        if (!btn || btn.tagName !== 'BUTTON' || !btn.hasAttribute('aria-pressed')) return false;
        if (btn.closest('[data-engagement-action="like"]')) return true;
        return /\blikes?\b|\bliked\b/i.test(btn.getAttribute('aria-label') || '');
      }

      // Detector 1: the click on the heart (state is read before X updates it)
      document.addEventListener('click', (e) => {
        const t = e.target;
        if (!t || !t.closest) return;

        const old = t.closest('[data-testid="like"], [data-testid="unlike"]');
        if (old) {
          registerLike(old, old.getAttribute('data-testid') === 'like' ? 1 : -1);
          return;
        }

        const btn = t.closest('button[aria-pressed]');
        if (isHeart(btn)) {
          registerLike(btn, btn.getAttribute('aria-pressed') === 'false' ? 1 : -1);
        }
      }, true);

      // Detector 2: the heart switching state (aria-pressed false <-> true)
      new MutationObserver((records) => {
        for (const rec of records) {
          if (Date.now() - lastInteraction > 2500) continue; // ignore changes you didn't cause
          const node = rec.target;

          if (rec.attributeName === 'aria-pressed' && isHeart(node)) {
            const now = node.getAttribute('aria-pressed');
            if (rec.oldValue === 'false' && now === 'true') registerLike(node, 1);
            else if (rec.oldValue === 'true' && now === 'false') registerLike(node, -1);
          } else if (rec.attributeName === 'data-testid') {
            const now = node.getAttribute('data-testid');
            if (rec.oldValue === 'like' && now === 'unlike') registerLike(node, 1);
            else if (rec.oldValue === 'unlike' && now === 'like') registerLike(node, -1);
          }
        }
      }).observe(document.body, {
        subtree: true,
        attributes: true,
        attributeFilter: ['aria-pressed', 'data-testid'],
        attributeOldValue: true,
      });

    },
    ig(count) {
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
        count(delta);
      }

      // Instagram's heart is an <svg aria-label="Like"> when empty and "Unlike" when liked.
      // The label follows the interface language, so there are two language-free fallbacks:
      // the liked heart is filled red, and both hearts have a recognisable shape.
      const LIKE_RE = /^(like|tykkää|me gusta|j.aime|gefällt mir|mi piace|curtir|gilla|synes godt om|liker|нравится)$/i;
      const UNLIKE_RE = /^(unlike|poista tykkäys|poista tykkäyksesi|älä tykkää|en tykkää enää|ya no me gusta|je n.aime plus|gefällt mir nicht mehr|non mi piace più|descurtir|sluta gilla|synes ikke godt om|liker ikke|не нравится)$/i;
      const RED_FILL = '[fill="rgb(255, 48, 64)"], [fill="#ff3040"], [fill="#FF3040"], [fill="rgb(237, 73, 86)"], [fill="#ed4956"], [fill="#ED4956"]';
      const lowerList = (a) => a.map((s) => s.toLowerCase());
      const XLIKE = lowerList(EXTRA_LIKE_LABELS);
      const XUNLIKE = lowerList(EXTRA_UNLIKE_LABELS);

      function heartState(svg) {
        const label = (svg.getAttribute('aria-label') || '').trim();
        if (label) {
          const l = label.toLowerCase();
          if (UNLIKE_RE.test(label) || XUNLIKE.includes(l)) return 'liked';
          if (LIKE_RE.test(label) || XLIKE.includes(l)) return 'unliked';
        }
        if (svg.querySelector(RED_FILL)) return 'liked';
        const path = svg.querySelector('path');
        const d = (path && path.getAttribute('d')) || '';
        if (d.indexOf('M34.6 3.1') === 0) return 'liked';
        if (d.indexOf('M16.792 3.904') === 0) return 'unliked';
        return null;
      }

      // Hearts inside a scope. Hearts under 18px are the tiny ones next to comments, so they are skipped.
      function heartsIn(scope) {
        const out = [];
        scope.querySelectorAll('svg').forEach((svg) => {
          const st = heartState(svg);
          if (!st) return;
          const r = svg.getBoundingClientRect();
          if (r.width < 18) return;
          out.push({ svg, liked: st === 'liked', cy: r.top + r.height / 2, cx: r.left + r.width / 2 });
        });
        return out;
      }

      // Detector 1: a click on the heart button (its state is read before Instagram updates it)
      document.addEventListener('click', (e) => {
        const t = e.target;
        if (!t || !t.closest) return;
        const btn = t.closest('[role="button"], button');
        if (!btn) return;
        if (DEBUG) {
          const sv = t.closest('svg') || btn.querySelector('svg');
          dbg('click on', btn.tagName, 'svg label =', sv && sv.getAttribute('aria-label'));
        }
        const r = btn.getBoundingClientRect();
        if (r.width > 140 || r.height > 140) return;        // a big wrapper, not the heart button
        const hs = heartsIn(btn);
        if (!hs.length) return;
        registerLike(btn, hs[0].liked ? -1 : 1);
      }, true);

      // Detector 2: double-click on a reel or photo likes it. Look at the heart before and after.
      document.addEventListener('dblclick', (e) => {
        const t = e.target;
        if (!t || !t.closest) return;
        const px = e.clientX, py = e.clientY;

        let scope = t;
        let hs = [];
        for (let i = 0; i < 14 && scope && scope !== document.body; i++) {
          hs = heartsIn(scope);
          if (hs.length) break;
          scope = scope.parentElement;
        }
        if (!hs.length) { dbg('double-click: no heart found nearby'); return; }

        const nearest = (list) => list.reduce((a, b) =>
          (Math.abs(b.cy - py) + Math.abs(b.cx - px) * 0.2 < Math.abs(a.cy - py) + Math.abs(a.cx - px) * 0.2 ? b : a));
        const before = nearest(hs);
        if (before.liked) return;                            // already liked: double-tap changes nothing

        setTimeout(() => {
          if (!scope.isConnected) return;
          const after = heartsIn(scope);
          if (!after.length) return;
          if (nearest(after).liked) registerLike(scope, 1);
        }, 450);
      }, true);

    },
    pn(count) {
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
        count(delta);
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

    },
  };

  function initTracker() {
    const TOTAL_KEY = CONF.key + '.total.v1';
    const SESSION_KEY = CONF.key + '.session.v1';

    function loadTotal() {
      try {
        const t = JSON.parse(localStorage.getItem(TOTAL_KEY));
        if (t && typeof t === 'object') return t;
      } catch (e) {}
      return { ms: 0, likes: 0, sessions: 0, since: Date.now() };
    }
    function saveTotal(t) {
      try { localStorage.setItem(TOTAL_KEY, JSON.stringify(t)); } catch (e) {}
    }
    function loadSession() {
      try {
        const s = JSON.parse(sessionStorage.getItem(SESSION_KEY));
        if (s && typeof s === 'object') return s;
      } catch (e) {}
      return null;
    }
    function saveSession() {
      try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(session)); } catch (e) {}
    }

    // A session lasts as long as this tab (it survives page reloads, resets in a new tab)
    let session = loadSession();
    function startSession() {
      session = { ms: 0, likes: 0, started: Date.now() };
      saveSession();
      const t = loadTotal();
      t.sessions = (t.sessions || 0) + 1;
      saveTotal(t);
    }
    if (!session) startSession();

    let total = loadTotal();
    let pendingMs = 0;
    let pendingLikes = 0;

    function flush() {
      if (!pendingMs && !pendingLikes) return;
      const t = loadTotal(); // re-read so several open tabs don't overwrite each other
      t.ms = (t.ms || 0) + pendingMs;
      t.likes = Math.max(0, (t.likes || 0) + pendingLikes);
      pendingMs = 0;
      pendingLikes = 0;
      saveTotal(t);
      total = t;
    }

    function fmtTime(ms) {
      const s = Math.floor(ms / 1000);
      const hh = Math.floor(s / 3600);
      const mm = Math.floor((s % 3600) / 60);
      const ss = s % 60;
      const pad = (n) => String(n).padStart(2, '0');
      return hh + ':' + pad(mm) + ':' + pad(ss);
    }
    function perHour(likes, ms) {
      if (ms < 60000) return '–';
      return (likes / (ms / 3600000)).toFixed(1);
    }

    // ---------- Look (set in the cog menu) ----------
    const T = () => cfg;
    const animOn = () => T().trackerAnim !== false;
    const numIn = (v, lo, hi, d) => (typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);

    // ---------- Styles ----------
    const WATER = CONF.wind.replace(/w$/, 'u');   // the underwater look's colour prefix (yu, xu, iu, pu)
    const GEM = CONF.wind.replace(/w$/, 'c');     // the gem cave look's colour prefix (yc, xc, ic, pc)
    const CITY = CONF.wind.replace(/w$/, 'n');    // the night city look's colour prefix (yn, xn, in, pn)
    const grad = 'linear-gradient(90deg, rgb(var(--st-purple)), rgb(var(--st-pink)), rgb(var(--st-yellow)))';
    const ease = 'cubic-bezier(.2,.8,.2,1)';
    const tstyle = document.createElement('style');
    tstyle.textContent = `
      html.pns-dark #activity-tracker, html.pw-dark #activity-tracker { filter: hue-rotate(180deg) invert(1) !important; }
      html.pns-dark #activity-tracker img, html.pw-dark #activity-tracker img { filter: none !important; }
      #activity-tracker {
        position: fixed; ${CONF.bottom ? 'bottom: 16px; left: 16px;' : 'top: ' + CONF.top + 'px; left: 12px;'} z-index: ${CONF.z};
        --st-purple: var(--${CONF.pre}-purple, var(--${CONF.wind}-deep, var(--${WATER}-deep, var(--${GEM}-deep, var(--${CITY}-deep, ${CONF.pal[0]})))));
        --st-pink: var(--${CONF.pre}-pink, var(--${CONF.wind}-mid, var(--${WATER}-mid, var(--${GEM}-mid, var(--${CITY}-mid, ${CONF.pal[1]})))));
        --st-yellow: var(--${CONF.pre}-yellow, var(--${CONF.wind}-light, var(--${WATER}-light, var(--${GEM}-light, var(--${CITY}-light, ${CONF.pal[2]})))));
        width: ${PANEL_WIDTH}px; box-sizing: border-box; --tk-a: var(--st-pink);
        background: rgba(10,10,10,var(--tk-bg, 0.85)); border: 1px solid #2a2a2a; border-radius: 14px;
        font-family: -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        color: #fff; backdrop-filter: blur(6px); font-size: 13px; user-select: none;
        scale: var(--tk-scale, 1); transform-origin: ${CONF.bottom ? 'bottom' : 'top'} left;
        box-shadow: 0 6px 24px rgba(0,0,0,0.35);
        transition: opacity .35s ease, box-shadow .35s ease, scale .3s ${ease}, translate .3s ${ease};
      }
      /* the slide-in runs once, from its own class, so the like glow can't restart it (that made the panel jump) */
      #activity-tracker.st-enter { animation: st-in .6s ${ease}; }
      #activity-tracker.st-acc-purple { --tk-a: var(--st-purple); }
      #activity-tracker.st-acc-yellow { --tk-a: var(--st-yellow); }
      #activity-tracker.st-fade:not(:hover):not(.st-dragging):not(.st-glow) { opacity: 0.35; }
      #activity-tracker.st-dragging {
        translate: 0 -3px; cursor: grabbing;
        box-shadow: 0 16px 40px rgba(0,0,0,0.55), 0 0 0 1px rgba(var(--tk-a),0.55), 0 0 22px rgba(var(--tk-a),0.25);
      }
      #activity-tracker.st-glide {
        transition: opacity .35s ease, box-shadow .35s ease, scale .3s ${ease}, translate .3s ${ease},
          left .4s ${ease}, right .4s ${ease}, top .4s ${ease}, bottom .4s ${ease};
      }
      #activity-tracker.st-glow { animation: st-glow 1.2s ease-out; }
      @keyframes st-in { from { opacity: 0; translate: 0 14px; } }
      @keyframes st-glow {
        0% { box-shadow: 0 0 0 1px rgba(var(--tk-a),0.95), 0 0 30px rgba(var(--tk-a),0.6); }
        100% { box-shadow: 0 6px 24px rgba(0,0,0,0.35); }
      }
      #activity-tracker .st-head {
        display: flex; align-items: center; justify-content: space-between; position: relative;
        padding: 10px 12px; cursor: grab; font-weight: 800; font-size: 14px; touch-action: none;
        border-bottom: 2px solid rgb(var(--tk-a)); transition: border-color .3s;
      }
      #activity-tracker.st-locked .st-head { cursor: pointer; }
      #activity-tracker.st-acc-gradient .st-head { border-image: ${grad} 1; }
      #activity-tracker.st-collapsed .st-head { border-bottom-color: transparent; border-image: none; }
      #activity-tracker .st-caret {
        color: #707070; font-size: 12px; display: inline-block; transition: transform .35s ${ease}, color .2s;
      }
      #activity-tracker .st-head:hover .st-caret { color: #fff; }
      #activity-tracker.st-collapsed .st-caret { transform: rotate(-90deg); }
      #activity-tracker .st-wrap {
        display: grid; grid-template-rows: 1fr; transition: grid-template-rows .4s ${ease}, opacity .3s ease;
      }
      #activity-tracker.st-collapsed .st-wrap { grid-template-rows: 0fr; opacity: 0; }
      #activity-tracker .st-clip { overflow: hidden; min-height: 0; }
      #activity-tracker .st-body { padding: 4px 12px 10px; }
      #activity-tracker .st-hide { display: none; }
      #activity-tracker .st-sec {
        margin: 10px 0 4px; font-size: 11px; font-weight: 700; letter-spacing: 0.08em;
        color: rgb(var(--tk-a)); text-transform: uppercase; display: inline-block;
      }
      #activity-tracker.st-acc-gradient .st-sec {
        background: ${grad}; -webkit-background-clip: text; background-clip: text;
        color: transparent; -webkit-text-fill-color: transparent;
      }
      #activity-tracker .st-row {
        display: flex; justify-content: space-between; padding: 3px 6px; margin: 0 -6px;
        border-radius: 6px; transition: background-color .2s;
      }
      #activity-tracker .st-row:hover { background: rgba(255,255,255,0.05); }
      #activity-tracker .st-label { color: #b3b3b3; }
      #activity-tracker .st-val {
        font-weight: 700; font-variant-numeric: tabular-nums; display: inline-block; transform-origin: right center;
      }
      #activity-tracker .st-pop { animation: st-pop .6s ${ease}; }
      @keyframes st-pop {
        35% { transform: scale(1.35); color: rgb(var(--tk-a)); text-shadow: 0 0 10px rgba(var(--tk-a),0.8); }
      }
      #activity-tracker .st-float {
        position: absolute; right: 34px; top: 50%; pointer-events: none; font-weight: 800; font-size: 13px;
        color: rgb(var(--tk-a)); text-shadow: 0 0 8px rgba(var(--tk-a),0.8);
        animation: st-float 1.2s ${ease} forwards;
      }
      @keyframes st-float {
        0% { opacity: 0; transform: translateY(-50%) scale(.6); }
        20% { opacity: 1; transform: translateY(-75%) scale(1.1); }
        100% { opacity: 0; transform: translateY(-200%) scale(1); }
      }
      #activity-tracker .st-sep { height: 1px; background: #1c1c1c; margin: 10px 0 0; }
      #activity-tracker .st-btns { display: flex; gap: 12px; margin-top: 10px; }
      #activity-tracker .st-btn {
        background: none; border: 0; padding: 0; color: #707070; font-size: 12px; cursor: pointer;
        transition: color .2s, transform .2s;
      }
      #activity-tracker .st-btn:hover { color: rgb(var(--tk-a)); transform: translateY(-1px); }
      #activity-tracker .st-btn.st-armed { color: #ff8a8a; animation: st-shake .4s; }
      @keyframes st-shake { 25% { translate: -3px 0; } 75% { translate: 3px 0; } }
      #activity-tracker.st-noanim, #activity-tracker.st-noanim *, #activity-tracker.st-noanim::before, #activity-tracker.st-noanim::after, #activity-tracker.st-noanim .st-head::after { transition: none !important; animation: none !important; }
      #activity-tracker .st-gear {
        margin-left: auto; margin-right: 8px; background: none; border: 0; padding: 0 2px; cursor: pointer;
        color: #777; font-size: 14px; line-height: 1; transition: color .2s, transform .45s cubic-bezier(.2,.9,.3,1.2);
      }
      #activity-tracker .st-gear:hover, #activity-tracker .st-gear.st-on { color: rgb(var(--tk-a)); transform: rotate(75deg); }
      #activity-tracker .st-setwrap {
        display: grid; grid-template-rows: 0fr; opacity: 0;
        transition: grid-template-rows .4s cubic-bezier(.2,.8,.2,1), opacity .3s ease;
      }
      #activity-tracker.st-setopen .st-setwrap { grid-template-rows: 1fr; opacity: 1; }
      #activity-tracker .st-set { border-top: 1px solid #1c1c1c; margin-top: 10px; padding-top: 6px; }
      #activity-tracker .st-srow {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 4px 0; font-size: 12px; color: #b3b3b3;
      }
      #activity-tracker .st-srow input[type=range] { width: 92px; accent-color: rgb(var(--tk-a)); margin: 0; }
      #activity-tracker .st-srow select {
        background: #161616; color: #eee; border: 1px solid #333; border-radius: 6px; font: inherit; font-size: 11px; padding: 2px 4px;
      }
      #activity-tracker .st-sw {
        position: relative; width: 30px; height: 17px; flex: none; border-radius: 9px; border: 0; padding: 0; cursor: pointer;
        background: #3a3a3a; transition: background .25s;
      }
      #activity-tracker .st-sw::after {
        content: ''; position: absolute; top: 2px; left: 2px; width: 13px; height: 13px; border-radius: 50%; background: #fff;
        transition: transform .25s cubic-bezier(.2,.9,.3,1.2);
      }
      #activity-tracker .st-sw.st-on { background: rgb(var(--tk-a)); }
      #activity-tracker .st-sw.st-on::after { transform: translateX(13px); }
      #activity-tracker .st-note { font-size: 11px; color: #777; padding: 4px 0 2px; line-height: 1.35; }
      /* ---------- Dressed for the rice on this site (st-rice-stars / -wind / -water / -gem, from the look's colour style) ---------- */
      #activity-tracker[class*="st-rice-"] { overflow: hidden; }
      #activity-tracker[class*="st-rice-"] .st-head, #activity-tracker[class*="st-rice-"] .st-wrap { position: relative; z-index: 1; }
      #activity-tracker[class*="st-rice-"]::before, #activity-tracker[class*="st-rice-"]::after {
        content: ''; position: absolute; inset: 0; pointer-events: none; border-radius: inherit; z-index: 0;
      }
      #activity-tracker[class*="st-rice-"] .st-sep, #activity-tracker[class*="st-rice-"] .st-set { background: none; border-color: rgba(var(--st-pink),0.18); }
      #activity-tracker[class*="st-rice-"] .st-sep { height: 0; border-top: 1px solid rgba(var(--st-pink),0.18); }
      #activity-tracker[class*="st-rice-"] .st-row:hover { background: rgba(var(--tk-a),0.08); }

      /* Space: night sky with a purple nebula, twinkling stars, glowing title */
      #activity-tracker.st-rice-stars {
        background:
          radial-gradient(120% 80% at 0% 0%, rgba(var(--st-purple),calc(var(--tk-bg,.85) * .38)), transparent 60%),
          radial-gradient(90% 70% at 100% 100%, rgba(var(--st-pink),calc(var(--tk-bg,.85) * .2)), transparent 65%),
          rgba(6,5,16,var(--tk-bg,.85));
        border-color: rgba(var(--st-purple),0.45);
        box-shadow: 0 6px 24px rgba(0,0,0,0.4), 0 0 18px rgba(var(--st-purple),0.25);
      }
      #activity-tracker.st-rice-stars::before {
        background-image:
          radial-gradient(1px 1px at 12px 18px, #fff, transparent), radial-gradient(1px 1px at 58px 44px, rgba(255,255,255,.8), transparent),
          radial-gradient(1.5px 1.5px at 96px 12px, rgb(var(--st-yellow)), transparent), radial-gradient(1px 1px at 140px 66px, #fff, transparent),
          radial-gradient(1px 1px at 30px 80px, rgba(255,255,255,.7), transparent), radial-gradient(1.5px 1.5px at 184px 30px, #fff, transparent);
        background-size: 220px 96px; opacity: .55; animation: st-twinkle 4s ease-in-out infinite alternate;
      }
      #activity-tracker.st-rice-stars::after {
        background-image: radial-gradient(1px 1px at 76px 70px, #fff, transparent), radial-gradient(1.5px 1.5px at 160px 8px, rgb(var(--st-pink)), transparent),
          radial-gradient(1px 1px at 204px 84px, #fff, transparent), radial-gradient(1px 1px at 44px 36px, rgba(255,255,255,.8), transparent);
        background-size: 220px 96px; opacity: .25; animation: st-twinkle 3.1s ease-in-out -1.5s infinite alternate;
      }
      @keyframes st-twinkle { to { opacity: .95; } }
      #activity-tracker.st-rice-stars .st-head > span:first-child, #activity-tracker.st-rice-stars .st-val {
        text-shadow: 0 0 10px rgba(var(--st-pink),0.55);
      }

      /* Wind: dusky glass with gusts drifting through and a breeze running along the title line */
      #activity-tracker.st-rice-wind {
        background: linear-gradient(165deg, rgba(var(--st-purple),calc(var(--tk-bg,.85) * .4)), rgba(8,11,22,var(--tk-bg,.85)) 70%);
        border-color: rgba(var(--st-pink),0.3); border-radius: 18px;
        box-shadow: 0 8px 26px rgba(0,0,0,0.4), inset 0 1px 0 rgba(var(--st-yellow),0.12);
      }
      #activity-tracker.st-rice-wind::before {
        background-image:
          linear-gradient(100deg, transparent 0 30%, rgba(var(--st-yellow),.07) 40%, transparent 50%),
          linear-gradient(95deg, transparent 0 62%, rgba(var(--st-pink),.08) 70%, transparent 78%);
        background-size: 260px 100%, 340px 100%; animation: st-gust 9s linear infinite;
      }
      @keyframes st-gust { to { background-position: 260px 0, 340px 0; } }
      #activity-tracker.st-rice-wind .st-head::after {
        content: ''; position: absolute; left: 0; bottom: -2px; height: 2px; width: 40%;
        background: linear-gradient(90deg, transparent, rgba(var(--st-yellow),.9), transparent);
        animation: st-breeze 3.6s ease-in-out infinite;
      }
      #activity-tracker.st-rice-wind.st-collapsed .st-head::after { display: none; }
      @keyframes st-breeze { from { translate: -100% 0; } to { translate: 250% 0; } }

      /* Underwater: deep blue water, light ripples from above and bubbles rising */
      #activity-tracker.st-rice-water {
        background:
          linear-gradient(180deg, rgba(var(--st-pink),calc(var(--tk-bg,.85) * .22)), transparent 45%),
          linear-gradient(180deg, rgba(3,12,24,var(--tk-bg,.85)), rgba(var(--st-purple),calc(var(--tk-bg,.85) * .5)));
        border-color: rgba(var(--st-pink),0.35);
        box-shadow: 0 6px 24px rgba(0,0,0,0.4), 0 0 16px rgba(var(--st-pink),0.15);
      }
      #activity-tracker.st-rice-water::before {
        background-image:
          radial-gradient(40px 12px at 30% 8px, rgba(var(--st-yellow),.12), transparent),
          radial-gradient(54px 14px at 75% 4px, rgba(var(--st-yellow),.1), transparent);
        background-size: 180px 60px; background-repeat: repeat-x; animation: st-ripple 7s ease-in-out infinite alternate;
      }
      @keyframes st-ripple { to { background-position: 60px 4px; } }
      #activity-tracker.st-rice-water::after {
        background-image:
          radial-gradient(circle at 20px 100px, transparent 2px, rgba(var(--st-yellow),.45) 2.5px, transparent 3.5px),
          radial-gradient(circle at 120px 40px, transparent 1.5px, rgba(var(--st-yellow),.4) 2px, transparent 3px),
          radial-gradient(circle at 180px 130px, transparent 2.5px, rgba(var(--st-yellow),.35) 3px, transparent 4px),
          radial-gradient(circle at 70px 10px, rgba(var(--st-yellow),.35) 1px, transparent 1.6px);
        background-size: 220px 150px; animation: st-bubbles 8s linear infinite;
      }
      /* the deep water colour is too dark for text: its gradient runs mid > light */
      #activity-tracker.st-rice-water.st-acc-gradient .st-sec { background: linear-gradient(90deg, rgb(var(--st-pink)), rgb(var(--st-yellow))); -webkit-background-clip: text; background-clip: text; }
      #activity-tracker.st-rice-water.st-acc-gradient .st-head { border-image: linear-gradient(90deg, rgb(var(--st-pink)), rgb(var(--st-yellow))) 1; }
      @keyframes st-bubbles { to { background-position: 0 -150px; } }

      /* Gem cave: a deep cave fading into a dark lake, facet glints twinkling in the rock, a gem-cut accent line */
      #activity-tracker.st-rice-gem {
        background:
          radial-gradient(90% 60% at 50% 0%, rgba(var(--st-purple),calc(var(--tk-bg,.85) * .45)), transparent 70%),
          linear-gradient(180deg, rgba(4,7,18,var(--tk-bg,.85)) 55%, rgba(var(--st-pink),calc(var(--tk-bg,.85) * .22)));
        border-color: rgba(var(--st-pink),0.35);
        box-shadow: 0 6px 24px rgba(0,0,0,0.45), 0 0 16px rgba(var(--st-pink),0.18), inset 0 -1px 0 rgba(var(--st-yellow),0.15);
      }
      #activity-tracker.st-rice-gem::before {
        background-image:
          radial-gradient(2px 2px at 22px 16px, #fff, transparent 70%), radial-gradient(9px 1px at 22px 16px, rgba(255,255,255,.7), transparent 70%),
          radial-gradient(1px 9px at 22px 16px, rgba(255,255,255,.7), transparent 70%),
          radial-gradient(2.5px 2.5px at 150px 54px, #fff, rgb(var(--st-yellow)) 50%, transparent 80%), radial-gradient(8px 1px at 150px 54px, rgba(var(--st-yellow),.7), transparent 70%),
          radial-gradient(1px 8px at 150px 54px, rgba(var(--st-yellow),.7), transparent 70%),
          radial-gradient(3px 3px at 96px 88px, #ff7ab0, transparent 80%), radial-gradient(12px 12px at 96px 88px, rgba(255,122,176,.25), transparent 70%),
          radial-gradient(3px 3px at 200px 20px, rgb(var(--st-pink)), transparent 80%), radial-gradient(12px 12px at 200px 20px, rgba(var(--st-pink),.25), transparent 70%);
        background-size: 230px 110px; opacity: .3; animation: st-glint 3.4s ease-in-out infinite alternate;
      }
      #activity-tracker.st-rice-gem::after {
        background-image:
          radial-gradient(2.5px 2.5px at 64px 40px, #fff, #8dffc0 50%, transparent 80%), radial-gradient(8px 1px at 64px 40px, rgba(141,255,192,.6), transparent 70%),
          radial-gradient(1px 8px at 64px 40px, rgba(141,255,192,.6), transparent 70%), radial-gradient(12px 12px at 64px 40px, rgba(141,255,192,.2), transparent 70%),
          radial-gradient(3px 3px at 182px 96px, #c69bff, transparent 80%), radial-gradient(12px 12px at 182px 96px, rgba(198,155,255,.25), transparent 70%),
          radial-gradient(1.5px 1.5px at 120px 12px, #fff, transparent 70%),
          radial-gradient(3px 3px at 30px 100px, #ffd36a, transparent 80%), radial-gradient(12px 12px at 30px 100px, rgba(255,211,106,.22), transparent 70%);
        background-size: 230px 110px; opacity: .15; animation: st-glint 2.6s ease-in-out -1.3s infinite alternate;
      }
      @keyframes st-glint { to { opacity: .95; } }
      #activity-tracker.st-rice-gem .st-head > span:first-child, #activity-tracker.st-rice-gem .st-val {
        text-shadow: 0 0 9px rgba(var(--st-pink),0.5);
      }
      /* the gem cave's deep colour is too dark for text too: its gradient runs mid > light */
      #activity-tracker.st-rice-gem.st-acc-gradient .st-sec { background: linear-gradient(90deg, rgb(var(--st-pink)), rgb(var(--st-yellow))); -webkit-background-clip: text; background-clip: text; }
      #activity-tracker.st-rice-gem.st-acc-gradient .st-head { border-image: linear-gradient(90deg, rgb(var(--st-pink)), rgb(var(--st-yellow))) 1; }
      /* Night city: a pixel skyline along the bottom, lit windows blinking, a neon accent line and a sharp pixel border */
      #activity-tracker.st-rice-city {
        background:
          repeating-linear-gradient(45deg, rgba(255,255,255,.035) 0 2px, transparent 2px 4px),
          linear-gradient(180deg, rgba(6,6,9,var(--tk-bg,.85)) 35%, rgba(var(--st-purple),calc(var(--tk-bg,.85) * 1.1)));
        border: 2px solid rgba(var(--st-yellow),0.55); border-radius: 0;
        box-shadow: 4px 4px 0 rgba(0,0,0,0.55), 0 0 14px rgba(var(--st-yellow),0.2);
        image-rendering: pixelated;
      }
      #activity-tracker.st-rice-city::before {
        background-image:
          linear-gradient(#0b0b0e, #0b0b0e), linear-gradient(#0b0b0e, #0b0b0e), linear-gradient(#0b0b0e, #0b0b0e),
          linear-gradient(#0b0b0e, #0b0b0e), linear-gradient(#0b0b0e, #0b0b0e), linear-gradient(#0b0b0e, #0b0b0e);
        background-size: 18px 22px, 12px 34px, 22px 16px, 10px 28px, 16px 20px, 14px 38px;
        background-position: 4% 100%, 20% 100%, 38% 100%, 58% 100%, 74% 100%, 92% 100%;
        background-repeat: no-repeat; opacity: .9;
      }
      #activity-tracker.st-rice-city::after {
        background-image:
          linear-gradient(rgb(var(--st-pink)), rgb(var(--st-pink))), linear-gradient(rgb(var(--st-pink)), rgb(var(--st-pink))),
          linear-gradient(#f2c94c, #f2c94c), linear-gradient(rgb(var(--st-pink)), rgb(var(--st-pink))),
          linear-gradient(#f2c94c, #f2c94c), linear-gradient(rgb(var(--st-pink)), rgb(var(--st-pink)));
        background-size: 2px 2px; background-repeat: no-repeat;
        background-position: 7% calc(100% - 14px), 22% calc(100% - 22px), 40% calc(100% - 8px), 61% calc(100% - 18px), 77% calc(100% - 10px), 94% calc(100% - 26px);
        opacity: .2; animation: st-windows 1.6s steps(2) infinite;
      }
      @keyframes st-windows { to { opacity: .95; } }
      #activity-tracker.st-rice-city .st-head > span:first-child, #activity-tracker.st-rice-city .st-val {
        text-shadow: 0 0 6px rgba(var(--st-yellow),0.6);
      }
      #activity-tracker.st-rice-city.st-acc-gradient .st-sec { background: linear-gradient(90deg, rgb(var(--st-pink)), rgb(var(--st-yellow))); -webkit-background-clip: text; background-clip: text; }
      #activity-tracker.st-rice-city.st-acc-gradient .st-head { border-image: linear-gradient(90deg, rgb(var(--st-pink)), rgb(var(--st-yellow))) 1; }
      @media (prefers-reduced-motion: reduce) {
        #activity-tracker[class*="st-rice-"]::before, #activity-tracker[class*="st-rice-"]::after,
        #activity-tracker[class*="st-rice-"] .st-head::after { animation: none !important; }
      }
    `;
    document.head.appendChild(tstyle);

    // ---------- Panel ----------
    const panel = document.createElement('div');
    panel.id = 'activity-tracker';
    panel.className = 'st-enter';
    document.body.appendChild(panel);

    // by default sit next to the site's left menu (see SITES)
    function placePanel() {
      const l = CONF.left ? CONF.left(window.innerWidth) : null;
      if (l != null) panel.style.left = l + 'px';
    }

    const refs = {};
    function el(tag, cls, text) {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text != null) e.textContent = text;
      return e;
    }
    function row(parent, label, key) {
      const r = el('div', 'st-row');
      r.appendChild(el('span', 'st-label', label));
      refs[key] = el('span', 'st-val', '–');
      r.appendChild(refs[key]);
      parent.appendChild(r);
    }

    const head = el('div', 'st-head');
    head.title = 'Click to fold, drag to move';
    head.appendChild(el('span', '', 'Activity tracker'));
    const gear = el('button', 'st-gear', '⚙\uFE0E');
    gear.type = 'button';
    gear.title = 'Tracker settings';
    head.appendChild(gear);
    const caret = el('span', 'st-caret', '▾');
    head.appendChild(caret);
    panel.appendChild(head);

    // body sits in a grid row that animates between 0fr and 1fr when folding
    const wrap = el('div', 'st-wrap');
    const clip = el('div', 'st-clip');
    const body = el('div', 'st-body');
    clip.appendChild(body);
    wrap.appendChild(clip);
    panel.appendChild(wrap);

    const totalsPart = el('div');
    totalsPart.appendChild(el('div', 'st-sec', 'Total dashboard'));
    row(totalsPart, CONF.time, 'tTime');
    row(totalsPart, CONF.likes, 'tLikes');
    row(totalsPart, 'Likes per hour', 'tRate');
    row(totalsPart, 'Sessions', 'tSessions');
    row(totalsPart, 'Tracking since', 'tSince');
    body.appendChild(totalsPart);

    const sep = el('div', 'st-sep');
    body.appendChild(sep);

    const sessionPart = el('div');
    sessionPart.appendChild(el('div', 'st-sec', 'This session stats'));
    row(sessionPart, 'Time elapsed', 'sTime');
    row(sessionPart, CONF.likes, 'sLikes');
    row(sessionPart, 'Likes per hour', 'sRate');
    body.appendChild(sessionPart);

    const btns = el('div', 'st-btns');
    const newBtn = el('button', 'st-btn', 'New session');
    newBtn.title = 'Start a fresh session (totals are kept)';
    const resetBtn = el('button', 'st-btn', 'Reset totals');
    btns.appendChild(newBtn);
    btns.appendChild(resetBtn);
    body.appendChild(btns);

    // the settings live inside the panel, behind the little cog in its title
    const setWrap = el('div', 'st-setwrap');
    const setClip = el('div', 'st-clip');
    const setBox = el('div', 'st-set');
    setClip.appendChild(setBox);
    setWrap.appendChild(setClip);
    body.appendChild(setWrap);

    // ---------- Drag to move (position remembered in this browser) ----------
    // Saved as the distance from the nearest corner, so the panel stays put when the window resizes
    // and a panel in the lower half unfolds upward.
    const POS_KEY = CONF.key + '.pos.v1';
    const SNAP = 28, MARGIN = 12;
    const vw = () => document.documentElement.clientWidth || window.innerWidth;
    const vh = () => document.documentElement.clientHeight || window.innerHeight;
    let pos = null;
    try {
      const p = JSON.parse(localStorage.getItem(POS_KEY));
      if (p && /^(left|right)$/.test(p.ax) && /^(top|bottom)$/.test(p.ay) && isFinite(p.x) && isFinite(p.y)) pos = p;
    } catch (e) {}

    function placeAt(p) {
      const s = panel.style;
      s.left = p.ax === 'left' ? p.x + 'px' : 'auto';
      s.right = p.ax === 'right' ? p.x + 'px' : 'auto';
      s.top = p.ay === 'top' ? p.y + 'px' : 'auto';
      s.bottom = p.ay === 'bottom' ? p.y + 'px' : 'auto';
      s.transformOrigin = p.ay + ' ' + p.ax;   // size changes grow away from the anchored corner
    }
    function posFromBox(l, t, w, hh) {
      const iw = vw(), ih = vh();
      l = Math.min(Math.max(0, l), Math.max(0, iw - w));
      t = Math.min(Math.max(0, t), Math.max(0, ih - hh));
      const ax = l + w / 2 < iw / 2 ? 'left' : 'right';
      const ay = t + hh / 2 < ih / 2 ? 'top' : 'bottom';
      return { ax, x: Math.round(ax === 'left' ? l : iw - l - w), ay, y: Math.round(ay === 'top' ? t : ih - t - hh) };
    }
    function defaultPlace() {
      const s = panel.style;
      s.left = s.right = s.top = s.bottom = s.transformOrigin = '';
      placePanel();
    }
    // keep the panel on screen (without changing the saved spot)
    function fitOnScreen() {
      if (!pos) { defaultPlace(); return; }
      const r = panel.getBoundingClientRect();
      placeAt({
        ax: pos.ax, ay: pos.ay,
        x: Math.min(Math.max(0, pos.x), Math.max(0, vw() - r.width)),
        y: Math.min(Math.max(0, pos.y), Math.max(0, vh() - r.height)),
      });
    }
    function glide() {
      if (!animOn()) return;
      panel.classList.add('st-glide');
      clearTimeout(glide.t);
      glide.t = setTimeout(() => panel.classList.remove('st-glide'), 450);
    }
    function resetPos() {
      pos = null;
      try { localStorage.removeItem(POS_KEY); } catch (e) {}
      defaultPlace();
    }
    fitOnScreen();
    window.addEventListener('resize', fitOnScreen);

    let drag = null;
    let dragged = false;   // swallows the click that ends a drag
    head.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || T().trackerLock || e.target.closest('button')) return;
      const r = panel.getBoundingClientRect();
      drag = { sx: e.clientX, sy: e.clientY, l: r.left, t: r.top, w: r.width, h: r.height, on: false, id: e.pointerId, box: null };
    });
    window.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!drag.on) {
        if (Math.abs(dx) + Math.abs(dy) < 5) return;
        drag.on = true;
        try { head.setPointerCapture(e.pointerId); } catch (err) {}
        panel.classList.remove('st-glide');
        panel.classList.add('st-dragging');
      }
      e.preventDefault();
      drag.box = posFromBox(drag.l + dx, drag.t + dy, drag.w, drag.h);
      placeAt(drag.box);
    });
    function endDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      if (!d.on) return;
      dragged = true;
      setTimeout(() => { dragged = false; }, 60);
      panel.classList.remove('st-dragging');
      const p = d.box;
      if (!p) return;
      if (p.x < SNAP) p.x = MARGIN;   // snap gently to the screen edges
      if (p.y < SNAP) p.y = MARGIN;
      glide();
      placeAt(p);
      pos = p;
      try { localStorage.setItem(POS_KEY, JSON.stringify(p)); } catch (err) {}
    }
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    // ---------- Fold / unfold (remembered between visits) ----------
    const FOLD_KEY = CONF.key + '.collapsed';
    function setCollapsed(c) {
      panel.classList.toggle('st-collapsed', c);
      head.setAttribute('aria-expanded', String(!c));
      try { localStorage.setItem(FOLD_KEY, c ? '1' : '0'); } catch (e) {}
      if (pos) setTimeout(fitOnScreen, 450);
    }
    head.addEventListener('click', (e) => {
      if (dragged) { dragged = false; return; }
      if (e.target.closest('button')) return;
      setCollapsed(!panel.classList.contains('st-collapsed'));
    });
    // starts folded until you unfold it once (then your choice is remembered)
    try { setCollapsed(localStorage.getItem(FOLD_KEY) !== '0'); } catch (e) {}

    // ---------- Look ----------
    // which rice this site wears: every look writes its colours into a <style id="<prefix>-vars">
    function riceNow() {
      const r = document.getElementById(CONF.pre + '-vars') ? 'stars' : document.getElementById(CONF.wind + '-vars') ? 'wind'
        : document.getElementById(WATER + '-vars') ? 'water' : document.getElementById(GEM + '-vars') ? 'gem'
        : document.getElementById(CITY + '-vars') ? 'city' : '';
      ['stars', 'wind', 'water', 'gem', 'city'].forEach((n) => panel.classList.toggle('st-rice-' + n, n === r));
    }
    riceNow();
    setTimeout(riceNow, 3000);   // a look that started after the panel
    function applyLook() {
      const c = T();
      panel.style.setProperty('--tk-scale', String(numIn(c.trackerScale, 0.6, 1.6, 1)));
      panel.style.setProperty('--tk-bg', String(numIn(c.trackerBg, 0, 1, 0.85)));
      const acc = /^(gradient|pink|purple|yellow)$/.test(c.trackerAccent) ? c.trackerAccent : CONF.accent;
      ['gradient', 'purple', 'yellow'].forEach((a) => panel.classList.toggle('st-acc-' + a, a === acc));
      panel.classList.toggle('st-noanim', !animOn());
      panel.classList.toggle('st-fade', !!c.trackerFade);
      panel.classList.toggle('st-locked', !!c.trackerLock);
      const showT = c.trackerTotals !== false, showS = c.trackerSession !== false;
      totalsPart.classList.toggle('st-hide', !showT);
      sessionPart.classList.toggle('st-hide', !showS);
      sep.classList.toggle('st-hide', !showT || !showS);
      requestAnimationFrame(fitOnScreen);
    }
    applyLook();

    // ---------- Animated values ----------
    let booted = false;
    const shown = {};
    const tweens = {};
    function pop(e) {
      if (!animOn() || !booted) return;
      e.classList.remove('st-pop');
      void e.offsetWidth;   // restart the animation
      e.classList.add('st-pop');
    }
    function setVal(key, text, popIt) {
      const e = refs[key];
      text = String(text);
      if (e.textContent === text) return;
      e.textContent = text;
      if (popIt) pop(e);
    }
    // numbers count up / down to their new value
    function setNum(key, n) {
      const e = refs[key];
      const from = shown[key];
      shown[key] = n;
      if (from === n) return;
      cancelAnimationFrame(tweens[key]);
      if (from === undefined || !animOn()) { e.textContent = String(n); return; }
      pop(e);
      const t0 = performance.now();
      const dur = Math.min(900, 300 + Math.abs(n - from) * 40);
      const step = (now) => {
        const u = Math.min(1, (now - t0) / dur);
        e.textContent = String(Math.round(from + (n - from) * (1 - Math.pow(1 - u, 3))));
        if (u < 1) tweens[key] = requestAnimationFrame(step);
      };
      tweens[key] = requestAnimationFrame(step);
    }
    // a like makes the panel glow and a little "+1" float up
    function celebrate(delta) {
      if (!animOn()) return;
      panel.classList.remove('st-glow', 'st-enter');
      void panel.offsetWidth;
      panel.classList.add('st-glow');
      const f = el('span', 'st-float', delta > 0 ? '+1 ✦' : '−1');
      head.appendChild(f);
      setTimeout(() => f.remove(), 1300);
    }
    panel.addEventListener('animationend', (e) => {
      if (e.target === panel) panel.classList.remove('st-glow', 'st-enter');
      else if (e.target.classList.contains('st-pop')) e.target.classList.remove('st-pop');
    });

    newBtn.addEventListener('click', () => { flush(); startSession(); update(); });

    let resetArmed = false;
    let resetTimer = null;
    function disarm() { resetArmed = false; resetBtn.textContent = 'Reset totals'; resetBtn.classList.remove('st-armed'); }
    resetBtn.addEventListener('click', () => {
      if (!resetArmed) {
        resetArmed = true;
        resetBtn.textContent = 'Sure? Click again';
        resetBtn.classList.add('st-armed');
        resetTimer = setTimeout(disarm, 3000);
        return;
      }
      clearTimeout(resetTimer);
      disarm();
      pendingMs = 0;
      pendingLikes = 0;
      total = { ms: 0, likes: 0, sessions: 1, since: Date.now() };
      saveTotal(total);
      session = { ms: 0, likes: 0, started: Date.now() };
      saveSession();
      update();
    });

    // ----- Counting likes (each site has its own detector, see DETECTORS below) -----
    function countLike(delta) {
      dbg('like counted', delta);
      session.likes = Math.max(0, session.likes + delta);
      pendingLikes += delta;
      saveSession();
      flush();
      update();
      celebrate(delta);
      // the night wind looks play their like effect from these (the star looks detect likes themselves)
      document.dispatchEvent(new Event(delta > 0 ? 'ww-like' : 'ww-unlike'));
    }
    DETECTORS[SITE](countLike);

    // ----- Timer -----
    let last = Date.now();
    let ticks = 0;
    function tick() {
      const now = Date.now();
      const delta = Math.min(now - last, 5000); // ignore long gaps (sleep, throttled tabs)
      last = now;

      if (!cfg.countVisible || document.visibilityState === 'visible') {
        session.ms += delta;
        pendingMs += delta;
      }

      ticks++;
      if (ticks % 5 === 0) { saveSession(); flush(); }
      update();
    }

    function update() {
      const totalMs = (total.ms || 0) + pendingMs;
      const totalLikes = Math.max(0, (total.likes || 0) + pendingLikes);

      setVal('tTime', fmtTime(totalMs));
      setNum('tLikes', totalLikes);
      setVal('tRate', perHour(totalLikes, totalMs));
      setVal('tSessions', total.sessions || 1, true);
      setVal('tSince', new Date(total.since || Date.now())
        .toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }), true);

      setVal('sTime', fmtTime(session.ms));
      setNum('sLikes', session.likes);
      setVal('sRate', perHour(session.likes, session.ms));
      booted = true;
    }

    window.addEventListener('pagehide', () => { saveSession(); flush(); });
    document.addEventListener('visibilitychange', () => { last = Date.now(); saveSession(); flush(); });

    update();
    setInterval(tick, 1000);
    buildSettings(setBox, { applyLook, resetPos });
    gear.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !panel.classList.contains('st-setopen');
      if (open && panel.classList.contains('st-collapsed')) setCollapsed(false);
      panel.classList.toggle('st-setopen', open);
      gear.classList.toggle('st-on', open);
      setTimeout(fitOnScreen, 450);
    });
    return { applyLook, resetPos };
  }

  // ---------- Settings inside the panel ----------
  function buildSettings(box, api) {
    const mk = (tag, cls, text) => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text != null) e.textContent = text;
      return e;
    };
    const changed = () => { saveCfg(); api.applyLook(); };
    function rowOf(label) {
      const r = mk('div', 'st-srow');
      r.appendChild(mk('span', null, label));
      box.appendChild(r);
      return r;
    }
    function toggle(label, key, after) {
      const sw = mk('button', 'st-sw');
      sw.type = 'button';
      sw.setAttribute('role', 'switch');
      const sync = () => { sw.classList.toggle('st-on', !!cfg[key]); sw.setAttribute('aria-checked', String(!!cfg[key])); };
      sw.addEventListener('click', () => { cfg[key] = !cfg[key]; sync(); (after || changed)(); saveCfg(); });
      sync();
      rowOf(label).appendChild(sw);
    }
    function slider(label, key, min, max, step) {
      const inp = document.createElement('input');
      inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step; inp.value = cfg[key];
      inp.addEventListener('input', () => { cfg[key] = parseFloat(inp.value); changed(); });
      rowOf(label).appendChild(inp);
    }
    function select(label, key, opts) {
      const sel = document.createElement('select');
      opts.forEach(([v, t]) => { const o = mk('option', null, t); o.value = v; sel.appendChild(o); });
      sel.value = cfg[key];
      sel.addEventListener('change', () => { cfg[key] = sel.value; changed(); });
      rowOf(label).appendChild(sel);
    }
    toggle('Smooth animations', 'trackerAnim');
    slider('Size', 'trackerScale', 0.7, 1.5, 0.05);
    slider('Background', 'trackerBg', 0, 1, 0.05);
    select('Accent colour', 'trackerAccent', [['gradient', 'Gradient'], ['pink', 'Middle'], ['purple', 'Outer glow'], ['yellow', 'Core']]);
    toggle('Fade when mouse is away', 'trackerFade');
    toggle('Total dashboard', 'trackerTotals');
    toggle('This session stats', 'trackerSession');
    toggle('Lock position', 'trackerLock');
    toggle('Count time only while visible', 'countVisible', saveCfg);
    if (SITE === 'pn') {
      toggle('Saving a pin counts', 'countSaves', saveCfg);
      toggle('Heart reactions count', 'countReactions', saveCfg);
    }
    const r = rowOf('');
    const reset = mk('button', 'st-btn', 'Reset position');
    reset.type = 'button';
    reset.addEventListener('click', () => api.resetPos());
    r.appendChild(reset);
    box.appendChild(mk('div', 'st-note', 'Drag the title to move the tracker. Colours follow the star or night wind look when one is installed.'));
  }

  // ---------- Start ----------
  // An older tracker still installed (Star Activity Tracker, a night wind Like Tracker, or a star script with
  // the tracker built in) would count everything a second time, so wait a moment and stay off while one is here.
  const OLD_PANELS = [CONF.old, 'star-tracker', CONF.wind + '-tracker'];
  setTimeout(() => {
    if (document.getElementById('activity-tracker')) return;
    const old = OLD_PANELS.find((id) => document.getElementById(id));
    if (old) {
      console.log('[activity-tracker] an older tracker script is running here (#' + old + '). Uninstall it in Tampermonkey and this tracker takes over, with the same totals.');
      return;
    }
    initTracker();
  }, 2000);
})();
