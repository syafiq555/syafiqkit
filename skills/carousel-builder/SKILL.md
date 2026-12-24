---
name: carousel-builder
description: >
  Write or build TikTok or Instagram slides from HTML, then measure safe zones, text size, contrast
  and banned words. Use whenever a multi-slide social post needs words, building or checking. Phrases: "make a carousel", "carousel copy", "photo slides", "check the
  safe zone". One still is product-still.
---

# Carousel builder

**Step 0, before any tool call: write one line of text, `Goal: for [who scrolls past it], so they [feel or do]: [the post]`, then start.** Next, if others have a say, search recorded calls and write `Calls: [what they held]` (📖 `../_shared/references/recorded-calls.md`). A vague ask then gets three rough slide-1 drafts to pick from (📖 `../_shared/references/design-intake.md`); that line is what the finished post gets judged against.

A carousel is a program: one `build.mjs` per post writes HTML slides, a headless browser photographs each `.slide` at the platform's exact size, and the same page is then measured. A copy change is an edit plus a re-run, and a slide that breaks a platform rule cannot leave the folder looking finished, because the run exits 1 and writes `check-NN.png` with the bands tinted red and every offender boxed.

Asked only for the words? Go straight to the words: write them by § 2's frame paragraph, run the `copy` check below on a `post.txt` if Node is at hand (copy only `scripts/carousel.mjs` and `templates/rules.json`), and offer the build after.

## 1. Set up the series folder

Copy `scripts/carousel.mjs`, `../_shared/scripts/review-page.mjs`, `templates/brand.css`, `templates/rules.json` and `templates/build.mjs` into a folder that holds the posts, one sub-folder per post:

```
<series>/carousel.mjs   <series>/review-page.mjs   <series>/brand.css   <series>/rules.json
<series>/<post>/build.mjs  + its logo and screenshots
```

The script is copied, not imported from the plugin, so a series keeps rendering the same after a plugin update; to take a later fix, copy `carousel.mjs` over again and re-run every post. A build that stops on `unknown preset` is this case: re-copy it into the folder the build imports `../carousel.mjs` from, which can differ per post. Playwright comes from any repo that has it: point `PLAYWRIGHT_DIR` there, or `npm i playwright && npx playwright install chromium` in the series folder.

**Raw values live in the brand sheet, and everything else reads its tokens.** Fill `brand.css` from the product's own theme file or design tokens; with none, read the live site's computed colours and fonts. It holds the `@import` for the web fonts (every weight the slides use, since a missing weight is faked and fails the font check), `--font-display`, `--font-body`, the `--brand-25..900` ramp, `--ink-*` neutrals, `--solid` (badges and the CTA pill) and `--shadow-rgb`. The placeholder blue reads as another company.

`rules.json` holds `banned` (words or phrases the project's copy rules forbid: claims the product can't make, legal words its site doesn't use; the template starts it with common AI-sounding words, which a series extends, removing one when the product uses it literally) and two switches, `dashes` and `emoji`, both on by default; a project whose style allows dashes or emoji turns that switch off.

`templates/examples/autorentic/` is a worked series: a real brand sheet, its rules, and TT-W2-02 (7 slides, Malay copy, a real app screenshot on the last slide). Read its `NOTES.md` first: its copy rules belong to that product, and the post fails one contrast check, kept so it matches what was previewed. `templates/examples/phone-proof/build.mjs` is a belief, answer and proof post (a speech bubble per claim, an upright phone with a redrawn real screen, the proof lifted out as a card) that reads only the brand sheet's tokens; for when it fits, the look and the film version, 📖 `../motion-clip/references/phone-proof.md`.

## 2. Write the slides

`build.mjs` imports `build` (and optionally `slide`) from `../carousel.mjs` and passes a list of `<section class="slide">` strings. The base classes (`.bar .logo .logo-tile .count .body h1 h2 .lead .accent .num .card .row .k .v .chip .note .hint .cta .shot`) read only brand tokens and place the bar and body inside the preset's safe area, so a slide built from them starts inside the bands. Per-post size tweaks go in the `css` string; colours in inline styles use `var(--...)`, since a hex sits outside the brand sheet. On the 4:5 preset the body is shorter (about 1100 px), so a slide's content gets cut, because type shrunk below the minimum fails the text-size check.

Before laying out a new series, open three or four posts of the same job on posts.design (5,000+ brand posts in plain HTML, by job: `/categories/launch`, `/categories/feature`, `/categories/hiring`, `/categories/event`; collections such as `/picks`; each credited, with "See original"), and write down one move per slide you borrow (where the screenshot sits, how big the hook runs, how the offer slide is built). Its terms forbid reusing the artwork and its API costs credits, so browse the pages, cite the post, and let only the moves enter a slide, with its own images and logos left on the site.

**A series shares a system; each post is its own design.** Brand, safe zone, claims and voice stay fixed; each post picks its own colour order, focal device, story structure and caption style, and neighbouring posts differ on at least two, because a batch whose every `build.mjs` imports one shared slide function and differs only in words is a template. Before a batch, run parallel `haiku` research per style family and feed its moves in: 📖 `../_shared/references/series-variation.md`.

One idea per slide, the hook on slide 1 in large type (its four checks: 📖 `../_shared/references/short-video.md#opening`; no topic yet: `#topics`; earlier posts' log: `#after-posting`), the offer and CTA on the last, as one next step that is not "comment WORD to get it" (`#rules` there says why). Before writing the words, pick one frame by what the post does: sells an offer, AIDA (attention, interest, desire, action); sells a product's details, FAB (feature, advantage, benefit); proves with a real customer, STAR (situation, task, action, result); explains, SCQA (situation, complication, question, answer); argues, PREP (point, reason, example, point). A frame whose step has no real material behind it is the wrong frame. Then cut what a word list can't catch: "not just X, but Y", bold on every line, threes by reflex, a figure with no comparison, a hook that would fit a competitor. Slide mapping, sources and the rest: 📖 `references/social-frameworks.md`. A screenshot goes in `.shot`, captured from the real product with demo data: the capture routes are in `../product-still/SKILL.md` §2 and 📖 `../motion-clip/references/capture-web-ui.md`. Screenshots are exempt from the text checks (they are screen, not caption); mark one `data-message` when its text is the point of the slide, and it is held to the safe zones too. Text inside `.logo`, `.logo-tile` or `[data-logo]` is exempt from contrast, as logotypes are; `data-check-skip` exempts an element from every check, for decoration that is not meant to be read.

```
PLAYWRIGHT_DIR=<a repo with playwright installed> node <post>/build.mjs [preset]
node carousel.mjs copy <post>/post.txt --rules rules.json
```

## 3. Read the checks, then look

`checks passed` is the floor, not the review. Open every JPEG: the checks can't tell a weak hook, a wrong claim, a cramped card or two slides saying one thing, and the rules a word list can't hold (a price shown with its condition, demo figures labelled as demo) belong in the series' own notes and a read-through. When a check fails, `check-NN.png` shows where; the thresholds encode platform rules, so the slide is what changes. Two lines whose ink crosses fail as `overlaps` (measured on the glyphs, not their line boxes, so tight leading and tilted cards pass); a word layered on purpose over another goes in `data-check-skip`. **A TikTok photo post builds with `tiktok-photo`, not `tiktok`:** TikTok shows photo posts zoomed under its tabs and adds its own n/N counter, so a slide that passes `tiktok` puts the logo under the tabs. `tiktok` stays for slides cut into a video. The presets (`tiktok`, `tiktok-photo`, `instagram-reels`, `instagram-carousel`, `youtube-shorts`) and their sources are in 📖 `references/presets.md`; a new platform is one more entry there and in `PRESETS`, with its source.

Every build also writes `review.html` beside the slides: each slide numbered with the platform's UI bands shaded, its check results under it, the `post.txt` copy check, a note box per slide and a "Copy change list" button. It is one self-contained file, so send it to whoever approves the post instead of seven JPEGs (with the AI label to switch on if a slide holds a realistic AI picture, and the figures to read after posting: 📖 `../_shared/references/short-video.md#rules`, `#after-posting`), and their pasted list comes back as numbered, actionable changes.

To check slides built elsewhere: `node carousel.mjs check <slides.html> [preset] [--rules rules.json]` (writes `check-NN.png` beside the html); `review` in place of `check` also writes `review.html`.

**To show a team why the words sit where they do, or to see a slide or film still as a viewer will, put it inside the real app:** `python3 scripts/in-app.py --shot <feed.png> --frame <slide.jpg> --out <preview.png> --caption "<post caption>" --account <name> --title "<one claim>"`. It needs `numpy` and Pillow 10.1 or newer. `--shot` is your own phone screenshot of TikTok's For You feed (19.5:9 iPhone); only its interface pixels are kept. The output greys what TikTok covers, outlines the clear area, labels Tabs, Our words, Buttons and Caption, and shows the caption as TikTok cuts it (two lines, then "more"); `--words-bottom` sets where the post's words end, `--picture-x` points a "Picture only" label at a picture under the buttons, and `--plain` gives the post in the app with no markings. It catches what the checks pass: on a tall phone TikTok fills a 9:16 post to the screen height and crops about 5% from each side, so text inside a full-width screenshot can sit under the buttons. Whether TikTok darkens a light video behind its own text is unconfirmed, so the soft shade it draws is an approximation. **A photo post is shown differently** (zoomed to the screen width and shifted up, with TikTok's own n/N counter), so `in-app.py` misplaces it: check a whole photo post with `python3 scripts/photo-post-sim.py <post-folder> <out.png> --account <name>`, one contact sheet with no phone screenshot needed, and open it before upload.

How it measures: on each text run's line box, a little taller than the ink, so a line touching a band edge fails slightly early. Cap height uses the loaded font's real `H` height times any CSS scale. Contrast is WCAG (4.5:1, or 3:1 at a cap height of 40 px or more) against the nearest solid background; text over a background image or gradient is not judged, so look at it yourself.
