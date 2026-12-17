# Ricing ✦ a calm dark makeover for your favourite sites

Ricing turns **YouTube, YouTube Music, X, Instagram and Pinterest** (and your **new tab**) into a quiet,
animated night scene. Pick a look for each site, and every like you give becomes part of it: a star in your galaxy,
a gust in the wind, a burst of bubbles in the water.

<p align="center"><img src="docs/screenshots/x-stars.jpg" width="49%" alt="X with the Space look"> <img src="docs/screenshots/x-night-wind.jpg" width="49%" alt="X with the Wind look"></p>

## Four looks

| | |
| --- | --- |
| **Space** ✦ A black sky full of twinkling stars. Each like sends a star flying into your own galaxy, which grows as you go. Prefer something different? Make it a black hole or a little solar system. | <img src="docs/screenshots/instagram-stars.jpg" alt="Instagram with Space"> |
| **Wind** 🌙 A night sky with northern lights you can restyle (curtains, veil, windblown or corona) or soft clouds if you prefer, swirling wind and a moon that follows the real moon phase. Every like stirs up a gust that swirls into the wind. | <img src="docs/screenshots/youtube-night-wind.jpg" alt="YouTube with Wind"> |
| **Underwater** 🐟 Deep blue water with light falling from above, gentle currents and schools of fish swimming with the flow. Likes send up bubbles. | <img src="docs/screenshots/x-underwater.jpg" alt="X with Underwater"> |
| **Gem cave** 💎 A dark cave around a still lake, with gems of every colour glowing in the rock and light falling from above, while water light shimmers on the walls. Each like knocks a gem loose and it drops into the lake. | |
| **Night city** 🌃 A pixel-art city at night: a dithered sky over a black skyline, lit windows, neon signs, an LED ticker and traffic on the streets. Pick a rainy night, where each like sends lightning into the tallest tower and the lights go out and come back, or a clear night with a moon, searchlights and a blimp, where each like sets off fireworks. | |

Use one look everywhere, or a different one on each site.

## A new tab to match

A full-screen new tab with a clock, a greeting, a search box (press space or /) and your
favourite sites as little lights circling in the middle. Pick Space, Wind or Underwater (Gem cave and Night city have no new tab
yet), and choose from several clock styles, from stardust digits to wind-blown particles. A 3D view gives the galaxy or the swirl real depth.

<p align="center"><img src="docs/screenshots/newtab-stars.jpg" width="32%" alt="Space new tab"> <img src="docs/screenshots/newtab-night-wind.jpg" width="32%" alt="Wind new tab"> <img src="docs/screenshots/newtab-underwater.jpg" width="32%" alt="Underwater new tab"></p>

## Everything in one small menu

Click the ✦ icon in your toolbar:

- **Space, Wind, Underwater, Gem cave, Night city:** tick the sites (and the new tab) that should use each look. The **gear** next to a
  site opens that look's settings just for that site: colours, how many stars or fish, speed, size, glow, how the
  like effect looks and much more. The gear next to the look's name changes all sites at once.
- **Tracker:** your likes, the time you spend on each site, your sessions and the average session, with a
  two-week chart.
- **Settings:** the menu's own style (**Classic**, **Aurora** northern lights or the **Orbit** star map), how much
  the menu moves (animations from **1 Calm** to **3 Wild**), the frame rate for every look (lower is lighter on your
  computer), and whether the settings show just the main options (**Simple**) or everything (**Advanced**).

Changes show up straight away, no reload needed.

<p align="center"><img src="docs/screenshots/popup-looks.jpg" width="240" alt="The menu"> <img src="docs/screenshots/popup-rice.jpg" width="240" alt="A look with a gear for each site"> <img src="docs/screenshots/popup-site-settings.jpg" width="240" alt="Space settings for YouTube"></p>
<p align="center"><img src="docs/screenshots/popup-tracker.jpg" width="240" alt="Tracker"> <img src="docs/screenshots/popup-settings.jpg" width="240" alt="Settings"></p>

## Activity tracker

A small panel on each site counts your likes and your time online, for this visit and in total. It stays folded
and faded until you hover over it, and you can drag it anywhere. Don't want to see it? Hide it from the menu's
Tracker page. It keeps counting quietly.

The panel dresses up for the look on that site: twinkling stars for Space, drifting gusts for Wind, rising
bubbles for Underwater glinting gems for Gem cave and a pixel skyline for Night city.

<p align="center"><img src="docs/screenshots/tracker-panels.jpg" width="100%" alt="The tracker panel with Space, Wind, Underwater and no look"></p>

## My presets

Made a look you love? Save it as a preset and it's there on every site. You can also copy a preset as a short code
and share it with a friend.

## Install

1. Download [`ricing-extension-1.25.0.zip`](dist/ricing-extension-1.25.0.zip) (use the **Download raw file** button
   at the top right).
2. In Firefox, open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on...** and pick the zip.
3. Click the ✦ icon in the toolbar (pin it from the puzzle-piece menu if you like) and choose your looks.

A temporary add-on is removed when Firefox closes. Firefox Developer Edition and Nightly can keep it for good:
set `xpinstall.signatures.required` to `false` in `about:config`, then use **Install Add-on From File** in
`about:addons`.

## Good to know

- The looks are made for dark mode: on Instagram and Pinterest, switch to the dark theme for the best result.
- Nothing is drawn while a video plays fullscreen, and pages in the background don't draw at all.
- If you used an earlier version of Ricing, remove it from `about:addons` first so the two don't run at once.
- Screenshots are from mock pages with made-up posts.

## Privacy

Ricing collects nothing and sends nothing anywhere. Your settings, presets and counts stay in your own browser.
Read the short [privacy policy](PRIVACY.md).

## License

[MIT](LICENSE) © Mr-Viiri
