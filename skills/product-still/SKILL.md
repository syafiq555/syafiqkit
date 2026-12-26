---
name: product-still
description: >
  Make a still from real product screens: step pictures, feature art, 3D heroes, OG cards, charts, layout packs, desktop and phone sizes. Use whenever someone needs a product picture. Phrases: "update the images on our website", "feature image", "phone version", "transparent version". Not for video (motion-clip).
---

# Product still

**Step 0 is one line of text, written before any tool call: `Goal: for [who sees the image], so they [feel or do]: [the still]`.** It is the test the finished still has to pass. Where others have a say, recorded calls may already hold what they want, so search them and write `Calls: [what they held]` (📖 `../_shared/references/recorded-calls.md`). A vague ask gets three rough first-still drafts to pick from before the set is built (📖 `../_shared/references/design-intake.md`).

A product still is a program, the same way a `motion-clip` film is: one HTML page places real screenshots, a headless browser photographs it at 2x, and any change is an edit plus a re-render. Real pixels, not redrawn UI, keep the pictures true.

## 1. Decide the slot, the claim and the brand

**The slot** is the size the image fills and the width it is really shown at, since every legibility judgement depends on it. With an existing image, its pixel size is the canvas, and the page's column width (read it from the live page's CSS or DevTools) is the display width. With no page to measure, ask, and if no answer comes, take a common default and say which: a feature or step image at 4:3 (1448x1086) shown in a ~700 px column, a hero at 16:9, a social card at 1200x630, a phone image at about 780 px wide shown at 390.

Store screenshots follow the store's sizes and rules (📖 `../motion-clip/references/store-presets.md#store-screenshots`, the same file the store video presets read, so a listing's stills and preview clip agree).

**The claim** is the one sentence the caption makes. The image shows that claim and nothing else: a number or state the product never reaches makes the picture untrue.

**A share card, store screenshot set or launch image borrows one move from a strong team's image of that same kind**, found before composing on recent.design by kind (`/og-images`, `/app-store-screenshots`, `/app-icons`) or posts.design by brand (OG images, launch posts); access and terms are in 📖 `../uiux/references/case-study-research.md` § Galleries by the part you are designing. Write down the move (where the screen sits, how much of the frame the words get) and cite the item; their artwork and logo stay theirs.

A set of stills for social posts varies per image inside one system rather than repeating one template with new words: 📖 `../_shared/references/series-variation.md`.

**The brand** comes from the product's own theme: its CSS variables or design tokens, a Flutter `ThemeData`, a brand page. Set `accent`, `ink`, `inkDeep` and `font` from it; a web font also needs an `@font-face` rule in the template's style block, or the render quietly falls back to the system font. The template's blue defaults are placeholders; shipping them for another brand reads as the wrong company.

**The logo is part of the brand, and it has to be sharp at the size it renders at 2x**, so compare its pixel size with that before placing it. A product often ships its mark only as a small raster (an app icon, a header PNG), and both easy outs show: shrunk until the blur hides, it reads as a missing logo; upscaled, as a blurry one. Look for a vector first (the repo and its history, the live site's head and asset links, the brand folder); failing that, redraw it as an SVG measured against the raster: the alpha mask printed as a character grid gives the geometry for clean shapes, and the redraw is close enough when a pixel difference against the upscaled raster shows only edges. Auto-tracing a source under about 200 px gives wobbly curves, so trace from the largest copy there is. Keep the redraw beside the work with its paths inlined in the HTML, and tell the user it exists so the product team can adopt it (01/12/2026: a 79 px door mark was placed small "to avoid blur" until the user said "vectorize it instead"; a potrace pass came out lumpy, and a measured redraw matched to 2.8% differing pixels, all on edges).

**A whole logo to rebuild as the brand's SVG (a badge or emblem with rings and arc text, "perfect the geometry", "convert the logo to SVG", "make favicons from it"), a rebuilt logo that "looks stretched", or a new mark to design:** 📖 `references/logo-rebuild.md` before the first measurement or sketch (scripts in `scripts/logo/`).

For a series (six step images on one page), plan them together first: list each image's claim and the screen that shows it, and put the shared look (colours, font, glows, badge) in one `series.js` (`window.SERIES = { ... }`) that each image loads with a script tag above its `STILL` block. Clear those keys from each `STILL`, where a leftover one overrides the series, and a change to the look is then one edit.

A data chart, before/after diagram, film cover, series in two shapes or 3D object has its own route (§ 3, Stills with their own route), and a layout pack's is in § 2.

## 2. Capture the real screens

Shoot at `deviceScaleFactor: 2`, with demo data, since a real customer's account puts private data into an image that goes to clients. Pick the route by what the product has:

- **A Playwright suite with a demo seed or signed-in storage state**: a throwaway spec that reuses them, deleted afterwards so the product repo is as it was (`git status` before and after). The web traps (an old build served, dev overlays, fixture names that look fake) are in 📖 `../motion-clip/references/capture-web-ui.md`.
- **A web app with no suite**: a short Playwright script in the work folder (`npm i playwright && npx playwright install chromium`), signed in with a demo account the team provides. Borrowing another project's install works for `render.cjs` through `PLAYWRIGHT_DIR`, but an `.mjs` script resolves `import 'playwright'` from its own folder only (ES modules ignore `NODE_PATH`), so symlink both `playwright` and `playwright-core` into the work folder's `node_modules`.
- **A mobile app**: golden tests (📖 `../motion-clip/references/capture-real-ui.md`), or simulator screenshots signed in as a team demo account. Google Play screenshots from an Android emulator (clean status bar, local server, framing, upload order): 📖 `references/android-store-screenshots.md`.
- **No demo data and no demo login**: a real account's data in a still exposes a customer, the one failure this skill cannot afford (unenforced), and invented data in the UI makes the still untrue, so stop and ask.
- **A mock-up of a change not built yet, for a team thread** (a background behind a photo, a campaign ribbon): one reaching a client presents an unbuilt change as the product (unenforced), so it stays in the thread, built as the real card with only the proposal added and captioned as an example. Open the thread's reference attachments first and cut out a real product photo; 📖 `references/live-card-mockup.md`.

**Text size is won at capture.** The product's responsive layout packs a card tighter at 900 px than at 1440 px, so the same card fills the image with text about 1.7 times larger and nothing is redrawn: shoot each card at the narrowest viewport where its layout still reads well. Phone images come from phone-width captures (about 430 px), where cards stack.

In the capture script, log each element you will crop as `locator.boundingBox()` x the scale factor: that is the card's `crop` rectangle in source pixels, so nothing is guessed. The box is relative to the viewport, so for a full-page shot take it with the page scrolled to the top (or add `window.scrollY`), and check the first render against the shot. Look at every capture before composing, since private data, half-faded toasts and placeholder names are fixed at the source.

**A layout pack for someone else's designers** (a client asks for "the skeleton" or "the layout" of the built site so their team can design on it) is `scripts/layout-pack.mjs <config.json>`: each listed page captured whole at phone and desktop width, then one branded PDF with the two side by side and two labels per page, "Images you supply" (with the sizes) and "Drawn by the page" (parts filled from data, which designers style rather than draw as pictures). `templates/examples/layout-pack.example.json` shows every key, including HTTP auth and a sign-in for pages like the cart. It sizes the window to each page's full height instead of using a full-page shot, which paints a fixed bottom menu halfway down, and loads the PDF's HTML from a file, since `setContent` drops local images. Shoot a cart or checkout signed in as a demo shopper, and leave that cart empty afterwards.

## 3. Compose

Copy `templates/still.html` and `scripts/render.cjs` into a work folder outside the product repo, with the captures in `shots/`. Everything about one image lives in the `STILL` config at the top of `still.html`: canvas, colours, cards (source, crop, position, width, or `slices` to stack parts of one screen), numbered markers, connectors, the badge (`null` to drop it, or any SVG path as its icon), `images` for a logo or other picture with no card frame (`blend: 'multiply'` drops a non-transparent logo's white box on a light background), and `texts`/`chips` for a title, a step legend or a big count (a "before vs after" or "8 taps vs 6" series needs them). `templates/examples/how-it-works-step.html` and `how-it-works-step-phone.html` are a finished desktop and phone pair to read for spacing.

Markers placed from recorded tap coordinates are only as good as the recording: the trap where a capture helper scrolls before measuring is in 📖 `../motion-clip/references/capture-web-ui.md`.

The composition rules come from published screenshot guidance (sources and the arithmetic in 📖 `references/composition.md`):

- **One idea per image, shown big.** Crop to the part the claim names. A whole window shrunk to fit is unreadable; a faded slice of it is fine as context behind the subject. A crop ends cleanly when its last row is blank pixels, or a divider where card borders leave no row blank, clear of any line of text: scan the capture's rows above the planned bottom edge for one whose pixels are all one colour.
- **Lift the focal element instead of pointing at it.** Enlarge the one control or row that matters, with a shadow and a soft ring, breaking out of its frame. Arrows have to be followed; a lifted element is simply seen. A lift earns its place by rendering larger than the same element in the card behind it (its width over its crop width beats the main card's width over the main crop width); otherwise it is a smaller duplicate that adds clutter, so drop it and crop the main card tighter instead (26/11/2026: four lifts on a deck's stills each came out smaller than the original).
- **Number a sequence, connect it lightly.** Markers sit on a card's corner, outside its text. Connectors are short and end on a card's edge.
- **Judge text at the size it will be shown.** The arithmetic is in `references/composition.md#legibility`. Aim for about 10 px for anything the claim is about.
- **The phone image is its own layout, not a shrunk desktop.** A portrait canvas, cards stacked full width from phone-width captures, markers on each card's top-left corner, at most one short connector between cards. The faded context screen has no room here, so it goes; `slices` skips a mobile layout's repeated buttons.

### Stills with their own route

**A series that has to come out in two shapes** (the frames of a `motion-clip` film in 16:9 and 9:16, or a step set for desktop and phone pages) is generated, not hand-composed: `scripts/series.mjs <series.json>` renders every beat as a widescreen still (claim on the left, a desktop crop, the real phone screen, an optional `lift` card) and a phone-first vertical one, plus closing pages (a numbered `list`, up to two labelled `images` such as a tracker export and a deck slide). One config holds the look, the label line and each beat's crops; `templates/examples/series.example.json` shows every key, and naming beats on the command line re-renders only those. Its fixed slots keep the left text column at x 172 and the bottom of each frame clear, so a film's subtitles never cover a card. For a film that pushes into each still, three keys keep it legible: `pushZoom` (the film's top zoom) keeps every picture inside the part a left-anchored push leaves on screen; `callouts` puts magnified rows in the empty text column under the title, so they never cover the figures beside them in the screenshot; `stack` lays several crops of one full-page capture top to bottom (an order header over each seller's part). Set `layout: 'centre'` when the film uses `align: 'center'`: the claim then centres in its column (x 422 of 1920 wide, the frame's middle in 9:16), and the film's `subtitles: { x: 0.22 }` puts the 16:9 pill on that line. The left default beside a centred pill reads as a second alignment.

**A film's cover** (a YouTube thumbnail, a post cover) is `templates/examples/film-cover.html`: the hook words big and centred, one real screen lifted, the logo. The file name picks the shape, so copy it as `film-cover-16x9.html` (render at 1280 720), `-9x16` (1080 1920) or `-1x1` (1080 1080). It sells the film better than its frame 0, which only has to work as a first frame.

**A data finding (a share by area, a size by type) is a bar-chart still, not a screenshot.** `scripts/bar-chart.mjs <config.json>` draws one single-series bar chart per config, rows in the order given, in the brand's fonts, colours and logo, with a highlighted focus row and its note, a dashed reference line (the all-areas or overall figure) and the source notes, as a 1200 px desktop and a 1080 x 1350 phone PNG; it refuses a phone layout that overflows. `templates/examples/bar-chart.example.json` shows every key. What decides whether it holds up is the claim: the title is something the bars alone prove (a chart of one category's share cannot show that category "leads"), and a per-unit ratio across groups gets a like-for-like check before it becomes a title (a "space per bedroom" lead can be nothing but a group holding more 1-bedroom units), and a group too thin to show is named in the notes rather than dropped silently. The script does not sort, so order the rows yourself, largest first, with pooled groups ("Other areas") last. For a first rendition, `dataviz` holds the colour and form rules.

**A finding explained to a non-technical reader (a security gap, a step that lets the wrong person in, a risk in a client email) is a drawn before/after diagram, not a screenshot**, since no screen shows a check that is missing. Copy `templates/examples/before-after.html` (one figure, render at 1200 1000 with `render.cjs`, raising the height if the footer is cut) and put the brand's logo beside it as `logo.png`. The headline states what could happen in the reader's words ("Anyone online could change an order's delivery address"); a "Today" panel sits above a "With the fix" panel so a phone reads it top to bottom; red marks only the outsider's path and what it reaches, green the fixed flow, and words carry each state beside the colour. A picture travels without the email's caveats, so check every box against the source finding before it renders: a review caught "customer records" where the code exposed only order pages, and "any file" claimed for two senders when one took files. Let the footer say how the finding was reached ("Found by reading the code, not tested", or what was actually done) and a chip say what already works ("login checked"), so the page reads as a calm note, not an alarm. Box notes use the `note` class: a plain `.box span` rule out-ranks the chips' `inline-flex` and glues their icons to the text.

**A 3D device** (a website hero, an OG card, a launch image) is the `device3d` key: `{ model: 'phone'|'laptop', src, crop, x, y, w, h, pose: { rotX, rotY } }` (degrees here; the film's `device3d.keys` take radians) puts the real screenshot on a modelled phone or laptop, the same one `motion-clip`'s `three: true` films use. Copy `../_shared/vendor/three/three.module.js`, `three.core.js` and `../_shared/scripts/device3d.js` beside `still.html`; `render.cjs` adds the WebGL flags and waits for the draw. `templates/examples/hero-3d.html` is a finished 1200x630 hero. Keep the turn small (`rotY` about -24): the screen is the subject, and a steep angle makes its text unreadable. Google Play refuses rotated images, so a turned device suits sites and link cards, not a store screenshot.

**A lit 3D object in brand colours** (an icon, a document as stacked paper carrying its real words, a phone holding a screenshot, or the same dropping in as frames for a film) is rendered free in Blender: `scripts/blender3d.py` and `scripts/blender3d_anim.py` (any object can pop, drop or slide in, then hold; a looping sway is optional and reads as forced), set up and placed per 📖 `references/blender-3d.md`, with `scripts/scene_place.py` to prove a still's placement on a film's canvas before any motion render (`#motion` there). The composition rules for these objects are in that file's Make it read native section. AI image models, stock icon packs and Spline's free plan were each tried and rejected (`#why` there).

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
