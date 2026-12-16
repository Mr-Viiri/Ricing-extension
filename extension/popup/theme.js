// Puts the chosen menu style on the page before anything is drawn, so it never flashes the other one.
// Also the menu animation level (anim-1 calm / anim-2 lively / anim-3 wild, "rice.menuAnim").
// The popup keeps the choice in its own localStorage ("rice.menuTheme") and in storage.local.
'use strict';
try {
  const t = localStorage.getItem('rice.menuTheme');
  if (t === 'cosmic' || t === 'orbit') document.documentElement.classList.add('theme-' + t);
  const a = localStorage.getItem('rice.menuAnim');
  document.documentElement.classList.add('anim-' + (a === '1' || a === '3' ? a : '2'));
} catch (e) { document.documentElement.classList.add('anim-2'); }
