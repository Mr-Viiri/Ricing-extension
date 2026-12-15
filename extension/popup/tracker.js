// The popup's Tracker page, kept short: likes and time today and in total with a two-week chart, a few lines per site
// (likes, time, sessions and the average session),
// and one "Reset totals" for everything. Numbers come from what stats.js copies out of each site.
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
  function bars(values) {
    const w = 300, h = 40, gap = 3;
    const s = svg('svg', { viewBox: `0 0 ${w} ${h}`, preserveAspectRatio: 'none', class: 'bars' });
    const defs = svg('defs', {});
    const g = svg('linearGradient', { id: 'barg', x1: '0', y1: '1', x2: '0', y2: '0' });
    g.appendChild(svg('stop', { offset: '0', 'stop-color': '#b48cff' }));
    g.appendChild(svg('stop', { offset: '1', 'stop-color': '#ff5aa5' }));
    defs.appendChild(g);
    s.appendChild(defs);
    const max = Math.max(1, ...values);
    const bw = (w - gap * (values.length - 1)) / values.length;
    values.forEach((v, i) => {
      const bh = Math.max(1.5, (v / max) * (h - 2));
      const r = svg('rect', { x: (i * (bw + gap)).toFixed(2), y: (h - bh).toFixed(2), width: bw.toFixed(2), height: bh.toFixed(2), rx: 2 });
      r.setAttribute('class', i === values.length - 1 ? 'today' : (v ? 'on' : ''));
      const t = svg('title', {});
      t.textContent = v + (v === 1 ? ' like' : ' likes');
      r.appendChild(t);
      s.appendChild(r);
    });
    return s;
  }
  // 0 -> "0m", 95 min -> "1h 35m", 30 h -> "1d 6h"
  function dur(ms) {
    const m = Math.round((ms || 0) / 60000);
    if (m < 60) return m + 'm';
    const h = Math.floor(m / 60);
    if (h < 24) return h + 'h' + (m % 60 ? ' ' + (m % 60) + 'm' : '');
    return Math.floor(h / 24) + 'd' + (h % 24 ? ' ' + (h % 24) + 'h' : '');
  }
  function stat(big, small) {
    const d = el('div', 'stat');
    d.appendChild(el('b', null, String(big)));
    d.appendChild(el('span', null, small));
    return d;
  }

  async function render() {
    const got = await browser.storage.local.get(SITES.map((s) => 'stats.' + s));
    const days = [];
    for (let i = DAYS - 1; i >= 0; i--) days.push(dayKey(new Date(Date.now() - i * 864e5)));
    const today = days[days.length - 1];
    let sumToday = 0, sumAll = 0, msToday = 0, msAll = 0, sesAll = 0;
    const perDay = days.map(() => 0);
    const rows = [];
    for (const s of SITES) {
      const st = got['stats.' + s];
      const d = (st && st.days) || {};
      const t = (d[today] && d[today].likes) || 0;
      const all = (st && st.total && st.total.likes) || 0;
      const ms = (st && st.total && st.total.ms) || 0;
      const mt = (d[today] && d[today].ms) || 0;
      const ses = (st && st.total && st.total.sessions) || 0;
      sumToday += t;
      sumAll += all;
      msToday += mt;
      msAll += ms;
      sesAll += ses;
      days.forEach((k, i) => { perDay[i] += (d[k] && d[k].likes) || 0; });
      rows.push([RICE.SITES[s].name, st ? [`${t} likes today · ${all} total`,
        `${dur(mt)} today · ${dur(ms)} total`,
        `${ses} session${ses === 1 ? '' : 's'} · avg ${dur(ses ? ms / ses : 0)}`] : null]);
    }

    const box = document.getElementById('sum');
    box.textContent = '';
    const big = el('div', 'big');
    big.appendChild(stat(sumToday, 'likes today'));
    big.appendChild(stat(sumAll, 'likes in total'));
    box.appendChild(big);
    const time = el('div', 'big small');
    time.appendChild(stat(dur(msToday), 'time today'));
    time.appendChild(stat(dur(msAll), 'time in total'));
    time.appendChild(stat(dur(sesAll ? msAll / sesAll : 0), 'avg session'));
    box.appendChild(time);
    box.appendChild(bars(perDay));
    const axis = el('div', 'axis');
    axis.appendChild(el('span', null, '2 weeks ago'));
    axis.appendChild(el('span', null, 'today'));
    box.appendChild(axis);

    const list = document.getElementById('trsites');
    list.textContent = '';
    for (const [name, lines] of rows) {
      const r = el('div', 'trow');
      r.appendChild(el('span', 'label', name));
      const right = el('span', 'dim lines');
      for (const t of lines || ['Not visited yet']) right.appendChild(el('span', null, t));
      r.appendChild(right);
      list.appendChild(r);
    }
    list.appendChild(resetButton());
  }

  function resetButton() {
    const b = el('button', 'item reset');
    b.type = 'button';
    b.appendChild(el('span', 'ic'));
    const tx = el('span', 'tx', 'Reset totals');
    b.appendChild(tx);
    let timer = null;
    b.addEventListener('click', async () => {
      if (!b.classList.contains('armed')) {
        b.classList.add('armed');
        tx.textContent = 'Reset every site? Click again';
        timer = setTimeout(() => { b.classList.remove('armed'); tx.textContent = 'Reset totals'; }, 3000);
        return;
      }
      clearTimeout(timer);
      // each site's own numbers are reset by stats.js there (now if it's open, else on the next visit)
      await browser.storage.local.remove(SITES.map((s) => 'stats.' + s));
      const o = {};
      for (const s of SITES) o['stats.reset.' + s] = Date.now();
      await browser.storage.local.set(o);
    });
    return b;
  }

  browser.storage.onChanged.addListener((ch, area) => {
    if (area === 'local' && Object.keys(ch).some((k) => k.startsWith('stats.') && !k.startsWith('stats.reset.'))) render();
  });
  render();
})();
