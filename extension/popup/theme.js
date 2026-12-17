// Puts the chosen menu style on the page before anything is drawn, so it never flashes the other one.
// Also the menu animation level (anim-1 calm / anim-2 lively / anim-3 wild, "rice.menuAnim").
// The popup keeps the choice in its own localStorage ("rice.menuTheme") and in storage.local.
'use strict';
// Settings > Menu colour (1.27.0): '' = each theme's own colours, else '#rrggbb'. Sets the accent of every theme
// and the whole Aurora palette (pale / mid / deep / base, as rgb triplets the CSS uses).
/* exported applyMenuColor */
function applyMenuColor(hex) {
  const st = document.documentElement.style;
  const names = ['--acc', '--cu', '--au-p', '--au-m', '--au-d', '--au-b', '--au-b2', '--au-b3'];
  if (!/^#[0-9a-f]{6}$/i.test(hex || '')) { names.forEach((n) => st.removeProperty(n)); return; }
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const mix = (to, k) => c.map((v, i) => Math.round(v + (to[i] - v) * k)).join(',');
  st.setProperty('--acc', hex);
  st.setProperty('--cu', hex);
  st.setProperty('--au-m', c.join(','));
  st.setProperty('--au-p', mix([255, 255, 255], 0.75));
  st.setProperty('--au-d', mix([0, 0, 0], 0.6));
  st.setProperty('--au-b', mix([0, 0, 0], 0.8));
  st.setProperty('--au-b2', mix([0, 0, 0], 0.9));
  st.setProperty('--au-b3', mix([0, 0, 0], 0.88));
}
try {
  const t = localStorage.getItem('rice.menuTheme');
  if (t === 'cosmic' || t === 'orbit') document.documentElement.classList.add('theme-' + t);
  const a = localStorage.getItem('rice.menuAnim');
  document.documentElement.classList.add('anim-' + (a === '1' || a === '3' ? a : '2'));
  applyMenuColor(localStorage.getItem('rice.menuColor') || '');
} catch (e) { document.documentElement.classList.add('anim-2'); }
