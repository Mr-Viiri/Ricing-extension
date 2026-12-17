// Shared by the background page and the popup: the sites, the looks and the default choices.
/* exported RICE */
var RICE = (function () {
  const SITES = {
    yt: { name: 'YouTube', file: 'youtube', matches: ['https://www.youtube.com/*'] },
    ym: { name: 'YouTube Music', file: 'ytmusic', matches: ['https://music.youtube.com/*'] },
    x: { name: 'X', file: 'x', matches: ['https://x.com/*', 'https://twitter.com/*'] },
    ig: { name: 'Instagram', file: 'instagram', matches: ['https://www.instagram.com/*'] },
    pn: { name: 'Pinterest', file: 'pinterest', matches: ['https://*.pinterest.com/*', 'https://pinterest.com/*'] },
  };
  // which looks exist for which site (every look on every site; Gem cave and Night city have no new tab)
  const LOOKS = {
    stars: { name: 'Space', sites: ['yt', 'ym', 'x', 'ig', 'pn'] },
    wind: { name: 'Wind', sites: ['yt', 'ym', 'x', 'ig', 'pn'] },
    water: { name: 'Underwater', sites: ['yt', 'ym', 'x', 'ig', 'pn'] },
    gem: { name: 'Gem cave', sites: ['yt', 'ym', 'x', 'ig', 'pn'] },
    city: { name: 'Night city', sites: ['yt', 'ym', 'x', 'ig', 'pn'] },
    off: { name: 'Off', sites: ['yt', 'ym', 'x', 'ig', 'pn'] },
  };
  // The looks have no like detector of their own: they all react to the tracker's "ww-like" events,
  // so the tracker always runs. Switching it off in the popup only hides its panel.
  const NEWTABS = {
    star: { name: 'Space', file: 'star' },
    wind: { name: 'Wind', file: 'wind' },
    water: { name: 'Underwater', file: 'water' },
  };
  const DEFAULTS = {
    sites: {
      yt: { look: 'wind', tracker: true },
      ym: { look: 'wind', tracker: true },
      x: { look: 'wind', tracker: true },
      ig: { look: 'wind', tracker: true },
      pn: { look: 'wind', tracker: true },
    },
    newtab: 'wind',
    enabled: true,
  };
  const KEY = 'rice.settings';

  function clean(s) {
    const out = { sites: {}, newtab: DEFAULTS.newtab, enabled: true };
    s = s && typeof s === 'object' ? s : {};
    for (const id of Object.keys(SITES)) {
      const v = (s.sites && s.sites[id]) || {};
      const look = LOOKS[v.look] && LOOKS[v.look].sites.includes(id) ? v.look : DEFAULTS.sites[id].look;
      out.sites[id] = { look, tracker: typeof v.tracker === 'boolean' ? v.tracker : DEFAULTS.sites[id].tracker };
    }
    if (NEWTABS[s.newtab]) out.newtab = s.newtab;
    out.enabled = s.enabled !== false;
    return out;
  }
  async function load() {
    const got = await browser.storage.local.get(KEY);
    return clean(got[KEY]);
  }
  function save(s) {
    return browser.storage.local.set({ [KEY]: clean(s) });
  }
  return { SITES, LOOKS, NEWTABS, DEFAULTS, KEY, clean, load, save };
})();
