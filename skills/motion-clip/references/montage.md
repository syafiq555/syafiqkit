# Screen montage: a 3D wall and a per-chapter cover flow {#montage}

A separate page beside the engine, spliced into the story's timeline. Files: `scripts/montage/montage.html`, `montage-render.mjs`, `compose.sh` (paths relative to this skill's base directory).

## When to use it {#when}

A film that must show a whole multi-role system (shopper, seller, operations, finance) and tell it chapter by chapter. The engine's `showcase` (📖 `premium-motion.md#showcase`) is a flat grid, flow or deck, or a turning ring (`orbit`), inside one beat: it has no tilted wall and no labelled per-chapter flow. One screen per beat, or a single "whole app" moment, stays with `showcase` or plain `photos`.

## What it draws {#shape}

- **Wall:** every screen of every chapter on a tilted plane, the title over it, then the camera visits each screen: a near-flat hold, then a move to the next.
- **Chapter flow:** per chapter, a label, a chip and a cover flow (centre card flat and large, neighbours turned and dimmed), stepping once per screen.

`montage.json` in the clip folder (pictures are paths relative to that folder; capture them all at one aspect ratio):

```json
{
  "title": ["One order.", "Every team."],
  "sub": "From cart to payout",
  "theme": { "page": "#F4F4F2", "ink": "#1B1B1B", "inkMuted": "#4A4A46", "accent": "#2457D6", "accentSoft": "#DCE6FB" },
  "font": { "family": "Brand", "file": "assets/brand.woff2" },
  "chapters": [
    { "key": "shopper", "label": "Shopper", "sub": "Browse, buy, track", "color": "#015D2D", "soft": "#DDEBDF", "chip": "4 screens", "files": ["shots/01.jpg"] }
  ],
  "wall": { "titleHold": 2.9, "hold": 0.45, "move": 0.3, "firstMove": 0.6, "overviewTilt": 30, "holdTilt": 6, "every": 1, "cols": 6, "ratio": 1.6 },
  "flow": { "label": 1.5, "card": 0.72, "move": 0.28, "tail": 0.25, "turn": 48, "labelClear": 1.0 }
}
```

Only `title`, `chapters` (with `key`, `label`, `color`, `soft`, `files`) are needed; `theme`, `font`, `wall`, `flow`, `sub`, `chip` default as shown (`cols` is 6 landscape, 4 portrait; `chip` defaults to "N screens"; `every: 2` visits every second screen). Seconds throughout.

## Timing model {#timing}

1. The wall segment is `A`; chapters are `0`, `1`, ... in `chapters` order. `node montage-render.mjs timing 1920 1080` prints each segment's length and writes `montage.timing.json` (`{ lead, duration, segments: [{ seg, key, start, len }] }`). Lengths do not depend on the frame size.
2. The story generator leaves a **gap** in the story timeline for each segment: segment `A` gets `len`, a chapter gets `len + 0.3` (the 0.3 s lead is the montage fading in before the chapter starts). Place each chapter's first story picture at the end of its gap. It writes `gaps.json`: `{ "gaps": [{ "seg": "A", "from": 0, "to": 9.55 }, { "seg": "0", "from": 9.55, "to": 14.48, "lead": 0.3 }], "leave": <story end> }`.
3. A chapter's last still gets its `to` 0.45 s earlier than usual, so it is gone before the next gap opens.
4. The music is generated on the **full** timeline from the story's `duration`, with `whooshes` cues at the gap boundaries (`at` each gap's `from` and `to`, in `cues.json`, 📖 `SKILL.md` § 4). The splice then cuts the picture only; the audio is never cut, so music and gaps cannot drift.
5. `compose.sh` renders every segment at each shape, renders the story with the engine, then concatenates segment, story piece, segment, story piece, ... and muxes the score.

## Commands {#commands}

These run from the clip folder; `PLAYWRIGHT_DIR` resolves exactly as for `render.mjs` (a folder with `playwright` installed, else the working directory). The script serves the clip folder and answers `/montage.html` from the skill, so nothing is copied into the clip. `CLIP=<dir>` points at another folder.

```
node <skill>/scripts/montage/montage-render.mjs timing 1920 1080
node <skill>/scripts/montage/montage-render.mjs stills 1920 1080 0 2 5 10.5      # out/montage/WxH_t.png
SEG=0 node <skill>/scripts/montage/montage-render.mjs video 1920 1080 out/seg_0.mp4   # SEG=A|0..n; FROM, TO, LEAD, FPS override
SHAPES="16x9 9x16" AUDIO=score.wav NAME=film bash <skill>/scripts/montage/compose.sh   # "join" as the argument reuses out/seg_* and out/story_*
```

`?seg=A|0..n` isolates one segment in the page itself. The page sets `window.MONTAGE_DURATION`, `WALL_DURATION`, `CHAPTER_STARTS`, `CHAPTER_LENS` and `CHAPTER_KEYS`, and draws any frame with `window.renderAt(t)`. Stills at 0, mid-wall and a time inside each chapter, at both shapes, catch layout faults before the slow video render.

## Rules from review (05/12/2026) {#rules}

- **A camera that never stops over screens is unwatchable.** Every screen gets a near-flat hold of about 0.45 s at about 6 degrees, with moves of about 0.3 s (`wall.hold`, `holdTilt`, `move`).
- **A steep tilt reads badly.** Keep the overview at about 30 degrees and the holds near flat.
- **For per-chapter montages, cover flow beat a stepped tilted row**: centre flat and large, neighbours turned about 48 degrees (`flow.turn`).
- **Each chapter's montage sits directly before that chapter's story**, rather than all at the start. The wall opens the film; the flows sit in the gaps.
- **The label clears before the flow grows**, or they overlap in 16:9 (`flow.labelClear`, default 1.0 s, is when the label is gone; the flow starts growing at `flow.label` minus 0.3 s, default 1.2 s). Long labels shrink to fit.

## Gotchas {#gotchas}

- **A shell variable beside a colon needs braces**: `${a}:${b}`, `[${n}:v]`. zsh reads `$a:end` and `$n:a` as modifiers and silently builds a wrong filter or path. This bit twice; `compose.sh` is bash and braces all of them.
- **`check` reports the blank gaps as flat frames.** With `STATIC_MAX=0` on the story (📖 `review-lenses.md`) it passes them, and the spliced film is judged by its stills.
- The story's own frame size, `shot` and fonts are untouched; only the montage page uses `theme` and `font`, so set them to the story's brand.
- Screens must share one aspect ratio (`wall.ratio`); the flow and wall crop to it from the top-left.
