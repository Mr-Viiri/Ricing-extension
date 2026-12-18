// The popup (also the add-on's Options page), built like a small dark menu:
// Enabled, what runs on this tab, one row per rice (Space >, Wind >, Underwater >, Night city >) that opens the sites and new tab
// using it plus that look's own settings for this tab, and Tracker > (a short summary + panel on/off).
/* global RICE, applyMenuColor */
'use strict';

const SVG = 'http://www.w3.org/2000/svg';
const ICONS = {
  check: 'M3 8.5l3 3 7-7',
  plus: 'M8 4.5v7M4.5 8h7',
  star: 'M8 1.5l1.7 4.3 4.6.3-3.5 3 1.1 4.5L8 11.2 4.1 13.6l1.1-4.5-3.5-3 4.6-.3z',
  moon: 'M10.5 2.2A6 6 0 1 0 13.8 10 4.8 4.8 0 0 1 10.5 2.2z',
  fish: 'M2 8c2.2-3 6.5-4 9.5-1.2L14 5v6l-2.5-1.8C8.5 12 4.2 11 2 8zM6 7.4v.2',
  city: 'M1.5 14.5h13M2.5 14.5V8h3v6.5M5.5 14.5V3.5h4v11M9.5 14.5V6.5h4v8M7 5.5v.1M7 8v.1M7 10.5v.1M11.5 9v.1M11.5 11.5v.1',
  rain: 'M4.5 9.5a3 3 0 0 1-.4-6 4 4 0 0 1 7.7-1A3.3 3.3 0 0 1 11.5 9.5zM5 11.5l-1 2.5M8 11.5l-1 2.5M11 11.5l-1 2.5',
  cave: 'M1.5 13.5L4 6.5 6.5 3l3 1.5L12 7l2.5 6.5zM5.5 13.5c0-2 1.1-3.5 2.5-3.5s2.5 1.5 2.5 3.5',
  drop: 'M8 2c2.3 3 4 5.2 4 7.3a4 4 0 0 1-8 0C4 7.2 5.7 5 8 2z',
  chart: 'M2.5 13.5h11M4.5 11V8M8 11V4.5M11.5 11V6.5',
  gear: 'M8 5.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4',
  info: 'M8 7v4.5M8 4.6v.2M8 1.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z',
  off: 'M4 4l8 8M12 4l-8 8',
  power: 'M8 2v5M4.6 4.2a5 5 0 1 0 6.8 0',
  reload: 'M13 8a5 5 0 1 1-1.5-3.6M13 2.5v3h-3',
  right: 'M6 3.5L10.5 8 6 12.5',
  bolt: 'M9 1.5L3.5 9H8l-1 5.5L12.5 7H8z',
  galaxy: 'M8 6.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM2.5 8c0-3 2.5-5 5.5-5M13.5 8c0 3-2.5 5-5.5 5',
  spark: 'M2.5 13.5L8.5 7.5M9.5 2.5l1 3 3 1-3 1-1 3-1-3-3-1 3-1z',
  palette: 'M8 2a6 6 0 1 0 0 12c1 0 1-1 .5-1.7-.6-.8 0-1.8 1-1.8H11a3 3 0 0 0 3-3C14 4.5 11.3 2 8 2zM5 7.5v.1M8 5v.1M11 7v.1',
  cloud: 'M4.5 12.5a3 3 0 0 1-.4-6 4 4 0 0 1 7.7-1A3.3 3.3 0 0 1 11.5 12.5z',
  aurora: 'M1.5 9c2-4 4.5-5.5 6.5-3s4.5 1 6.5-3M3.5 13.5V9.6M6 13.5V7.2M8.5 13.5V7.8M11 13.5V6.4M13.5 13.5V4.6',
  wind: 'M2 6h8a2 2 0 1 0-2-2M2 10h10a2 2 0 1 1-2 2',
  swirl: 'M8 8m-1 0a1 1 0 1 0 2 0a3 3 0 1 0-6 0a5 5 0 1 0 10 0',
  sun: 'M8 5.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM8 1.5v1.5M3.4 3.4l1 1M12.6 3.4l-1 1M1.5 8H3M13 8h1.5',
  wave: 'M1.5 6c1.5-1.5 3-1.5 4.3 0s2.8 1.5 4.3 0 3-1.5 4.4 0M1.5 10.5c1.5-1.5 3-1.5 4.3 0s2.8 1.5 4.3 0 3-1.5 4.4 0',
  dots: 'M4 4v.1M11 3v.1M7.5 7.5v.1M3.5 11v.1M12 10.5v.1M8.5 13v.1',
  bookmark: 'M4 2.5h8v11l-4-3-4 3z',
  marker: 'M2.5 3.5h11L8 13.5zM8 7v.1',
  sparkle: 'M8 1.5c.4 3.4 1.9 5.6 6 6.5-4.1.9-5.6 3.1-6 6.5-.4-3.4-1.9-5.6-6-6.5 4.1-.9 5.6-3.1 6-6.5z',
  sliders: 'M2.5 4.5h7M12.5 4.5h1M2.5 11.5h1M6.5 11.5h7M11 3v3M5 10v3',
  left: 'M10 3.5L5.5 8 10 12.5',
  tab: 'M2 4.5h12v8H2zM2 7h12',
  image: 'M2.5 3.5h11v9h-11zM2.5 11l3.5-3.5 3 3 2-2 2.5 2.5M10.5 6v.1',
  panel: 'M2.5 3.5h11v9h-11zM2.5 6.5h11',
  github: 'M8 1.5a6.5 6.5 0 0 0-2 12.7c.3 0 .4-.1.4-.3v-1.2c-1.8.4-2.2-.8-2.2-.8-.3-.7-.7-.9-.7-.9-.6-.4 0-.4 0-.4.6 0 1 .7 1 .7.6 1 1.5.7 1.9.5 0-.4.2-.7.4-.9-1.4-.2-3-.7-3-3.2 0-.7.3-1.3.7-1.7-.1-.2-.3-.8 0-1.7 0 0 .6-.2 1.8.7a6 6 0 0 1 3.2 0c1.2-.9 1.8-.7 1.8-.7.3.9.1 1.5 0 1.7.4.4.7 1 .7 1.7 0 2.5-1.5 3-3 3.2.3.2.5.6.5 1.2v1.8c0 .2.1.3.4.3A6.5 6.5 0 0 0 8 1.5z',
};
const RICE_ICON = { stars: 'star', wind: 'moon', water: 'fish', city: 'city' };
const RICE_TAB = { stars: 'star', wind: 'wind', water: 'water', city: 'city' };   // look id -> new tab id

let state = null;
let activeTab = null;
let menuMode = 'simple';
let changedHere = false;

const cosmic = () => document.documentElement.classList.contains('theme-cosmic');
const orbit = () => document.documentElement.classList.contains('theme-orbit');
const theme = () => (cosmic() ? 'cosmic' : orbit() ? 'orbit' : 'classic');
// Orbit style: a small mono "signal" line with the time, like a star-map readout
function readout() {
  const d = el('div', 'readout');
  d.appendChild(el('span', 'ro-k', 'M.SEQ RICING'));
  d.appendChild(el('b', null, 'v' + browser.runtime.getManifest().version));
  const t = el('span', 'ro-t');
  const tick = () => { t.textContent = new Date().toTimeString().slice(0, 8); };
  tick();
  clearInterval(readout.timer);
  readout.timer = setInterval(tick, 1000);
  d.appendChild(t);
  return d;
}
// a row of moon phases, drawn (no picture files): new, crescent, half, gibbous, full and back
function moonPhases() {
  const s = document.createElementNS(SVG, 'svg');
  s.setAttribute('viewBox', '0 0 120 12');
  s.setAttribute('class', 'phases');
  const add = (tag, a) => { const e = document.createElementNS(SVG, tag); for (const k in a) e.setAttribute(k, a[k]); s.appendChild(e); return e; };
  const lit = [0, 0.25, 0.5, 0.75, 1, 0.75, 0.5, 0.25, 0];
  lit.forEach((f, i) => {
    const cx = 8 + i * 13;
    add('circle', { cx, cy: 6, r: 4, class: 'ph-dark' });
    if (f > 0) {
      const right = i < 4 || i === 4;
      // lit part: a circle clipped by an ellipse makes the crescent / gibbous shape
      const w = Math.abs(1 - 2 * f) * 4;
      const sweep = right ? 1 : 0;
      const d = 'M' + cx + ' 2 A4 4 0 0 ' + sweep + ' ' + cx + ' 10 A' + w + ' 4 0 0 ' + (f > 0.5 ? sweep : 1 - sweep) + ' ' + cx + ' 2z';
      add('path', { d, class: 'ph-lit' });
    }
  });
  return s;
}
function setTheme(t) {
  document.documentElement.classList.toggle('theme-cosmic', t === 'cosmic');
  document.documentElement.classList.toggle('theme-orbit', t === 'orbit');
  try { localStorage.setItem('rice.menuTheme', t); } catch (e) { /* ignore */ }
  browser.storage.local.set({ 'rice.menuTheme': t });
}
const MENU_COLORS = [['', 'Theme colours'], ['#48a89a', 'Teal'], ['#ff5aa5', 'Pink'], ['#9b7bff', 'Violet'], ['#5fb4ff', 'Sky'],
  ['#7fd37a', 'Green'], ['#ffb547', 'Amber'], ['#ff6a5c', 'Coral']];
function menuColor() { try { return localStorage.getItem('rice.menuColor') || ''; } catch (e) { return ''; } }
function setMenuColor(hex) {
  applyMenuColor(hex);
  try { localStorage.setItem('rice.menuColor', hex); } catch (e) { /* ignore */ }
  browser.storage.local.set({ 'rice.menuColor': hex });
}
function colorPicker(done) {
  const cur = menuColor().toLowerCase();
  const g = el('div', 'mc');
  let known = false;
  for (const [hex, name] of MENU_COLORS) {
    const on = hex === cur;
    if (on) known = true;
    const b = el('button', 'mc-sw' + (hex ? '' : ' auto') + (on ? ' on' : ''));
    b.type = 'button';
    b.title = name;
    b.setAttribute('aria-label', name);
    if (hex) b.style.background = hex;
    b.addEventListener('click', () => { if (!on) { setMenuColor(hex); done(); } });
    g.appendChild(b);
  }
  const cu = el('label', 'mc-custom' + (!known ? ' on' : ''));
  cu.title = 'Your own colour';
  const inp = document.createElement('input');
  inp.type = 'color';
  inp.value = /^#[0-9a-f]{6}$/.test(cur) ? cur : '#48a89a';
  inp.addEventListener('input', () => applyMenuColor(inp.value));            // live while dragging
  inp.addEventListener('change', () => { setMenuColor(inp.value); done(); });
  cu.appendChild(inp);
  if (!known) cu.style.background = cur;
  g.appendChild(cu);
  g.appendChild(el('span', 'mc-name', known ? MENU_COLORS.find(([h]) => h === cur)[1] : 'Custom'));
  return g;
}
function animLevel() {
  const c = document.documentElement.classList;
  return c.contains('anim-1') ? '1' : c.contains('anim-3') ? '3' : '2';
}
function setAnim(l) {
  for (const n of ['1', '2', '3']) document.documentElement.classList.toggle('anim-' + n, n === l);
  try { localStorage.setItem('rice.menuAnim', l); } catch (e) { /* ignore */ }
  browser.storage.local.set({ 'rice.menuAnim': l });
}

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
  // the Cosmic menu style ticks with a little four-point sparkle
  if (name === 'check' && cosmic()) { name = 'sparkle'; s.setAttribute('fill', 'currentColor'); s.setAttribute('stroke-width', '0.6'); }
  if (name === 'check' && orbit()) name = 'marker';     // a hollow triangle with a dot, like a map marker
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
let lastClicked = null;
function item({ ic, label, sub, end, endIcon, onClick, cls, iconCls }) {
  const r = el(onClick ? 'button' : 'div', 'item' + (cls ? ' ' + cls : '') + (onClick ? '' : ' info'));
  if (onClick) {
    r.type = 'button';
    r.addEventListener('click', (e) => { lastClicked = label; setTimeout(() => { lastClicked = null; }, 400); onClick(e); });
  }
  if (ic === 'check' && label === lastClicked) r.classList.add('pop');   // the tick you just set pops in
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
  if (host === 'music.youtube.com') return 'ym';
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

// a page slides in a little from the side it comes from (only when the page changes, not when it redraws)
let lastPage = null;
let goingBack = false;
function nav(key, id) {
  const e = document.getElementById(id || 'menu');
  if (key === lastPage) { e.classList.remove('in-fwd', 'in-back'); goingBack = false; return; }   // a redraw: no glide-in again
  lastPage = key;
  e.classList.remove('in-fwd', 'in-back');
  void e.offsetWidth;          // restart the animation
  e.classList.add(goingBack ? 'in-back' : 'in-fwd');
  goingBack = false;
}

function show(page) {
  document.getElementById('menu').hidden = page !== 'menu';
  document.getElementById('trackerpage').hidden = page !== 'tracker';
  window.scrollTo(0, 0);
}

function looksUsing(look) {
  return Object.keys(RICE.SITES).filter((id) => state.sites[id].look === look).map((id) => RICE.SITES[id].name);
}

// ---------- rice picker (1.17.0, user picked "tabs + site chips") ----------
// Tabs for the four rices; under them the chosen rice's little scene with a chip per site (tap = on / off,
// the same as ticking it on the rice's page) and a row into that rice's page (per-site gears and settings).
const RICE_SCENE = {
  stars: { acc: '#b48cff', line: 'Stars and your own galaxy',
    bg: 'radial-gradient(1px 1px at 20% 30%, #fff, transparent), radial-gradient(1px 1px at 70% 20%, #fff, transparent), '
      + 'radial-gradient(1.5px 1.5px at 85% 70%, #ffd27a, transparent), radial-gradient(1px 1px at 35% 80%, #fff, transparent), '
      + 'radial-gradient(1px 1px at 55% 55%, #fff, transparent), radial-gradient(40% 30% at 60% 50%, #ff5aa566, transparent 70%), '
      + 'radial-gradient(70% 50% at 60% 50%, #b48cff55, transparent 70%), #05040f' },
  wind: { acc: '#9db8ff', line: 'Night sky, northern lights or clouds, the moon',
    bg: 'radial-gradient(9px 9px at 88% 16%, #f3ecd2 60%, transparent 70%), radial-gradient(55% 22% at 40% 30%, #28e49640, transparent 70%), radial-gradient(35% 14% at 30% 22%, #9646d730, transparent 70%), radial-gradient(60% 18% at 30% 62%, #c6d4ff33, transparent 70%), '
      + 'radial-gradient(50% 14% at 70% 82%, #c6d4ff26, transparent 70%), linear-gradient(#26305e, #0a0d1c)' },
  water: { acc: '#4fd1e0', line: 'Deep water, light and fish',
    bg: 'radial-gradient(2px 2px at 25% 70%, transparent 50%, #bff3ff99 60%, transparent 75%), '
      + 'radial-gradient(1.5px 1.5px at 80% 40%, transparent 40%, #bff3ff88 55%, transparent 75%), '
      + 'repeating-linear-gradient(105deg, transparent 0 14px, #7fe3ff14 14px 20px), linear-gradient(#0f5a86, #03111f)' },
  city: { acc: '#ff4d9a', line: 'A pixel city at night: rain and lightning, or fireworks',
    bg: 'linear-gradient(transparent 62%, #000 62%), '
      + [[8, 55, 10, 62], [20, 40, 8, 62], [30, 50, 12, 62], [44, 30, 9, 62], [55, 46, 11, 62], [68, 36, 8, 62], [78, 52, 12, 62], [90, 42, 10, 62]]
        .map(([x, t, wd]) => 'linear-gradient(#0b0b0e, #0b0b0e) ' + x + '% ' + t + '% / ' + wd + '% 40% no-repeat, ').join('')
      + 'radial-gradient(1.5px 1.5px at 22% 70%, #6b72e8, transparent), radial-gradient(1.5px 1.5px at 47% 76%, #f2c94c, transparent), '
      + 'radial-gradient(1.5px 1.5px at 63% 82%, #e8314f, transparent), radial-gradient(1.5px 1.5px at 81% 72%, #4fd07a, transparent), '
      + 'radial-gradient(1.5px 1.5px at 35% 88%, #ff4d9a, transparent), radial-gradient(1.5px 1.5px at 12% 84%, #6b72e8, transparent), '
      + 'repeating-linear-gradient(45deg, #3a3a42 0 2px, #26262c 2px 4px)' },
};
// 1.27.0 (user: "good animations for the rice selection", chips used to widen when picked and push others onto a new
// line): the picker updates itself in place. A pill glides under the tabs, the scene slides in from the side of the
// tab you picked, and every chip keeps a fixed icon slot (a plus turns into a tick), so picking never changes its width.
function ricePicker() {
  const here = siteOfTab();
  let cur = null;
  try { cur = localStorage.getItem('rice.riceTab'); } catch (e) { /* ignore */ }
  if (here && state.sites[here].look !== 'off' && !ricePicker.picked) cur = state.sites[here].look;
  if (!RICE_SCENE[cur]) cur = 'stars';
  const looks = Object.keys(RICE_SCENE);
  const g = el('div', 'rp');
  const tabs = el('div', 'rp-tabs');
  tabs.style.setProperty('--n', looks.length);
  const ind = el('div', 'rp-ind');
  tabs.appendChild(ind);
  const tabEls = {};
  for (const look of looks) {
    const t = el('button', 'rp-tab');
    t.type = 'button';
    t.style.setProperty('--ra', RICE_SCENE[look].acc);
    t.appendChild(icon(RICE_ICON[look]));
    t.appendChild(el('span', null, RICE.LOOKS[look].name));
    t.addEventListener('click', () => {
      if (look === cur) return;
      const dir = looks.indexOf(look) > looks.indexOf(cur) ? 'r' : 'l';
      ricePicker.picked = true;
      try { localStorage.setItem('rice.riceTab', look); } catch (e) { /* ignore */ }
      pick(look, dir);
    });
    tabEls[look] = t;
    tabs.appendChild(t);
  }
  g.appendChild(tabs);
  let card = null;

  function pick(look, dir) {
    cur = look;
    const sc = RICE_SCENE[look];
    g.style.setProperty('--ra', sc.acc);
    ind.style.setProperty('--i', looks.indexOf(look));
    ind.style.setProperty('--ra', sc.acc);
    for (const [k, t] of Object.entries(tabEls)) {
      t.classList.toggle('on', k === look);
      t.classList.remove('bump');
      if (k === look && dir) { void t.offsetWidth; t.classList.add('bump'); }
    }
    const c = buildCard(look);
    if (dir) c.classList.add('sw-' + dir);
    if (card) {
      const old = card;
      if (dir) {                                                   // the old scene slides out under the new one
        old.classList.add('out-' + dir);
        old.style.top = old.offsetTop + 'px';
        setTimeout(() => old.remove(), 320);
      } else old.remove();
    }
    g.appendChild(c);
    card = c;
  }

  function buildCard(look) {
    const sc = RICE_SCENE[look];
    const cd = el('div', 'rp-card');
    cd.style.background = sc.bg;
    cd.appendChild(el('div', 'rp-line', sc.line));
    const chips = el('div', 'rp-chips');
    let n = 0;
    const chip = (label, on, click) => {
      const c = el('button', 'rp-chip' + (on ? ' on' : ''));
      c.type = 'button';
      c.style.setProperty('--d', (n++ * 0.035).toFixed(3) + 's');
      const ck = el('span', 'rp-ck');
      ck.appendChild(icon('plus'));
      ck.appendChild(icon('check'));
      c.appendChild(ck);
      c.appendChild(el('span', null, label));
      c.addEventListener('click', () => {
        c.classList.remove('pop');
        void c.offsetWidth;
        c.classList.add('pop');
        click(c);
      });
      chips.appendChild(c);
      return c;
    };
    for (const [id, site] of Object.entries(RICE.SITES)) {
      chip(site.name, state.sites[id].look === look, async (c) => {
        const on = state.sites[id].look === look;
        state.sites[id].look = on ? 'off' : look;
        c.classList.toggle('on', !on);
        await save(id);
        if (id === here) refreshHere();                             // the "<rice> on <site>" line and reload row
      });
    }
    const tab = RICE_TAB[look];
    if (tab && RICE.NEWTABS[tab]) {
      chip('New tab', state.newtab === tab, (c) => {
        state.newtab = tab;
        c.classList.add('on');
        try { localStorage.setItem('rice.newtab', tab); } catch (e) { /* ignore */ }
        save();
      });
    }
    cd.appendChild(chips);
    const more = el('button', 'rp-more');
    more.type = 'button';
    more.appendChild(icon('gear'));
    more.appendChild(el('span', null, RICE.LOOKS[look].name + ' settings'));
    more.appendChild(icon('right'));
    more.addEventListener('click', () => riceMenu(look));
    cd.appendChild(more);
    return cd;
  }

  pick(cur, null);
  return g;
}

// the main menu's top rows (Enabled, "<rice> on <site>", Reload), redrawn without touching the rice picker
function hereRows() {
  const box = el('div', 'here-rows');
  box.appendChild(item({
    ic: state.enabled ? 'check' : 'off', iconCls: state.enabled ? 'check' : '', label: state.enabled ? 'Enabled' : 'Disabled',
    sub: state.enabled ? null : 'No looks or tracker on any site',
    onClick: () => { state.enabled = !state.enabled; save(true); mainMenu(); },
  }));
  const here = siteOfTab();
  if (here) {
    const look = state.sites[here].look;
    box.appendChild(item({ ic: 'info', label: !state.enabled ? 'Nothing is running here'
      : (look === 'off' ? 'No look on ' + RICE.SITES[here].name : RICE.LOOKS[look].name + ' on ' + RICE.SITES[here].name) }));
  } else {
    box.appendChild(item({ ic: 'info', label: 'Not a rice site', sub: 'YouTube, YouTube Music, X, Instagram, Pinterest and the new tab' }));
  }
  if (changedHere) {
    box.appendChild(item({ ic: 'reload', label: 'Reload this tab to see it', cls: 'reload', onClick: async () => {
      if (activeTab) await browser.tabs.reload(activeTab.id);
      window.close();
    } }));
  }
  return box;
}
function refreshHere() {
  const old = document.querySelector('#menu > .here-rows');
  if (!old) return;
  const hadReload = !!old.querySelector('.reload');
  const box = hereRows();
  const r = box.querySelector('.reload');
  if (r && !hadReload) r.classList.add('row-new');
  old.replaceWith(box);
}

// ---------- main menu ----------
function mainMenu() {
  const m = document.getElementById('menu');
  m.textContent = '';
  nav('main');
  m.appendChild(hereRows());
  m.appendChild(sep());
  m.appendChild(ricePicker());
  m.appendChild(sep());
  m.appendChild(item({ ic: 'chart', label: 'Tracker', sub: 'Your likes', endIcon: 'right', onClick: trackerPage }));
  m.appendChild(item({ ic: 'gear', label: 'Settings', sub: 'Theme, animations, frame rate', endIcon: 'right', onClick: settingsPage }));
  m.appendChild(sep());
  const f = el('div', 'foot');
  f.appendChild(icon('github'));
  const a = el('a', null, 'Help | GitHub');
  if (cosmic()) { const mp = moonPhases(); mp.classList.add('foot-phases'); f.appendChild(mp); }
  a.href = 'https://github.com/Mr-Viiri/ricing-extension#readme';
  a.target = '_blank';
  f.appendChild(a);
  m.appendChild(f);
  if (orbit()) m.appendChild(readout());
  show('menu');
}

function backRow(label, to) {
  return item({ ic: 'left', label, cls: 'back', onClick: () => { goingBack = true; to(); } });
}

// settings that are the same for every rice and site: they live on the Settings page, not on a look's pages
const UNIVERSAL = ['fps', 'menuAnim'];
const FPS = [['0', 'Auto (screen rate)'], ['60', '60 fps'], ['30', '30 fps'], ['20', '20 fps'], ['15', '15 fps (lightest)']];

// ---------- one rice's settings (1.26.0, user: the old "Use it on" page popped up when going to the settings) ----------
// Opens straight on the settings: the open tab's site when it can run this rice, else every site at once.
// A chip row switches the site; which sites wear the rice is picked with the chips in the main menu.
function riceMenu(look, site) {
  const here = siteOfTab();
  if (!site) site = here && RICE.LOOKS[look].sites.includes(here) ? here : 'all';
  sitePage(look, site);
}
function siteChips(look, site) {
  const bar = el('div', 'sc');
  const add = (id, label) => {
    const on = id === site, uses = id === 'all' || state.sites[id].look === look;
    const c = el('button', 'sc-chip' + (on ? ' on' : '') + (uses ? '' : ' unused'));
    c.type = 'button';
    c.title = id === 'all' ? 'Change every site at once' : (uses ? label : label + ' (now ' + RICE.LOOKS[state.sites[id].look].name + ')');
    c.textContent = label;
    c.addEventListener('click', () => { if (!on) riceMenu(look, id); });
    bar.appendChild(c);
  };
  for (const id of RICE.LOOKS[look].sites) add(id, RICE.SITES[id].name);
  add('all', 'Every site');
  return bar;
}

// ---------- one look on one site (or on every site at once: site 'all') ----------
async function sitePage(look, site) {
  const m = document.getElementById('menu');
  m.textContent = '';
  nav('rice:' + look);
  const name = RICE.LOOKS[look].name;
  const sites = site === 'all' ? RICE.LOOKS[look].sites : [site];
  const where = site === 'all' ? 'Every site' : RICE.SITES[site].name;
  m.appendChild(backRow(name + ' settings', mainMenu));
  m.appendChild(siteChips(look, site));
  m.appendChild(sep());
  const box = el('div', 'cog');
  m.appendChild(box);
  const head = el('div', 'cogtop');
  head.appendChild(el('div', 'title', site === 'all' ? 'Changes go to every site' : 'Settings on ' + where));
  box.appendChild(head);
  window.scrollTo(0, 0);

  // this very site is the open tab and runs this look: work its menu live (buttons and My presets too)
  const here = siteOfTab();
  if (site !== 'all' && here === site && state.enabled && state.sites[site].look === look) {
    let got = null;
    try { got = await browser.tabs.sendMessage(activeTab.id, { type: 'rice-cog-get' }); } catch (e) { /* not ready */ }
    if (got && got.look === look && got.items.length) { renderCog(look, box, got.items, head); return; }
  }

  // otherwise: the copy of the menu the look left last time it ran on the site, plus changes still waiting
  const keys = [];
  for (const id of sites) keys.push('cog.' + look + '.' + id, 'cog.pending.' + look + '.' + id);
  const o = await browser.storage.local.get(keys);
  const from = sites.find((id) => o['cog.' + look + '.' + id] && Array.isArray(o['cog.' + look + '.' + id].items));
  if (!from) {
    box.appendChild(el('p', 'note', site === 'all'
      ? 'Open a site with ' + name + ' on once, then its settings show up here.'
      : 'Open ' + where + ' with ' + name + ' on once, then its settings show up here.'));
    return;
  }
  const items = o['cog.' + look + '.' + from].items.map((it) => Object.assign({}, it));
  const pend = o['cog.pending.' + look + '.' + from] || {};
  for (const it of items) if (it.k in pend) it.value = pend[it.k];
  let msg;
  if (site === 'all') msg = 'Shown as on ' + RICE.SITES[from].name + '. A change here is set on every site.';
  else if (state.sites[site].look !== look) msg = where + ' uses ' + (state.sites[site].look === 'off' ? 'no look' : RICE.LOOKS[state.sites[site].look].name) + ' now; these wait for when ' + name + ' is on there.';
  else msg = 'Saved for ' + where + '. Open tabs change straight away. Preview, move and My presets are here when ' + where + ' is the open tab.';
  box.appendChild(el('p', 'note', msg));
  renderSnap(look, sites, box, items);
}

// ---------- the parts of each look: every setting goes in a fold-out card that says what it changes ----------
// [id, icon, title, line, keys]; keys are the look's own setting keys (data-k) or '@Label' for rows without one.
// A setting no part names (new ones, site-only ones, buttons, notes) stays with the part before it, or gets a
// card named after its section in the look's own menu.
const PARTS = {
  stars: [
    ['sky', 'star', 'Background stars', 'The twinkling sky behind the page', ['density', 'colorStars', 'shooting', 'glare']],
    ['galaxy', 'galaxy', 'Galaxy', 'Where your likes collect', ['collectStyle', 'baseStars', 'galaxySize', 'arms', 'twist', 'armWidth',
      'coreSize', 'looseDust', 'tilt', 'showCount']],
    ['like', 'spark', 'Like animation', 'The stars that fly in when you like', ['likeEffect', 'dust', 'circles', 'pieceSpeed']],
    ['colours', 'palette', 'Colours', 'Preset and the glow colours', ['@Preset', '@Outer glow', '@Middle', '@Core']],
  ],
  wind: [
    ['moon', 'moon', 'Moon', 'The moon and its real phase', ['moon', 'moonMode', 'moonPhase', 'moonSize', 'moonGlow']],
    ['sky', 'aurora', 'Sky', 'Northern lights or clouds, and the stars', ['sky', 'clouds', 'cloudSpeed', 'cloudOpacity', 'auroraStyle', 'auroraColors', 'auroraTop',
      'auroraBody', 'auroraHem', 'auroraBright', 'auroraY', 'auroraHeight', 'auroraBands', 'auroraSpeed', 'auroraRays', 'auroraSoft', 'auroraFlicker', 'auroraWidth', 'auroraX', 'auroraTilt', 'auroraFolds',
      'auroraWave', 'auroraShift', 'auroraFringe',
      'auroraGlow', 'auroraPulse', 'auroraStorms', 'auroraFlare', 'stars']],
    ['wind', 'wind', 'Wind', 'Streaks and currents across the sky', ['windAmount', 'windSpeed', 'windDir', 'swirl', 'eddies', 'trail',
      'leaves', 'gusts', 'currentShape', 'currentTight', 'currentSpin', 'currentAmount']],
    ['swirl', 'swirl', 'Like swirl', 'Where your likes collect', ['collectStyle', 'inflow', 'windPerLike', 'calmFlow', 'streamLength',
      'eyeSize', 'swirlSize', 'swirlSpeed', 'flatness', 'flightSpeed', 'tilt', 'showCount']],
    ['like', 'spark', 'Like animation', 'What happens when you like', ['likeEffect', 'likeReact', 'reactSpeed', 'reactGlow', 'reactTime']],
    ['colours', 'palette', 'Colours', 'Preset and the main colours', ['@Preset', '@Night sky', '@Wind', '@Moonlight']],
  ],
  water: [
    ['light', 'sun', 'Light and water', 'Rays from the surface and the deep', ['lightX', 'rayCount', 'rayIntensity', 'raySway', 'rayDepth',
      'rayAngle', 'haze', 'darkness', 'grain', 'sharpness']],
    ['currents', 'wave', 'Currents', 'Streaks and curls moving through the water', ['currents', 'currentSpeed', 'currentDir', 'swirl',
      'eddies', 'streakLength', 'curls', 'curlShape', 'curlTight', 'curlSpin', 'curlCount', 'curlSmooth', 'curlFish']],
    ['fish', 'fish', 'Fish and traces', 'Schools of fish and their trails', ['traceType', 'traceAmount', 'traceSpeed', 'traceSize',
      'traceTrail', 'vortex', 'vortexX', '@Fish colour']],
    ['specks', 'dots', 'Floating specks', 'Little bits drifting in the water', ['particles', 'particleSize', 'drift']],
    ['like', 'spark', 'Like animation', 'Bubbles and fish when you like', ['likeEffect', 'bubbles', 'likeFish', 'likeFishCount',
      'likeFishSize', 'likeFishSpeed', 'likeFishGlow', 'likeReact', 'reactSpeed', 'reactGlow', 'reactTime']],
    ['colours', 'palette', 'Colours', 'Preset and the main colours', ['@Preset', '@Water', '@Light rays', '@Highlights']],
  ],
  city: [
    ['city', 'city', 'City', 'Skyline, windows, neon and traffic', ['cityMode', 'pixelSize', 'skylineHeight', 'horizon', 'windows', 'flicker',
      'traffic', 'neon', 'signs', 'ticker', 'train']],
    ['sky', 'rain', 'Sky', 'Clouds, rain, moon and searchlights', ['clouds', 'plane', 'rain', 'autoLightning', 'moon', 'beams', 'blimp', 'autoFireworks']],
    ['like', 'bolt', 'Like effect', 'Lightning or fireworks', ['likeEffect', 'fireworks', 'likeTicker']],
    ['look', 'sliders', 'Look and speed', 'Speed and frame rate', ['speed', 'postDim', 'overlayCity', 'panels', 'topBars', 'sidebar',
      'darkMode', 'fps', 'menuAnim']],
    ['media', 'image', 'Photos and videos', 'A frosted halo just around them (X)', ['mediaBlur', 'mediaHalo', 'mediaTint', 'mediaEdge']],
    ['colours', 'palette', 'Colours', 'Preset and the main colours', ['@Preset', '@Sky', '@Windows', '@Neon']],
  ],
};
const EXTRA = { 'my presets': ['bookmark', 'Save and share looks'], settings: ['gear', 'Reset and more', 'More'] };
let openParts = new Set();
try { openParts = new Set(JSON.parse(localStorage.getItem('rice.openParts') || '[]')); } catch (e) { /* ignore */ }
const keepOpen = () => { try { localStorage.setItem('rice.openParts', JSON.stringify([...openParts])); } catch (e) { /* ignore */ } };

// puts one fold-out card per part into parent; returns item -> the card body it goes in
function partCards(look, items, parent) {
  const parts = [];
  const byId = new Map();
  const byKey = new Map();
  for (const [id, ic, title, line, keys] of PARTS[look] || []) {
    const p = { id, ic, title, line, items: [] };
    parts.push(p);
    byId.set(id, p);
    for (const k of keys) byKey.set(k, p);
  }
  let cur = null;
  let secName = '';
  for (const it of items) {
    if (it.type === 'sec') { secName = it.text; cur = null; continue; }
    let p = it.k && byKey.get(it.k);
    if (!p) {
      p = cur;
      if (!p) {
        const id = 'sec:' + secName.toLowerCase();
        p = byId.get(id);
        if (!p) {
          const ex = EXTRA[secName.toLowerCase()] || ['gear', ''];
          p = { id, ic: ex[0], title: ex[2] || secName || 'More', line: ex[1], items: [] };
          byId.set(id, p);
          parts.push(p);
        }
      }
    }
    if (it.k && byKey.get(it.k)) cur = p;
    p.items.push(it);
  }
  const where = new Map();
  for (const p of parts) {
    if (!p.items.length) continue;
    const key = look + ':' + p.id;
    const open = openParts.has(key);
    const c = el('section', 'part' + (open ? ' open' : ''));
    const h = el('button', 'part-h');
    h.type = 'button';
    h.setAttribute('aria-expanded', String(open));
    const ic = el('span', 'ic');
    ic.appendChild(icon(p.ic));
    h.appendChild(ic);
    const t = el('span', 'part-t', p.title);
    const n = p.items.filter((x) => x.type !== 'note' && x.type !== 'buttons' && x.type !== 'text').length;
    const sub = [n ? n + (n === 1 ? ' setting' : ' settings') : '', p.line].filter(Boolean).join(' · ');
    if (sub) t.appendChild(el('small', null, sub));
    h.appendChild(t);
    h.appendChild(icon('right', 'chev'));
    const fold = el('div', 'part-b');
    const body = el('div', 'part-in');
    fold.appendChild(body);
    h.addEventListener('click', () => {
      const now = !c.classList.contains('open');
      c.classList.toggle('open', now);
      h.setAttribute('aria-expanded', String(now));
      if (now) openParts.add(key); else openParts.delete(key);
      keepOpen();
    });
    c.appendChild(h);
    c.appendChild(fold);
    parent.appendChild(c);
    for (const it of p.items) where.set(it, body);
  }
  return where;
}

// a look's settings from the saved copy: each change waits in "cog.pending.<look>.<site>" for settings.js
// A look's list with only a few choices (Night city's rainy / clear night, Wind's sky...) shows as ticked rows,
// like the rest of the menu: a native dropdown in the add-on window can fail to open or stay open in Firefox
// (user, 1.35.0: "i cant select between fireworks / lighting"). Longer lists keep the dropdown.
const SHORT_LIST = 4;
function choiceRows(it, pick) {
  const w = el('div', 'ctl choice');
  w.appendChild(el('div', 'ctl-top choice-lab', it.label));
  for (const [v, t] of it.options) {
    const on = String(v) === String(it.value);
    w.appendChild(item({ ic: on ? 'check' : null, iconCls: 'check', label: t, cls: 'choice-row' + (on ? ' chosen' : ''),
      onClick: () => { if (!on) pick(v); } }));
  }
  return w;
}

function renderSnap(look, sites, box, items) {
  const setKey = async (k, value) => {
    const keys = sites.map((id) => 'cog.pending.' + look + '.' + id);
    const o = await browser.storage.local.get(keys);
    const out = {};
    for (const pk of keys) out[pk] = Object.assign({}, o[pk] || {}, { [k]: value });
    await browser.storage.local.set(out);
  };
  // My presets needs its buttons, so it only shows when the site is the open tab
  let inPresets = false;
  const list = items.filter((it) => {
    if (it.type === 'sec') inPresets = /presets/i.test(it.text);
    return !inPresets && (menuMode === 'advanced' || !it.adv) && !UNIVERSAL.includes(it.k);
  });
  const keep = list.filter((it, n) => it.type !== 'sec' || (list[n + 1] && list[n + 1].type !== 'sec'));
  const body = el('div', 'parts');
  box.appendChild(body);
  const where = partCards(look, keep, body);
  const put = (it, x) => (where.get(it) || body).appendChild(x);
  let timer = null;
  const fmt = (it, v) => {
    const t = it.text || '';
    if (/%$/.test(t)) return Math.round(v * 100) + '%';
    if (/×$/.test(t)) return String(+(+v).toFixed(2)) + '×';
    return String(+(+v).toFixed(2));
  };
  for (const it of keep) {
    if (it.type === 'sec') continue;
    if (it.type === 'toggle') {
      const r = item({ ic: it.value ? 'check' : null, iconCls: 'check', label: it.label, onClick: () => {
        it.value = !it.value;
        setKey(it.k, it.value);
        body.remove();
        renderSnap(look, sites, box, items);
      } });
      put(it, r);
      continue;
    }
    if (it.type === 'select' && it.options.length <= SHORT_LIST) {
      put(it, choiceRows(it, (v) => { it.value = v; setKey(it.k, v); body.remove(); renderSnap(look, sites, box, items); }));
      continue;
    }
    const row = el('div', 'ctl');
    const top = el('div', 'ctl-top');
    top.appendChild(el('span', null, it.label));
    if (it.type === 'select') {
      const s = el('select');
      for (const [v, t] of it.options) { const op = el('option', null, t); op.value = v; s.appendChild(op); }
      s.value = it.value;
      s.addEventListener('change', () => { it.value = s.value; setKey(it.k, s.value); });
      top.appendChild(s);
      row.appendChild(top);
    } else if (it.type === 'color') {
      const c = el('input');
      c.type = 'color';
      c.value = it.value;
      c.addEventListener('input', () => { it.value = c.value; clearTimeout(timer); timer = setTimeout(() => setKey(it.k, c.value), 120); });
      top.appendChild(c);
      row.appendChild(top);
    } else if (it.type === 'range') {
      const v = el('span', 'val', it.text);
      top.appendChild(v);
      row.appendChild(top);
      const r = el('input');
      r.type = 'range';
      r.min = it.min; r.max = it.max; r.step = it.step; r.value = it.value;
      r.addEventListener('input', () => {
        it.value = +r.value;
        v.textContent = it.text = fmt(it, r.value);
        clearTimeout(timer);
        timer = setTimeout(() => setKey(it.k, r.value), 120);
      });
      row.appendChild(r);
    } else continue;
    put(it, row);
  }
}

// ---------- Settings: the same for every rice and site ----------
// Album cover and video on YouTube Music (cover.js, every look): "rice.cover".
const COVER_DEFAULTS = { artShow: true, artControls: true, vidShow: true, artVideo: true, artSize: 1, artRound: 6, artShadow: 0.5,
  artGlow: 0, artEdge: 0, artDim: 0 };
function coverSettings(saved) {
  const cv = Object.assign({}, COVER_DEFAULTS, saved && typeof saved === 'object' ? saved : {});
  const box = el('div', 'cover');
  let timer = null;
  const store = (now) => { clearTimeout(timer); timer = setTimeout(() => browser.storage.local.set({ 'rice.cover': Object.assign({}, cv) }), now ? 0 : 120); };
  const draw = () => {
    box.textContent = '';
    const tick = (k, label, sub) => box.appendChild(item({ ic: cv[k] ? 'check' : null, iconCls: 'check', label, sub,
      onClick: () => { cv[k] = !cv[k]; store(true); draw(); } }));
    tick('artShow', 'Show the album cover', cv.artShow ? null : 'The city or sky shows there');
    if (!cv.artShow) tick('artControls', 'Buttons and song info in its place');
    tick('vidShow', 'Show the music video', cv.vidShow ? null : 'The sound keeps playing');
    tick('artVideo', 'Videos get the same look');
    const pct = (v) => Math.round(v * 100) + '%';
    const rows = [['artSize', 'Size', 0.3, 1, 0.05, pct], ['artRound', 'Rounded corners', 0, 60, 1, (v) => Math.round(v) + ' px'],
      ['artShadow', 'Shadow', 0, 1, 0.05, pct], ['artGlow', 'Glow in the look\'s colour', 0, 1, 0.05, pct], ['artEdge', 'Edge line', 0, 1, 0.05, pct],
      ['artDim', 'Darken', 0, 0.8, 0.05, pct]];
    for (const [k, label, min, max, step, fmt] of rows) {
      const row = el('div', 'ctl');
      const top = el('div', 'ctl-top');
      top.appendChild(el('span', null, label));
      const v = el('span', 'val', fmt(cv[k]));
      top.appendChild(v);
      row.appendChild(top);
      const r = el('input');
      r.type = 'range';
      r.min = min; r.max = max; r.step = step; r.value = cv[k];
      r.addEventListener('input', () => { cv[k] = +r.value; v.textContent = fmt(cv[k]); store(false); });
      row.appendChild(r);
      box.appendChild(row);
    }
  };
  draw();
  return box;
}
// Frosted glass (frost.js): blur behind posts, side menus and song lists while a look is on ("rice.frost").
const FROST_DEFAULTS = { posts: 10, menus: 10, lists: 10, tint: 0.25 };
function frostSliders(saved) {
  const fr = Object.assign({}, FROST_DEFAULTS, saved && typeof saved === 'object' ? saved : {});
  const box = el('div', 'frost');
  let timer = null;
  const px = (v) => (+v <= 0 ? 'Off' : Math.round(v) + ' px');
  const rows = [['posts', 'Behind posts and videos', 0, 30, 1, px], ['menus', 'Behind the side menus', 0, 30, 1, px],
    ['lists', 'Behind songs in lists', 0, 30, 1, px], ['tint', 'Glass darkness', 0, 0.8, 0.05, (v) => Math.round(v * 100) + '%']];
  for (const [k, label, min, max, step, fmt] of rows) {
    const row = el('div', 'ctl');
    const top = el('div', 'ctl-top');
    top.appendChild(el('span', null, label));
    const v = el('span', 'val', fmt(fr[k]));
    top.appendChild(v);
    row.appendChild(top);
    const r = el('input');
    r.type = 'range';
    r.min = min; r.max = max; r.step = step; r.value = fr[k];
    r.addEventListener('input', () => {
      fr[k] = +r.value;
      v.textContent = fmt(fr[k]);
      clearTimeout(timer);
      timer = setTimeout(() => browser.storage.local.set({ 'rice.frost': Object.assign({}, fr) }), 120);
    });
    row.appendChild(r);
    box.appendChild(row);
  }
  box.appendChild(el('p', 'note', 'YouTube, YouTube Music and X. On Instagram and Pinterest the sky is drawn over the page, so there is nothing to put glass under.'));
  return box;
}
// Plain menu rows like the rest of the menu: a ticked row is the current choice.
const FPS_ROWS = [['0', 'Auto', 'As smooth as your screen allows'], ['60', '60 fps', null], ['30', '30 fps', 'Default'],
  ['20', '20 fps', null], ['15', '15 fps', 'Lightest on your computer']];
const MODE_ROWS = [['simple', 'Simple', 'Just the main settings'], ['advanced', 'Advanced', 'Every slider and colour']];

// Menu theme picker (1.16.0, user picked "rows with preview + colours"): a small drawn preview of each theme,
// its line and its palette, a radio on the right.
const THEMES = [
  { id: 'classic', name: 'Classic', line: 'Simple dark rows', bg: '#2b2a33', row: '#3b3a45', ink: '#fbfbfe', acc: '#ff5aa5',
    pal: ['#2b2a33', '#3b3a45', '#ff5aa5', '#b48cff', '#ffd27a'] },
  { id: 'cosmic', name: 'Aurora', line: 'Northern lights, sparkles, moons', dash: true, ink: '#CBEFEB', acc: '#48A89A',
    bg: 'radial-gradient(120% 70% at 50% 0%, #48A89A88, transparent 60%), linear-gradient(#053931, #000)',
    pal: ['#CBEFEB', '#48A89A', '#00524D', '#053931', '#000000'] },
  { id: 'orbit', name: 'Orbit', line: 'Storm grey star map', orbit: true, bg: '#39464F', row: '#48555E', ink: '#8A98A1', acc: '#8597A5',
    pal: ['#8597A5', '#8A98A1', '#7E8B93', '#70808F', '#48555E'] },
];
function themePreview(t) {
  const d = el('div', 'tp-mini');
  d.style.background = t.bg;
  if (t.orbit) { const c = el('div', 'tp-orb'); c.style.borderColor = t.acc; d.appendChild(c); }
  for (let i = 0; i < 2; i++) {
    const r = el('div', 'tp-row');
    if (i === 1) {
      if (t.dash) r.style.outline = '1px dashed ' + t.acc;
      else r.style.background = t.row;
      if (t.orbit) r.style.borderLeft = '2px solid ' + t.acc;
    }
    const dot = el('span', 'tp-dot' + (t.dash && i === 1 ? ' tp-dia' : ''));
    dot.style.background = i === 1 ? t.acc : t.ink;
    dot.style.opacity = i === 1 ? 1 : 0.5;
    const bar = el('span', 'tp-bar');
    bar.style.background = t.ink;
    bar.style.opacity = i === 1 ? 0.9 : 0.45;
    bar.style.width = i === 1 ? '70%' : '40%';
    r.append(dot, bar);
    d.appendChild(r);
  }
  return d;
}
function themePicker(done) {
  const cur = theme();
  const g = el('div', 'tp');
  for (const t of THEMES) {
    const on = t.id === cur;
    const b = el('button', 'tp-pick' + (on ? ' on' : ''));
    b.type = 'button';
    b.appendChild(themePreview(t));
    const tx = el('div', 'tp-tx');
    tx.appendChild(el('div', 'tp-name', t.name));
    tx.appendChild(el('div', 'tp-line', t.line));
    const pal = el('div', 'tp-pal');
    for (const c of t.pal) { const sw = el('span'); sw.style.background = c; pal.appendChild(sw); }
    tx.appendChild(pal);
    b.appendChild(tx);
    b.appendChild(el('span', 'tp-radio' + (on ? ' on' : '')));
    b.addEventListener('click', () => { if (!on) { setTheme(t.id); done(); } });
    g.appendChild(b);
  }
  return g;
}

async function settingsPage() {
  const m = document.getElementById('menu');
  m.textContent = '';
  nav('settings');
  m.appendChild(backRow('Settings', mainMenu));
  m.appendChild(sep());
  const o = await browser.storage.local.get(['rice.fps', 'rice.frost', 'rice.cover']);
  const fps = typeof o['rice.fps'] === 'string' ? o['rice.fps'] : '30';
  const choice = (rows, value, pick) => {
    for (const [v, label, sub] of rows) {
      const on = v === value;
      m.appendChild(item({ ic: on ? 'check' : null, iconCls: 'check', label, sub, cls: on ? 'chosen' : '', onClick: () => pick(v) }));
    }
  };
  m.appendChild(el('div', 'title', 'Menu theme'));
  m.appendChild(themePicker(() => settingsPage()));
  m.appendChild(el('div', 'title', 'Menu colour'));
  m.appendChild(colorPicker(() => settingsPage()));
  m.appendChild(sep());
  m.appendChild(el('div', 'title', 'Menu animations'));
  choice([['1', '1 · Calm', 'Soft fades and slides only'], ['2', '2 · Lively', 'Rows glide in, glows and gentle motion'],
    ['3', '3 · Wild', 'Swaying lights, shooting stars, flowing lines']],
    animLevel(), (v) => { setAnim(v); settingsPage(); });
  m.appendChild(sep());
  m.appendChild(el('div', 'title', 'Frame rate · every look'));
  choice(FPS_ROWS, fps, (v) => browser.storage.local.set({ 'rice.fps': v }).then(settingsPage));
  m.appendChild(sep());
  m.appendChild(el('div', 'title', 'Frosted glass · every look'));
  m.appendChild(frostSliders(o['rice.frost']));
  m.appendChild(sep());
  m.appendChild(el('div', 'title', 'Album cover · YouTube Music'));
  m.appendChild(coverSettings(o['rice.cover']));
  m.appendChild(sep());
  m.appendChild(el('div', 'title', 'Look settings show'));
  choice(MODE_ROWS, menuMode, (v) => {
    menuMode = v;
    try { localStorage.setItem('rice.menuMode', v); } catch (e) { /* ignore */ }
    browser.storage.local.set({ 'rice.menuMode': v }).then(settingsPage);
  });
  m.appendChild(sep());
  m.appendChild(item({ ic: 'info', label: 'Each look has its own settings per site', sub: 'Open a rice from the main menu > its settings' }));
  const f = el('div', 'foot');
  f.appendChild(el('span', null, 'Ricing ' + browser.runtime.getManifest().version));
  if (cosmic()) { const mp = moonPhases(); mp.classList.add('foot-phases'); f.appendChild(mp); }
  m.appendChild(f);
  if (orbit()) m.appendChild(readout());
  show('menu');
}

function renderCog(look, box, items, head) {
  box.textContent = '';
  box.appendChild(head);
  const list = items.filter((it) => (menuMode === 'advanced' || !it.adv) && !UNIVERSAL.includes(it.k));
  // drop sections that ended up empty
  const keep = list.filter((it, n) => it.type !== 'sec' || (list[n + 1] && list[n + 1].type !== 'sec'));
  const partsBox = el('div', 'parts');
  box.appendChild(partsBox);
  const where = partCards(look, keep, partsBox);
  const put = (it, x) => (where.get(it) || partsBox).appendChild(x);
  const press = (it, j) => browser.tabs.sendMessage(activeTab.id, { type: 'rice-cog-press', i: it.i, j })
    .then((r) => {
      if (!r) return;
      renderCog(look, box, r.items, head);
      if (/^copy/i.test(it.buttons[j].label)) {          // Copy code: the code lands in the box above; copy it here
        const code = r.items.filter((x) => x.type === 'text' && x.i < it.i).pop();
        const inp = code && box.querySelector('input[data-i="' + code.i + '"]');
        if (inp && inp.value) {
          inp.select();
          if (navigator.clipboard) navigator.clipboard.writeText(inp.value).catch(() => document.execCommand('copy'));
        }
      }
      // buttons say "Applied ✓", "Click again"... for a moment: show the label again when it changes back
      clearTimeout(renderCog.later);
      renderCog.later = setTimeout(() => browser.tabs.sendMessage(activeTab.id, { type: 'rice-cog-get' })
        .then((g) => { if (g && box.isConnected && !box.contains(document.activeElement)) renderCog(look, box, g.items, head); })
        .catch(() => {}), 3200);
    }).catch(() => null);
  const buttonRow = (it, cls) => {
    const w = el('div', cls || 'btns');
    it.buttons.forEach((b, j) => {
      const x = el('button', 'btn' + (b.danger ? ' danger' : ''), b.label);
      x.type = 'button';
      x.addEventListener('click', () => press(it, j));
      w.appendChild(x);
    });
    return w;
  };
  let timer = null;
  const send = (i, value, rerender) => browser.tabs.sendMessage(activeTab.id, { type: 'rice-cog-set', i, value })
    .then((r) => { if (rerender && r) renderCog(look, box, r.items, head); return r; })
    .catch(() => null);
  for (const it of keep) {
    if (it.type === 'sec') continue;
    if (it.type === 'note') { put(it, el('p', 'note cnote', it.text.replace(/by [\w &]*Presets Sync/, 'by the add-on'))); continue; }
    if (it.type === 'buttons') { put(it, buttonRow(it)); continue; }
    if (it.type === 'text') {
      const row = el('div', 'ctl textrow');
      const t = el('input');
      t.type = 'text';
      t.placeholder = it.placeholder || '';
      if (it.max) t.maxLength = it.max;
      t.value = it.value;
      t.dataset.i = it.i;
      t.addEventListener('input', () => send(it.i, t.value, false));
      if (it.buttons.length) t.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(it.i, t.value, false).then(() => press(it, 0)); });
      row.appendChild(t);
      if (it.buttons.length) row.appendChild(buttonRow(it, 'btns inline'));
      put(it, row);
      continue;
    }
    if (it.type === 'toggle') {
      put(it, item({ ic: it.value ? 'check' : null, iconCls: 'check', label: it.label,
        onClick: () => send(it.i, !it.value, true) }));
      continue;
    }
    if (it.type === 'select' && it.options.length <= SHORT_LIST) {
      put(it, choiceRows(it, (v) => send(it.i, v, true)));
      continue;
    }
    const row = el('div', 'ctl');
    const top = el('div', 'ctl-top');
    top.appendChild(el('span', null, it.label));
    if (it.type === 'select') {
      const s = el('select');
      for (const [v, t] of it.options) { const o = el('option', null, t); o.value = v; s.appendChild(o); }
      s.value = it.value;
      s.addEventListener('change', () => send(it.i, s.value, true));
      top.appendChild(s);
      row.appendChild(top);
    } else if (it.type === 'color') {
      const c = el('input');
      c.type = 'color';
      c.value = it.value;
      c.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => send(it.i, c.value, false), 60); });
      top.appendChild(c);
      row.appendChild(top);
    } else if (it.type === 'range') {
      const v = el('span', 'val', it.text);
      top.appendChild(v);
      row.appendChild(top);
      const r = el('input');
      r.type = 'range';
      r.min = it.min; r.max = it.max; r.step = it.step; r.value = it.value;
      r.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => send(it.i, r.value, false).then((res) => {
          const now = res && res.items.find((x) => x.i === it.i);
          if (now) v.textContent = now.text;
        }), 40);
      });
      row.appendChild(r);
    }
    put(it, row);
  }
}

// ---------- tracker: tracker.js draws the numbers; one switch for the panel on every site ----------
function trackerPage() {
  nav('tracker', 'trackerpage');
  const head = document.getElementById('trhead');
  head.textContent = '';
  head.appendChild(backRow('Tracker', mainMenu));
  const panels = document.getElementById('trpanels');
  panels.textContent = '';
  panels.appendChild(sep());
  const ids = Object.keys(RICE.SITES);
  const on = ids.every((id) => state.sites[id].tracker);
  panels.appendChild(item({
    ic: on ? 'check' : 'panel', iconCls: on ? 'check' : '', label: 'Show the panel on pages',
    sub: on ? null : 'Hidden, still counts likes',
    onClick: () => { for (const id of ids) state.sites[id].tracker = !on; save(true); trackerPage(); },
  }));
  show('tracker');
}

(async () => {
  try { [activeTab] = await browser.tabs.query({ active: true, currentWindow: true }); } catch (e) { /* ignore */ }
  state = await RICE.load();
  try {
    const o = await browser.storage.local.get(['rice.menuMode', 'rice.menuTheme', 'rice.menuAnim', 'rice.menuColor']);
    if (typeof o['rice.menuColor'] === 'string' && o['rice.menuColor'] !== menuColor()) {
      applyMenuColor(o['rice.menuColor']);
      try { localStorage.setItem('rice.menuColor', o['rice.menuColor']); } catch (e) { /* ignore */ }
    }
    if (o['rice.menuMode'] === 'advanced') menuMode = 'advanced';
    if (o['rice.menuTheme'] && o['rice.menuTheme'] !== theme()) setTheme(o['rice.menuTheme']);
    if (/^[123]$/.test(o['rice.menuAnim'] || '') && o['rice.menuAnim'] !== animLevel()) setAnim(o['rice.menuAnim']);
  } catch (e) { /* ignore */ }
  mainMenu();
})();
