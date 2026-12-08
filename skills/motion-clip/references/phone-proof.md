# Phone proof explainer {#phone-proof}

A product film where a speech bubble makes a claim and a real screen, redrawn inside an upright phone, proves it: the one element that proves it lifts out in front as a card. The same look as a photo post is `../../carousel-builder/templates/examples/phone-proof/`. The engine is `templates/phone-proof/` (plain DOM and CSS, one pure `draw(t)`), not the canvas engine behind `film.html`, so it has its own page and renderer.

## When to use it {#when}

- **Use it** for a product explainer, a setup series or a belief-and-answer carousel where each claim has a screen as proof ("it is pre-filled", "the reminder goes out by itself", "you pick who pays the fee"). Each beat is one bubble plus one card.
- **Do not use it** for a story with no product screen (a normal film with `screens`, or `explainer`), or for one idea in ordered steps a viewer could copy down (that is the whiteboard: 📖 `whiteboard.md`). A claim that needs a number or a quote on its own screen is a `stat` or `number` scene.

## The look {#look}

- **Field.** A brand gradient (three stops, light to dark, top-left to bottom-right) with a soft glow at two corners. The wordmark sits top-left at y 250 and never fades; a series adds an optional "N/M" pill beside it.
- **Bubble.** A speech bubble sits on top, tail pointing at the phone. **White (neutral) for a question, a pain or a belief; the accent colour for the answer.** A belief is marked wrong by a small X badge on the bubble's corner, never by striking through its words: a strike made them hard to read. The closer is an accent bubble with a white pill under it (the call to action).
- **Phone.** Upright, always. A tilted phone made the screens read weirdly. It runs off the bottom edge, fades into the field there, and has a ring and glow in the accent colour.
- **A complete screen, redrawn.** Inside the phone: status bar, the real header, the padding, and the real rows below, muted. Every label is copied exactly from a real capture of the product, with demo values only. **Never a capture strip under the notch with empty white below it.** While a card is up the whole screen dims a little more so the rows read as context.
- **The proof lifts out.** The one element that proves the claim comes out in front as a card that overlaps the bezel, with a ring, a glow and a tap marker on the thing to press. The card covers the element it came from, so a value is never on screen twice.
- **Camera.** One gentle push on the phone group (to about 1.07x), then the phone settles 250 px lower for the closer. Nothing sways or loops.

### How to find a look worth building {#look-research}

Look options built only from a project's earlier patterns came back flat and template-like. Start the options from case studies of UI explainers by strong teams (Linear, Notion, Framer, Figma): rebuilt UI rather than recordings, one camera, a zoom that goes in until the field fills the frame, depth and light. Write down one move per option before building (📖 `brief-research.md`), then pick by what the viewer goes through, not by build cost.

## Motion rules {#motion}

These are the engine's defaults. Change them only for a reason you can name; the console check (`node render.mjs check`) flags a schedule that breaks them.

| Moment | Rule |
|--------|------|
| Card lift | The source is hidden the instant the card starts. The card comes in over 0.12 s, holds, then **settles by transform onto the source's exact rect over 0.25 s** with `ease-out cubic-bezier(0.23, 1, 0.32, 1)`. The source shows again on the last frame. A lifted card never shows its value twice. |
| Screen change | Card out (0.15 s, shorter than a normal settle), then a 0.12 s fade-through with a 12 px upward settle on the new screen, then the next card. **These three never overlap.** |
| Bubble swap | The old bubble exits over 0.10 s on opacity only. The new one enters 0.05 s later, over 0.22 s, from `translateY(8px) scale(0.97)`, its origin at the tail. No overlap, no empty shell. The bubble stays steady while a screen swaps: never time a swap inside a bubble change. |
| Opening | The first bubble is on screen at frame 0 (it is the thumbnail), settling from 0.96 scale over 0.25 s. The first real motion (a card, a scroll, a screen change) lands by 1.5 s. |
| Ending | The film ends 0.7 s after the last word. The closer's pill enters with its bubble, 0.1 s after the bubble starts to enter. The phone moves down 250 px with the closer. |
| Safe zone | Text a viewer must read stays above y 1260 on 1080x1920 (the platform's bottom UI band). A card's text counts, so scroll the screen until its source sits near y 968. |

## Wire it into a film {#wire}

1. Copy `templates/phone-proof/` into the clip folder: `engine.js`, `film.css`, `film.html`, `render.mjs`, and `phone-proof.story.js` saved as `story.js`. Put the logo, a brand font file and the voice-over beside them if the film uses them.
2. Edit `story.js`: the `brand` block (colours, fonts, logo, wordmark), the `css` string for the redrawn screens, the `screens`, then the schedule (`scroll`, `swaps`, `bubbles`, `cards`, `closer`).
3. Time the schedule from the voice-over: a bubble's `at` is where its line starts, a card's `a` is a beat after the bubble has entered, its `settle` is where the line is done. Check with `node render.mjs check`, look at stills at 10 fps around one lift, one screen change and one bubble swap (`node render.mjs stills 1.0 1.1 1.2 ...`), then render.
4. Sound goes on the way it does for any film (📖 `deliver.md`): `node render.mjs cues` writes a `cues.json` skeleton (taps from the cards, ending from the closer) for `score.py`, and `AUDIO=score.wav node render.mjs video out.mp4` muxes it.

```
export PLAYWRIGHT_DIR=<a project root that has playwright>
node render.mjs check
node render.mjs stills 0.3 1.6 3.6 7.5
node render.mjs video out/film.mp4
```

## The data {#data}

```
window.PHONE_PROOF = {
  lastWord: 8.4,                     // the film ends 0.7 s later (or set duration)
  step: { n: 2, of: 5 },             // optional "N/M" pill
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
  cards:   [{ a, settle, screen, hide: [ids], html, tap?: { css, at }, out?, pad? }],
  closer:  { pill: 'Link in bio', pillTop? },
  push?, veil?, focusTop?, motion?, onDraw?(t, { typed, OUT, clamp, $ })
}
```

- `hide` lists the ids of the source elements on the screen; the card settles onto their combined rect (plus `pad`, default 12 px), so author the card's rows to match its source's proportions (`PP.rows([[label, value], ...])` builds the usual label-over-value card). The check warns when the shapes differ enough that the settle would stretch the card.
- `bubbles[i].at` is the moment the previous bubble starts to exit; the new one is fully in about 0.37 s later. The last bubble (or the one with `closer: true`) starts the phone's drop and the pill.
- Fonts: a brand font that is not installed goes in `brand.font.file`; a wrong `family` silently falls back to a system face.
- `onDraw` is for anything the schema lacks (typing into a field: `typed(str, a, b, t)`). It must be a pure function of `t`.
- Vertical 1080x1920 only; the engine positions bubbles, phone and pill for that frame.

## Gotchas {#gotchas}

- The engine measures sources and cards once, on its first frame, so edits to `story.js` show on a fresh page load.
- A card's end state (scaled big text) differs from its source's real small text, so there is a pop on the last frame. That is the rule (source unhidden on the last frame), not a bug; keep the settle short rather than hiding it.
- A screen that scrolls needs a tall spacer at the end of its body so the last source can reach the focus line.
- Photo posts of the same look use the carousel builder, with the same X badge and answer bubble (📖 `../../carousel-builder/SKILL.md`).
