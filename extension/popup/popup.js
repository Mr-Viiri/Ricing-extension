// The popup (also the add-on's Options page), built like a small dark menu:
// Enabled, what runs on this tab, one row per rice (Stars >, Night Wind >, Underwater >) that opens the sites
// and new tab using it, Tracker > (summary + panel on/off per site), Settings > (cog menus Simple / Advanced).
/* global RICE */
'use strict';

const SVG = 'http://www.w3.org/2000/svg';
const ICONS = {
  check: 'M3 8.5l3 3 7-7',
  star: 'M8 1.5l1.7 4.3 4.6.3-3.5 3 1.1 4.5L8 11.2 4.1 13.6l1.1-4.5-3.5-3 4.6-.3z',
  moon: 'M10.5 2.2A6 6 0 1 0 13.8 10 4.8 4.8 0 0 1 10.5 2.2z',
  fish: 'M2 8c2.2-3 6.5-4 9.5-1.2L14 5v6l-2.5-1.8C8.5 12 4.2 11 2 8zM6 7.4v.2',
  chart: 'M2.5 13.5h11M4.5 11V8M8 11V4.5M11.5 11V6.5',
  gear: 'M8 5.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4',
  info: 'M8 7v4.5M8 4.6v.2M8 1.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z',
  off: 'M4 4l8 8M12 4l-8 8',
  power: 'M8 2v5M4.6 4.2a5 5 0 1 0 6.8 0',
  reload: 'M13 8a5 5 0 1 1-1.5-3.6M13 2.5v3h-3',
  right: 'M6 3.5L10.5 8 6 12.5',
  left: 'M10 3.5L5.5 8 10 12.5',
  tab: 'M2 4.5h12v8H2zM2 7h12',
  panel: 'M2.5 3.5h11v9h-11zM2.5 6.5h11',
  github: 'M8 1.5a6.5 6.5 0 0 0-2 12.7c.3 0 .4-.1.4-.3v-1.2c-1.8.4-2.2-.8-2.2-.8-.3-.7-.7-.9-.7-.9-.6-.4 0-.4 0-.4.6 0 1 .7 1 .7.6 1 1.5.7 1.9.5 0-.4.2-.7.4-.9-1.4-.2-3-.7-3-3.2 0-.7.3-1.3.7-1.7-.1-.2-.3-.8 0-1.7 0 0 .6-.2 1.8.7a6 6 0 0 1 3.2 0c1.2-.9 1.8-.7 1.8-.7.3.9.1 1.5 0 1.7.4.4.7 1 .7 1.7 0 2.5-1.5 3-3 3.2.3.2.5.6.5 1.2v1.8c0 .2.1.3.4.3A6.5 6.5 0 0 0 8 1.5z',
};
const RICE_ICON = { stars: 'star', wind: 'moon', water: 'fish' };
const RICE_TAB = { stars: 'star', wind: 'wind', water: 'water' };   // look id -> new tab id

let state = null;
let activeTab = null;
let menuMode = 'simple';
let changedHere = false;

function icon(name, cls) {
  const s = document.createElementNS(SVG, 'svg');
  s.setAttribute('viewBox', '0 0 16 16');
  s.setAttribute('fill', 'none');
  s.setAttribute('stroke', 'currentColor');
  s.setAttribute('stroke-width', '1.5');
  s.setAttribute('stroke-linecap', 'round');
  s.setAttribute('stroke-linejoin', 'round');
  if (cls) s.setAttribute('class', cls);
  if (name === 'github') { s.setAttribute('fill', 'currentColor'); s.setAttribute('stroke', 'none'); }
  const p = document.createElementNS(SVG, 'path');
  p.setAttribute('d', ICONS[name] || '');
  s.appendChild(p);
  return s;
}
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
// one menu row: icon, label (+ small second line), something on the right; onClick makes it a button
function item({ ic, label, sub, end, endIcon, onClick, cls, iconCls }) {
  const r = el(onClick ? 'button' : 'div', 'item' + (cls ? ' ' + cls : '') + (onClick ? '' : ' info'));
  if (onClick) { r.type = 'button'; r.addEventListener('click', onClick); }
  const i = el('span', 'ic');
  if (ic) i.appendChild(icon(ic, iconCls));
  r.appendChild(i);
  const t = el('span', 'tx', label);
  if (sub) t.appendChild(el('small', null, sub));
  r.appendChild(t);
  if (end || endIcon) {
    const e = el('span', 'end', end || null);
    if (endIcon) e.appendChild(icon(endIcon));
    r.appendChild(e);
  }
  return r;
}
const sep = () => el('div', 'sep');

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

async function save(siteChanged) {
  await RICE.save(state);
  if (siteChanged === true || (siteChanged && siteChanged === siteOfTab())) changedHere = true;
}

function show(page) {
  document.getElementById('menu').hidden = page !== 'menu';
  document.getElementById('trackerpage').hidden = page !== 'tracker';
  window.scrollTo(0, 0);
}

function looksUsing(look) {
  return Object.keys(RICE.SITES).filter((id) => state.sites[id].look === look).map((id) => RICE.SITES[id].name);
}

// ---------- main menu ----------
function mainMenu() {
  const m = document.getElementById('menu');
  m.textContent = '';
  m.appendChild(item({
    ic: state.enabled ? 'check' : 'off', iconCls: state.enabled ? 'check' : '', label: state.enabled ? 'Enabled' : 'Disabled',
    sub: state.enabled ? null : 'No looks or tracker on any site',
    onClick: () => { state.enabled = !state.enabled; save(true); mainMenu(); },
  }));
  const here = siteOfTab();
  if (here) {
    const look = state.sites[here].look;
    m.appendChild(item({ ic: 'info', label: !state.enabled ? 'Nothing is running here'
      : (look === 'off' ? 'No look on ' + RICE.SITES[here].name : RICE.LOOKS[look].name + ' on ' + RICE.SITES[here].name) }));
  } else {
    m.appendChild(item({ ic: 'info', label: 'Not a rice site', sub: 'YouTube, X, Instagram, Pinterest and the new tab' }));
  }
  if (changedHere) {
    m.appendChild(item({ ic: 'reload', label: 'Reload this tab to see it', cls: 'reload', onClick: async () => {
      if (activeTab) await browser.tabs.reload(activeTab.id);
      window.close();
    } }));
  }
  m.appendChild(sep());
  for (const look of ['stars', 'wind', 'water']) {
    const on = looksUsing(look);
    const nt = state.newtab === RICE_TAB[look] ? ['New tab'] : [];
    const all = on.concat(nt);
    m.appendChild(item({
      ic: RICE_ICON[look], label: RICE.LOOKS[look].name, sub: all.length ? all.join(', ') : 'Not used',
      endIcon: 'right', onClick: () => riceMenu(look),
    }));
  }
  m.appendChild(sep());
  m.appendChild(item({ ic: 'chart', label: 'Tracker', sub: 'Likes and time, panel on or off', endIcon: 'right', onClick: trackerPage }));
  m.appendChild(item({ ic: 'gear', label: 'Settings', sub: 'Cog menus: ' + (menuMode === 'advanced' ? 'Advanced' : 'Simple'), endIcon: 'right', onClick: settingsMenu }));
  m.appendChild(sep());
  const f = el('div', 'foot');
  f.appendChild(icon('github'));
  const a = el('a', null, 'Help | GitHub');
  a.href = 'https://github.com/Mr-Viiri/ricing-extension#readme';
  a.target = '_blank';
  f.appendChild(a);
  m.appendChild(f);
  show('menu');
}

function backRow(label, to) {
  return item({ ic: 'left', label, cls: 'back', onClick: to });
}

// ---------- one rice: which sites (and the new tab) use it ----------
function riceMenu(look) {
  const m = document.getElementById('menu');
  m.textContent = '';
  m.appendChild(backRow(RICE.LOOKS[look].name, mainMenu));
  m.appendChild(sep());
  m.appendChild(el('div', 'title', 'Use it on'));
  for (const [id, site] of Object.entries(RICE.SITES)) {
    if (!RICE.LOOKS[look].sites.includes(id)) continue;
    const on = state.sites[id].look === look;
    const other = state.sites[id].look;
    m.appendChild(item({
      ic: on ? 'check' : null, iconCls: 'check', label: site.name,
      sub: on ? null : (other === 'off' ? 'No look now' : 'Now ' + RICE.LOOKS[other].name),
      onClick: () => { state.sites[id].look = on ? 'off' : look; save(id); riceMenu(look); },
    }));
  }
  m.appendChild(sep());
  const tab = RICE_TAB[look];
  const ntOn = state.newtab === tab;
  m.appendChild(item({
    ic: ntOn ? 'check' : 'tab', iconCls: ntOn ? 'check' : '', label: 'New tab',
    sub: ntOn ? null : 'Now ' + RICE.NEWTABS[state.newtab].name,
    onClick: () => {
      state.newtab = tab;
      try { localStorage.setItem('rice.newtab', tab); } catch (e) { /* ignore */ }
      save();
      riceMenu(look);
    },
  }));
  m.appendChild(el('p', 'note', 'Click a site to use ' + RICE.LOOKS[look].name + ' there, again to turn the look off. '
    + 'Its own settings are in the cog on the page.'));
}

// ---------- settings ----------
function settingsMenu() {
  const m = document.getElementById('menu');
  m.textContent = '';
  m.appendChild(backRow('Settings', mainMenu));
  m.appendChild(sep());
  m.appendChild(el('div', 'title', 'Cog menus on every site and new tab'));
  for (const [mode, label, sub] of [['simple', 'Simple', 'The main settings'], ['advanced', 'Advanced', 'Every setting']]) {
    const on = menuMode === mode;
    m.appendChild(item({
      ic: on ? 'check' : null, iconCls: 'check', label, sub,
      onClick: () => {
        menuMode = mode;
        try { localStorage.setItem('rice.menuMode', mode); } catch (e) { /* ignore */ }
        browser.storage.local.set({ 'rice.menuMode': mode });
        settingsMenu();
      },
    }));
  }
}

// ---------- tracker (summary from tracker.js + panel per site) ----------
function trackerPage() {
  const head = document.getElementById('trhead');
  head.textContent = '';
  head.appendChild(backRow('Tracker', mainMenu));
  head.appendChild(sep());
  const panels = document.getElementById('trpanels');
  panels.textContent = '';
  panels.appendChild(sep());
  panels.appendChild(el('div', 'title', 'Show the panel on'));
  for (const [id, site] of Object.entries(RICE.SITES)) {
    const on = state.sites[id].tracker;
    panels.appendChild(item({
      ic: on ? 'check' : 'panel', iconCls: on ? 'check' : '', label: site.name,
      sub: on ? null : 'Hidden, still counts likes',
      onClick: () => { state.sites[id].tracker = !on; save(id); trackerPage(); },
    }));
  }
  show('tracker');
}

(async () => {
  try { [activeTab] = await browser.tabs.query({ active: true, currentWindow: true }); } catch (e) { /* ignore */ }
  state = await RICE.load();
  try {
    const o = await browser.storage.local.get('rice.menuMode');
    if (o['rice.menuMode'] === 'advanced') menuMode = 'advanced';
  } catch (e) { /* ignore */ }
  mainMenu();
})();
