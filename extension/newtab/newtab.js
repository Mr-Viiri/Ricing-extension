// Firefox opens this page for every new tab. It pulls the new tab you picked in the popup
// (star.html, wind.html, water.html or city.html, each with its own script) into itself, so the address bar stays empty.
(function () {
  'use strict';
  const PAGES = { star: 'star', wind: 'wind', water: 'water', city: 'city' };

  async function choice() {
    let c = null;
    try { c = localStorage.getItem('rice.newtab'); } catch (e) { /* ignore */ }
    if (PAGES[c]) return c;
    try {
      const got = await browser.storage.local.get('rice.settings');
      const s = got['rice.settings'];
      if (s && PAGES[s.newtab]) return s.newtab;
    } catch (e) { /* ignore */ }
    return 'wind';
  }

  // the cog menus' Simple / Advanced choice is shared with the sites through the add-on's storage
  const MK = 'rice.menuMode';
  const okMode = (v) => v === 'simple' || v === 'advanced';
  async function syncMode() {
    let last = null;
    try {
      const o = await browser.storage.local.get(MK);
      if (okMode(o[MK])) { last = o[MK]; localStorage.setItem(MK, last); }
    } catch (e) { /* ignore */ }
    setInterval(() => {
      let v = null;
      try { v = localStorage.getItem(MK); } catch (e) { return; }
      if (okMode(v) && v !== last) { last = v; browser.storage.local.set({ [MK]: v }); }
    }, 2000);
  }

  async function show() {
    await syncMode();
    const name = PAGES[await choice()];
    const res = await fetch(name + '.html');
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
    if (doc.documentElement.lang) document.documentElement.lang = doc.documentElement.lang;
    document.title = doc.title || 'New Tab';
    for (const el of doc.head.querySelectorAll('style, link[rel="icon"]')) {
      document.head.appendChild(document.importNode(el, true));
    }
    for (const a of doc.body.attributes) document.body.setAttribute(a.name, a.value);
    for (const n of Array.from(doc.body.childNodes)) document.body.appendChild(document.importNode(n, true));
    const s = document.createElement('script');
    s.src = name + '.js';
    document.body.appendChild(s);
  }

  if (document.body) show();
  else document.addEventListener('DOMContentLoaded', show, { once: true });
})();
