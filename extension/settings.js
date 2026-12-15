// The look's cog menu lives in the add-on window ("Space >", "Wind >", "Underwater >"); the cog button on the page
// is hidden. This reads the cog menu the look built on the page (sections, switches, lists, sliders, colours, text
// boxes, buttons and notes, My presets and Reset included) and,
// when the popup changes something, works that control just like a click would, so the look saves and
// redraws it straight away. Nothing about the looks themselves had to change for this.
(function () {
  'use strict';
  if (window.top !== window || window.__riceSettings) return;
  window.__riceSettings = true;

  const MENUS = ['ys', 'xs', 'igs', 'pns', 'yw', 'xw', 'iw', 'pw', 'yu', 'xu', 'iu', 'pu'].map((p) => '#' + p + '-menu').join(',');
  const LOOK_OF = { ys: 'stars', xs: 'stars', igs: 'stars', pns: 'stars', yw: 'wind', xw: 'wind', iw: 'wind', pw: 'wind',
    yu: 'water', xu: 'water', iu: 'water', pu: 'water' };

  function findMenu() {
    const m = document.querySelector(MENUS);
    return m ? { menu: m, look: LOOK_OF[m.id.replace(/-menu$/, '')] } : null;
  }
  // the look marks its Advanced-only rows when its menu mode is applied: do that once without opening the menu
  function markRows(menu) {
    if (menu.querySelector('.igm-adv')) return;
    const mode = (() => { try { return localStorage.getItem('rice.menuMode') === 'advanced' ? 'Advanced' : 'Simple'; } catch (e) { return 'Simple'; } })();
    const btn = Array.from(menu.querySelectorAll('.igm-mode')).find((b) => b.textContent === mode);
    if (btn) btn.click();
  }
  const labelOf = (row) => { const l = row.querySelector('.igm-lab'); return l ? l.textContent.trim() : ''; };
  const shown = (el) => el.style.display !== 'none' && !el.hidden;

  const btnsOf = (el) => Array.from(el.querySelectorAll('button')).map((b) => ({ label: b.textContent.trim(), danger: b.classList.contains('igm-danger') }));

  function read() {
    const f = findMenu();
    if (!f) return { look: null, items: [] };
    const { menu, look } = f;
    markRows(menu);
    const items = [];
    const kids = Array.from(menu.children);
    kids.forEach((el, i) => {
      if (el.classList.contains('igm-sec')) {
        items.push({ type: 'sec', text: el.textContent.trim(), adv: el.classList.contains('igm-adv') });
        return;
      }
      if (!shown(el)) return;
      const adv = el.classList.contains('igm-adv');
      if (el.classList.contains('igm-btns')) {       // a row of buttons (Preview a like, Apply, Reset all settings...)
        items.push({ type: 'buttons', i, adv, buttons: btnsOf(el) });
        return;
      }
      if (el.classList.contains('igm-note')) {
        const t = el.textContent.trim();
        if (t) items.push({ type: 'note', i, adv, text: t });
        return;
      }
      if (!el.classList.contains('igm-row')) return;
      const base = { i, label: labelOf(el), adv };
      const sel = el.querySelector('select');
      const sw = el.querySelector('.igm-sw');
      const col = el.querySelector('input[type="color"]');
      const txt = el.querySelector('input[type="text"]');
      const next = kids[i + 1];
      if (next && next.tagName === 'INPUT' && next.type === 'range') {
        const val = el.querySelector('.igm-val');
        items.push(Object.assign(base, { type: 'range', min: +next.min, max: +next.max, step: +next.step, value: +next.value, text: val ? val.textContent : '' }));
      } else if (txt) {                               // My presets: a name or a preset code (+ its button)
        items.push(Object.assign(base, { type: 'text', value: txt.value, placeholder: txt.placeholder, max: txt.maxLength > 0 ? txt.maxLength : 0,
          buttons: btnsOf(el) }));
      } else if (sel && el.children.length <= 3) {
        items.push(Object.assign(base, { type: 'select', value: sel.value, options: Array.from(sel.options).map((o) => [o.value, o.textContent]) }));
      } else if (sw) {
        items.push(Object.assign(base, { type: 'toggle', value: sw.classList.contains('igm-on') }));
      } else if (col && el.querySelectorAll('input').length === 1) {
        items.push(Object.assign(base, { type: 'color', value: col.value, adv: true }));
      }
    });
    return { look, items };
  }

  function write(i, value) {
    const f = findMenu();
    if (!f) return false;
    const kids = Array.from(f.menu.children);
    const row = kids[i];
    if (!row) return false;
    const next = kids[i + 1];
    if (next && next.tagName === 'INPUT' && next.type === 'range') {
      next.value = value;
      next.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    }
    const txt = row.querySelector('input[type="text"]');
    const sel = row.querySelector('select');
    const sw = row.querySelector('.igm-sw');
    const col = row.querySelector('input[type="color"]');
    if (txt) { txt.value = String(value).slice(0, 4000); txt.dispatchEvent(new Event('input', { bubbles: true })); return true; }
    if (sel) { sel.value = value; sel.dispatchEvent(new Event('change', { bubbles: true })); return true; }
    if (sw) { if (sw.classList.contains('igm-on') !== !!value) sw.click(); return true; }
    if (col) { col.value = value; col.dispatchEvent(new Event('input', { bubbles: true })); return true; }
    return false;
  }
  // a button of the menu (row i, button j): the look does what its own click does
  function press(i, j) {
    const f = findMenu();
    const row = f && f.menu.children[i];
    const b = row && row.querySelectorAll('button')[j];
    if (!b) return false;
    b.click();
    return true;
  }

  // the cog menu now lives in the add-on window (user, Dec 2026): hide the cog button on the page
  const hide = document.createElement('style');
  hide.textContent = MENUS.replace(/-menu/g, '-cog') + ' { display: none !important; }';
  (document.head || document.documentElement).appendChild(hide);

  browser.runtime.onMessage.addListener((msg) => {
    if (!msg || typeof msg !== 'object') return undefined;
    if (msg.type === 'rice-cog-get') return Promise.resolve(read());
    if (msg.type === 'rice-cog-set') { write(msg.i, msg.value); return Promise.resolve(read()); }
    if (msg.type === 'rice-cog-press') {
      press(msg.i, msg.j);
      return new Promise((ok) => setTimeout(() => ok(read()), 120));   // let the look finish (presets, flash texts)
    }
    return undefined;
  });
})();
