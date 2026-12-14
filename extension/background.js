// Puts the chosen look and the tracker on each site. Only the scripts you picked are loaded:
// they are registered as content scripts here and registered again whenever the popup changes something.
// Changes show on the next page load (the popup offers to reload the tab).
/* global RICE */
'use strict';

let registered = [];
let queue = Promise.resolve();

async function apply() {
  const s = await RICE.load();
  for (const r of registered) {
    try { await r.unregister(); } catch (e) { /* already gone */ }
  }
  registered = [];
  for (const [id, site] of Object.entries(RICE.SITES)) {
    const pick = s.sites[id];
    const js = [];
    if (pick.look !== 'off') js.push({ file: `looks/${pick.look}-${site.file}.js` });
    const trackerRuns = pick.tracker || RICE.NEEDS_TRACKER.includes(pick.look);
    if (trackerRuns) js.push({ file: 'tracker/activity-tracker.js' });
    if (!js.length) continue;
    const opts = { matches: site.matches, js, runAt: 'document_idle' };
    // tracker switched off but the look needs its like events: keep it counting, hide the panel
    if (trackerRuns && !pick.tracker) opts.css = [{ code: '#activity-tracker { display: none !important; }' }];
    try {
      registered.push(await browser.contentScripts.register(opts));
    } catch (e) {
      console.error('[ricing] could not register', id, e);
    }
  }
  // the new tab page reads its choice from here straight away, before storage answers
  try { localStorage.setItem('rice.newtab', s.newtab); } catch (e) { /* ignore */ }
}

function reapply() {
  queue = queue.then(apply, apply);
  return queue;
}

browser.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes[RICE.KEY]) reapply();
});
reapply();
