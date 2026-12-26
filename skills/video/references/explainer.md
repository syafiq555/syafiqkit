# News-style explainer screens {#explainer}

For a teaching film shaped like a news explainer (one fact per screen, no device), `explainer` replaces hook, captions and device. Each screen is a small spaced-caps kicker over a big headline typed word by word, an underline bar growing under its last line, and an optional diagram building below. `templates/examples/einvoice-explainer.story.js` (the Autorentic e-Invoice explainer, the first film built this way) is the story to copy; voice-led screens need `voice.mjs` then `words.py` before `atWord` or `headWord` resolve (📖 `voice-captions-backgrounds.md#voice-over`). The shape was learned from a Malay emergency-alert explainer that held 105 s on one fact per screen (28/11/2026).

**9:16 safe zone, before the first draft:** text and diagrams stay within x 120 to 780 below y 840, where TikTok's buttons cover x 780 to 960. A `flow` label that runs right gets `lift`; subtitles take `{ x: 0.41, width: 0.6 }`; `lockup.cy` lifts the end logo; `PRESET=tiktok node render.mjs check` after the first draft names any line that slipped.

Two ways to make many screens read as one story, each seen in one creator's film (frames only, untested here), so offer them as options:

- **One recurring object.** A small object, ideally from the brand mark, survives every scene and takes a new job in each, and the film ends with it gathering into the logo (@set_angle, 08/12/2026).
- **A permanent frame and a ground colour.** Corner brackets, a section label that changes, a running timecode and a thin progress line stay on every scene, and the background colour alone marks a new section: one for the problem and the call to action, a dark one for the tense middle, a pale one for the calm how-to steps (@borja.obeso, 20/10/2026).

For a caption type pairing, 📖 `voice-captions-backgrounds.md#subtitles`.

| Field | What it does |
|---|---|
| `explainer: [{ at, out, kicker, headline, mark, size, step, accent, build, source }]` | One screen each. `mark`: words drawn in `highlight`. `step`: seconds per word (0.11). `size` scales the headline. `source`: muted line under the diagram. First screen `at: -1` so frame 0 is complete |
| `build: { kind: 'icon', icon, align, size }` | Line icon (`doc`, `receipt`, `house`, `share`, `alert`, `check`, `cross`, `bell`, `phone`, `person`, `gov`, `calendar`, `money`) draws itself inside a pulsing ring |
| `build: { kind: 'checklist', items, mark, every }` | Rows that tick (`check`) or cross out and strike through (`cross`) one by one; crosses use the `danger` colour |
| `build: { kind: 'cards', items: [{ text, sub }], every }` | Stacked cards with an accent edge, like a spec list |
| `build: { kind: 'bar', max, value, maxLabel, maxValue, valueLabel, valueText, delay, alert }` | A threshold bar, then the example value grows against it; label an invented value as an example, in the film's language |
| `build: { kind: 'picture', file, crop: [x, y, w], ratio, wide, bottom, push }` | A real screenshot in a card, cropped to the part being talked about (`crop` in fractions of the picture), with a slow push |
| `build: { kind: 'flow', nodes: [{ icon, label }], cross, crossAt, bypass: { label, color }, bypassAt, light, lightAt, lightEvery, wide, width, radius, maxR, labelSize, lift, dot }` | Icons joined by arrows that draw in turn: a process (rent day, invoice, payment, receipt) that can light step by step, or a route with one step crossed out and a curved bypass arrow ("You, LHDN, Tenant": LHDN crossed, "Receipt" goes direct). `lift` raises it when a right-hand label would dip into TikTok's buttons column. `dot: { at, period }` sends a dot along the route, blocked at the crossed node, then along the bypass; `dot: { loop: true, segment, back }` loops a process with a dashed return arc (`loopDrop`). `radius` is a fraction of each node's cell. An arrow needs about 60 px or more to read: 3 nodes across 660 px stay at or under 0.33 (0.45 left 2 px arrows, 29/11/2026). The flow cannot simply widen, since labels below y 840 must stay left of x 780. A bypass label on a tinted page wants `color: 'ink'` for contrast |
| `build: { kind: 'dots', count, cols, icon, wide, every, highlight, highlightColor, bare, lines: [{ text, color, size, heading, delay }] }` | Two uses. A grid of icons popping in one by one (ten tenants), or a scale picture: highlight the first N icons (one red house among 42 shows "the limit is 42 of you"), `bare` drops the circles so a dense grid stays readable, and `lines` add the labels under it |
| `build: { kind: 'stamp', label, value, size, stamp, stampSub, stampAt \| stampWord, stampX, stampY, stampTilt, countFrom, countTo, prefix, suffix }` | A big figure ("RM3,000,000") under a small label, then a rubber stamp ("EXEMPT", "for now") slams onto it with a ring. While counting, the figure reads `prefix` + number + `suffix` (`prefix` defaults to "RM"; set `prefix: ''` and `suffix: '%'` for a percentage). When the hook asks a question viewers decide on within 3 s, the payoff is on screen from frame 0 (`stampAt` before 0) |
| `build: { kind: 'share', value, max, percent, bigSize, bigLabel, barH, maxText, maxTextColor, valueText, valueColor, countAt }` | "How small is mine": a limit bar fills, the example's sliver pops at its true share, then the percentage counts up big beside a two-line label. Text on the bar's tint wants `ink` (teal on mint measured 3.4:1) |
| `build: { kind: 'quote', title, text, mark, markWord, size, width }` | The source's own words as a document card: a spaced-caps title ("LHDN guideline v4.8, 1.6.1(e)"), the quoted text, and a highlighter sweeping across `mark` on a spoken word. Quote verbatim with `...` for cuts, trimmed to the clause that carries the claim so the card clears the subtitle pill |
| `then: { ...build, atWord }` with `build.untilWord` | A second build on the same screen: the first ends on `untilWord` and the second starts (an invoice, then its receipt) |
| `build.atWord`, `atOffset` | Starts the diagram on a spoken word from `words.json` instead of after the headline, so it lands with the voice |
| `build.crossed`, `crossAt`, `label`, `labelColor` (icon) | Crosses the icon out at `crossAt` seconds and prints a label under it ("Required?") |
| `build.chip`, `chipColor` (picture) | A labelled tag on the screenshot card's top-right corner ("Receipt", "Invoice") |
| `headWord`, `headOffset` | Starts the headline on a spoken word |
| `typeSync: true`, `typePace`, `headLead`, per screen `sync`, `pace` | With `type`, each headline word types when the voice says it or on a `typePace` beat (0.32 s), whichever comes first. Pure voice-matching left headlines blank 2 s or more, since headline words rarely match the spoken ones. `headLead` (0.18 by default) is the gap after the kicker; 0.06 starts typing at the cut. A hook that has to be typed complete in frame 0 needs `sync: false` |
| `explainerMotion: 'calm' \| 'punch' \| 'type'` | `calm` slides words up; `punch` pops words with a spring, zooms each screen in and out, and slams crosses on like a stamp; `type` types letter by letter with a blinking cursor, typing clicks and hard cuts. With `type`, start the first screen around `at: -2.2` so frame 0 is fully typed |
| `mascot: { file, x, bottom, height, spans: [{ from, to, x, height, hopWords }] }` | A brand character that pops in and sways during the given spans (Bucky on a share screen and end card); `hopWords` makes it hop on a spoken word (reacting to the hook's stamp) |
| `explainerCard: { fill, alpha, stroke, strokeAlpha }` | Card colours for checklist and cards builds, for a light page where white cards vanish |
| `explainerLogo: { size, y, alpha }` | A small logo top-left while any explainer screen shows |
| `explainerLayout: { row, bottom }` | Diagram text size (fraction of width, 0.056) and where the diagram area ends (fraction of height, 0.56) |

Sound comes with it: `cues` gets a click per headline word and per checklist row, and a whoosh per screen; `build.alert: true` lays a two-tone sting on the diagram's key moment (`stampWord` and `alertWord` put one on a spoken word). `score.py` reads these as `clicks` and `alerts`.

Without `align: 'center'`, the 9:16 explainer left-aligns to x 124 and keeps diagram text inside the left 60%, clear of the buttons column (subtitles and `lockup.cy` as above).

With `align: 'center'` alone the headline and diagram centre on the frame and run into that column; add `safeZone: 'tiktok'` and the whole explainer, the subtitle pill, title cards and the lockup centre on x 450 inside the 660 px between the left margin and the buttons, which `PRESET=tiktok node render.mjs check` then passes.

A voice-led explainer retimes faster from the recorded lines than by hand: lay the lines back to back, start each screen 0.1 s before its line, and end it 0.1 s before the next.
