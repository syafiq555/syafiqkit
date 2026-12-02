# Richer motion: spotlights, cursor, tilt, photos {#premium-motion}

Every field here is optional, and a story that sets none of them renders exactly as before. Reach for them when a plain device beside captions reads as basic, which on a training or launch film it usually does.

## Which move does what {#which-move}

The moves split by whether they help a viewer follow the screen or only dress the film. A training clip leans on the first group; a hype clip can use more of the second. Research basis (2026-10-22): signalling cues have meta-analytic support for learning (d = .38 over 29 studies; g = .53 for retention over 103), and "if two things move at once, the viewer watches neither", so order each beat as caption, then camera, then tap.

| Field | Helps the viewer follow | What it does |
|---|---|---|
| `spotlights: [{ from, to, rect: [x, y, w, h], dim, lift, ease }]` | yes, the strongest | Dims the screen except `rect` (fractions of the screenshot), lifts the target slightly with a shadow and an accent ring. Keep each spotlight clear of the camera move and tap around it. `dim` defaults to 0.55, 0.4 on `browser` |
| `cursor: true` | yes, on `browser` | Taps draw an arrow travelling on a curve that arrives just before `at`, then presses with a ripple, instead of the finger dot |
| `softText: true` | neutral | Captions, hook and lockup enter and leave with a blur-to-sharp beside the rise |
| `motionBlur: { samples, shutter, threshold }` | neutral | Averages `samples` (8) draws across half a frame, only on frames where the camera, a screen push, the device or a photo is moving. A render takes about four times as long |
| `tilt: { enter, leave, x }` | no, decoration | The device swings in and out in 3D (WebGL perspective; radians, default 0.55 / -0.45 / 0.18). Entry and exit only, because a tilted screen is unreadable mid-step |
| `ambient: { alpha, colors }` | no, decoration | Slow brand-colour gradients drift behind everything instead of a flat page |
| `photos: [{ file, from, to, rows, focus, zoom, origin, drift, scrim, accent }]` | context | A full-frame photo opens from a card at `origin`, drifts (`zoom` from-to, `focus` point), and with `rows` carries white captions over a dark scrim. One spanning 0 to `device.enter` replaces the hook |
| `cards: [{ from, to, rows, bg, via }]` | yes, carries the claim | Full-frame centred words on one colour between product close-ups, the way launch films set text (`#title-cards`) |
| `products: { from, to, files, y, every }` | context | Packshots on white cards pop in one by one, usually under the lockup |

## Story options from past films {#story-options}

Ported from the Autorentic TikTok films' own copies of the engine (weeks 2 to 4). Each key is optional, and a story that omits it renders the same frames as before. Positions written `x` and `y` are fractions of the frame, and sizes scale with the frame width, so they hold at every output size.

| Field | What it does |
|---|---|
| `lockup: { wordmark: true, logoScale, scale }` | Draws a wide logo at its own aspect ratio with a plain blend (no tile, no `logoBlend`) and drops the `name` line. `logoScale` sizes the logo (1 is 62% of the frame width in 9:16), `scale` sizes the whole lockup |
| `cardSize: 'shared'` | Every title card uses one shrink, so a card with a long line no longer comes out smaller than the rest; each card's `size` keeps its ratio. Opt-in, asked of the user with the storyboard (`#title-cards`) |
| `lockup` with a solid square logo | Found automatically, no key. A logo filled to the middle of all four edges (an app icon exported full-square, as Apple and Google Play ask, or already rounded) is drawn at 0.72 of the logo box, about 2.7 times the name's cap height, with a phone's rounded mask (corner 22.37% of the side) and a gap of 0.28 of the icon above the name |
| `lockup` with a logo that reaches the name | Found automatically. A logo that is not solid but whose artwork reaches down into the name's space (a tall emblem) moves the name down to clear it, unmasked. With `logoBlend: 'multiply'` (the default) white counts as margin, so a white-bordered square takes this path, not the mask. Logos with at least a sixth of the box empty below their artwork render as before |
| Solid logo on the cover | `cover.mjs` gives a solid square PNG or JPEG the same mask and size, at the bottom of the logo's slot so its gap to the hook matches a padded logo's. Covers draw the logo with no blend, so a white border shows: export the logo as a transparent PNG. Other formats (SVG, WebP) keep the old fixed-height slot |
| `lockup: { lines: ['text', { text, scale, color }] }` | Several small lines under the logo, each optionally smaller or tinted; they enter 0.12 s apart. `line`, `lineScale` and `lineColor` still work when `lines` is absent |
| `bubbles: { size, x, fill, color, align, items: [{ text, in, out, y, x, align, fill, color }] }` | Chat message bubbles that pop in at `in` and leave at `out`. `y` and `x` are fractions of the frame; `align: 'right'` anchors the bubble's right edge (a reply from the other side). Drawn behind the device. Defaults: `size` 54 (at 1080 wide), `x` 0.09 (0.91 when right-aligned), `fill` `surface`, `color` `ink` |
| `screens: [{ hideStatus: true }]` | A phone screen keeps its status band colour but loses the clock and battery (a screenshot that already carries its own) |
| `screens: [{ via: 'cut' }]` | An instant cut to the screen: no push, fade or whoosh |
| `subtitles: { hide: [[from, to], ...] }` | Time windows with no subtitle, for a caption or card that owns the bottom of the frame |
| `subtitles: { single: true, mergeUnder }` | Shows one spoken line at a time (the latest to start) instead of every line still inside its tail, and merges groups starting under `mergeUnder` seconds (0.8) apart into one cue of up to four words, so a fast clause is not flashed as three one-word cues. `check` measures the unmerged groups, so it may still warn about a cue this merges |
| `captions: [{ y, scale }]` | A caption at its own height (`y`, fraction of the frame) and size (`scale`, a multiple of the caption size) |
| `calendar: { from, to, title, weekdays, offset, days, circle, circleIn, label, labelIn, labelDx, y0, y1, rowH, w }` | A month card on a white panel: `offset` is the weekday column of day 1 (0 is the first weekday), `circle` the day ringed from `circleIn`, `label` a pill that pops in from `labelIn`. `y0` and `y1` are fractions of the frame height (`y1` fits the rows when omitted). Defaults: `days` 30, `offset` 0, `weekdays` Mon to Sun, `circleIn` `from` + 0.6, `labelIn` `from` + 1.2, `y0` 0.13, `rowH` 96 and `w` 0.88 of a 1080-wide card, which keeps its 9:16 width in square and landscape frames |
| `hookPanel: { w, alpha, fill, radius, line, lineWidth }` | A rounded card behind the hook (`fill` and `line` are colour names; the card runs from the first hook line's `in` to the last `out`, or to the film's end when that line has none). Defaults: `w` 0.92, `alpha` 0.97, `fill` `page`, `radius` 0.4 of the hook size, `lineWidth` 4, no `line` |
| `hookLayout: { x, y, size, maxW, amount, span }` | Moves the hook (`x`, `y` fractions; `size` a multiple; `maxW` the vertical width fraction) and adds a slow push-in (`amount`, such as 0.07, over `span` seconds, 3.5 by default). A hook line may also carry `scale` and `gap` (extra pixels before it) |
| `spotlights: [{ fixedLine: true, dimColor }]` | `fixedLine` keeps the outline of the lifted target the same thickness whatever the camera zoom and `lift` (otherwise it grows with both); `dimColor` is the colour name of the dim layer (default is the page shade) |
| `taps: [{ size }]` | A multiple of the pointer's size for one tap (1 by default) |

## Getting the rectangles {#rectangles}

A spotlight `rect` is in fractions of the screenshot. Overlay a grid on the shot (`ffmpeg -i shot.png -vf "scale=390:844,drawgrid=w=39:h=84.4:t=1:c=red@0.5"`, ten cells each way) and read the target off it, or record the element's box in the capture spec as `taps.json` already does. Check every spotlight on a still: a rect a row off lights up the wrong control and reads as confident.

## Pictures and sound for these films {#pictures-sound}

- **Product photos**: a Shopify store publishes `/products.json` with each product's image URLs; the client's own packshots are the honest product shot.
- **Stock**: Pexels serves photo files to scripts at `https://images.pexels.com/photos/<id>/pexels-photo-<id>.jpeg?auto=compress&cs=tinysrgb&w=2400`; find ids through search. Mood only, never presented as the client's customers or staff, and listed in the README.
- **Voice**: `VOICE_SPEED=0.85` read about 3 words a second with `af_heart`. Spell a product code the way it is said ("C.R.P. forty-five"). Nobody in the session can hear the mix, so transcribe `score.wav` with the local Whisper (`mlx_whisper`) and check every line comes back right at its time.
- **A licensed track**: 📖 `real-track.md`; `score.py --track` mixes it.

## Camera size and layouts {#camera-size}

A whole screen shown at two-thirds of a 9:16 frame leaves its UI unreadable on a real phone, and a desktop screenshot in a vertical frame is smaller still, so zoom to the part the caption is about. Side-by-side layouts use smaller captions and less camera zoom (a quarter for `phone`, 60% for the wider frames), or the text runs into the picture. `check` warns when a caption shrinks below 80% to fit: split that row into shorter ones. A browser shot in widescreen still needs a strong push-in for its UI text to read. One camera rarely frames both shapes well, since the vertical cut uses the full zoom and pan while side-by-side damps them: the renderer sizes the page to the output, so a story wrapped in its IIFE can read `const V = window.innerHeight > window.innerWidth` and give 9:16 its own keyframes (or its own picture files) per beat. Text too long for its space shrinks to fit, and `check` warns when a caption shrinks below 80%: split that row into shorter ones. A 4:5 frame falls on the side-by-side side of the split; check it with a still before promising one.

## Room presentations {#room-presentation}

A film played in a room while someone presents (a pitch, tender or keynote) reads best as full-frame `photos` with a `focus` and `zoom` push-in per screen and short labels. Side by side in 16:9, the screen takes half the frame and the camera zoom is damped, so UI text is unreadable from the back of a room. Keep a `rows` subject above the caption band: a strong `scrim`, and a `focus` that puts the subject in the upper 60% of the frame.

A composed still (claim text beside the screens, built with `product-still`) carries its title inside the picture, because the engine draws `captions` before `photos`, so a caption sits under a full-frame photo and never shows. The push then crops whatever lies at the frame's edge: anchor it at the left with `focus: [1 / (2 * zoom), fy]` and keep the screens inside `1 / zoom` of the width, so a left-hand title cannot leave the frame, and pick `fy` per beat so the top row survives. End each photo about 0.25 s before the next one's `from` on a page of the same colour: overlapping them overprints the two baked titles for half a second (01/12/2026).

## Personal photo films {#photo-film}

An anniversary, birthday or family film is a run of full-frame `photos` with `frame: 'none'`, no screens and an optional `stat` ("3 / tahun kita") before the `lockup`. The brief's "could it belong to someone else" answer is the captions: each names a real moment of theirs, from the person's own words.

- **Overlap the photos.** With each `to` equal to the next `from`, the old photo fades while the new card is still opening, and the page colour flashes at the edges for a few frames. Set each `to` about 0.6 s past the next `from`: the next card is drawn on top, so the old caption never shows through.
- **Landscape photos in 9:16 keep one face.** A 3:2 photo cropped to 9:16 keeps about a third of its width. Pre-composite each one whole on a blurred, darkened copy of itself (ImageMagick: clone resized to fill and blurred, then the photo resized to the frame width and centred) and use that file.
- **Choosing from a phone library** is the slow part. On macOS the Photos library's own index (`Photos.sqlite`, read from a copy) already tags people and scores each photo, so pick a person's photos per month by score, export them by id through Photos' AppleScript, and show the user a numbered contact sheet to choose from. Never pick from albums by name alone: they mix in receipts and screenshots.

## Number beat examples {#number-examples}

`stat` takes `{ at, out, value, prefix, suffix, label, source }` and counts up to a figure with a label and optional source. `number` merges dropped cards into one pill for a "many become one" fact.

`stat` examples: "99.9%", "3x faster". `number` examples: twenty bills merged into one payment, twelve tools merged into one app.

## Opening logo, studio credit and end card {#studio-credit}

`opening: { logo, out }` draws the client's logo above the hook from frame 0 (it shrinks to fit the space above the hook; without `out` it stays). A film made for a client by a studio that signs its work takes `credit: { file, label: 'Prepared by', windows: [[0, 2.6], [lockupAt + 1, null]] }`: the studio's logo bottom-centre, at least 35 px tall (`minHeight`), in each window (`null` holds to the end). The studio's own end card after the client's lockup is `outro: { at, bg, ink, logo, font: { family, file, weight }, tagline, lines: [['Label:', 'value'], ...] }`: a full-frame panel in the studio's colour slides up, then its logo, tagline and contact groups rise in, with a whoosh and chime added to the cues. Extend `duration` by about 4 s for it, end the `credit`'s last window before `at`, and take colour, font and logo from the studio's brand guide: a logo whose accent mark is the panel's colour vanishes, so use an all-white version on a coloured panel.

## Counters for before and after {#counters}

A before/after or app-versus-app film counts effort with `counters: [{ from, to, label, color }]`: a pill under the captions showing how many `taps` have landed between `from` and `to`, so each side's count comes from the same taps the viewer sees. Give both sides the same seconds per tap, or the edit, not the product, decides which looks slower.
## Logo blend {#logo-blend}

The logo blends with `multiply`, which suits white; on a dark page set `logoBlend: 'source-over'` and use a transparent PNG. A logo whose PNG has an off-white box shows as a pale rectangle on a tinted page even under `multiply`: turn its whiteness into alpha and draw it `source-over`.

## Client walkthroughs on a phone {#walkthrough}

Each beat is a composed still from `product-still`: the claim, a tight desktop crop and, on customer beats, the real phone screen, phone-first in 9:16, with a voice-over and word-timed subtitles.

A client walkthrough of a web app that people will watch on a phone uses full-frame `photos`, not a device beside captions, as the room-presentation films do. Capture desktop at a real laptop width (1440x900) and phone at 390, never an in-between viewport the client would not recognise as either. A browser-frame walkthrough scoring 16/20 (20/11/2026) was replaced by this format at the user's ask.

## News-style explainer screens {#explainer}

For a teaching film shaped like a news explainer (one fact per screen, no device), `explainer` replaces hook, captions and device. Start by copying `templates/examples/einvoice-explainer.story.js`; voice-led screens need `voice.mjs` then `words.py` before `atWord` or `headWord` resolve (📖 `voice-captions-backgrounds.md#voice-over`).

**9:16 safe zone, before the first draft:** text and diagrams stay within x 120 to 780 wherever they sit below y 840, where TikTok's buttons cover x 780 to 960; a `flow` or `dots` label that runs right gets `lift`, subtitles take `{ x: 0.41, width: 0.6 }`, `lockup.cy` lifts the end logo, and `PRESET=tiktok node render.mjs check` after the first draft names any line that slipped. Each screen is a small spaced-caps kicker over a big headline that types in word by word, an underline bar that grows under its last line, and an optional diagram building below. Learned from a Malay emergency-alert explainer that held 105 s on one fact per screen (28/11/2026); the first film is the Autorentic e-Invoice explainer (`examples/einvoice-explainer.story.js`).

| Field | What it does |
|---|---|
| `explainer: [{ at, out, kicker, headline, mark, size, step, accent, build, source }]` | One screen each. `mark` lists words drawn in `highlight`; `step` is seconds per word (0.11); `size` scales the headline; `source` prints a muted line under the diagram. Give the first screen `at: -1` so frame 0 is complete |
| `build: { kind: 'icon', icon, align, size }` | A line icon (`doc`, `receipt`, `house`, `share`, `alert`, `check`, `cross`, `bell`, `phone`, `person`, `gov`, `calendar`, `money`) draws itself inside a pulsing ring |
| `build: { kind: 'checklist', items, mark, every }` | Rows that tick (`check`) or cross out and strike through (`cross`) one by one; crosses use the `danger` colour |
| `build: { kind: 'cards', items: [{ text, sub }], every }` | Stacked cards with an accent edge, like a spec list |
| `build: { kind: 'bar', max, value, maxLabel, maxValue, valueLabel, valueText, delay, alert }` | A threshold bar, then the example value grows against it; label an invented value as an example, in the film's language |
| `build: { kind: 'picture', file, crop: [x, y, w], ratio, wide, bottom, push }` | A real screenshot in a card, cropped to the part being talked about (`crop` in fractions of the picture), with a slow push |
| `build: { kind: 'flow', nodes: [{ icon, label }], cross, crossAt, bypass: { label, color }, bypassAt, light, lightAt, lightEvery, wide, width, radius, maxR, labelSize, lift, dot }` | Icons joined by arrows that draw in turn: a process (rent day, invoice, payment, receipt) that can light step by step, or a route with one step crossed out and a curved bypass arrow ("You, LHDN, Tenant": LHDN crossed, "Receipt" goes direct). `lift` raises it when a right-hand label would dip into TikTok's buttons column. `dot: { at, period }` sends a dot along the route, blocked at the crossed node, then along the bypass; `dot: { loop: true, segment, back }` loops a process with a dashed return arc (`loopDrop`). `radius` is a fraction of each node's cell: keep every arrow at least about 60 px, so 3 nodes across 660 px stay at or under 0.33 (0.45 left 2 px arrows, 29/11/2026); the flow cannot simply widen, since labels below y 840 must stay left of x 780. A bypass label on a tinted page wants `color: 'ink'` for contrast |
| `build: { kind: 'dots', count, cols, icon, wide, every, highlight, highlightColor, bare, lines: [{ text, color, size, heading, delay }] }` | Two uses. A grid of icons popping in one by one (ten tenants), or a scale picture: highlight the first N icons (one red house among 42 shows "the limit is 42 of you"), `bare` drops the circles so a dense grid stays readable, and `lines` add the labels under it |
| `build: { kind: 'stamp', label, value, size, stamp, stampSub, stampAt \| stampWord, stampX, stampY, stampTilt, countFrom, countTo, prefix, suffix }` | A big figure ("RM3,000,000") under a small label, then a rubber stamp ("EXEMPT", "for now") slams onto it with a ring. While counting, the figure reads `prefix` + number + `suffix` (`prefix` defaults to "RM"; set `prefix: ''` and `suffix: '%'` for a percentage). Put the payoff on screen from frame 0 (`stampAt` before 0) when the hook asks a question viewers decide on within 3 s |
| `build: { kind: 'share', value, max, percent, bigSize, bigLabel, barH, maxText, maxTextColor, valueText, valueColor, countAt }` | "How small is mine": a limit bar fills, the example's sliver pops at its true share, then the percentage counts up big beside a two-line label. Text on the bar's tint wants `ink` (teal on mint measured 3.4:1) |
| `build: { kind: 'quote', title, text, mark, markWord, size, width }` | The source's own words as a document card: a spaced-caps title ("LHDN guideline v4.8, 1.6.1(e)"), the quoted text, and a highlighter sweeping across `mark` on a spoken word. Quote verbatim with `...` for cuts, trimmed to the clause that carries the claim so the card clears the subtitle pill |
| `then: { ...build, atWord }` with `build.untilWord` | A second build on the same screen: the first ends on `untilWord` and the second starts (an invoice, then its receipt) |
| `build.atWord`, `atOffset` | Starts the diagram on a spoken word from `words.json` instead of after the headline, so it lands with the voice |
| `build.crossed`, `crossAt`, `label`, `labelColor` (icon) | Crosses the icon out at `crossAt` seconds and prints a label under it ("Required?") |
| `build.chip`, `chipColor` (picture) | A labelled tag on the screenshot card's top-right corner ("Receipt", "Invoice") |
| `headWord`, `headOffset` | Starts the headline on a spoken word |
| `typeSync: true`, `typePace`, `headLead`, per screen `sync`, `pace` | With `type`, each headline word types when the voice says it or on a `typePace` beat (0.32 s), whichever comes first. Pure voice-matching left headlines blank 2 s or more, since headline words rarely match the spoken ones. `headLead` (0.18 by default) is the gap after the kicker; 0.06 starts typing at the cut. Set `sync: false` on a hook that must be typed complete in frame 0 |
| `explainerMotion: 'calm' \| 'punch' \| 'type'` | `calm` slides words up; `punch` pops words with a spring, zooms each screen in and out, and slams crosses on like a stamp; `type` types letter by letter with a blinking cursor, typing clicks and hard cuts. With `type`, start the first screen around `at: -2.2` so frame 0 is fully typed |
| `mascot: { file, x, bottom, height, spans: [{ from, to, x, height, hopWords }] }` | A brand character that pops in and sways during the given spans (Bucky on a share screen and end card); `hopWords` makes it hop on a spoken word (reacting to the hook's stamp) |
| `explainerCard: { fill, alpha, stroke, strokeAlpha }` | Card colours for checklist and cards builds, for a light page where white cards vanish |
| `explainerLogo: { size, y, alpha }` | A small logo top-left while any explainer screen shows |
| `explainerLayout: { row, bottom }` | Diagram text size (fraction of width, 0.056) and where the diagram area ends (fraction of height, 0.56) |

Sound comes with it: `cues` gets a click per headline word and per checklist row, a whoosh per screen, and `build.alert: true` lays a two-tone alert sting on the diagram's key moment (`stampWord` and `alertWord` put one on a spoken word) (`clicks` and `alerts` in `score.py`).

Without `align: 'center'`, the 9:16 explainer left-aligns to x 124 and keeps diagram text inside the left 60%, because TikTok's buttons cover x 780 to 960 below y 840; subtitles then take `{ x: 0.41, width: 0.6 }` to clear the same column, and `lockup.cy` lifts the end logo above it. With `align: 'center'` alone the headline and diagram centre on the frame and run into that column; add `safeZone: 'tiktok'` and the whole explainer, the subtitle pill, title cards and the lockup centre on x 450 inside the 660 px between the left margin and the buttons, which `PRESET=tiktok node render.mjs check` then passes. A voice-led explainer retimes faster from the recorded lines than by hand: lay the lines back to back, start each screen 0.1 s before its line, and end it 0.1 s before the next.

## Title cards {#title-cards}

`cards: [{ from, to, rows, bg, color, size, via }]` fills the frame with two to eight centred words on one colour, cut between close-ups of the product. Real launch films do this instead of setting text beside a device: Linear, Notion, Raycast and Arc (frames read 02/12/2026) alternate a card ("Find answers from all your apps", "Arc is on Windows") with a full-frame crop of the screen, and none puts words beside a phone. Use it when a device beside captions reads as basic, or in 16:9, where the side column leaves the words small. `templates/launch.story.js` is a starter built this way (18 s: card, push into a screen, card, push, card, lockup) that renders anywhere on the placeholder screens in `templates/placeholder/`; copy that folder beside it and swap in real screens.

- `rows` work like caption rows (`['Pay all three', ['in one tap.', 'highlight']]`); `bg` and `color` are colour names (default `ink` on `surface`); `size` multiplies the default; `via` is `cut` (default), `fade` or `wipe`.
- A card covers everything except subtitles, so the voice keeps its line. Between cards, push the camera in hard on one part of the screen (`camera` keyframes, or full-frame `photos` with `focus` and `zoom`), so each product beat is a close-up, not a whole screen.
- One colour for every card, or one per section at most; Notion's blue, red and yellow blocks each hold a whole section. `check` warns on a card over eight words and on one too short to read.
- Each card shrinks its own longest line to fit, so a card with a long line comes out smaller than the rest. When one renders 15% or more smaller than a card with the same `size`, `board` prints an **Ask** line and `check` warns: put that question to the user with the storyboard. The usual fix is shorter copy, or a break at a phrase boundary. If they want every card the same size, set top-level `cardSize: 'shared'`: one shrink applies to every card and each card's `size` keeps its ratio, so a hook card set to `size: 1.5` stays one and a half times the others. Omit it (or set `'each'`) and nothing changes.

## Centred text {#centring}

`align: 'center'` (top level) centres every line on the space it owns. The starter story sets it; a story without it keeps the old left-aligned side layouts byte for byte, so films already sent are untouched.

- **Square and wide:** captions, counters, number lines, the opening logo and the subtitle pill share one centre: the middle of the text column left of the picture. The hook centres on the frame, or on the column while a hook line is still up after `device.enter`. With no `screens`, everything centres on the frame.
- **Subtitles** centre on the column when the story has `screens`, else on the frame; `subtitles.x` moves them in every layout.
- **TikTok:** `safeZone: 'tiktok'` (9:16 with `align: 'center'`) moves the centre line to x 450 of 1080, inside x 120 to 780, for the hook (and its panel), captions, photo rows, the explainer, subtitles, title cards and the lockup, so none of them sits under TikTok's buttons (x 780 to 960 below y 840) or in its side margins. Still on x 540: counters, the opening client logo, the outro, the stat scene and the device, which sit above the button band or are pictures. Captions drop to 0.18 of the height, below TikTok's top bar. Photo rows start at 0.58 of the height, so keep them to two rows or the third reaches TikTok's caption band. A wide wordmark logo can overrun the 660 px span: keep `logoScale` at 1 or below. `PRESET=tiktok node render.mjs check` names anything still under the app's buttons.
- **Photo rows** and **explainer** headlines and diagrams centre on the frame (9:16, or x 450 with `safeZone`) or their column. Photo rows centre on the frame while a story with `screens` keeps the pill on the column, so where both appear, hide subtitles over the rows (`subtitles: { hide: [[from, to]] }`). Stat, lockup and outro were already centred; chat bubbles keep their sides.
- **Baked titles do not follow.** A composed still carries its title in its pixels: build the stills with `product-still`'s `series.mjs` `layout: 'centre'` so they match, since a centred subtitle under a left-aligned still title reads as two alignments. In 16:9 those titles centre on x 422 of 1920, so give the film `subtitles: { x: 0.22 }` and the pill sits under them; in 9:16 both already centre on the frame.
- `check` prints a WARNING naming the time and line for any centred line more than 1% of the width off its area's centre or outside it, and `ok N lines` when all sit right (a line off reads `WARNING centred text "Pay them all" at 6.5 s sits 41 px (3.8% of the width) left of the centre of its area`). A typed headline lays out its finished centred row and types into it, so the text never slides sideways; judge it once typed. Bar and chart labels keep their chart anchors (labels at the bar start, values at its end) while the block centres. It guards the engine, not your copy: a long line still shrinks to fit, so split it.

## Three.js scenes {#three-d}

`three: true` loads three.js (r187, MIT) for new films; old films never load it. Copy `../../_shared/vendor/three/three.module.js`, `three.core.js` and `../../_shared/scripts/device3d.js` beside `film.html` (the server reads only the clip folder). If they are missing or WebGL fails, the console warns and each part falls back on its own to the 2D device, the WebGL tilt and the WebGL depth backdrop; `render.mjs` stops a parallel render whose pages disagree.

| Field | What it does |
|---|---|
| `device3d: { model, keys: [{ at, rotY, rotX, z, x, y }], supersample, body }` | A modelled phone (`model: 'phone'`) or laptop (`'laptop'`) with the real screen (pushes, taps and spotlights included) as its glass. `rotY`/`rotX` in radians, `x`/`y` fractions of the frame, `z` toward the camera; eased between keys, held before the first and after the last, and each key is a rest (the device stops there), so a drift that should keep moving gets two keys only. Turn only between beats (entry, exit, a pause), never while a tap, push or caption enters: two moves at once and the viewer follows neither, and a turned screen is harder to read. A drift under 0.1 rad across the film adds depth without competing |
| `tilt` with `three: true` | The entry and exit swing go through the 3D device, so there is no jump when it settles |
| `backdrops: [{ depth: true }]` with `three: true` | The same depth push, drawn by three.js (near-identical to the WebGL path, about 89 dB PSNR) |
| `lockup: { three: true, slabColor, slabDepth, slabRadius }` | The logo on a rounded slab that turns in on the `playful` spring with one light sweep |

Deterministic: every value comes from `t`, so `check`'s shuffled passes and `WORKERS=4` renders match. A 3D frame costs about 0.3 s at 1080x1920. `templates/examples/three-demo.story.js` uses all four (it expects the Autorentic clip's screens, logo and fonts, so swap in your own names). A website hero or OG card of the same device is `product-still`'s `device3d` key.
