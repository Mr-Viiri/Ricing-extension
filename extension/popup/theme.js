// Puts the chosen menu style on the page before anything is drawn, so it never flashes the other one.
// The popup keeps the choice in its own localStorage ("rice.menuTheme") and in storage.local.
'use strict';
try {
  if (localStorage.getItem('rice.menuTheme') === 'cosmic') document.documentElement.classList.add('theme-cosmic');
} catch (e) { /* ignore */ }
