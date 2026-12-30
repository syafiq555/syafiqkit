---
name: stills
description: >
  Still pictures and TikTok/Instagram slide posts from real screens: step and feature art, 3D heroes, OG cards, charts, layout packs. Phrases: "update the images on our website", "make a carousel", "feature image", "phone version", "transparent version", "carousel copy", "photo slides", "check the safe zone". Films: video.
---

# Stills

**Step 0 is one line of text, written before any tool call: `Goal: for [who sees it], so they [feel or do]: [the still or post]`.** It is the test the finished work has to pass. Where others have a say, recorded calls may already hold what they want, so search them and write `Calls: [what they held]`, since a build that misses what was said on a call gets redone (📖 `../_shared/references/recorded-calls.md`). A vague ask gets three rough drafts to pick from (the first still, or slide 1) before the set is built (📖 `../_shared/references/design-intake.md`).

A still is a program, the same way a `video` film is: HTML places real screenshots, a headless browser photographs it, and any change is an edit plus a re-render. Real pixels, not redrawn UI, keep the pictures true.

| Wanted | Where |
|---|---|
| A step picture, feature art, hero, share card, store screenshot | §§ 1 to 5 below |
| A carousel, photo slides or slide post: words only, building, safe-zone check, review page, in-app preview | 📖 `references/carousel.md`, read before writing the first word or slide; § 2 below also covers its screenshots |
| A deck that explains how something works, or one to be edited in Google Slides or .pptx | `syafiqkit:explainer-deck`, since flat slide images cannot be edited |
| A picture-only 16:9 set, shown as it is | 📖 `references/carousel.md`, `desktop` preset |
| A series in two shapes, film cover, bar chart, before/after diagram, 3D device or 3D object, a layout pack of a built site | 📖 `references/still-routes.md`, read before composing; its real screens still follow § 2 |

A set of social posts or stills varies per image inside one system rather than repeating one template with new words: 📖 `../_shared/references/series-variation.md`.

## 1. Decide the slot, the claim and the brand

**The slot** is the size the image fills and the width it is really shown at, since every legibility judgement depends on it. With an existing image, its pixel size is the canvas, and the page's column width (read it from the live page's CSS or DevTools) is the display width. With no page to measure, ask, and if no answer comes, take a common default and say which: a feature or step image at 4:3 (1448x1086) shown in a ~700 px column, a hero at 16:9, a social card at 1200x630, a phone image at about 780 px wide shown at 390. A slide post takes its platform preset's size instead.

Store screenshots follow the store's sizes and rules (📖 `../video/references/store-presets.md#store-screenshots`, the same file the store video presets read, so a listing's stills and preview clip agree).

**The claim** is the one sentence the caption makes. The image shows that claim and nothing else: a number or state the product never reaches makes the picture untrue.

**When the reader has to do something, even just pick between two ways of doing it, the claim is the steps**, since a picture of the outcome leaves them asking what to click. Each choice shows its screens in order with the control to press ringed, and the set opens on where the page is (the address, the login, the menu item ringed), as the reader may never have opened it. Steps the choices share go in their own picture, which also keeps each one short enough to open in a chat: about 3,000 px tall at most (30/12/2026: a before-and-after of two choices was turned down for not showing "user side to do", and a 1620x5555 one would not open).

**A share card, store screenshot set or launch image borrows one move from a strong team's image of that same kind**, found before composing on recent.design by kind (`/og-images`, `/app-store-screenshots`, `/app-icons`) or posts.design by brand (OG images, launch posts); access and terms are in 📖 `../uiux/references/case-study-research.md` § Galleries by the part you are designing. Write down the move (where the screen sits, how much of the frame the words get) and cite the item; their artwork and logo stay theirs.

**The brand** comes from the product's own theme: its CSS variables or design tokens, a Flutter `ThemeData`, a brand page, else the live site's computed colours and fonts. Set `accent`, `ink`, `inkDeep` and `font` (or a series' `brand.css`) from it; a web font also needs an `@font-face` rule or `@import`, or the render quietly falls back to the system font. The templates' blue defaults are placeholders; shipping them for another brand reads as the wrong company.

**The logo is part of the brand, and it has to be sharp at the size it renders at 2x**, so compare its pixel size with that before placing it. A product often ships its mark only as a small raster (an app icon, a header PNG), and both easy outs show: shrunk until the blur hides, it reads as a missing logo; upscaled, as a blurry one. Look for a vector first (the repo and its history, the live site's head and asset links, the brand folder); failing that, redraw it as an SVG measured against the raster: the alpha mask printed as a character grid gives the geometry for clean shapes, and the redraw is close enough when a pixel difference against the upscaled raster shows only edges. Auto-tracing a source under about 200 px gives wobbly curves, so trace from the largest copy there is. Keep the redraw beside the work with its paths inlined in the HTML, and tell the user it exists so the product team can adopt it (01/12/2026: a 79 px door mark was placed small "to avoid blur" until the user said "vectorize it instead"; a potrace pass came out lumpy, and a measured redraw matched to 2.8% differing pixels, all on edges).

**A whole logo to rebuild as the brand's SVG (a badge or emblem with rings and arc text, "perfect the geometry", "convert the logo to SVG", "make favicons from it"), a rebuilt logo that "looks stretched", or a new mark to design:** 📖 `references/logo-rebuild.md` before the first measurement or sketch (scripts in `scripts/logo/`).

For a series (six step images on one page), plan them together first: list each image's claim and the screen that shows it, and put the shared look (colours, font, glows, badge) in one `series.js` (`window.SERIES = { ... }`) that each image loads with a script tag above its `STILL` block. Clear those keys from each `STILL`, where a leftover one overrides the series, and a change to the look is then one edit.

## 2. Capture the real screens

Shoot at `deviceScaleFactor: 2`, with demo data. Pick the route by what the product has:

- **A Playwright suite with a demo seed or signed-in storage state**: a throwaway spec that reuses them, deleted afterwards so the product repo is as it was (`git status` before and after). The web traps (an old build served, dev overlays, fixture names that look fake) are in 📖 `../video/references/capture-web-ui.md`.
- **A web app with no suite**: a short Playwright script in the work folder (`npm i playwright && npx playwright install chromium`), signed in with a demo account the team provides. Borrowing another project's install works for `render.cjs` through `PLAYWRIGHT_DIR`, but an `.mjs` script resolves `import 'playwright'` from its own folder only (ES modules ignore `NODE_PATH`), so symlink both `playwright` and `playwright-core` into the work folder's `node_modules`.
- **A mobile app**: golden tests (📖 `../video/references/capture-real-ui.md`), or simulator screenshots signed in as a team demo account. Google Play screenshots from an Android emulator (clean status bar, local server, framing, upload order): 📖 `references/android-store-screenshots.md`.
- **No demo data and no demo login**: a real account's data in a still exposes a customer, the one failure this skill cannot afford (unenforced), and invented data in the UI makes the still untrue, so stop and ask.
- **A mock-up of a change not built yet, for a team thread** (a background behind a photo, a campaign ribbon): one reaching a client presents an unbuilt change as the product (unenforced), so it stays in the thread, built as the real card with only the proposal added and captioned as an example. Open the thread's reference attachments first and cut out a real product photo; 📖 `references/live-card-mockup.md`.

**Text size is won at capture.** The product's responsive layout packs a card tighter at 900 px than at 1440 px, so the same card fills the image with text about 1.7 times larger and nothing is redrawn: shoot each card at the narrowest viewport where its layout still reads well. Phone images come from phone-width captures (about 430 px), where cards stack.

In the capture script, log each element you will crop as `locator.boundingBox()` x the scale factor: that is the card's `crop` rectangle in source pixels, so nothing is guessed. The box is relative to the viewport, so for a full-page shot take it with the page scrolled to the top (or add `window.scrollY`), and check the first render against the shot. Look at every capture before composing, since private data, half-faded toasts and placeholder names are fixed at the source.

## 3. Compose

Copy `templates/still.html` and `scripts/render.cjs` into a work folder outside the product repo, with the captures in `shots/`. Everything about one image lives in the `STILL` config at the top of `still.html`: canvas, colours, cards (source, crop, position, width, or `slices` to stack parts of one screen), numbered markers, connectors, the badge (`null` to drop it, or any SVG path as its icon), `images` for a logo or other picture with no card frame (`blend: 'multiply'` drops a non-transparent logo's white box on a light background), and `texts`/`chips` for a title, a step legend or a big count (a "before vs after" or "8 taps vs 6" series needs them). `templates/examples/how-it-works-step.html` and `how-it-works-step-phone.html` are a finished desktop and phone pair to read for spacing.

Markers placed from recorded tap coordinates are only as good as the recording: the trap where a capture helper scrolls before measuring is in 📖 `../video/references/capture-web-ui.md`.

The composition rules come from published screenshot guidance (sources and the arithmetic in 📖 `references/composition.md`):

- **One idea per image, shown big.** Crop to the part the claim names. A whole window shrunk to fit is unreadable; a faded slice of it is fine as context behind the subject. A crop ends cleanly when its last row is blank pixels, or a divider where card borders leave no row blank, clear of any line of text: scan the capture's rows above the planned bottom edge for one whose pixels are all one colour.
- **Lift the focal element instead of pointing at it.** Enlarge the one control or row that matters, with a shadow and a soft ring, breaking out of its frame. Arrows have to be followed; a lifted element is simply seen. A lift earns its place by rendering larger than the same element in the card behind it (its width over its crop width beats the main card's width over the main crop width); otherwise it is a smaller duplicate that adds clutter, so drop it and crop the main card tighter instead (26/11/2026: four lifts on a deck's stills each came out smaller than the original).
- **Number a sequence, connect it lightly.** Markers sit on a card's corner, outside its text. Connectors are short and end on a card's edge.
- **Judge text at the size it will be shown.** The arithmetic is in `references/composition.md#legibility`. Aim for about 10 px for anything the claim is about.
- **The phone image is its own layout, not a shrunk desktop.** A portrait canvas, cards stacked full width from phone-width captures, markers on each card's top-left corner, at most one short connector between cards. The faded context screen has no room here, so it goes; `slices` skips a mobile layout's repeated buttons.

## 4. Render and look

```
node render.cjs still.html out/step@2x.png 1448 1086        # background from the config
node render.cjs still.html out/step-t@2x.png 1448 1086 1    # transparent
```

`PLAYWRIGHT_DIR` is any project root with Playwright installed (the work folder after `npm i playwright`, or the product repo). The script fails on a config error, a missing picture or a page that never finished building, warns on a card with no picture and on a canvas size that differs from the config, and waits for fonts.

A render passes only after it has been opened and looked at, and every card's shadow is inside the canvas (a cut shadow reads as a hard line on the page). A transparent PNG shows its empty areas as black in many viewers, so judge it flattened onto white and onto a dark colour (`magick in.png -background white -flatten out.png`); it drops the glows, so it looks plainer than the white version by design.

The template draws the badge's arc and arrowhead from one centre, which is the pattern for any other arrow.

## 5. Deliver

Put the finished files in one folder the user can open (on most setups `~/Downloads/<name>`), and open it: each image at the slot's size (JPG for an opaque background, PNG for transparent), a 2x copy, the old image for comparison, and the HTML with its `shots/` so the next change is a re-render.

A phone image reaches phones only if the page serves a different picture on small screens (a page-builder mobile image or a `<picture>` element), which someone with site access sets up, so say that plainly.
