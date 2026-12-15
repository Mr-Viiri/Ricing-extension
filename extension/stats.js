// Feeds the popup's Tracker tab. The Activity Tracker keeps its numbers in each site's own storage, where the
// popup can't see them, so this copies them into the add-on's storage every few seconds while a site is open.
// It also keeps a small per-day history (the tracker itself only has totals): the days start counting
// from the first time this runs, older totals show up in "all time".
// The popup's "Reset totals" leaves a request here; it is done the next time the site is open.
(function () {
  'use strict';
  if (window.top !== window || window.__riceStats) return;
  window.__riceStats = true;

  const host = location.hostname;
  const SITE = host === 'music.youtube.com' ? 'ym' : /(^|\.)youtube\.com$/.test(host) ? 'yt' : /(^|\.)(x|twitter)\.com$/.test(host) ? 'x'
    : /(^|\.)instagram\.com$/.test(host) ? 'ig' : /(^|\.)pinterest\.com$/.test(host) ? 'pn' : null;
  if (!SITE) return;
  const PREFIX = { yt: 'ytTracker', ym: 'ymTracker', x: 'xTracker', ig: 'igTracker', pn: 'pnTracker' }[SITE];
  const TOTAL_KEY = PREFIX + '.total.v1';
  const SESSION_KEY = PREFIX + '.session.v1';
  const KEY = 'stats.' + SITE;
  const RESET_KEY = 'stats.reset.' + SITE;
  const KEEP_DAYS = 60;

  function read(store, k) {
    try {
      const v = JSON.parse(store.getItem(k));
      return v && typeof v === 'object' ? v : null;
    } catch (e) { return null; }
  }
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : 0; }
  function dayKey(d) {
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  let busy = Promise.resolve();
  let lastSeen = '';

  async function report() {
    const total = read(localStorage, TOTAL_KEY);
    const session = read(sessionStorage, SESSION_KEY);
    if (!total) return;                        // the tracker hasn't run on this site yet
    const seen = JSON.stringify([total, session]);
    if (seen === lastSeen) return;
    lastSeen = seen;

    const got = await browser.storage.local.get(KEY);
    const old = got[KEY] && typeof got[KEY] === 'object' ? got[KEY] : null;
    const days = old && old.days && typeof old.days === 'object' ? old.days : {};
    const likes = num(total.likes);
    const ms = num(total.ms);
    if (old && typeof old.lastLikes === 'number') {
      // what changed since the last report goes to today (a reset or a smaller number starts over)
      const dl = likes - old.lastLikes;
      const dm = ms >= old.lastMs ? ms - num(old.lastMs) : 0;
      const today = dayKey(new Date());
      const d = days[today] || { likes: 0, ms: 0 };
      if (likes >= old.lastLikes - 1) d.likes = Math.max(0, num(d.likes) + dl);   // an unlike takes one back
      d.ms = num(d.ms) + dm;
      if (d.likes || d.ms) days[today] = d;
    }
    const cut = dayKey(new Date(Date.now() - KEEP_DAYS * 864e5));
    for (const k of Object.keys(days)) if (k < cut) delete days[k];

    await browser.storage.local.set({
      [KEY]: {
        total: { ms, likes, sessions: num(total.sessions), since: num(total.since) || Date.now() },
        session: session ? { ms: num(session.ms), likes: num(session.likes), started: num(session.started) } : null,
        days,
        lastLikes: likes,
        lastMs: ms,
        updated: Date.now(),
      },
    });
  }

  // a reset is only looked up when one was asked for (at start, or when the popup leaves one), not every tick
  let resetAsked = true;
  async function doReset() {
    if (!resetAsked) return;
    resetAsked = false;
    const got = await browser.storage.local.get(RESET_KEY);
    if (!got[RESET_KEY]) return;
    await browser.storage.local.remove(RESET_KEY);
    // the tracker's own button resets its panel too: it needs two clicks (the second one confirms)
    const btn = Array.from(document.querySelectorAll('#activity-tracker button'))
      .find((b) => /reset totals/i.test(b.textContent));
    if (btn) {
      btn.click();
      btn.click();
    } else {
      try {
        localStorage.setItem(TOTAL_KEY, JSON.stringify({ ms: 0, likes: 0, sessions: 1, since: Date.now() }));
        sessionStorage.removeItem(SESSION_KEY);
      } catch (e) { /* ignore */ }
    }
    lastSeen = '';
  }

  function tick() {
    if (document.hidden && !tick.flush) return;   // a background tab counts no time, so there is nothing new
    tick.flush = false;
    busy = busy.then(doReset).then(report).catch((e) => console.error('[ricing stats]', e));
  }

  // the tracker starts 2 s after the page, so the first look is a bit later
  setTimeout(tick, 3000);
  setInterval(tick, 5000);
  const flush = () => { tick.flush = true; tick(); };
  document.addEventListener('visibilitychange', flush);
  window.addEventListener('pagehide', flush);
  document.addEventListener('ww-like', () => setTimeout(flush, 300));
  document.addEventListener('ww-unlike', () => setTimeout(flush, 300));
  browser.storage.onChanged.addListener((ch, area) => { if (area === 'local' && ch[RESET_KEY] && ch[RESET_KEY].newValue) { resetAsked = true; flush(); } });
})();
