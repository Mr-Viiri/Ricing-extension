// The popup (also the add-on's Options page): a look per site, the tracker per site, the new tab.
/* global RICE */
'use strict';

let state = null;
let activeTab = null;

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function seg(options, value, onPick) {
  const box = el('span', 'seg');
  for (const [id, name] of options) {
    const b = el('button', null, name);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(id === value));
    b.addEventListener('click', () => {
      for (const o of box.children) o.setAttribute('aria-pressed', String(o === b));
      onPick(id);
    });
    box.appendChild(b);
  }
  return box;
}

function siteOfTab() {
  if (!activeTab || !activeTab.url) return null;
  let host;
  try { host = new URL(activeTab.url).hostname; } catch (e) { return null; }
  if (/(^|\.)youtube\.com$/.test(host)) return 'yt';
  if (/(^|\.)(x|twitter)\.com$/.test(host)) return 'x';
  if (/(^|\.)instagram\.com$/.test(host)) return 'ig';
  if (/(^|\.)pinterest\.com$/.test(host)) return 'pn';
  return null;
}

async function change(siteId) {
  await RICE.save(state);
  const here = siteOfTab();
  if (here && (siteId === here)) document.getElementById('reload').hidden = false;
}

function trackerHint(id) {
  const p = state.sites[id];
  return p.tracker ? '' : 'panel hidden, still counts likes';
}

function render() {
  const box = document.getElementById('sites');
  box.textContent = '';
  for (const [id, site] of Object.entries(RICE.SITES)) {
    const row = el('div', 'site');
    const top = el('div', 'row');
    top.appendChild(el('span', 'label', site.name));
    const looks = Object.entries(RICE.LOOKS).filter(([, l]) => l.sites.includes(id)).map(([k, l]) => [k, l.name]);
    top.appendChild(seg(looks, state.sites[id].look, (look) => {
      state.sites[id].look = look;
      hint.textContent = trackerHint(id);
      change(id);
    }));
    row.appendChild(top);

    const t = el('div', 'row tracker');
    const sw = el('label', 'switch');
    const cb = el('input');
    cb.type = 'checkbox';
    cb.checked = state.sites[id].tracker;
    cb.addEventListener('change', () => {
      state.sites[id].tracker = cb.checked;
      hint.textContent = trackerHint(id);
      change(id);
    });
    sw.appendChild(cb);
    sw.appendChild(el('span', null, 'Tracker panel'));
    t.appendChild(sw);
    const hint = el('span', 'hint', trackerHint(id));
    t.appendChild(hint);
    row.appendChild(t);
    box.appendChild(row);
  }

  const nt = document.getElementById('newtab');
  nt.replaceWith(Object.assign(seg(Object.entries(RICE.NEWTABS).map(([k, v]) => [k, v.name]), state.newtab, (v) => {
    state.newtab = v;
    try { localStorage.setItem('rice.newtab', v); } catch (e) { /* ignore */ }
    RICE.save(state);
  }), { id: 'newtab' }));
}

async function renderMode() {
  const MK = 'rice.menuMode';
  const o = await browser.storage.local.get(MK);
  const cur = o[MK] === 'advanced' ? 'advanced' : 'simple';
  const box = seg([['simple', 'Simple'], ['advanced', 'Advanced']], cur, (v) => {
    try { localStorage.setItem(MK, v); } catch (e) { /* ignore */ }
    browser.storage.local.set({ [MK]: v });
  });
  box.id = 'menumode';
  box.title = 'How many settings the cog menus show, on every site and new tab';
  document.getElementById('menumode').replaceWith(box);
}

document.getElementById('reload').addEventListener('click', async () => {
  if (activeTab) await browser.tabs.reload(activeTab.id);
  window.close();
});

(async () => {
  try { [activeTab] = await browser.tabs.query({ active: true, currentWindow: true }); } catch (e) { /* ignore */ }
  state = await RICE.load();
  render();
  renderMode();
})();
