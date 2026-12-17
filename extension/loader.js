// Runs on every YouTube, X, Instagram and Pinterest page: asks the background page which look this site has,
// then has it injected. If an old Tampermonkey look or tracker is already on the page, ours stays off,
// so nothing is drawn or counted twice (turn the Tampermonkey script off to get the add-on's back).
(function () {
  'use strict';
  if (window.top !== window) return;
  if (window.__riceLoader) return;           // already ran in this page (startup catch-up)
  window.__riceLoader = true;

  const host = location.hostname;
  const SITE = host === 'music.youtube.com' ? 'ym' : /(^|\.)youtube\.com$/.test(host) ? 'yt' : /(^|\.)(x|twitter)\.com$/.test(host) ? 'x'
    : /(^|\.)instagram\.com$/.test(host) ? 'ig' : /(^|\.)pinterest\.com$/.test(host) ? 'pn' : null;
  if (!SITE) return;
  // the cog every look puts on the page, by colour prefix (space / wind / underwater / gem cave / night city)
  const COGS = ['ys', 'xs', 'igs', 'pns', 'yw', 'xw', 'iw', 'pw', 'yu', 'xu', 'iu', 'pu', 'yc', 'xc', 'ic', 'pc', 'yn', 'xn', 'in', 'pn'].map((p) => '#' + p + '-cog').join(',');
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  async function ask() {
    // the background page may still be starting (Firefox just opened): try for a few seconds
    for (let i = 0; i < 12; i++) {
      try {
        const p = await browser.runtime.sendMessage({ type: 'rice-plan', site: SITE });
        if (p) return p;
      } catch (e) { /* not ready yet */ }
      await sleep(250 + i * 150);
    }
    return null;
  }

  async function run() {
    const p = await ask();
    if (!p) return;
    // Tampermonkey runs its scripts at about the same time: give them a moment to show up first
    await sleep(600);
    const files = [];
    if (p.look) {
      if (document.querySelector(COGS)) console.info('[ricing] a Tampermonkey look is already here, the add-on look stays off');
      else files.push(p.look);
    }
    if (files.length) await browser.runtime.sendMessage({ type: 'rice-inject', files, hidePanel: p.hidePanel });
    if (!p.tracker) return;
    // an old tracker panel shows up 2 s after its page loaded
    await sleep(1800);
    if (document.getElementById('activity-tracker')) {
      console.info('[ricing] a Tampermonkey tracker is already here, the add-on tracker stays off');
      return;
    }
    await browser.runtime.sendMessage({ type: 'rice-inject', files: [p.tracker], hidePanel: p.hidePanel });
  }
  run().catch((e) => console.error('[ricing]', e));
})();
