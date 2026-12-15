// Playground stand-in for the add-on's browser API, loaded before the real popup scripts (see build.mjs).
// storage.local lives in this page's localStorage under "pg.addon.<key>"; the Tracker tab's numbers are made up
// for the past days, and today's come from the likes you make in the playground (the tracker's own totals).
'use strict';
(function () {
  const P = 'pg.addon.';
  const SITES = { yt: 'ytTracker', x: 'xTracker', ig: 'igTracker', pn: 'pnTracker' };
  const URLS = { x: 'https://x.com/home', yt: 'https://www.youtube.com/watch?v=pg', ig: 'https://www.instagram.com/', pn: 'https://www.pinterest.com/', nt: 'about:newtab', plain: 'https://x.com/home' };
  const listeners = [];
  const read = (k) => { try { const v = localStorage.getItem(P + k); return v == null ? undefined : JSON.parse(v); } catch (e) { return undefined; } };
  const json = (store, k) => { try { return JSON.parse(store.getItem(k)); } catch (e) { return null; } };
  const dayKey = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

  // made-up history per site, fixed once (seeded so it looks the same every visit)
  function mock(site) {
    let m = read('mock.' + site);
    if (m && m.made === dayKey(new Date())) return m;
    let seed = [...site].reduce((a, c) => a * 31 + c.charCodeAt(0), 7);
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const scale = { yt: 9, x: 14, ig: 11, pn: 5 }[site];
    const days = {};
    let likes = 0;
    for (let i = 20; i >= 1; i--) {
      if (rnd() < 0.15) continue;
      const n = Math.round(rnd() * rnd() * scale * 2);
      days[dayKey(new Date(Date.now() - i * 864e5))] = { likes: n, ms: Math.round((10 + rnd() * 80) * 60000) };
      likes += n;
    }
    m = { made: dayKey(new Date()), days, likes: likes + Math.round(scale * 40 * (0.5 + rnd())), ms: Math.round(scale * 9e6) };
    localStorage.setItem(P + 'mock.' + site, JSON.stringify(m));
    return m;
  }
  // what stats.js would have copied out of the site: mock past + the playground tracker's real totals as today
  function stats(site) {
    if (read('stats.reset.' + site)) return undefined;
    const key = SITES[site];
    const total = json(localStorage, key + '.total.v1') || { likes: 0, ms: 0 };
    const session = json(sessionStorage, key + '.session.v1');
    const m = mock(site);
    const days = Object.assign({}, m.days);
    if (total.likes || total.ms) days[dayKey(new Date())] = { likes: total.likes || 0, ms: total.ms || 0 };
    return {
      total: { likes: m.likes + (total.likes || 0), ms: m.ms + (total.ms || 0), sessions: 40, since: Date.now() - 30 * 864e5 },
      session: session ? { likes: session.likes || 0, ms: session.ms || 0, started: session.started || Date.now() } : null,
      days, updated: Date.now() - 60000,
    };
  }
  function getOne(k) {
    if (k.startsWith('stats.') && SITES[k.slice(6)]) return stats(k.slice(6));
    return read(k);
  }
  function fire(changes) {
    for (const fn of listeners.slice()) { try { fn(changes, 'local'); } catch (e) { console.error(e); } }
  }
  const local = {
    async get(keys) {
      const out = {};
      let list = keys;
      if (keys == null) {
        list = Object.keys(SITES).map((s) => 'stats.' + s);
        for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(P) && !k.startsWith(P + 'mock.')) list.push(k.slice(P.length)); }
      } else if (typeof keys === 'string') list = [keys];
      else if (!Array.isArray(keys)) { list = Object.keys(keys); Object.assign(out, keys); }
      for (const k of list) { const v = getOne(k); if (v !== undefined) out[k] = v; }
      return out;
    },
    async set(obj) {
      const ch = {};
      for (const [k, v] of Object.entries(obj)) {
        ch[k] = { oldValue: getOne(k), newValue: v };
        if (k.startsWith('stats.reset.')) {
          // a popup "Reset totals": what stats.js would do on the site, at once
          const site = k.slice(12);
          localStorage.removeItem(P + 'mock.' + site);
          localStorage.setItem(P + 'mock.' + site, JSON.stringify({ made: dayKey(new Date()), days: {}, likes: 0, ms: 0 }));
          if (SITES[site]) { localStorage.setItem(SITES[site] + '.total.v1', JSON.stringify({ ms: 0, likes: 0, sessions: 1, since: Date.now() })); sessionStorage.removeItem(SITES[site] + '.session.v1'); }
          continue;
        }
        localStorage.setItem(P + k, JSON.stringify(v));
      }
      fire(ch);
      if ('rice.settings' in obj) tellShell({ pg: 'addon-settings' });
    },
    async remove(keys) {
      const ch = {};
      for (const k of [].concat(keys)) { ch[k] = { oldValue: getOne(k) }; localStorage.removeItem(P + k); }
      fire(ch);
    },
    async clear() { for (const k of Object.keys(localStorage)) if (k.startsWith(P)) localStorage.removeItem(k); },
  };
  // tabs.sendMessage: the add-on page passes it to the mock site and brings the answer back
  let asks = 0;
  const waiting = new Map();
  window.addEventListener('message', (e) => {
    const d = e.data;
    if (e.source !== window.parent || !d || d.pg !== 'rice-reply' || !waiting.has(d.id)) return;
    const w = waiting.get(d.id); waiting.delete(d.id); clearTimeout(w.t); w.ok(d.result);
  });
  function ask(msg) {
    return new Promise((ok, no) => {
      const id = ++asks;
      waiting.set(id, { ok, t: setTimeout(() => { waiting.delete(id); no(new Error('no page')); }, 1500) });
      tellShell({ pg: 'rice-send', id, msg });
    });
  }
  function tellShell(msg) { try { window.parent.postMessage(msg, '*'); } catch (e) { /* ignore */ } }
  // likes made in another playground tab show up here too
  window.addEventListener('storage', (e) => {
    if (e.key && /Tracker\.total\.v1$/.test(e.key)) fire({ ['stats.' + Object.keys(SITES).find((s) => e.key.startsWith(SITES[s]))]: {} });
  });
  let shell = {};
  try { shell = JSON.parse(localStorage.getItem('pg.shell.v1')) || {}; } catch (e) { /* ignore */ }
  const tab = { id: 1, active: true, url: URLS[shell.from] || URLS.x, title: 'Playground' };
  const noop = () => {};
  const event = () => ({ addListener: noop, removeListener: noop, hasListener: () => false });
  const version = (window.parent.PG_VERSIONS || { scripts: {} }).scripts.addon;
  window.browser = {
    storage: { local, sync: local, onChanged: { addListener: (fn) => listeners.push(fn), removeListener: (fn) => { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); }, hasListener: (fn) => listeners.includes(fn) } },
    tabs: {
      query: async () => [tab],
      reload: async () => tellShell({ pg: 'addon-reload' }),
      sendMessage: (id, msg) => ask(msg),
      create: async (o) => { tellShell({ pg: 'nav', url: String((o && o.url) || '') }); return tab; },
      update: async () => tab,
      executeScript: async () => [],
      onActivated: event(), onUpdated: event(),
    },
    runtime: {
      id: 'ricing-looks@mr-viiri.github.io',
      sendMessage: async () => undefined,
      onMessage: event(),
      getURL: (p) => new URL('../' + String(p).replace(/^\//, ''), location.href).href,
      getManifest: () => ({ name: 'Ricing', version: (version && version.version) || '' }),
      openOptionsPage: async () => undefined,
    },
  };
  window.chrome = window.chrome || window.browser;
  window.close = () => tellShell({ pg: 'addon-close' });
})();
