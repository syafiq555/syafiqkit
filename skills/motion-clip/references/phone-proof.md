# Phone proof explainer {#phone-proof}

A product film where a speech bubble makes a claim and a real screen, redrawn inside an upright phone, proves it: the one element that proves it lifts out in front as a card. The same look as a photo post is `../../carousel-builder/templates/examples/phone-proof/`. The engine is `templates/phone-proof/` (plain DOM and CSS, one pure `draw(t)`), not the canvas engine behind `film.html`, so it has its own page and renderer.

## When to use it {#when}

- **It fits** a product explainer, a setup series or a belief-and-answer carousel where each claim has a screen as proof ("it is pre-filled", "the reminder goes out by itself", "you pick who pays the fee"). Each beat is one bubble plus one card.
- **Another route fits** a story with no product screen (a normal film with `screens`, or `explainer`), or for one idea in ordered steps a viewer could copy down (that is the whiteboard: 📖 `whiteboard.md`). A claim that needs a number or a quote on its own screen is a `stat` or `number` scene.

## The look {#look}

- **Field.** A brand gradient (three stops, light to dark, top-left to bottom-right) with a soft glow at two corners. The wordmark sits top-left at y 250 and never fades; a series adds an optional "N/M" pill beside it.
- **Bubble.** A speech bubble sits on top, tail pointing at the phone. **White (neutral) for a question, a pain or a belief; the accent colour for the answer.** A belief is marked wrong by a small X badge on the bubble's corner, since striking through its words made them hard to read. The closer is an accent bubble with a white pill under it (the call to action).
- **Phone.** Upright throughout, since a tilted phone made the screens read weirdly. It runs off the bottom edge, fades into the field there, and has a ring and glow in the accent colour.
- **A complete screen, redrawn.** Inside the phone: status bar, the real header, the padding, and the real rows below, muted. Every label is copied exactly from a real capture of the product, with demo values only. **The phone is full when real rows run from under the notch down; a capture strip over empty white is the failure.** While a card is up the whole screen dims a little more so the rows read as context.
- **The proof lifts out.** The one element that proves the claim comes out in front as a card that overlaps the bezel, with a ring, a glow and a tap marker on the thing to press. The card covers the element it came from, so a value is never on screen twice.
- **Camera.** One gentle push on the phone group (to about 1.07x), then the phone settles 250 px lower for the closer. The camera otherwise holds still.

### How to find a look worth building {#look-research}

Look options built only from a project's earlier patterns came back flat and template-like. Start the options from case studies of UI explainers by strong teams (Linear, Notion, Framer, Figma): rebuilt UI rather than recordings, one camera, a zoom that goes in until the field fills the frame, depth and light. Each option is ready to compare once it has one move written down (📖 `brief-research.md`), and the pick follows what the viewer goes through, not build cost.

## Motion rules {#motion}

These are the engine's defaults, so change them only when you can name the reason; the console check (`node render.mjs check`) flags a schedule that breaks them.

| Moment | Rule |
|--------|------|
| Card lift | The source is hidden the instant the card starts. The card comes in over 0.12 s, holds, then **settles by transform onto the source's exact rect over 0.25 s** with `ease-out cubic-bezier(0.23, 1, 0.32, 1)`. The source shows again on the last frame. |
| Screen change | Card out (0.15 s, shorter than a normal settle), then a 0.12 s fade-through with a 12 px upward settle on the new screen, then the next card. **These three run one after another.** |
| Bubble swap | The old bubble exits over 0.10 s on opacity only. The new one enters 0.05 s later, over 0.22 s, from `translateY(8px) scale(0.97)`, its origin at the tail. No overlap, no empty shell. The bubble stays steady while a screen swaps: time a screen swap clear of any bubble change. |
| Opening | The first bubble is on screen at frame 0 (it is the thumbnail), settling from 0.96 scale over 0.25 s. The first real motion (a card, a scroll, a screen change) lands by 1.5 s. |
| Ending | The film ends 0.7 s after the last word. The closer's pill enters with its bubble, 0.1 s after the bubble starts to enter. The phone moves down 250 px with the closer. |
| Safe zone | Text meant to be read stays above y 1260 on 1080x1920 (the platform's bottom UI band). A card's text counts, and scrolling the screen until its source sits near y 968 keeps it clear. |

## Wire it into a film {#wire}

1. Copy `templates/phone-proof/` into the clip folder: `engine.js`, `film.css`, `film.html`, `render.mjs`, and `phone-proof.story.js` saved as `story.js`. For sound, also copy `scripts/score.py` from this skill, and with a voice-over `scripts/voice.mjs` (plus `kokoro_tts.py` and `words.py` as the brief needs, after the voice setup SKILL.md § 2 points to: 📖 `voice-captions-backgrounds.md#local-tools`). A voice-over reaches the film as `voice: [{ file: 'assets/v/01.wav', at, text }]` in `story.js`: write one entry per line with a first guess for `at`, run `node render.mjs cues cues.json` then `node voice.mjs cues.json` (one wav per line, and it prints each line's spoken span), then move each `at` to the measured speech start and re-time bubbles and cards to it. Put the logo and a brand font file beside them too.
2. Edit `story.js`: the `brand` block (colours, fonts, logo, wordmark), the `css` string for the redrawn screens, the `screens`, then the schedule (`scroll`, `swaps`, `bubbles`, `cards`, `closer`).
3. Time the schedule from the voice-over: a bubble's `at` is where its line starts, a card's `a` is a beat after the bubble has entered, its `settle` is where the line is done. It is ready to render when `node render.mjs check` is clean and 10 fps stills around one lift, one screen change and one bubble swap look right (`node render.mjs stills 1.0 1.1 1.2 ...`).
4. Sound goes on the way it does for any film (📖 `deliver.md`). **Regenerate in this order, every time `story.js` changes**, since a leftover `score.wav` is muxed as if it were current (21/12/2026: builder agents muxed an 11:58 `score.wav` older than its cues, and a raw unnormalised copy at -17.2 LUFS):

```
node render.mjs cues cues.json
python3 score.py cues.json score_raw.wav
ffmpeg -i score_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -y score.wav
AUDIO=score.wav node render.mjs video out/film.mp4      # or render silent and mux
node render.mjs loudness out/film.mp4
```

`check` warns, and `video` with `AUDIO` set refuses (`ALLOW_STALE_AUDIO=1` overrides), when the audio file (`AUDIO`, else `score.wav` beside `render.mjs`) is older than `cues.json` or `story.js`. `check` also warns on a `voice[].file` (in the story or `cues.json`) that does not exist, and `video` refuses with "AUDIO file not found" when `AUDIO` points at a missing file.

`cues` accepts the old form too (`cues 1080 1920 cues.json`): numeric arguments are ignored. `loudness <file>` prints the integrated LUFS of a wav or mp4 and warns outside -15 to -13.

5. Measure the overlay text at the settled times of each beat: `node render.mjs measure 1.8 4.5 6.2 8.5`. It prints every line's box and cap height (font size x 0.72 x its scale) for the bubbles, the pill, the lifted cards and any element carrying `data-measure`, skipping text inside `.tex` (muted picture rows) and anything under 0.9 opacity, clipped text counted only where it shows. It flags a line outside x 120 to 960, above y 240, below y 1260, in TikTok's button column (right edge past x 780 and bottom past y 840), or with cap under 28, and exits 1 when anything is flagged. A settled time is one where nothing moves: a card's `settle + 0.3` or later, since a card mid-settle is scaled down and reads smaller than it will hold.

```
export PLAYWRIGHT_DIR=<a project root that has playwright>
node render.mjs check
node render.mjs measure 1.8 4.5 6.2 8.5
node render.mjs stills 0.3 1.6 3.6 7.5
node render.mjs video out/film.mp4
```

Card text defaults (`.k` 44 px, `.v` 56 px, `.v.s` 46 px) clear the 28 px cap. A button or label you add inside a card needs 40 px or more.

## The data {#data}

```
window.PHONE_PROOF = {
  lastWord: 8.4,                     // the film ends 0.7 s later (or set duration)
  step: { n: 2, of: 5 },             // optional "N/M" pill
  voice: [{ file, at, text }]?,      // voice-over lines for voice.mjs and score.py
  brand: {
    wordmark: 'Name.' | logo: 'assets/logo-white.svg',   // a file wins
    font: { family, file? },         // file only for a font the machine lacks
    ground: [c0, c1, c2], glow: [topLeft, bottomRight],
    accent, accentInk, accentDeep, ink,                  // answer bubble and ring, text on it, em word in the white bubble, white-bubble text
    wrong: { bg, fg }? , screenFont? // X badge colours (default ground[0] and accent)
  },
  css: '...',                        // styles for the redrawn screens (the product's own colours live here)
  screens: [{ id, header, headerH, body, bg? }],        // header stays fixed; body scrolls under it
  scroll:  [{ screen, at, d, to: '#elementId' | px }],  // an id scrolls that element to y 968
  swaps:   [{ at, to: screenId }],
  bubbles: [{ at, kind: 'neutral' | 'accent', html, wrong?, closer? }],
  cards:   [{ a, settle, screen, hide: [ids], html, tap?: { css, at }, out?, pad?, raise? }],
  closer:  { pill: 'Link in bio', pillTop? },
  push?, veil?, veilLift?, focusTop?, motion?, onDraw?(t, { typed, OUT, clamp, $ })
}
```

- `veilLift` (default 0.6) is how much further the screen dims while a card is up: the veil is `veil` (default 0.12) plus `veilLift` times the card's presence. At the old 0.38 the half lines at a card's edges competed with the card.
- `raise` (px, per card) holds the lifted card that much above its source, then settles it onto the source as usual. It is for a source that sits below y 1260 and the card's text would land in the platform's bottom band: the check's "bottom at y ..., below 1260" warning is the cue. The demo's third card uses `raise: 40`.
- `hide` lists the ids of the source elements on the screen; the card settles onto their combined rect (plus `pad`, default 12 px), so card rows shaped like their source's proportions avoid a stretch (`PP.rows([[label, value], ...])` builds the usual label-over-value card). The check warns when the shapes differ enough that the settle would stretch the card.
- `bubbles[i].at` is the moment the previous bubble starts to exit; the new one is fully in about 0.37 s later. The last bubble (or the one with `closer: true`) starts the phone's drop and the pill.
- Fonts: a brand font that is not installed goes in `brand.font.file`; a wrong `family` silently falls back to a system face.
- `onDraw` is for anything the schema lacks (typing into a field: `typed(str, a, b, t)`). It must be a pure function of `t`, so renders stay repeatable.
- Vertical 1080x1920 only; the engine positions bubbles, phone and pill for that frame.

## Gotchas {#gotchas}

- The engine measures sources and cards once, on its first frame, so edits to `story.js` show on a fresh page load.
- A card's end state (scaled big text) differs from its source's real small text, so there is a pop on the last frame. That is the card lift rule above, not a bug to hide: a short settle with the pop left visible is the intended finish.
- A screen that scrolls needs a tall spacer at the end of its body so the last source can reach the focus line.
- Photo posts of the same look use the carousel builder, with the same X badge and answer bubble (📖 `../../carousel-builder/SKILL.md`).
