# Deck spec

One JSON file. Paths inside it are relative to the spec. Word limits are enforced because the text sits in fixed boxes; going over means rewording.

## Top level

| Field | Meaning |
|---|---|
| `title`, `author` | File metadata |
| `slides` | The slides in order (types below) |
| `parties` | Who acts or pays: a list of names (colours assigned) or `{"Name": ["fillHex", "inkHex"]}`. Every `actor`, `by` and `who` must be one of them |
| `tracker` | Optional section names (max 2 words each) drawn as a progress strip; a slide's `section` (1-based) lights one up |
| `sources` | Files the build checks quotes against (the spec, contract, quotation as text) |
| `facts` | Files holding the running example's fixed facts (order lines, totals): figures a `quoted` example may use |
| `workings` | Files holding figures we calculated from the sources: figures a `worked` example may use |
| `currency` | Prefix for amounts, default `RM`. It is matched literally, so a source that writes `RM 8.00` with a space needs `"RM "`: with the default, every spaced amount fails as "not in the sources". It also counts as its own word in word limits, so a `waits_on` of "Keep RM 0 line?" is four words |
| `figure_pattern` | Regex for what counts as a figure to check; default is currency amounts (whole, two decimals, or short with `k`/`m` such as `RM12.8k`, matched whole), percentages and durations (`3 days`, `24 hours`). Matching is by whole number, so `0%` never matches inside `80%` |
| `example_labels` | Badge text per example kind: `{"quoted": "From the quotation", "worked": "Worked from quotation rates", "made_up": "Made-up numbers"}` |
| `strip_label`, `waits_label` | Bottom-strip labels on mechanism and journey slides, default "In the source" and "Waiting on" |
| `notes_for` | `"client"` builds the speaker notes for an outside audience: presenter cues ("Stress:", "Raise row 7:", "Say out loud", "do not give a number on the day") are cut and the fact after them kept; a line that was only a cue is dropped. Omit for the team's own copy |
| `presenter_cues` | Extra regex strings cut from notes when `notes_for` is `"client"`, for cue words the defaults miss |
| `logo_on_dark` | Optional PNG path (relative to the spec): a white logo drawn 0.4 in tall at the top right of every `title`, `section` and `hero` slide, so a client deck carries the sender's branding on its dark slides |
| `logo_on_light` | Optional PNG path (relative to the spec): a dark logo drawn 0.3 in tall at the top right of every other slide, with the progress strip narrowed to make room. Both logo fields together put the sender's branding on every slide, as a client deck needs |
| `theme` | Colour token overrides: `ground surface sunk ink soft accent onAccent ours oursInk open openBg font` (hex without `#`). The coloured slides take their own: `darkGround darkBig darkHead darkSoft darkBody darkChip` for `section` dividers, and `heroGround heroBig heroHead heroSoft heroBody heroBar` for `title` and `hero` (each falls back to its `dark*` twin, which falls back to the near-black default; `heroBar`, the title slide's side bar, falls back to `accent`; `heroBig` also colours the title slide's `tagline`, light blue until set). `decideInk` and `decideBg` colour only the `waits_on` box (falling back to `open` and `openBg`), so they are the way to make the decision stand out: `open` also draws flow branches, falling waterfall figures and "-" table cells on light grounds, where a light `open` disappears. The tokens put a brand's colour blocks where the default draws black; body and sub text stay readable when tinted from the ground's hue at 4.5:1 or better |

## Slide types

Every slide may carry `notes` (1 to 5 lines, the presenter's prompts), `id`, `section` and `owner` (a party: the slide gets that party's colour bar and kicker, and a timeline on it takes the colour). A table cell, split group or panel group whose text is exactly a party name is filled in that party's colours, so the fill works when people and sellers are named consistently and each has a colour in `parties`.

- `title`: `title` (max 12 words), optional `tagline` (max 14 words, the running example in one line), `subtitle`. Drawn on a dark ground.
- `section`: a divider, dark ground with the big section number (`section`, else its count). `heading` (max 5 words), `sub`, optional `items` (1 to 5, max 6 words; a party name shows as a chip in its colour), optional `art` (below).
- `hero`: one big figure or date (`big`, max 3 words, e.g. "27/11") with `heading` (max 6 words), `sub` and up to 4 `bullets` (max 14 words), optional `art`. It suits opening on the thing the deck builds to, or closing on it.
- `art` (on `section` and `hero` only): a PNG beside the spec drawn at the right, up to 6 in tall and 42% of the width, bottom-aligned, with the text and a `section`'s party chips narrowing to make room (four chips beside art shrink to about 1.6 in each). The product's own pictures (a mascot with a transparent ground, a fan of real screens) let a divider show the subject instead of empty ground.
- `text`: `heading` (max 5 words), `sub`, `bullets` (1 to 6, max 18 words each). A slide of bullets shows no mechanism, so it suits little beyond the running example's set-up or a close.
- `table`: `heading`, `sub`, `columns` (3 to 5), `rows` (2 to 7, cells max 8 words), optional `total` row.
- `mechanism`: the core slide. Fields:
  - `heading` (max 5 words) and `sub` (the claim, max 100 characters)
  - `visual`: one of the kinds below
  - `example`: optional (without one, `numbers` set to `worked` or `made_up` draws its badge at the top right instead), `{"kind": "quoted" | "worked" | "made_up", "lines": [2 to 6 lines, max 16 words]}`. It earns its place by adding a figure the picture lacks; without it the picture takes the full width, and `numbers` (`quoted` default, `worked`, `made_up`) says how the build checks the picture's figures
  - `rule`: optional, the source's own rule, max 30 words
  - `waits_on`: open points, each max 3 words naming the question itself ("Who keeps delivery", "Days until payable") in place of a tracker row or item number, which the reader cannot look up mid-talk; the build refuses "Row 8". The full question and its suggested default go in the notes
  - `src`: `[{"file", "line", "quote"}]`, required when `sources` is set. The quote is copied character for character, is at least 20 characters, and must sit within 12 lines of `line`
  - `kicker`: overrides "How it works"
  - `chain`: optional, 2 to 4 `{name (a party), label? ≤3 words}` drawn as a strip of coloured chips above the picture, top of the hierarchy first, under `chain_label` (top level, default "Who is under who"). It belongs on each slide whose figures pass between people in a hierarchy, so the audience does not have to remember who sits under whom. Labels are capped at 18 characters. The strip takes 0.6 in from the picture area, so a 4-tier `ladder` or a 7-row `ledger` under it needs checking in Google's render

- `journey`: one person's path through a mechanism, drawn as pictured moments with everyone else's work beneath. It sits right before the mechanism slide it belongs to. Fields:
  - `person` (max 3 words, how the slide names them: "Aina", "The roaster") and `actor` (their colour, one of `parties`); the heading defaults to "Aina's journey", override with `heading` (max 5 words) and the "User journey" kicker with `kicker` (e.g. "Only if the client picks B")
  - `goal` (max 14 words): what the person is trying to get done, in the running example's terms
  - `sub` (optional, max 100 characters): the slide's point, shown under the heading in place of the goal. A goal states what the person wants, and the slide's argument goes in `sub`, which is worth setting when the point is the cost or gap behind the journey ("Every file opened is sent by AWS, which bills us past 100 GB")
  - `moments`: 2 to 6 main moments in time order, at most 8 in all, each `{icon, label ≤6 words, where, screen?, tool?, eg? ≤7 words, when?, under?}`. `icon` is a [lucide](https://lucide.dev/icons) name (`credit-card`, `mail`, `truck`, `package`). `where`: `outside` (no screen for it: a phone call, a delivery, a bank transfer), `email`, `screen` plus `screen` (its name, max 4 words), `tool` plus `tool` (a named outside system, max 3 words). A moment is something the person does or sees, never `auto`
  - When every moment, alternatives included, is on the same `screen`, the cards drop their repeated "Screen: ..." line (`behind` cards keep theirs), so `goal` or `sub` is where the audience learns the screen, once. `behind` is optional: without it, the "out of their sight" line is not drawn
  - An alternative path: a moment with `under` (the main moment number it replaces) and `when` drops to a dashed second row numbered `3b`. `when` reads as the condition itself, starting If, Once, After, Until or When. One alternative per main moment
  - `behind`: up to 8 cards for what others do out of the person's sight, `{at (main moment number), actor, label ≤6 words, where, screen?, tool?}` (`auto` allowed here), at most 2 under one moment. This is where hand-offs show
  - `numbers`: `quoted` (default), `worked` or `made_up`, checked like a mechanism example; `made_up` adds the badge; `quoted` and `worked` journeys carry no badge, so a journey's figures come from the mechanism slide's example that follows it
  - `rule`, `waits_on`, `src` as on a mechanism slide. With `sources` set, every `screen` and `tool` name must sit within 3 lines of a cited line, matched as whole words (a cited "SoftPOS Application" does not license "SoftPOS App"), so a screen the source never names is refused. A system the audience already owns and the source never names (the client's own POS beside a vendor's docs) goes in a short running-example file listed in `sources`, which the moment then cites, rather than borrowing the vendor's nearest phrase
  - Needs `lucide-static` and `@resvg/resvg-js` beside pptxgenjs; icons are rendered once into `icons/` beside the output file

- `screen`: a built screen beside what it does, for progress and demo decks. `heading` (max 5 words), `sub` (max 100 characters), `image` (a PNG path relative to the spec, such as a `stills` render of the real screen; drawn at its own aspect ratio, never cropped), `bullets` 1 to 5 (max 14 words, what the screen does), optional `status` (max 4 words, a chip above the bullets: "Built, in review"), `waits_on` (max 3 words each), `caption` (max 12 words, under the image: where the screen was taken), `kicker` (default "Built"). The build checks figures in sub, bullets and caption as it does a `text` slide's.

- `video`: a clip that plays inside the slide, for demo decks shown from a laptop. `heading` (max 5 words), `sub` (max 100 characters), `video` (an H.264 `.mp4` relative to the spec, such as a `video` render), `poster` (a PNG frame of the clip: it shows before play and its size sets the video's shape), optional `caption` (max 12 words) and `kicker` (default "Watch"). The clip is embedded in the .pptx, so it plays offline in PowerPoint and Keynote; Google Slides drops it on conversion, so a deck that has to play there links a Drive video instead. The whole file travels with the deck, so aim for a clip under about 30 MB.

Figure check on a mechanism slide: the build passes a figure in the visual, example, sub or rule when it is near the slide's cited lines, or in the files its example kind allows (`quoted`: `facts`; `worked`: `sources`, `facts`, `workings`; `made_up`: unchecked). It compares waterfall and share amounts as numbers. A figure on a `text` or `table` slide (sub, bullets, rows, total) passes when it appears in the sources, facts or workings files.

## Picture kinds (`visual.kind`)

| Kind | Shows | Shape and limits |
|---|---|---|
| `flow` | Steps where the order is the point, with an optional "if" branch | `steps` 3 to 5 `{label ≤6 words, actor, note? ≤12}`; `branch {from_step (0-based), when ≤6, steps 1 to 3}` |
| `split` | One thing becoming several | `from {label, items 1 to 6}`, `to` 2 to 4 `{label, tag? ≤4, items}`; item `{name ≤4, cls? dry/chilled/frozen, sub?}` |
| `compare` | Two options or cases side by side | `left`/`right {heading ≤6, tone, caption?, lines 2 to 5 ≤12 words}`; `fill: true` stretches the boxes to the picture area with larger text, for a slide with no example box that would otherwise end halfway down |
| `panels` | Two states, each made of groups | `panels` exactly 2 `{heading, tone, caption?, groups 1 to 4 {label, tag?, items 1 to 4}}`; item is an object as in `split` (`{"name": "Stars and average"}`), never a bare string |
| `waterfall` | An amount stepping down or up | `start {label, amount}`, `steps` 2 to 6 `{label ≤7, delta, by}`, `end {label, amount}`; numbers, must add up |
| `share` | One amount cut into parts | `total {label, amount}`, `parts` 2 to 5 `{label ≤5, amount, who}`; must add up |
| `timeline` | Dated or timed points | `points` 3 to 6 `{when ≤4, what ≤10}` |
| `clocks` | Several timers starting from one event | `start {when ≤4, what ≤10}`, `bars` 2 to 4 `{label ≤5, end ≤4 or null, note ≤12}`; `null` draws a dashed "length not set yet" bar |
| `ladder` | A fallback order, first match wins | `tiers` 2 to 4 `{if ≤8, then ≤10}` |
| `image` | A picture made outside the deck, such as typeset LaTeX working (`pdflatex`, then `pdftocairo -png -transp -r 300`, then `magick -trim`) | `path` (PNG beside the spec, fitted to the picture area, never cropped), `text` (everything the picture says in plain words: the build checks its figures like any visual's, and it becomes the alt text). The build cannot read the picture itself, so the check means something while `text` and the image stay in step |
| `ledger` | Entries in a table | `columns` 3 to 5, `rows` 2 to 7, `total?`; strings |

`tone`: `now` (what gets built), `other` (the alternative), `warn` (a risk), `same` (both are real: two cases of one rule, shown without a caption). A `compare` side or a panel may set `caption` (max 4 words) to replace its tone's caption with the audience's own label ("Dropped 27 Oct", "Later phase"), or `""` to show none: "The alternative" over something the client dropped reads as an option still on the table. Two options that are both built are `same`, not `now` vs `other`.
