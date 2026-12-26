# Whiteboard explainer {#whiteboard}

A teaching film where one idea is drawn live on an off-white board in 3 to 5 numbered steps, ending on a pulled-back view of the whole board. The board is one script driven by data: `templates/whiteboard/board.js`, wired from `story.js`.

## When to use it {#when}

- **Use it** for one idea that splits into 3 to 5 ordered steps a viewer could copy down (how a payment travels, the four ways to do X, what happens after you press the button). The last frame is the one people screenshot, so the idea must read as a list.
- **Pick another film type** for a product tour (real screens are the proof there: `screens` and a device), a claim that needs a number or a quote, more than 5 steps, or anything with a step too detailed for a few simple icons. A step that needs a picture of the real product belongs in a normal film.

## The look {#look}

- Off-white paper (the story's `colors.page`) with a faint grain, one deep ink and one accent as the whole palette. **Red appears only on a problem mark** (the `cross` icon, a "this fails" beat), so red keeps its meaning.
- Every line carries a seeded wobble and overshoots at corners, like a person drawing; the wobble comes from `whiteboard.seed`, so frames never shimmer and a render repeats exactly.
- Letters are traced on in writing order (outline first, fill fading in) rather than revealed by a box wipe. Boxes and icons are drawn stroke by stroke.
- **Draw without a hand.** An AI-made hand looked "very weird and unrealistic" next to the line art (owner's call, 07/12/2026). A small drawn marker rides the tip of the line being drawn, and nothing else. `pen: false` removes it.
- Fonts: two handwriting faces, both free to embed. A one-time download:

```
mkdir -p assets
curl -L -o assets/PermanentMarker-Regular.ttf https://raw.githubusercontent.com/google/fonts/main/apache/permanentmarker/PermanentMarker-Regular.ttf
curl -L -o assets/PatrickHand-Regular.ttf https://raw.githubusercontent.com/google/fonts/main/ofl/patrickhand/PatrickHand-Regular.ttf
```

Permanent Marker is Apache 2.0 and Patrick Hand is SIL OFL 1.1; both go in `extraFonts` (below).

## How a step is staged {#staging}

Each step is drawn large, mid-screen above the captions, so the viewer reads it at phone size, then shrinks into its row on the board. The camera sits close on the current row while it draws, then slides to the next. The last shot pulls back to the whole board (a frame around it, optionally a summary strip of icons): hold it long enough to read, and give it a slow end (fade into the lockup, or a camera drift) so `check` does not flag a stalled frame. Text keeps inside the platform safe zone: anything the camera pushes past the safe edges fades out instead of being clipped (`safe`).

## Wire it into a film {#wire}

1. The clip folder takes `templates/film.html` (the engine with the `scripts`, `extraFonts` and `board` hooks), `templates/whiteboard/` and the two fonts, with `render.mjs` and `score.py` as for any film.
2. `story.js` starts from `templates/whiteboard/whiteboard.story.js`, and the `whiteboard` block is what changes; `frame: 'none'`, `scripts: ['whiteboard/board.js']` and the `extraFonts` entries stay, since the board needs them.
3. The steps are timed from the voice-over (`voice` beats or `captions`): each step's `at` is where its number starts drawing; its icons finish about 0.9 s before the next `at`.
4. The stills from `node render.mjs stills 1080 1920 x <times>` look right and `check` passes. An older film's engine does not have the hooks: port them into that film's own `film.html` (📖 `review-lenses.md#render-pitfalls`, "Engine copies").

## The data {#data}

```
whiteboard: {
  title: 'HOW IT WORKS',                       // or { text, draw: [from, to] } to draw it live
  steps: [                                     // 1 to 5
    { at: 2, label: 'ORDER', sub: ['one line', 'a second line'], icons: ['phone', 'arrow', 'bank', 'tick'] },
  ],
  pullback: { at: 21, to: 22.6, frame: true, icons: ['person', 'arrow', 'tick'], fade: [28, 29] },
  // optional: seed, pen, zoom, big, base, pitch, focus, safe, colors, fonts
}
```

- `label` is the heading in the box (marker font, shrunk to fit 320 px), `sub` up to 3 short lines under it (hand font). A few words a line is what reads.
- `icons` are the drawings, laid out left to right in one row, or two rows past about four cells; give a step 3 to 5 cells so each gets 0.3 s or more (the console warns below 0.25 s). An entry is a name or `{ icon, col }` with `col` one of `ink`, `accent`, `problem`.
- **Icon set:** `phone`, `bank`, `card`, `wallet`, `banknote`, `receipt`, `envelope`, `person`, `personUp` (arm raised), `tick`, `cross` (red), `arrow`, `toggle`, `qr`. `window.WHITEBOARD_ICONS` lists them at run time. To add one, add a function to `ICONS` in `board.js` that returns strokes; use only the three colour names.
- `pullback.to` is when the camera is home (default `at` + 1.6); the frame draws just before it, then the summary `icons`. `pullback.fade` takes the board off so a lockup can show; leave it out to hold the board to the end.
- `focus: [top, bottom, centre]` is the screen band (in 1920 px) the enlarged icons occupy; the default keeps them below the sub-lines and above 0.635 of the frame, where a captions pill sits. Subtitles placed elsewhere need it moved. `zoom` (1.5) and `big` (1.5) set the camera close-up and the enlargement.
- The board is drawn for 1080x1920 only; a square or landscape render warns.

## Gotchas {#gotchas}

- Fonts must be in `extraFonts`; a missing file stops the render with "font failed to load", and a wrong family name silently falls back to a system font, so match `whiteboard.fonts` (default `PermanentMarker`, `PatrickHand`) to the `family` you registered.
- The board builds once on its first frame, so edits to the `whiteboard` block show on a fresh page load, not on a live reload of the same page.
- Long labels shrink, so two headings of different length come out at different sizes; shorten the label before accepting a small one.
