// Puts the chosen menu style on the page before anything is drawn, so it never flashes the other one.
// The popup keeps the choice in its own localStorage ("rice.menuTheme") and in storage.local.
'use strict';
try {
  const t = localStorage.getItem('rice.menuTheme');
  if (t === 'cosmic' || t === 'orbit') document.documentElement.classList.add('theme-' + t);
} catch (e) { /* ignore */ }
