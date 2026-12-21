# Illustrated announcement films {#illustrated}

A casual feature announcement drawn from simplified UI pieces on one flat colour, not captured screens. The model is WhatsApp's Events launch clip (21 s, 1080x1080, read 09/12/2026): a tab bar, one menu row, an event card and a "Going" counter, each rebuilt as a clean card with grey skeleton bars, tilted stickers, floating avatars and big camera moves between pieces.

## When to use it {#when}

- **Use it** for a feature announcement, "what's new" post, teaser or anything meant to feel exciting and quick rather than teach a flow. The viewer should take away one sentence about the feature.
- **Use captured screens instead** for a tutorial, a store listing (real screens, `store-presets.md`), a claim that needs the real product as proof, or a brand with strict UI guidelines you cannot match.

## The rule that lets it exist {#rule}

Real-screen films show captured pixels only, so UI Claude draws stays out of them (SKILL.md, D-real-pixels). This style is the one exception, kept honest by four conditions:

1. Every word on a piece is a real label from the product (feature name, button text, a real count). Anything else is a skeleton bar. List those strings in `announce.labels` (required): a piece carrying any other word stops the render. The starter's "Item one", "Item two" and lockup "Product name" are placeholders to replace with the product's real words.
2. Colours and fonts come from the product's own brand.
3. The brief says "illustrated announcement", and the film presents itself as an illustration, not a recording of the app.
4. Every figure is real: a count-up ends on a number the user gave or the product shows, and every `count` needs a `source` saying which (the render stops without one).

## The look {#look}

- One flat colour field (`announce.bg`) for the whole film, with a hard offset shadow under every piece (a darker tint of the field, with a hard edge). `announce.shadow` overrides the tint.
- Skeleton bars (`line` colour) stand for text that is not the point. Only the labels that carry the announcement are real.
- Camera moves are the motion: a tight crop on one piece, then a slide to the next. Pieces pop with a springy overshoot (`playful`), tilted stickers a little tilted more than the rest.
- Real photos only where the product shows photos (`photo` piece); avatars are drawn silhouettes unless `files` are given.
- The film ends on the normal `lockup`; give the beat `to` a little before it.

## Stickers and emoji {#stickers}

Stickers are drawn shapes in the brand's colours: `sticker` with `shape` `star`, `burst`, `heart`, `tick`, `badge` or `confetti`, plus `tag` (a tilted label such as NEW) and `count` (a pill that counts up). For a motif the shapes do not cover, draw an SVG with the design skills, save it under `assets/`, and show it as a `photo` piece (an image file drawn as a card) or a `bubbles` entry.

**Platform emoji are off by default.** An emoji looks different on every phone and reads as WhatsApp's own voice. A piece whose text contains an emoji stops the render with an error unless `announce.emoji: true`, which is for a brief that says the film goes out on WhatsApp or in chat. An emoji `sticker` uses `text` (not checked against `labels`, only against the emoji flag).

## Pieces {#pieces}

Every piece has `kind`, `at` (seconds it pops in), optional `out`, `x` and `y` (fractions of the frame; world positions, so a value past 1 sits off screen until the camera arrives), `rot` (degrees), `scale`, `fixed` (drawn on top of the camera). Sizes are in 1080-wide units.

| `kind` | Fields |
|---|---|
| `card` | `w`, `title`, `plus`, `rows: [{ label, bars, cta, badge, highlight, thumb }]`: `bars` skeleton bars under or instead of a label (default 1 with a label, 2 without), `cta` a filled button, `badge` small status text, `highlight` fills the row in the accent colour, `thumb` a colour name for a drawn picture square |
| `tabs` | `w`, `items`, `icons`, `active` |
| `tag` | `text`, `size` (in 1080 units), `bg`, `color`, `rot` |
| `count` | `label`, `from`, `to`, `source`, `dur`, `size`, `bg`, `color`, `numberColor` |
| `bubbles` | `spots: [[x, y, radius]]`, `colors`, `files`, `every` |
| `sticker` | `shape`, `size`, `color`, `colors` (confetti), `text` (emoji) |
| `title` | `text`, `size`, `color`, `x`, `y` |
| `photo` | `file`, `w`, `h` |

`announce: { from, to, bg, shadow, emoji, labels, pieces, camera }`. `camera` is a list of `{ at, x, y, z }`: at each `at` the camera springs to that centre (fractions) and zoom, starting from the previous one. A key with `snap: true` uses the quicker spring for a cut-like move. `announce.drift` (default 0.04) is the extra slow zoom over the whole beat, so held scenes never freeze. Confetti bursts out and falls slowly after it pops. A key may carry `tall: { x, y, z }`, which replaces those values in a 9:16 frame only (the starter's opening close-up uses it). A `title` piece is a big headline in world space (the starter holds "Events" at size 300 between two scenes); it must also be in `labels`. Aim the camera at the centre of what it should frame (x and y are the same fractions the pieces use, so a card at x 1.6 is framed by camera x 1.6), `z` 1 shows the frame as is, 1.15 to 1.3 for a single piece. Put a piece's `at` about 0.2 s after the camera reaches it, so the pop lands on arrival. A tab bar takes `icons` (`home`, `search`, `plus`, `chat`, `person`, anything else a ring); for the product's own icons, draw SVG and show them as `photo` pieces. `templates/examples/announcement.story.js` is a working 16 s film (tab bar, menu row with NEW tag, event card, counter with avatars and confetti); copy it as `story.js` with `placeholder/logo.png`.

## Adapt it to a new brand {#adapt}

1. Copy the starter as `story.js`; set `colors` (`mint` is the field, `accent` the highlight, `ink`, `surface`, `line`) and `fonts` from the brand.
2. Write the one sentence the viewer should leave with, then pick the three or four pieces that show it; delete the rest.
3. Replace every string with the product's own words and list them in `announce.labels`; make each count's `source` real (a placeholder source prints a warning).
4. Re-time: camera `at` first, piece `at` 0.2 s later, one idea per 3 to 4 s.
5. Render stills at 1080x1080 and 1080x1920 and open each; `check` then `draft`.

## Gotchas {#gotchas}

- Frame 0 must show something: give the first piece a negative `at`.
- A camera that arrives before its piece pops shows one flat colour: `check` warns; move the piece's `at` earlier.
- A 9:16 frame draws every piece 1.3 times larger, so one starter fits both shapes; a piece `w` of 640 then spans about 80% of the width at camera `z` 1. Check wide pieces at 9:16 with a still before the draft.
- Cues: `tag`, `sticker` and `photo` pops become taps, a `count` its chime, each camera move a whoosh.
- `announce` paints the whole frame; captions, subtitles, `cards` and the lockup draw on top of it.
