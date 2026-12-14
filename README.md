# Ricing (Firefox extension)

> **The file to install or upload is [`dist/ricing-extension-1.0.0.zip`](dist/ricing-extension-1.0.0.zip)**
> (open it, then the **Download raw file** button at the top right).
> Don't use the green Code > Download ZIP button: that zip has everything inside an extra folder, so Firefox and
> addons.mozilla.org say "manifest.json was not found".

All the looks and the activity tracker in one Firefox add-on:

- **YouTube, X, Instagram, Pinterest**: pick a look per site in the toolbar popup:
  Stars, Night Wind, Underwater (X only for now) or Off, and the activity tracker on or off.
- **New tab**: Stars or Night Wind.
- **My presets** are shared between all four sites by the add-on itself (no sync script needed).

Your settings and tracker totals carry over from the Tampermonkey scripts on their own: the add-on runs the same
scripts, and they keep everything in each site's own storage, exactly where the userscripts left it.

## Before you start

Turn the old scripts **off in Tampermonkey** (Stars, Night Wind, Underwater, Activity Tracker, both Presets Sync
scripts), or you get everything twice. Keep them installed for a while if you like, just disabled.

If you set up the old new tab with the `autoconfig` files in the Firefox folder, delete `autoconfig.cfg` and
`defaults/pref/autoconfig.js` there, so the add-on's new tab can take over.

## Try it (temporary, gone when Firefox closes)

1. Download [`dist/ricing-extension-1.0.0.zip`](dist/ricing-extension-1.0.0.zip) (Download raw file button).
2. Open `about:debugging#/runtime/this-firefox` in Firefox.
3. Click **Load Temporary Add-on...** and pick that zip (no need to unzip it).
4. Click the add-on's icon in the toolbar (puzzle piece menu, pin it if you want) to choose the looks.
   After a change, reload the site's tab (the popup has a button for it).

## Install for good (signed by Mozilla, only for you)

Normal Firefox only keeps add-ons that Mozilla has signed. You can get your own copy signed without publishing it:

1. Download [`dist/ricing-extension-1.0.0.zip`](dist/ricing-extension-1.0.0.zip) (Download raw file button).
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

- The new tab is a new address for Firefox, so its settings start fresh. To bring your old look over, open the old
  page's cog > My presets > Copy code, then Import it on the new one (if you still have it).
- Presets from Tampermonkey's sync storage can't be read by the add-on, but every site hands its own saved presets
  over the first time you open its cog, so they come back as you visit the sites.
- Night Wind and Underwater have no like detector of their own: they react to the tracker. So under those looks the
  tracker always runs, and switching it off only hides its panel.

## For changes (Claude's notes are in CLAUDE.md)

The scripts are copies from the userscript repos. To refresh them: clone `star-userscripts`, `wind-water-userscripts`,
`water-userscripts` and `activity-trackers` next to this repo, then `node tools/build.mjs`.
