// Puts the chosen menu style on the page before anything is drawn, so it never flashes the other one.
// Also the menu animation level (anim-1 calm / anim-2 lively / anim-3 wild, "rice.menuAnim").
// The popup keeps the choice in its own localStorage ("rice.menuTheme") and in storage.local.
'use strict';
// Settings > Menu colour (1.27.0): '' = each theme's own colours, else '#rrggbb'. Sets the accent of every theme,
// the whole Aurora palette (pale / mid / deep / base, as rgb triplets the CSS uses), and since 1.34.0 Classic
// (--mc-*, used under html.mc) and Orbit (its six greys --o1..--o6, each tinted at its own brightness).
/* exported applyMenuColor */
const ORBIT_GREYS = [[133, 151, 165], [138, 152, 161], [126, 139, 147], [112, 128, 143], [72, 85, 94], [57, 70, 79]];
function applyMenuColor(hex) {
  const root = document.documentElement, st = root.style;
  const names = ['--acc', '--cu', '--au-p', '--au-m', '--au-d', '--au-b', '--au-b2', '--au-b3',
    '--mc-bg', '--mc-hover', '--mc-line', '--mc-dim', '--mc-a', '--mc-c', '--o1', '--o2', '--o3', '--o4', '--o5', '--o6'];
  if (!/^#[0-9a-f]{6}$/i.test(hex || '')) { names.forEach((n) => st.removeProperty(n)); root.classList.remove('mc'); return; }
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const mixA = (from, to, k) => from.map((v, i) => Math.round(v + (to[i] - v) * k));
  const mix = (to, k) => mixA(c, to, k).join(',');
  const lum = (a) => a[0] * 0.3 + a[1] * 0.59 + a[2] * 0.11;
  st.setProperty('--acc', hex);
  st.setProperty('--cu', hex);
  st.setProperty('--au-m', c.join(','));
  st.setProperty('--au-p', mix([255, 255, 255], 0.75));
  st.setProperty('--au-d', mix([0, 0, 0], 0.6));
  st.setProperty('--au-b', mix([0, 0, 0], 0.8));
  st.setProperty('--au-b2', mix([0, 0, 0], 0.9));
  st.setProperty('--au-b3', mix([0, 0, 0], 0.88));
  // Classic: dark greys with a little of the colour in them, a soft dim text and two lighter accents
  st.setProperty('--mc-bg', mixA([36, 35, 43], c, 0.12).join(','));
  st.setProperty('--mc-hover', mixA([52, 51, 61], c, 0.18).join(','));
  st.setProperty('--mc-line', mixA([66, 65, 76], c, 0.22).join(','));
  st.setProperty('--mc-dim', mixA([158, 157, 170], c, 0.3).join(','));
  st.setProperty('--mc-a', mix([255, 255, 255], 0.35));
  st.setProperty('--mc-c', mix([255, 255, 255], 0.6));
  // Orbit: each grey takes the colour, brought to the grey's own brightness, half and half
  const lc = Math.max(1, lum(c));
  ORBIT_GREYS.forEach((g, i) => {
    const k = lum(g) / lc, cs = c.map((v) => Math.min(255, Math.round(v * k)));
    st.setProperty('--o' + (i + 1), mixA(g, cs, 0.5).join(','));
  });
  root.classList.add('mc');
}
try {
  const t = localStorage.getItem('rice.menuTheme');
  if (t === 'cosmic' || t === 'orbit') document.documentElement.classList.add('theme-' + t);
  const a = localStorage.getItem('rice.menuAnim');
  document.documentElement.classList.add('anim-' + (a === '1' || a === '3' ? a : '2'));
  applyMenuColor(localStorage.getItem('rice.menuColor') || '');
} catch (e) { document.documentElement.classList.add('anim-2'); }
