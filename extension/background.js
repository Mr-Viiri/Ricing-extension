// Puts the chosen look and the tracker on each site.
// loader.js (a fixed content script) asks here what its page needs, and this injects those files into the tab.
// Tabs that were already open when the add-on started (restored at startup, or open while it was installed)
// get loader.js injected too, so they don't stay without a look until reloaded.
/* global RICE */
'use strict';

let settings = null;
const ready = RICE.load().then((s) => { settings = s; writeNewtab(); dropGem(); });

// 1.28.0: the Gem cave rice was removed (user didn't like it). Sites that wore it fall back to the default look
// (RICE.clean); its saved presets and menu copies are cleared once.
async function dropGem() {
  try {
    const all = await browser.storage.local.get(null);
    const old = Object.keys(all).filter((k) => k === 'presets.gem' || /^cog\.(pending\.)?gem\./.test(k));
    if (old.length) await browser.storage.local.remove(old);
    const raw = all[RICE.KEY];
    if (raw && raw.sites && Object.values(raw.sites).some((v) => v && v.look === 'gem')) await RICE.save(settings);
  } catch (e) { /* ignore */ }
}

function writeNewtab() {
  // the new tab page reads its choice from here straight away, before storage answers
  try { localStorage.setItem('rice.newtab', settings.newtab); } catch (e) { /* ignore */ }
}

browser.storage.onChanged.addListener(async (changes, area) => {
  if (area !== 'local' || !changes[RICE.KEY]) return;
  settings = RICE.clean(changes[RICE.KEY].newValue);
  writeNewtab();
});

function plan(site) {
  const s = RICE.SITES[site];
  if (!s || !settings) return null;
  const pick = settings.sites[site];
  if (!settings.enabled) return { look: null, tracker: null, hidePanel: true };   // "Enabled" off in the popup
  return {
    look: pick.look === 'off' ? null : `looks/${pick.look}-${s.file}.js`,
    tracker: 'tracker/activity-tracker.js',     // always: every look gets its likes from it
    hidePanel: !pick.tracker,
  };
}

async function inject(tabId, files, css) {
  for (const file of files) {
    await browser.tabs.executeScript(tabId, { file, frameId: 0, runAt: 'document_idle' });
  }
  if (css) await browser.tabs.insertCSS(tabId, { code: css, frameId: 0, runAt: 'document_idle' });
}

browser.runtime.onMessage.addListener((msg, sender) => {
  if (!msg || !sender.tab || sender.frameId !== 0) return undefined;
  if (msg.type === 'rice-plan') return ready.then(() => plan(msg.site));
  if (msg.type === 'rice-inject' && Array.isArray(msg.files)) {
    // only our own look and tracker files
    const ok = msg.files.filter((f) => /^(looks\/[a-z]+-[a-z]+|tracker\/activity-tracker)\.js$/.test(f));
    const css = msg.hidePanel ? '#activity-tracker { display: none !important; }' : '';
    return inject(sender.tab.id, ok, css).then(() => true, (e) => { console.error('[ricing]', e); return false; });
  }
  return undefined;
});

// tabs that were open before the add-on was running
async function catchUp() {
  const matches = [].concat(...Object.values(RICE.SITES).map((s) => s.matches));
  let tabs = [];
  try { tabs = await browser.tabs.query({ url: matches }); } catch (e) { return; }
  for (const t of tabs) {
    if (t.discarded || t.status === 'unloaded') continue;   // they get loader.js normally when they load
    for (const file of ['bridge.js', 'stats.js', 'loader.js', 'settings.js', 'frost.js', 'cover.js']) {
      try { await browser.tabs.executeScript(t.id, { file, frameId: 0, runAt: 'document_idle' }); } catch (e) { break; }
    }
  }
}
ready.then(catchUp);
