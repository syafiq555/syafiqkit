# Cards, no phone {#cards}

A light product film built from floating UI cards on a gradient field: a headline that swaps, a card that holds the proof, one element that lifts out of one card and lands in the next, and a closer line with a pill. No device, no speech bubble. Built for two TikTok films (a payment-method answer and an FAQ answer), then generalised. The engine is `templates/cards/` (plain DOM and CSS, one pure `draw(t)`), and it runs on the same `render.mjs` as the phone proof (the two copies are byte-identical; keep them so).

## When to use it {#cards-when}

| Film | Style |
|------|-------|
| One answer to one question, shown on one or two product cards (a setting, an email, a receipt), with no need to show the whole screen | **cards** (this file) |
| Several claims, each a speech bubble proved by a real screen redrawn in an upright phone | phone proof (📖 `phone-proof.md`) |
| One idea in 3 to 5 numbered steps, drawn live on a board | whiteboard (📖 `whiteboard.md`) |
| A launch or ad with real screens in a device frame, captions and a number scene | the main `film.html` story (SKILL.md §2) |

Pick cards when the screen is not the point and a single element is: the proof is a row, a value, a button. Pick the phone proof when seeing the whole screen is part of the claim.

## The look {#cards-look}

- **Field.** A light three-stop gradient (page colour, a tint, a stronger tint, top to bottom at 175 degrees), built from `brand.ground`. The logo (an ink version for a light field) or a wordmark sits top-left at y 250 and never fades.
- **Headline.** Text at left 120, top 350, one to three short lines, 84 to 96 px, tight tracking. An optional small accent kicker above it (60 px). It swaps as the beats change; the old line leaves on opacity only.
- **Cards.** White, 840 px wide at left 120, 44 px radius, a 6 px ring in the brand tint and a soft shadow. They float: nothing is attached to a bezel.
- **Rows as picture (`tex`).** Muted rows that run off the bottom edge, or the lower part of an email, are picture, not words: they carry class `tex` (text in `texInk`, about 5.5:1 against white) and `measure` skips them. Every other line must clear the safe zone and the 28 px cap.
- **Closer.** A last headline, then a deep-colour pill (the call to action) 0.15 s later that pulses twice in the last 2.5 s. The last card settles lower to make room. No end card: the film ends 0.7 s after the last word.
- **Camera.** One slow push (6 percent) on the card group for the whole film. Nothing sways or loops. Texts and the pill do not scale with it.
- **Type sizes.** Card text 42 px or more, so cap height (size x 0.72) clears TikTok's 28 px. The building blocks in `film.css` already follow it.

## Motion rules {#cards-motion}

| Moment | Rule |
|--------|------|
| Entry | One smooth rise: opacity and a 14 px upward settle over 0.25 to 0.3 s, ease-out. The hook and the first card start complete at frame 0 (give them an `a` below 0): frame 0 is the thumbnail. |
| Exit | Opacity only, 0.15 s. Never shorter than 0.10 s. The next entry starts when the exit is done, with at most a 0.05 s overlap, so a scene swap never shows a bare frame. |
| Text under voice | A line enters no earlier than 0.15 s before its voice phrase and covers it. The check warns on a voice line with no text under it. |
| First motion | By 1.5 s: a ring drawing on the hook card, a slide, a tap. |
| Tap | A ring grows from the target's centre while the target presses to 0.97 and darkens for 0.15 s. |
| Travelling element | Lifts out of its card at once, crosses over about 1.1 s while the headline fades through, and lands in the next card's slot, which pops once (8 percent). The two looks cross-fade inside it. It lands after the receiving card has finished entering. |
| Scroll | A list scrolls so the row that matters sits above y 1260 before it is chosen. Rows below the fold are visible for at most a beat. |
| Ending | The closer settles the last card 90 px lower; the pill enters 0.15 s after the closer line. |

## Wire it into a film {#cards-wire}

1. Copy `templates/cards/` into the clip folder: `engine.js`, `film.css`, `film.html`, `render.mjs`, and `cards.story.js` saved as `story.js`. For sound, also copy `scripts/score.py` from this skill, and with a voice-over `scripts/voice.mjs` (plus `kokoro_tts.py` and `words.py` as the brief needs, after the voice setup SKILL.md § 2 points to: 📖 `voice-captions-backgrounds.md#local-tools`). A voice-over reaches the film as `voice: [{ file: 'assets/v/01.wav', at, text }]` in `story.js`: write one entry per line with a first guess for `at`, run `node render.mjs cues cues.json` then `node voice.mjs cues.json` (one wav per line, and it prints each line's spoken span), then move each `at` to the measured speech start and re-time the items to it. Put the logo and brand font files beside them too.
2. Edit `story.js`: the `brand` block, the `css` string for what your cards hold, then the `items` and the events (`rings`, `taps`, `scrolls`, `travel`, `pulses`).
3. Time it from the voice-over, then: `node render.mjs check` (0 warnings), `node render.mjs measure <settled times>` (exit 0), `node render.mjs stills ...` and look at them, then render. Sound follows the phone proof's order (📖 `phone-proof.md#wire`): `cues`, `score.py`, `loudnorm`, `AUDIO=score.wav node render.mjs video`, then `node render.mjs loudness <mp4>`.

## The data {#cards-data}

The engine is `window.CARDFILM`; the story is `window.CARDS` and is read once by `CARDFILM.start(window.CARDS)`.

```
window.CARDS = {
  lastWord: 16.4,                       // the film ends 0.7 s later (or set duration)
  brand: { logo? | wordmark?, display?: { family, file? }, ui?: { family, file? },
           ground: [top, mid, bottom], ring, accent, soft, deep, ink, uiInk, uiMut, texInk },
  css: '...',                           // styles for what the cards hold (ids and classes of your html)
  items: [{ id, kind: 'text' | 'card' | 'pill' | 'plain', html, a, d?, c?, e?, rise?, from?, origin?,
            style?, cls?, slot?, slides?: [{ a, d, dy, fromOpacity?, blur? }] }],
  rings:   [{ el, at, d? }],            // an element with class ring, drawn on
  taps:    [{ at, target, dx?, dy? }],  // marker on the target's centre; the target presses
  scrolls: [{ el, a, d, to }],          // translateY of an element, cumulative per element
  travel:  { from, to, a, d, fromHtml, toHtml, radius?, pad? },
  pulses:  [t, t],                      // the pill's pulses, inside the last 2.5 s
  voice:   [{ file, at, text }], closerAt, ticks?, cues?, allowOverlap?, push?, onDraw?(t, { ease, prog, lerp, clamp, $ })
}
```

- `kind` sets the class and layer: `text` is the headline (`.tx`, outside the camera group), `card` is `.card` (inside it), `pill` is `.cta` (and pulses), `plain` is a bare block such as the `tex` rows under a card. Every `text`, `card` and `pill` carries class `lift`, which is what `measure` reads and what the "no text or card on screen" sweep counts.
- `a` is when the item enters (`d` seconds, default 0.3), `c` when it starts to leave (default never), `e` how long it leaves (default 0.15). `slot` groups items for the check (defaults: `text`, `card`, `pill`; a `plain` item has none, name one so it is checked).
- `slides` move an item additively in y. A card that peeks from the bottom edge at frame 0 is an item with `a: -1` and slides: the first rises a little, the next lifts it to its place with `fromOpacity: 0.6, blur: 3` so it sharpens as it becomes the subject, the last settles it lower for the closer. Nothing readable above y 1260 while it peeks.
- `travel.from` and `travel.to` are ids inside two cards. The engine measures both once (at the lift and at the landing, camera off), so the traveller needs no coordinates. `fromHtml` is the row's look, `toHtml` the landed chip's look.
- `taps[].target` is pressed and gets the marker; give it an id. `dx` shifts the marker along the target (a button's centre is often not where a thumb lands).
- `brand.display` and `brand.ui` need a `file` only for a font the machine lacks; a wrong `family` silently falls back to a system face.
- `onDraw` is for anything the schema lacks (a switch, typing into a field, a tick drawing on). It must be a pure function of `t`. The demo draws the chosen row's selection and tick in it.
- `cues()` is built from the story (taps, a whoosh per card entry and for the travel, a chime on landing, the ending at `closerAt`); `cues` overrides any key.

- `film.css` provides these classes for your card html: `.k` `.q` `.h` (kicker, question and statement sizes inside a text item), `.nm` `.sb` `.lab` (name, sub line, label), `.rw` (label and value row, reserves 150 px on the right for the button column) `.rr` (inline row), `.row` `.vp` `.sel` `.chip` (list row, its scroll viewport, the selection fill, the landed chip), `.btn` `.ring` `.tapm`, and `.tex` `.mut` (quieter ink; `.tex` is also skipped by `measure`).
- Item options: `from` is the starting scale of the entry (0.97 for a gentle settle, 0.92 for a heavy one; default 1, no scale), `origin` is that scale's transform origin (default `0 0`), `style` is extra inline CSS for the item (top, height, padding), and `cls` adds classes (`tex`, `mut`).
- To retime: change `lastWord` (the end follows at +0.7 s), then `closerAt`, the `pulses` (last 2.5 s), and the last card's `slides` (it should settle as the closer enters) together, since all four hang off the last word. Then rerun `check`.

The check warns on: an exit that overlaps an entry by more than 0.05 s, an exit shorter than 0.10 s, an item that enters in a slot whose previous item never leaves, a first text not complete at t = 0, first motion later than 1.5 s, a film that does not end 0.7 s after the last word, a voice line with no text under it, a traveller that lands before its card has entered or whose card has left, a pulse outside the last 2.5 s, and any stretch with no text or card on screen.

## Gotchas {#cards-gotchas}

- **Redraw the proof rather than cropping it.** A crop of a real row at 28 px cap needed the row at about 1.05 times the capture's scale, wider than the 840 px card, which sliced the row's border and chevron. Redraw it in HTML with the real labels in the real order, demo values only, and say so in the notes. A real still is fine as a held picture (a card holding an `img`), with redrawn text carrying the words on screen.
- **A real still cut to a redrawn card:** make the redrawn card's boxes the same size as the still's fields and cut in one frame, so no label shows twice. Fade the real block you leave out below the button so the button stays above y 1260.
- **Keep the proof above y 1260.** Scroll a list so the chosen row sits above it, and let the less important rows run off the bottom edge as `tex`. Rows visible only for the first 0.3 s are acceptable; rows visible all film are not.
- **Muted is a contrast, not a fade.** `texInk` about 5.5:1 against white keeps a quiet row readable on a phone in sunlight; a 50 percent opacity block is picture and carries no measured text.
- **The landing needs room.** The traveller lands after the receiving card has finished entering, and the headline's fade-through runs while it travels, so the viewer reads one continuous move. Hold the card for about 1.5 s after the landing.
- **A drawn device is not a product screen.** A toggle or switch drawn only to show "turned on" is a device: say so in the notes and present it as a drawn device, since it is not the settings page.
- **Entry timings differ from the phone proof** (0.3 s and 12 to 14 px against 0.22 s and 8 px; exits 0.15 s against 0.10 s). The heaviest entry may settle from a 0.92 scale (`from: 0.92`). Keep one set per film, since the two differ.
- **The engine measures on its first frame**, so edits to `story.js` show on a fresh page load.
- **No phone, no sway, no loops.** Only a card and the ground sit in y 1260 to 1920. Text a viewer must read stays above 1260, cards included.
- **Names.** The engine global is `CARDFILM`, the story global `CARDS`: two files that share one global overwrite each other and the page fails with "start is not a function".
