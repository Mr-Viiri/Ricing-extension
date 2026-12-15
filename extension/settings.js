// Lets the popup show and change the look's own cog settings for this page ("Space >", "Wind >", "Underwater >").
// It reads the cog menu the look built on the page (rows with a switch, a list, a slider or a colour) and,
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

  function read() {
    const f = findMenu();
    if (!f) return { look: null, items: [] };
    const { menu, look } = f;
    markRows(menu);
    const items = [];
    const kids = Array.from(menu.children);
    let skip = false;   // My presets has its own buttons and names: it stays in the cog on the page
    kids.forEach((el, i) => {
      if (el.classList.contains('igm-sec')) {
        skip = /my presets|^settings$/i.test(el.textContent.trim());
        if (!skip) items.push({ type: 'sec', text: el.textContent.trim() });
        return;
      }
      if (skip || !el.classList.contains('igm-row') || !shown(el)) return;
      const adv = el.classList.contains('igm-adv');
      const base = { i, label: labelOf(el), adv };
      const sel = el.querySelector('select');
      const sw = el.querySelector('.igm-sw');
      const col = el.querySelector('input[type="color"]');
      const next = kids[i + 1];
      if (next && next.tagName === 'INPUT' && next.type === 'range') {
        const val = el.querySelector('.igm-val');
        items.push(Object.assign(base, { type: 'range', min: +next.min, max: +next.max, step: +next.step, value: +next.value, text: val ? val.textContent : '' }));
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
    const sel = row.querySelector('select');
    const sw = row.querySelector('.igm-sw');
    const col = row.querySelector('input[type="color"]');
    if (sel) { sel.value = value; sel.dispatchEvent(new Event('change', { bubbles: true })); return true; }
    if (sw) { if (sw.classList.contains('igm-on') !== !!value) sw.click(); return true; }
    if (col) { col.value = value; col.dispatchEvent(new Event('input', { bubbles: true })); return true; }
    return false;
  }

  browser.runtime.onMessage.addListener((msg) => {
    if (!msg || typeof msg !== 'object') return undefined;
    if (msg.type === 'rice-cog-get') return Promise.resolve(read());
    if (msg.type === 'rice-cog-set') { write(msg.i, msg.value); return Promise.resolve(read()); }
    return undefined;
  });
})();
