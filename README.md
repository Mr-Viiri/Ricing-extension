# Ricing (Firefox extension)

> **The file to install or upload is [`dist/ricing-extension-1.6.0.zip`](dist/ricing-extension-1.6.0.zip)**
> (open it, then the **Download raw file** button at the top right).
> Don't use the green Code > Download ZIP button: that zip has everything inside an extra folder, so Firefox and
> addons.mozilla.org say "manifest.json was not found".

A calm dark makeover for **YouTube, YouTube Music, X, Instagram and Pinterest**, plus your **new tab**, all in one Firefox add-on.
Every like you give becomes part of the sky, the wind or the water.

<p align="center"><img src="docs/screenshots/x-stars.jpg" width="49%" alt="X with the Space look"> <img src="docs/screenshots/x-night-wind.jpg" width="49%" alt="X with the Wind look"></p>

## The looks

| | |
| --- | --- |
| **Space** ✦ A black sky full of twinkling stars. Each like sends a star flying into your galaxy, which grows as you go. The galaxy can also be a black hole or a little solar system. | <img src="docs/screenshots/instagram-stars.jpg" alt="Instagram with Space"> |
| **Wind** 🌙 A night sky with soft clouds, swirling wind and a moon that follows the real moon phase. Likes stir up a gust that swirls into the wind. | <img src="docs/screenshots/youtube-night-wind.jpg" alt="YouTube with Wind"> |
| **Underwater** 🐟 Deep blue water with light coming from above, currents, and schools of fish that swim with the flow. Likes send up bubbles. | <img src="docs/screenshots/x-underwater.jpg" alt="X with Underwater"> |

Every look has lots to tweak, separately on each site: colours and presets, how many stars, fish or wind streaks
there are, speed, size, glow, how the like effect looks, and more. It all lives in the add-on's toolbar menu (see
[The popup](#the-popup)), not on the page. **Simple** shows the main settings, **Advanced** shows everything.

## New tab

A full-screen new tab with a clock, a greeting, search (press space or /) and your favourite sites as little lights
circling in the middle. Pick Space, Wind or Underwater in the popup. The clock comes in several
styles, from stardust digits to wind-blown particles, all in the page's cog menu.

<p align="center"><img src="docs/screenshots/newtab-stars.jpg" width="32%" alt="Space new tab"> <img src="docs/screenshots/newtab-night-wind.jpg" width="32%" alt="Wind new tab"> <img src="docs/screenshots/newtab-underwater.jpg" width="32%" alt="Underwater new tab"></p>

## The popup

Click the ✦ icon in the toolbar for a small menu: **Enabled** turns everything on or off, and the next line says
what runs on the tab you're on.

- **Space >**, **Wind >**, **Underwater >**: tick the sites and the new tab that should use that rice. The **gear**
  next to a site opens that rice's settings for just that site (Space on YouTube, Space on X...). The gear next to
  the rice's name changes a setting on every site at once. Changes show straight away on open tabs; a site you
  haven't opened yet with that rice shows its settings after the first visit. Preview a like, Move galaxy here and
  My presets appear when that site is the tab you're on.
- **Tracker >**: your likes today and in total, with a two-week chart.
- **Settings >**: what's the same everywhere: **Frame rate** for every look and **Simple / Advanced**.

The new tabs keep their own cog on the page.

<p align="center"><img src="docs/screenshots/popup-looks.jpg" width="240" alt="Popup menu"> <img src="docs/screenshots/popup-rice.jpg" width="240" alt="A rice's page with a gear per site"> <img src="docs/screenshots/popup-site-settings.jpg" width="240" alt="Space settings on YouTube"></p>
<p align="center"><img src="docs/screenshots/popup-settings.jpg" width="240" alt="Settings page"> <img src="docs/screenshots/popup-tracker.jpg" width="240" alt="Popup: tracker summary"></p>

## Activity tracker

A small panel on each site that counts your likes and time online, for this session and in total. It stays
folded and faded until you hover it, and you can drag it anywhere. It is also what tells every look that you liked
something, so it always runs; hiding its panel in the popup only hides it.

## My presets

Save a look you like as a preset (a site's settings in the popup, with that site open), and it shows up on every site. Presets can also be copied as a
short code and imported elsewhere.

## Coming from Tampermonkey?

Your settings and tracker totals carry over on their own: the add-on runs the same scripts, and they keep everything
in each site's own storage, exactly where the userscripts left it. Presets come back as you open each site.

## Before you start

Turn the old scripts **off in Tampermonkey** (Stars, Night Wind, Underwater, Activity Tracker, both Presets Sync
scripts), or you get everything twice. Keep them installed for a while if you like, just disabled.

If you set up the old new tab with the `autoconfig` files in the Firefox folder, delete `autoconfig.cfg` and
`defaults/pref/autoconfig.js` there, so the add-on's new tab can take over.

## Try it (temporary, gone when Firefox closes)

1. Download [`dist/ricing-extension-1.6.0.zip`](dist/ricing-extension-1.6.0.zip) (Download raw file button).
2. Open `about:debugging#/runtime/this-firefox` in Firefox.
3. Click **Load Temporary Add-on...** and pick that zip (no need to unzip it).
4. Click the add-on's icon in the toolbar (puzzle piece menu, pin it if you want) to choose the looks.
   After a change, reload the site's tab (the popup has a button for it).

## Install for good (signed by Mozilla, only for you)

Normal Firefox only keeps add-ons that Mozilla has signed. You can get your own copy signed without publishing it:

1. Download [`dist/ricing-extension-1.6.0.zip`](dist/ricing-extension-1.6.0.zip) (Download raw file button).
   Upload this file as it is: not GitHub's Download ZIP, and don't unzip and re-zip it.
2. Sign in at <https://addons.mozilla.org/developers/> (a free Firefox account).
3. **Submit a New Add-on** > choose **On your own** (unlisted: nobody else can find it) > upload the zip.
4. Answer the questions (no, it collects no data; source code: it's plain unminified JS, so nothing extra is needed).
   The automatic check usually signs it within minutes.
5. Download the signed `.xpi` from the add-on's page and drag it into a Firefox window > **Add**.

For an update later: bump `"version"` in `manifest.json`, run `npm run zip` (makes `dist/ricing-extension-<version>.zip`),
and upload that as a **new version** of the
same add-on. Firefox won't update it by itself (unlisted add-ons only update automatically with an update server).

Firefox Developer Edition or Nightly can also skip signing: `about:config` > `xpinstall.signatures.required` = false,
then install the zip from `about:addons` > cog > Install Add-on From File.

## Good to know

- The add-on's ID changed in 1.5.1 (`rices@mr-viiri.github.io`; before that `ricing-looks@mr-viiri.github.io`), so
  Firefox sees it as a new add-on: remove the old Ricing from `about:addons` first, or both run at once.
- Screenshots are from mock pages with made-up posts, not the real sites.
- The new tab is a new address for Firefox, so its settings start fresh. To bring your old look over, open the old
  page's cog > My presets > Copy code, then Import it on the new one (if you still have it).
- Presets from Tampermonkey's sync storage can't be read by the add-on, but every site hands its own saved presets
  over the first time the look runs there, so they come back as you visit the sites.
- If a Tampermonkey look or tracker is still on, the add-on's own stays off on that page, so nothing is drawn or
  counted twice. Turn the Tampermonkey script off and reload to get the add-on's back.
- Tabs that were already open when Firefox started (or when you installed the add-on) get their look too, no reload needed.

## Building the zip (for addons.mozilla.org reviewers too)

The code is plain, unminified JavaScript with no build step: the zip is just the `extension/` folder.
With Node.js installed: `npm install`, then `npm run zip` (runs `web-ext lint` and writes
`dist/ricing-extension-<version>.zip`).

## License and privacy

[MIT](LICENSE). Ricing collects no data and sends nothing anywhere: see [PRIVACY.md](PRIVACY.md).

## For changes (Claude's notes are in CLAUDE.md)

All work happens in this repo (`extension/`); the old userscript repos are only kept for reference.
`npm run zip` lints and builds `dist/ricing-extension-<version>.zip`.
