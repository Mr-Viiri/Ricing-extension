// The popup's Tracker tab: likes and time per site and together, from what stats.js copies out of each site.
/* global RICE */
'use strict';

(function () {
  const SVG = 'http://www.w3.org/2000/svg';
  const DAYS = 14;
  const SITES = Object.keys(RICE.SITES);

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function svg(tag, attrs) {
    const e = document.createElementNS(SVG, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  function dayKey(d) {
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function lastDays(n) {
    const out = [];
    for (let i = n - 1; i >= 0; i--) out.push(dayKey(new Date(Date.now() - i * 864e5)));
    return out;
  }
  function time(ms) {
    const m = Math.round((ms || 0) / 60000);
    if (m < 60) return m + ' min';
    const h = Math.floor(m / 60);
    return h + ' h ' + String(m % 60).padStart(2, '0');
  }
  function ago(t) {
    if (!t) return '';
    const m = Math.round((Date.now() - t) / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return m + ' min ago';
    if (m < 60 * 24) return Math.round(m / 60) + ' h ago';
    return Math.round(m / 1440) + ' d ago';
  }

  function bars(values, w, h, gap, withGrad) {
    const s = svg('svg', { viewBox: `0 0 ${w} ${h}`, preserveAspectRatio: 'none', class: withGrad ? 'bars' : 'mini' });
    if (withGrad) {
      const defs = svg('defs', {});
      const g = svg('linearGradient', { id: 'barg', x1: '0', y1: '1', x2: '0', y2: '0' });
      g.appendChild(svg('stop', { offset: '0', 'stop-color': '#b48cff' }));
      g.appendChild(svg('stop', { offset: '1', 'stop-color': '#ff5aa5' }));
      defs.appendChild(g);
      s.appendChild(defs);
    }
    const max = Math.max(1, ...values);
    const bw = (w - gap * (values.length - 1)) / values.length;
    values.forEach((v, i) => {
      const bh = Math.max(1.5, (v / max) * (h - 2));
      const r = svg('rect', { x: (i * (bw + gap)).toFixed(2), y: (h - bh).toFixed(2), width: bw.toFixed(2), height: bh.toFixed(2), rx: Math.min(2, bw / 3) });
      r.setAttribute('class', i === values.length - 1 ? 'today' : (v ? 'on' : ''));
      const t = svg('title', {});
      t.textContent = v + (v === 1 ? ' like' : ' likes');
      r.appendChild(t);
      s.appendChild(r);
    });
    return s;
  }

  function stat(big, small) {
    const d = el('div', 'stat');
    d.appendChild(el('b', null, String(big)));
    d.appendChild(el('span', null, small));
    return d;
  }

  async function render() {
    const got = await browser.storage.local.get(SITES.map((s) => 'stats.' + s));
    const days = lastDays(DAYS);
    const today = days[days.length - 1];
    const sum = { today: 0, todayMs: 0, all: 0, perDay: days.map(() => 0) };
    for (const s of SITES) {
      const st = got['stats.' + s];
      if (!st) continue;
      const d = st.days || {};
      sum.today += (d[today] && d[today].likes) || 0;
      sum.todayMs += (d[today] && d[today].ms) || 0;
      sum.all += (st.total && st.total.likes) || 0;
      days.forEach((k, i) => { sum.perDay[i] += (d[k] && d[k].likes) || 0; });
    }

    const box = document.getElementById('sum');
    box.textContent = '';
    const big = el('div', 'big');
    big.appendChild(stat(sum.today, 'likes today'));
    big.appendChild(stat(time(sum.todayMs), 'online today'));
    big.appendChild(stat(sum.all, 'likes all time'));
    box.appendChild(big);
    box.appendChild(bars(sum.perDay, 300, 46, 3, true));
    const axis = el('div', 'axis');
    axis.appendChild(el('span', null, DAYS + ' days ago'));
    axis.appendChild(el('span', null, 'today'));
    box.appendChild(axis);

    const list = document.getElementById('trsites');
    list.textContent = '';
    for (const s of SITES) {
      const st = got['stats.' + s];
      const row = el('div', 'tsite');
      const top = el('div', 'row');
      const name = el('span', 'label', RICE.SITES[s].name);
      if (st && st.updated) name.appendChild(el('span', 'when', ago(st.updated)));
      top.appendChild(name);
      top.appendChild(resetButton(s));
      row.appendChild(top);
      if (!st) {
        row.appendChild(el('div', 'empty', 'Nothing yet: open ' + RICE.SITES[s].name + ' with the tracker on.'));
      } else {
        const d = st.days || {};
        const nums = el('div', 'nums');
        const cell = (v, label) => { const c = el('div'); c.appendChild(el('b', null, String(v))); c.appendChild(document.createTextNode(label)); return c; };
        nums.appendChild(cell((d[today] && d[today].likes) || 0, 'today'));
        nums.appendChild(cell((st.session && st.session.likes) || 0, 'this session'));
        nums.appendChild(cell((st.total && st.total.likes) || 0, 'all time'));
        nums.appendChild(bars(days.slice(-7).map((k) => (d[k] && d[k].likes) || 0), 70, 22, 2, false));
        row.appendChild(nums);
      }
      list.appendChild(row);
    }
  }

  function resetButton(site) {
    const b = el('button', 'small', 'Reset totals');
    b.type = 'button';
    let timer = null;
    b.addEventListener('click', async () => {
      if (!b.classList.contains('armed')) {
        b.classList.add('armed');
        b.textContent = 'Sure? Click again';
        timer = setTimeout(() => { b.classList.remove('armed'); b.textContent = 'Reset totals'; }, 3000);
        return;
      }
      clearTimeout(timer);
      // the site's own numbers are reset by stats.js on that site (now if it's open, else on the next visit)
      await browser.storage.local.remove('stats.' + site);
      await browser.storage.local.set({ ['stats.reset.' + site]: Date.now() });
    });
    return b;
  }

  // tabs
  for (const t of document.querySelectorAll('.tabs button')) {
    t.addEventListener('click', () => {
      for (const o of document.querySelectorAll('.tabs button')) o.setAttribute('aria-selected', String(o === t));
      document.getElementById('looks').hidden = t.dataset.tab !== 'looks';
      document.getElementById('tracker').hidden = t.dataset.tab !== 'tracker';
      try { localStorage.setItem('rice.popupTab', t.dataset.tab); } catch (e) { /* ignore */ }
    });
  }
  let last = null;
  try { last = localStorage.getItem('rice.popupTab'); } catch (e) { /* ignore */ }
  if (last === 'tracker') document.querySelector('.tabs button[data-tab="tracker"]').click();

  browser.storage.onChanged.addListener((ch, area) => {
    if (area === 'local' && Object.keys(ch).some((k) => k.startsWith('stats.'))) render();
  });
  render();
})();
