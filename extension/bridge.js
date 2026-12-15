// Shares "My presets" between YouTube, X, Instagram and Pinterest. It does the job of the old
// Star Presets Sync / Wind & Water Presets Sync userscripts, with the extension's own storage, and talks
// to the looks with the same page events (JSON strings):
//   <ns>-presets-op   (from a look)  {op: 'hello' | 'save' | 'delete', preset?, name?}
//   <ns>-presets-sync (to the looks) the whole list
// Each theme keeps its own list: star (Stars), ww (Night Wind), water (Underwater).
(function () {
  'use strict';
  if (window.top !== window || window.__riceBridge) return;
  window.__riceBridge = true;

  const NS = { star: 'presets.star', ww: 'presets.ww', water: 'presets.water' };

  function cleanList(a) {
    return Array.isArray(a) ? a.filter((p) => p && typeof p.name === 'string' && p.s && typeof p.s === 'object') : [];
  }
  async function list(ns) {
    const got = await browser.storage.local.get(NS[ns]);
    return cleanList(got[NS[ns]]);
  }
  async function send(ns, a) {
    if (!a) a = await list(ns);
    document.dispatchEvent(new CustomEvent(ns + '-presets-sync', { detail: JSON.stringify(a) }));
  }

  // one change at a time, so two quick saves don't overwrite each other
  let chain = Promise.resolve();
  function later(fn) {
    chain = chain.then(fn).catch((e) => console.error('[ricing presets]', e));
  }

  for (const ns of Object.keys(NS)) {
    document.addEventListener(ns + '-presets-op', (e) => {
      let op;
      try { op = JSON.parse(e.detail); } catch (err) { return; }
      if (!op || typeof op !== 'object') return;
      later(async () => {
        let a = await list(ns);
        if (op.op === 'save' && op.preset && typeof op.preset.name === 'string' && op.preset.s) {
          a = a.filter((p) => p.name !== op.preset.name)
            .concat({ name: op.preset.name.slice(0, 30), s: op.preset.s, at: op.preset.at || Date.now() });
          await browser.storage.local.set({ [NS[ns]]: a });   // storage.onChanged below tells every tab
        } else if (op.op === 'delete' && typeof op.name === 'string') {
          await browser.storage.local.set({ [NS[ns]]: a.filter((p) => p.name !== op.name) });
        } else if (op.op === 'hello') {
          await send(ns, a);
        }
      });
    });
  }

  // The Simple / Advanced choice of the cog menus: the looks keep it in the site's localStorage ("rice.menuMode");
  // the add-on keeps one copy for every site and new tab, set here before the looks start and in the popup.
  const MK = 'rice.menuMode';
  const okMode = (v) => v === 'simple' || v === 'advanced';
  let lastMode = null;
  const pageMode = () => { try { return localStorage.getItem(MK); } catch (e) { return null; } };
  browser.storage.local.get(MK).then((o) => {
    if (okMode(o[MK])) {
      lastMode = o[MK];
      if (pageMode() !== lastMode) try { localStorage.setItem(MK, lastMode); } catch (e) { /* ignore */ }
    } else {
      lastMode = okMode(pageMode()) ? pageMode() : null;
      if (lastMode) browser.storage.local.set({ [MK]: lastMode });
    }
  });
  // switched in a cog menu on this page: tell every other site
  setInterval(() => {
    const v = pageMode();
    if (okMode(v) && v !== lastMode) { lastMode = v; browser.storage.local.set({ [MK]: v }); }
  }, 2000);

  // a preset saved or deleted in any tab shows up here straight away
  browser.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes[MK] && okMode(changes[MK].newValue) && changes[MK].newValue !== pageMode()) {
      lastMode = changes[MK].newValue;
      try { localStorage.setItem(MK, lastMode); } catch (e) { /* ignore */ }
    }
    for (const ns of Object.keys(NS)) {
      if (changes[NS[ns]]) send(ns, cleanList(changes[NS[ns]].newValue));
    }
  });
})();
