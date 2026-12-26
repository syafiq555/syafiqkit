# Richer motion: spotlights, cursor, tilt, photos {#premium-motion}

Every field is optional: a story that sets none renders exactly as before. Reach for them when a plain device beside captions reads as basic, as it usually does on training or launch films.

## Which move does what {#which-move}

A training clip gains most from the moves that help the viewer follow the screen; a hype clip has room for more decoration. Research basis (2026-10-22): signalling cues have meta-analytic support for learning (d = .38 over 29 studies; g = .53 for retention over 103), and "if two things move at once, the viewer watches neither", so order each beat as caption, then camera, then tap.

| Field | Helps the viewer follow | What it does |
|---|---|---|
| `spotlights: [{ from, to, rect: [x, y, w, h], dim, lift, ease }]` | yes, the strongest | Dims the screen except `rect` (fractions of the screenshot), lifts the target slightly with a shadow and an accent ring. A spotlight reads when it is clear of the camera move and tap around it, so the two aren't competing. `dim` defaults to 0.55, 0.4 on `browser` |
| `cursor: true` | yes, on `browser` | Taps draw an arrow travelling on a curve that arrives just before `at`, then presses with a ripple, instead of the finger dot |
| `softText: true` | neutral | Captions, hook and lockup enter and leave with a blur-to-sharp beside the rise |
| `motionBlur: { samples, shutter, threshold }` | neutral | Averages `samples` (8) draws across half a frame, only on frames where the camera, a screen push, the device or a photo is moving. A render takes about four times as long |
| `tilt: { enter, leave, x }` | no, decoration | The device swings in and out in 3D (WebGL perspective; radians, default 0.55 / -0.45 / 0.18). It belongs to entry and exit only, since a tilted screen is unreadable mid-step |
| `ambient: { alpha, colors }` | no, decoration | Slow brand-colour gradients drift behind everything instead of a flat page |
| `photos: [{ file, from, to, rows, focus, zoom, origin, drift, scrim, accent }]` | context | A full-frame photo opens from a card at `origin`, drifts (`zoom` from-to, `focus` point), and with `rows` carries white captions over a dark scrim. One spanning 0 to `device.enter` replaces the hook |
| `cards: [{ from, to, rows, bg, via }]` | yes, carries the claim | Full-frame centred words on one colour between product close-ups, the way launch films set text (`#title-cards`). `kind` makes a card a switch, a glowing pill or a logo cloud (`#launch-cards`) |
| `products: { from, to, files, y, every }` | context | Packshots on white cards pop in one by one, usually under the lockup |
| `showcase: { from, to, files, kind, focus, cols, zoomAt, hold, every, ratio, speed, pitch }` | context, carries breadth | Several real screens at once, full frame: `grid`, `flow`, `deck` or `orbit` (`#showcase`) |

**A camera move goes one way:** eased into a direction and held there, so the viewer isn't chasing a reversal, a spin or a bounce. Wevi's reel on why launch videos look cheap puts it as "One camera only moves one way. No spinning, no chaos." (@wevimotion, instagram.com/reel/Dfh7vFbCn5-, read 11/12/2026; a tool vendor's advice, not research). A push-in that later pulls back, as `showcase` `grid` does, is two moves with a rest between. The rule is about the camera: a chip or pill popping in, and the `orbit` ring turning steadily one way, are not breaches.

**Growing one beat out of the last** is another option to try: one element (a button, a status icon, the logo mark) grows or morphs into the next scene, such as a failed-check icon becoming a progress ring and then passed checks (one reel, frames read 11/12/2026, untested). The engine has no key for it.

## Several screens at once {#showcase}

A device beside captions shows one screen; a film that needs to say "the whole app" shows many together, as showcase tools such as animos (animos.app, 70 templates read 05/12/2026) build theirs, from cards not device frames. The first three keep each screen readable; `orbit` is for breadth:

| `kind` | What happens | Fits | Keys |
|---|---|---|---|
| `grid` (default) | Cards pop into a grid, the whole set holds for about a second, the camera pushes into one card, holds, and pulls back out before `to` | "Everything in one app", then one screen that matters | `focus` (index pushed into, default the middle), `cols` (default a square grid, or one or two rows when phone screens sit in a wide frame), `zoomAt` (default after every card has landed plus 0.9 s), `hold` (seconds before `to` the pull-out starts, 0.9) |
| `flow` | A cover flow: the centre card flat, its neighbours turned 40 degrees and dimmed, stepping one card every `every` seconds on the `snappy` spring | A journey told in order (browse, cart, checkout, order) | `every` (default spreads the set across the beat) |
| `deck` | A stack with the next cards peeking above; the front card drops away and turns as the next one rises | One screen after another, each replacing the last | `every` |
| `orbit` | The screens stand in a ring seen slightly from above and turn one way, the far side faded | The closing sweep of "look how much there is", not a screen to be read | `speed` (radians a second, 0.32), `pitch` (how far the ring is seen from above, 0 to 0.8, 0.34) |

- Cards take the first picture's shape unless `ratio` (width over height) is set, and crop other shapes from the centre, so pass captures of one size.
- The beat needs at least 2 s; a short `grid` beat pulls the push-in earlier so it never collides with the pull-out.
- The beat paints the page colour over the device and draws under captions and subtitles, so on 16:9 leave the caption slot empty for the beat or place one with `captions: [{ y }]`; a lockup or `cards` title after it carries the claim.
- A card in `flow` or `deck` needs at least 0.7 s of rest to be read, and a `grid` holds up at nine or fewer, since a phone screen at a ninth of the frame is a shape, not a screen.
- `templates/examples/showcase.story.js` is a working 9:16 grid, with the `flow` and `deck` lines beside it.
- With fewer than eight files, `orbit` repeats them to fill the ring (it accepts at most 14), which can suggest more screens than there are: four or more different screens fill it honestly, and keep the copy's claim to the number actually passed. Two screens suit `flow`.
- A headline over an orbit is an ordinary `captions` entry, placed at the top unless it sets its own `y`.
- A fly-through tunnel and isometric stacks are not built.
- An option with no engine key (a `board` hook would have to draw it): the interface rebuilt as separate pieces (a form, a chip, a score, a toast), each moving on its own, close up on a moving gradient, in place of whole screenshots (one reel, frames and transcript read 11/12/2026, untested; the film may not be the poster's own work).

## Getting the rectangles {#rectangles}

A spotlight `rect` is in fractions of the screenshot. The target reads off a grid laid over the shot (`ffmpeg -i shot.png -vf "scale=390:844,drawgrid=w=39:h=84.4:t=1:c=red@0.5"`, ten cells each way), or off the element's box recorded in the capture spec, as `taps.json` already does. Look at every spotlight on a still, since a rect a row off lights up the wrong control and reads as confident.

## Story options from past films {#story-options}

Ported from the Autorentic TikTok films' own engine copies (weeks 2 to 4). Each key is optional, and a story that omits it renders the same frames as before. `x` and `y` are fractions of the frame; sizes scale with the frame width, so they hold at every output size.

| Field | What it does |
|---|---|
| `lockup: { wordmark: true, logoScale, scale }` | Draws a wide logo at its own aspect ratio with a plain blend (no tile, no `logoBlend`) and drops the `name` line. `logoScale` sizes the logo (1 is 62% of the frame width in 9:16), `scale` sizes the whole lockup |
| `cardSize: 'shared'` | Every title card uses one shrink, so a long line no longer makes its card come out smaller; each card's `size` keeps its ratio. Opt-in, so the choice goes to the user with the storyboard (`#title-cards`) |
| `lockup` with a solid square logo | Found automatically, no key. A logo solid to the middle of all four edges (an app icon exported full-square for Apple and Google Play, or already rounded) draws at 0.72 of the logo box, about 2.7 times the name's cap height, under a phone's rounded mask (corner 22.37% of the side), with a gap of 0.28 of the icon above the name |
| `lockup` with a logo that reaches the name | Found automatically. A logo that is not solid but whose artwork reaches down into the name's space (a tall emblem) moves the name down to clear it, unmasked. With `logoBlend: 'multiply'` (the default) white counts as margin, so a white-bordered square takes this path, not the mask. Logos with at least a sixth of the box empty below their artwork render as before |
| Solid logo on the cover | `cover.mjs` gives a solid square PNG or JPEG the same mask and size, at the bottom of the logo's slot so its gap to the hook matches a padded logo's. Covers draw with no blend, so a white border shows, which a transparent PNG export avoids. Other formats (SVG, WebP) keep the old fixed-height slot. |
| `lockup: { lines: ['text', { text, scale, color }] }` | Lines under the logo, each optionally smaller or tinted (size them as a hierarchy, 📖 `#ending`); they enter 0.12 s apart. `line`, `lineScale` and `lineColor` still work when `lines` is absent |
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
| `extraFonts: [{ family, weight, file }]`, `scripts: ['path.js']`, `board: (g, t, { W, H, img }) => {}` | Extra fonts to register, extra scripts to load before the first frame (paths relative to the clip folder), and a draw hook called after `footage` and before the hook, device and captions. The whiteboard style is built on them (`whiteboard.md`) |
| `footage: [{ dir, n, from, to, speed, fadeIn, fadeOut, y, h, loopFrom, full, box, ext }]` | Plays a numbered picture sequence (`dir/001.jpg` to `dir/<n>.jpg`, three digits, `ext` for another type such as `png`) from `from` to `to`, drawn right after `backdrops` and under everything else. Frames are looked up from `t`, never from a timer, so renders stay repeatable. `speed` is a multiple of 30 frames a second (1 default); `loopFrom` is the frame index a long hold wraps back to once the last frame is passed (give it only for motion meant to keep cycling; without it the last frame holds, the default for a 3D entrance, per `../product-still/references/blender-3d.md#motion`); `fadeIn` and `fadeOut` in seconds (fade-out defaults to 0.25 after `to`). Placement, first match wins: `box: [x, y, w, h]` in 1080x1920 units (scaled to the real frame), `full: true` for the whole frame, else the full width at `y` (464) and height `h` (1456). Frames with alpha draw over what is behind them, so a sequence of transparent PNGs (a 3D object from `product-still`'s Blender scripts) sits on a backdrop; opaque JPGs hide it. `check` and `stills` wait for each frame, so a missing one draws as nothing rather than failing, and a still is what shows it. A `board` hook can draw the loaded frames itself, inside its own device frames, with the entry parked off-canvas (`website-scroll.md#how`) |

## Number beat examples {#number-examples}

`stat` takes `{ at, out, value, prefix, suffix, label, source }` and counts up to a figure with a label and optional source. `number` merges dropped cards into one pill for a "many become one" fact.

`stat` examples: "99.9%", "3x faster". `number` examples: twenty bills merged into one payment, twelve tools merged into one app.

## Opening logo, studio credit and end card {#studio-credit}

- `opening: { logo, out }` draws the client's logo above the hook from frame 0 (it shrinks to fit the space above the hook; without `out` it stays).
- A film made for a client by a studio that signs its work takes `credit: { file, label: 'Prepared by', windows: [[0, 2.6], [lockupAt + 1, null]] }`: the studio's logo bottom-centre, at least 35 px tall (`minHeight`), in each window (`null` holds to the end).
- The studio's own end card after the client's lockup is `outro: { at, bg, ink, logo, font: { family, file, weight }, tagline, lines: [['Label:', 'value'], ...] }`: a full-frame panel in the studio's colour slides up, then its logo, tagline and contact groups rise in, with a whoosh and chime added to the cues.
- The outro fits when `duration` is about 4 s longer, the `credit`'s last window ends before `at`, and colour, font and logo come from the studio's brand guide. A logo whose accent mark is the panel's colour vanishes, so a coloured panel takes the all-white version.

A studio branding rule usually asks for a credit on the first and last screens and an end card, so each part wants its beat in the story before the board (the brief's story table carries them).

## The ending continues the film {#ending}

The ending is the last beat of the film's own visual idea, not a template bolted on. A separate lockup on a new ground (a mascot popping into an empty frame, then small centred lines held for seconds) reads as a different film ("Why the end like that tho?", 08/12/2026). What the film has been showing is what can settle into the ending: tiles that turn the brand colour and sit as a compact grid under the wordmark, the screen the viewer just watched shrinking to the logo's place. `lockup` stays the engine's tool for the wordmark, with `lines` for the text; the judgement is what surrounds it.

- **A marketing film's call to action is spoken before the end card and carries a keyword the client can count** ("Mesej BUKIT"): a card in a silent tail with a number nobody can tap left no way to tell which video drove an enquiry (product review, 19/12/2026).
- Text has hierarchy: the closer largest and bold (about 80 px on 1080), the call-to-action pill the strongest block, note and question smaller. Entrances stagger.
- The stack sits well near the frame's middle (about y 780 on 1920), with the final composition held about 2.5 to 3 s.
- A container enters together with its content: a frame, arch or card arrives with what it holds, so no empty shell pops in first. A mascot earns its place only when it enters as part of the composition.
- On TikTok the safe zone applies (`review-lenses.md#platform-zones`).

## Counters for before and after {#counters}

A before/after or app-versus-app film counts effort with `counters: [{ from, to, label, color }]`: a pill under the captions showing how many `taps` have landed between `from` and `to`, so each side's count comes from the same taps the viewer sees. The comparison is fair when both sides get the same seconds per tap; otherwise the edit, not the product, decides which looks slower.

## Camera size and layouts {#camera-size}

- A whole screen shown at two-thirds of a 9:16 frame leaves its UI unreadable on a real phone, and a desktop screenshot in a vertical frame is smaller still; a zoom to the part the caption is about makes it readable.
- A zoom that runs the device body off at a straight line inside the frame (a phone cut flat across its middle) reads as broken. The fix at that zoom is to cross-fade the device away and show the screen as a floating rounded card (about 36 px corners, soft shadow), or to zoom out until the whole rounded top shows; the cut stays only where neither fits without shrinking ringed text below its size floor (07/12/2026, a TikTok batch: "the cropped phone top looks weird", then "if not enough space then okay").
- Side-by-side layouts use smaller captions and less camera zoom (a quarter for `phone`, 60% for the wider frames), or the text runs into the picture.
- Text too long for its space shrinks to fit, and `check` warns when a caption shrinks below 80%, a sign that row reads better split into shorter ones.
- A browser shot in widescreen still needs a strong push-in for its UI text to read.
- One camera rarely frames both shapes well, since the vertical cut uses the full zoom and pan while side-by-side damps them: the renderer sizes the page to the output, so a story wrapped in its IIFE can read `const V = window.innerHeight > window.innerWidth` and give 9:16 its own keyframes (or its own picture files) per beat.
- A 4:5 frame falls on the side-by-side side of the split, so let a still show it holds before you promise one.
- 9:16, 1:1 and 16:9 are re-composed, not cropped.

## Centred text {#centring}

`align: 'center'` (top level) centres every line on the space it owns. The starter story sets it; a story without it keeps the old left-aligned side layouts byte for byte, so films already sent are untouched.

- **Square and wide:** captions, counters, number lines, the opening logo and the subtitle pill share one centre: the middle of the text column left of the picture. The hook centres on the frame, or on the column while a hook line is still up after `device.enter`. With no `screens`, everything centres on the frame.
- **Subtitles** centre on the column when the story has `screens`, else on the frame; `subtitles.x` moves them in every layout.
- **TikTok:** `safeZone: 'tiktok'` (9:16 with `align: 'center'`) moves the centre line to x 450 of 1080, inside x 120 to 780, for the hook (and its panel), captions, photo rows, the explainer, subtitles, title cards and the lockup, so none of them sits under TikTok's buttons (x 780 to 960 below y 840) or in its side margins.
- **TikTok, the rest of the frame:** counters, the opening client logo, the outro, the stat scene and the device stay on x 540, above the button band or as pictures. Captions drop to 0.18 of the height, below TikTok's top bar. Photo rows start at 0.58 of the height, so two rows fit and a third reaches TikTok's caption band.
- **TikTok, limits:** a wide wordmark logo can overrun the 660 px span, which a `logoScale` of 1 or below avoids. `PRESET=tiktok node render.mjs check` names anything still under the app's buttons.
- **Photo rows** and **explainer** headlines and diagrams centre on the frame (9:16, or x 450 with `safeZone`) or their column. Photo rows centre on the frame while a story with `screens` keeps the pill on the column, so where both appear, hide subtitles over the rows (`subtitles: { hide: [[from, to]] }`). Stat, lockup and outro were already centred; chat bubbles keep their sides.
- **Baked titles do not follow.** Composed stills built with `product-still`'s `series.mjs` `layout: 'centre'` match, which matters since a centred subtitle under a left-aligned still title reads as two alignments. In 16:9 those titles centre on x 422 of 1920, and `subtitles: { x: 0.22 }` puts the pill under them; in 9:16 both already centre on the frame.
- `check` prints a WARNING with the time and line for any centred line more than 1% of the width off its area's centre (or outside it), and `ok N lines` when all sit right (a line off reads `WARNING centred text "Pay them all" at 6.5 s sits 41 px (3.8% of the width) left of the centre of its area`). A typed headline lays out its finished centred row and types into it, so the text never slides sideways; judge it once typed. Bar and chart labels keep their chart anchors (labels at the bar start, values at its end) while the block centres. The check guards the engine, not your copy, so a long line still shrinks to fit; split it (`#camera-size`).

## Title cards {#title-cards}

`cards: [{ from, to, rows, bg, color, size, via }]` fills the frame with two to eight centred words on one colour, cut between close-ups of the product. Launch films set text as full-frame cards, not beside a device: Linear, Notion, Raycast and Arc (frames read 02/12/2026) alternate a card ("Find answers from all your apps", "Arc is on Windows") with a full-frame crop of the screen, and none puts words beside a phone. Use it when a device beside captions reads as basic, or in 16:9, where the side column leaves the words small. `templates/launch.story.js` is a starter built this way (18 s: card, push into a screen, card, push, card, lockup) that renders anywhere on the placeholder screens in `templates/placeholder/`; copy that folder beside it and swap in real screens.

- `rows` work like caption rows (`['Pay all three', ['in one tap.', 'highlight']]`); `bg` and `color` are colour names (default `ink` on `surface`); `size` multiplies the default; `via` is `cut` (default), `fade` or `wipe`.
- A card covers everything except subtitles, so the voice keeps its line. Each product beat between cards works as a close-up rather than a whole screen: a hard camera push on one part of it (`camera` keyframes, or full-frame `photos` with `focus` and `zoom`).
- Colour holds at one for every card, or one per section at most; Notion's blue, red and yellow blocks each hold a whole section. `check` warns on a card over eight words and on one too short to read.
- Each card shrinks its own longest line to fit, so a card with a long line comes out smaller than the rest. When one renders 15% or more smaller than a card with the same `size`, `board` prints an **Ask** line and `check` warns. That question is the user's, so it goes to them with the storyboard. The usual fix is shorter copy or a break at a phrase boundary. If the user wants every card the same size, set top-level `cardSize: 'shared'` (`#story-options`), so a hook card set to `size: 1.5` stays one and a half times the others; omit it (or `'each'`) and nothing changes.

**Many features in under a minute:** one pattern to try is the same two-line title on every feature (small product name above a large plain verb phrase) over the real screen being operated with a visible cursor (`captions` with `cursor: true`), closing on one held frame where only the verb changes (one studio's release film, frames only, 30/07/2026, untested here).

## Switch, pill and logo cloud {#launch-cards}

Three full-frame beats from launch-video reels (@wevimotion, read 11/12/2026), each a `cards` entry with `from`, `to`, `rows` and a `kind`, so `via`, `bg`, `color` and `size` work as on a title card (a cloud's headline stops growing at about 1.25 times, to leave room for the chips). Defaults differ: a switch sits on the darker of `ink` and `page`, pill and cloud on `page`. Where the wanted text colour would not read on its fill (a dark palette), the three kinds use white or near-black instead. `templates/examples/launch-moves.story.js` shows all three and `orbit`.

| `kind` | What happens | Fits | Keys |
|---|---|---|---|
| `switch` | A name and an off toggle; a cursor arrives and flips it on, with a glow, a tap sound and a chime | The opener for one new feature that can honestly be called "on" | `rows` (one), `at` (the flip; 0.9 s after `from`, or the card's midpoint if sooner), `icon` (picture file), `on` (colour name, `accent`) |
| `pill` | A pill filled with `ink` (dark on a light palette) with a glow circling it, then a zoom into the words just before `to` | "Now live", just before the lockup | `rows` (one, one to three words), `pill` (fill, `ink`), `on` (one glow colour), `zoom: false` to hold still |
| `cloud` | A centred line with labelled chips popping in around it and drifting outward | Integrations, channels or modules in one place | `rows` (the line), `items` (3 to 12 names or `{ label, file }`; one or two words each, since a long name shrinks to fit its column). A cloud lasts at least 1.5 s, and subtitles are not drawn over it (its chips use that space), so its `rows` carry the line |

- A switch `icon` reads best square; a wide wordmark is fitted whole and comes out small.
- On a tall frame a switch stacks its name above the toggle; so a name of two or three words fits.
- A switch claims anyone can switch the thing on, and a "Now live" pill claims it is launched, so each belongs where that is already true; earlier, it is a false claim on screen.
- A cloud chip with a logo file is white, or near-black for an all-white logo, so either stays visible.
- Chip logos are the owners' trademarks, so name only integrations that really exist, using the files the client supplies.

## Room presentations {#room-presentation}

A film played in a room while someone presents (a pitch, tender or keynote) reads best as full-frame `photos` with a `focus` and `zoom` push-in per screen and short labels. Side by side in 16:9, the screen takes half the frame and the camera zoom is damped, so UI text is unreadable from the back of a room. A `rows` subject stays clear of the caption band with a strong `scrim` and a `focus` that puts the subject in the upper 60% of the frame.

- A composed still (claim text beside the screens, built with `product-still`) carries its title inside the picture, because the engine draws `captions` before `photos`, so a caption sits under a full-frame photo and never shows.
- The push then crops whatever lies at the frame's edge: a left-hand title stays in frame when the push is anchored at the left with `focus: [1 / (2 * zoom), fy]` and the screens sit inside `1 / zoom` of the width, with `fy` picked per beat so the top row survives.
- Overlapping two composed stills overprints their baked titles for half a second (01/12/2026), so each photo ends about 0.25 s before the next one's `from`, on a page of the same colour.

## Client walkthroughs on a phone {#walkthrough}

A client walkthrough of a web app watched on a phone uses full-frame `photos`, not a device beside captions, as the room-presentation films do. Captures at a real laptop width (1440x900) for desktop and 390 for phone give viewports the client recognises as one or the other. A browser-frame walkthrough scoring 16/20 (20/11/2026) was replaced by this format at the user's ask.

Each beat is a composed still from `product-still`: the claim, a tight desktop crop and, on customer beats, the real phone screen, phone-first in 9:16, with a voice-over (word-timed subtitles only if the brief asks).

## Personal photo films {#photo-film}

An anniversary, birthday or family film is a run of full-frame `photos` with `frame: 'none'`, no screens and an optional `stat` ("3 / tahun kita") before the `lockup`. The brief's "could it belong to someone else" answer is the captions: each names a real moment of theirs, from the person's own words.

- **Overlap the photos.** With each `to` equal to the next `from`, the old photo fades while the new card is still opening and the page colour flashes at the edges for a few frames. A `to` about 0.6 s past the next `from` cures it: the next card is drawn on top, so the old caption never shows through.
- **Landscape photos in 9:16 keep one face.** A 3:2 photo cropped to 9:16 keeps about a third of its width. Pre-compositing each one whole on a blurred, darkened copy of itself (ImageMagick: clone resized to fill and blurred, then the photo resized to the frame width and centred), and using that file, keeps the whole picture.
- **Choosing from a phone library** is the slow part. On macOS, read the Photos library's index (`Photos.sqlite`, from a copy): it tags people and scores each photo. Pick a person's photos per month by score, export them by id through Photos' AppleScript, and let the user choose from a numbered contact sheet. The index's tags and scores make the better shortlist, since albums chosen by name mix in receipts and screenshots.

## Logo blend {#logo-blend}

The logo blends with `multiply`, which suits white; a dark page wants `logoBlend: 'source-over'` with a transparent PNG. A logo whose PNG has an off-white box shows as a pale rectangle on a tinted page even under `multiply`, which goes away once its whiteness is turned into alpha and it is drawn `source-over`.

## Three.js scenes {#three-d}

- `three: true` loads three.js (r187, MIT) for new films; old films never load it.
- Copy `../../_shared/vendor/three/three.module.js`, `three.core.js` and `../../_shared/scripts/device3d.js` beside `film.html` (the server reads only the clip folder).
- If they are missing or WebGL fails, the console warns and each part falls back on its own to the 2D device, the WebGL tilt and the WebGL depth backdrop; `render.mjs` stops a parallel render whose pages disagree.

| Field | What it does |
|---|---|
| `device3d: { model, keys: [{ at, rotY, rotX, z, x, y }], supersample, body }` | A modelled phone (`model: 'phone'`) or laptop (`'laptop'`) with the real screen (pushes, taps and spotlights included) as its glass. `rotY`/`rotX` in radians, `x`/`y` fractions of the frame, `z` toward the camera; eased between keys, held before the first and after the last, and each key is a rest (the device stops there), so a drift that should keep moving is two keys, with no stop in between. A turn fits only between beats (entry, exit, a pause), with the device still while a tap, push or caption enters (the one-move rule in `#which-move`), since a turned screen is also harder to read. A drift under 0.1 rad across the film adds depth without competing |
| `tilt` with `three: true` | The entry and exit swing go through the 3D device, so there is no jump when it settles |
| `backdrops: [{ depth: true }]` with `three: true` | The same depth push, drawn by three.js (near-identical to the WebGL path, about 89 dB PSNR) |
| `lockup: { three: true, slabColor, slabDepth, slabRadius }` | The logo on a rounded slab that turns in on the `playful` spring with one light sweep |

- Deterministic: every value comes from `t`, so `check`'s shuffled passes and `WORKERS=4` renders match.
- A 3D frame costs about 0.3 s at 1080x1920.
- `templates/examples/three-demo.story.js` uses all four (it expects the Autorentic clip's screens, logo and fonts, so swap in your own names).
- A website hero or OG card of the same device is `product-still`'s `device3d` key.

## Pictures and sound for these films {#pictures-sound}

- **Product photos**: a Shopify store publishes `/products.json` with each product's image URLs; the client's own packshots are the honest product shot.
- **Stock**: Pexels serves photo files to scripts at `https://images.pexels.com/photos/<id>/pexels-photo-<id>.jpeg?auto=compress&cs=tinysrgb&w=2400`; find ids through search. Mood only: it stands for no real customer or staff of the client, and is listed in the README.
- **Voice**: `VOICE_SPEED=0.85` read about 3 words a second with `af_heart`. A product code comes out right when spelt the way it is said ("C.R.P. forty-five"). Nobody in the session can hear the mix, so a local Whisper (`mlx_whisper`) transcript of `score.wav` is how you confirm every line comes back right at its time.
- **A licensed track**: 📖 `real-track.md`; `score.py --track` mixes it.
