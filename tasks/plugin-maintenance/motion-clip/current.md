<!--LLM-CONTEXT
Status: in use; newest work is faster frame capture (1.632.0, D-canvas-capture). Open work is listed in § Next Steps.
Domain: plugin-maintenance / motion-clip skill; not here: how skills are authored and verified to fire → skill-authoring/
Gotchas (critical; more in ## Critical Gotchas below):
  - A trigger test only means something in a session started after the skill was written
  - film.html is the engine all films share, so a film's own content goes in its story.js
  - SKILL.md is at 4,683 of the 5,000 tokens kept after compaction (24/12/2026, `skills/ship/scripts/skill-limits.py`), so new detail goes in references/, behind a short pointer
  - `voice.mjs`'s ElevenLabs/OpenAI paths have never run with a real key (ElevenLabs' API itself was run directly for Malay on 13/12/2026)
Related: tasks/plugin-maintenance/skill-authoring/current.md, decisions/media-and-approvals.md
Last updated: 2026-12-31
-->

# syafiqkit: motion-clip skill

## Quick Start (read this first in next session) {#quick-start}

`/motion-clip` makes 15 to 30 second promo and explainer films from real pictures, as code, in three aspect ratios, with an optional music bed and voice-over. The engine is the only path; each film is one `story.js` file.

- **Built**: the engine, the illustrated-announcement style (1.578.18) and the exact-motion scripts, whose newest part is the learner steering speed for "turn now" films (1.603.2, corrected in 1.603.4; § Files).
- **Unblocked, next** (Next Steps checkboxes): the illustrated-announcement gaps from round 4 (its score loop ended 12 to 14 of 20 at its four-round cap, short of 18+); the trigger test in a fresh session, still open and marked 🔴 blocking in Next Steps (the skill itself is already on origin/master); the Autorentic App Store cut recaptured with demo data; the travelling-world gaps (target 18 not met, phone text unreadable).
- **Waiting on a decision or a key**: the first App Store upload (Apple's rule 2.3.4 on animated stills is unsettled, so the question goes to Apple before anything is uploaded); the paid voice paths in `voice.mjs` (ElevenLabs, OpenAI) until a real key runs them.

---

## Overview

Came from a third-party PDF playbook ("the prompt is 10%, the harness is 90%": a renderer drawn from time `t`, contact-sheet self-critique, springs, sound on a beat grid, three aspect ratios). It was applied to the Autorentic tenant app, packaged as a skill, then generalised on the user's instruction ("it's to be meant for anything, not Autorentic only") to three frames (`phone`, `browser`, `none`) and a per-film story file. Not covered: long teaching videos and footage editing. Manoeuvres, animated stills and AI clips cut to a voice go to exact-motion (films drawn wholly from AI prompts go to `ai-animation`); drawn pieces are allowed for casual announcements; character animation left the out-of-scope list in 1.578.84.

---

## Files

Since 1.614.0 (26/12/2026) the skill is `skills/video/`: every `skills/motion-clip/` path below now sits there, and `skills/product-still/` is `skills/stills/`. `~/.local/share/motion-clip` keeps its name.

- `skills/motion-clip/SKILL.md`: steps 0 to 6 (tools check, brief, gather pictures, write the story, self-review, music, deliver) and what it does not cover. Step 1 greps the knowledge store for film techniques (`knowledge-store/current.md`, 13/12/2026). It sits at its token budget (LLM-CONTEXT), so an addition fits by cutting something or moving it to references/ (13/12/2026 refresh record: decisions/engine-and-voice.md).
- `skills/motion-clip/templates/film.html`: the engine every film shares; each film is its own `story.js` (or `?story=`). A film with no `screens` runs on hook, stat and lockup alone. `window.cues` feeds the music. `backdrops` and `subtitles` are opt-in story fields, and `?draft=1` stamps the frame as a draft.
- Starters and examples: `templates/story.js` (15 s browser starter, placeholder words, system fonts), `templates/examples/autorentic.story.js` (the finished 20 s phone film), `templates/launch.story.js` on `templates/placeholder/` (`screen-1.png`, `screen-2.png`, `logo.png`), and the moves and modes in `templates/examples/` (`three-demo`, `announcement`, `launch-moves`, `showcase`, `einvoice-explainer`) and `templates/cards/`, `phone-proof/`, `whiteboard/`, `website-scroll/`, `examples/world/`. The starter's "Item one", "Item two" and "Product name" are deliberate placeholders, not owed work (`announce` pieces: `references/illustrated-announcement.md`).
- `skills/motion-clip/scripts/render.mjs`: serves the folder over HTTP and drives Chromium; modes `stills`, `video`, `cues`, `check`, `draft`, `board`, `review`, `verify`. Env: `STORY` picks the story, `AUDIO` the sound `check` measures (default `score.wav`), `PRESET` the App Store or Google Play rules (D-text-store-checks), `WORKERS` the parallel pages (D-hyperframes-trial), `CAPTURE=screenshot` the old frame capture (D-canvas-capture). `templates/cards/render.mjs` and `templates/phone-proof/render.mjs` are separate renderers, so a change here does not reach those films.
- Sound, voice, images and setup: `scripts/score.py` (D-cues-from-film, D-voice-over), `voice.mjs` and `words.py` (D-local-voice-captions), `depth.py`, `image.mjs` and `setup-local.sh` (D-backdrops-and-images; decisions/media-and-approvals.md). On Syafiq's machine the venv is `~/.local/share/motion-clip/venv` (Homebrew Python 3.12), with Whisper and Kokoro in the Hugging Face cache; colleagues run `setup-local.sh <parts>` (1.406.17).
- Other scripts: `cover.mjs` (covers in three shapes; reaches product-still's `film-cover.html` and `render.cjs` through its own location), `world.mjs`, `montage/`, `judge-pack.sh`.
- References the steps point to: `references/voice-captions-backgrounds.md`, `capture-real-ui.md` (Flutter golden capture), `review-lenses.md`, `store-presets.md`, `real-track.md` (D-text-store-checks), `premium-motion.md` (`#centring`, `#three-d`, `#title-cards`, `#launch-cards`, `#showcase`), `deliver.md#cover`, `explainer.md`, `illustrated-announcement.md`, `overlay-on-footage.md`, `website-scroll.md`.
- Shared 3D: `skills/_shared/vendor/three/` (three r187, unmodified, with LICENSE and a sha256 README) and `skills/_shared/scripts/device3d.js` (no imports, THREE passed in), used by `film.html` (`three: true`) and product-still's `still.html` (`device3d` key).
- Product-still: `skills/product-still/templates/examples/film-cover.html` (the file name picks 16x9, 9x16 or 1x1) and `hero-3d.html`.
- `skills/setup-playwright/SKILL.md`: recording section points promo-video requests here.
- `skills/motion-clip/scripts/exact-motion/` (guide: `references/exact-motion-restyle.md`; built 1.578.81 to 1.578.83 on Syafiq's Azlan Drive tiga penjuru explainer): `vehicle_path.py` (wheel at a learner's speed, `rate=`, 1.603.2; `wheel_angles`, 1.603.4), `example_three_point_turn.py`, `scene_multicam.py` (`frames.json`, `SAMPLES`), `magi.py` and `magi_frame.py` (MAGI-2), `voice_cut.py` and `voice_cues.py` (`voice_cut.example.json`), `cut.py`. Their measured records and the 1.578.84 review findings (MAGI-2 consent gate, shot-list approval) are in decisions/media-and-approvals.md (§ Exact-motion and MAGI-2 records).

---

## Key Technical Decisions

Approval gates, local voice and word captions, backdrops and Cloudflare images, with the 2026-10-21 research behind them: decisions/media-and-approvals.md.

### D-real-pixels: show only pictures the product itself produced [committed] · 2026-10-15

**Problem**
The playbook's rule is "never redraw product UI". Signing into staging from a simulator would enter credentials into a non-local host, and a device run needs a real account.

**Decision**
Chosen: screens from the product's own tests (Flutter goldens) or Playwright at a fixed viewport with the suite's demo fixtures; photos and logos from the brand kit or the user; an unbuilt app from the team's design exports, labelled a preview.
- No account, no network, any size, repeatable after UI changes.

**Rejected**
- Simulator screenshots signed into staging. Why not: credentials for a remote host and a demo account.
- UI or product images Claude draws. Why not: breaks the credibility rule.

**Consequences**
Fixture data shows on screen, so fake-looking values (`INV-1`) are fixed in the capture. A Flutter app with no network stubs falls back to simulator screenshots with a team-provided demo account.

**Status**: committed · **Reversible**: yes

### D-illustrated-announcement: drawn UI pieces allowed for casual feature announcements [committed] · 2026-12-10

**Problem**
Syafiq shared WhatsApp's Events announcement (21 s, 1080x1080, read 09/12/2026): one flat mint field, a tab bar, a menu row, an event card and a "Going 2 to 23" counter rebuilt as clean cards with grey skeleton bars, tilted NEW and count stickers, bobbing avatars, platform emoji, one cut in 21 s. He wanted that casual, exciting register for feature announcements, "all is good except the emoji" (suited to WhatsApp, not most apps). It conflicts with D-real-pixels, which rejects UI Claude draws.

**Decision**
Chosen: an opt-in `announce` beat in `film.html` (pieces `card`, `tabs`, `tag`, `count`, `bubbles`, `sticker`, `title`, `photo`, a spring camera between world positions, hard offset shadows), starter `templates/examples/announcement.story.js`, detail in `references/illustrated-announcement.md`. The exception holds only if every word on a piece is a real product label, colours and fonts are the brand's, the brief says "illustrated announcement", and no figure is invented. Emoji off by default: a piece containing one stops the render unless `announce.emoji: true` (brief names WhatsApp or chat); stickers are drawn shapes or SVG from the design skills (Syafiq, 10/12/2026: "drawn brand stickers/real icons/svg probably can use design skills").
- Real-screen films keep D-real-pixels untouched; SKILL.md's "Not for long teaching videos" paragraph names the one exception.
- Checked: HEAD and new engine render the launch starter's 10 stills and the cues JSON identically (sha256); `check` clean at 1080x1080 and 1080x1920; the emoji guard throws without the flag and renders with it.
- Score loop against a frozen 10-criterion rubric, fresh sonnet judges: round 1 12 and 12, round 2 14 and 14 (composition, 9:16 size, an optional `labels` guard), round 3 13 and 11, so the stop rule (two fresh judges at 18+) was NOT met. Built after round 3: required `labels`, `source` on counts, bigger 9:16 scale, tab icons, confetti moved off the counter. A `uiux` pass after round 3 (user asked for more): tighter camera (z 1.3 on cards), avatars with faces, card thumbnails, a hero "Events" headline, a `tall` camera override, `motionAt` counts the announce camera. Round 4 (two fresh judges) 14 and 12, so the loop ended at its four-round cap short of 18+.
- 1.578.20 (from `/done`): the product reviewer found the style unreachable from an announcement request (description and step 1 now route it, and storyboard `board` lists announce pieces); the code reviewer found missing-text, camera, colour and sticker bugs, all fixed with guards tested.

**Rejected**
- Copying WhatsApp's assets or photos. Why not: their brand, not ours.
- An emoji warning in `check` only. Why not: a warning is skipped, and the glyph differs per machine, so the engine refuses it.

**Status**: committed · **Reversible**: yes

### D-launch-beats: four beats learned from a launch-video account [committed] · 2026-12-11

**Problem**: Syafiq sent @wevimotion (Wevi, a paid launch-video tool) "for motion clip or designs" through `/learn-designer`. Its 144 posts held no screen redesign, so nothing went to the `uiux` recipe; the value was motion the engine lacked.

**Chosen** (Syafiq, from options: best 20 reels, then build): `cards[].kind` `switch`, `pill`, `cloud` and `showcase.kind: 'orbit'`, plus the camera rule "One camera only moves one way. No spinning, no chaos." (reel Dfh7vFbCn5-, vendor advice, not research). A story using none of the keys renders byte-identical (stills of the launch starter and showcase example compared with HEAD). Review rounds caught faults the first stills did not show: invisible text on a dark palette, a crash on a large switch `size`, TikTok-unsafe chips, a toggle over a long name (1.578.60). `render.mjs` `board` and `review` list cards and showcase beats.

**Rejected**
- All 144 posts. Why not: most promote their product.
- Their assets or template names as ours. Why not: only the moves were rebuilt.

**Status**: committed · **Reversible**: yes

### D-video-provider: MAGI-2 stays the AI video route; Meta Muse not added [committed] · 2026-12-17

**Problem**: Meta launched Muse Video 2 and Muse Image 2 on its Model API (16/12/2026 per news reports; Meta's pages give no date). Syafiq asked whether it is cheaper than MAGI-2 and should be wired in.

**Chosen** (Syafiq, from options: keep MAGI-2 only, add Muse for animated stills, save the comparison): no code change; the comparison went to the knowledge store (`research/meta-muse-2026-12`). Measured from the vendors' own pages 17/12/2026: Muse Video 2 bills US$0.08 a second generated plus US$0.08 a second of input video, 720p only, 4 to 30 s with sound, 1 to 4 minutes a render ([pricing](https://dev.meta.ai/docs/pricing-rate-limits), [guide](https://dev.meta.ai/docs/muse-video)); MAGI-2 bills US$0.08 (US$0.05 batch) at 1080p ([Sand AI](https://platform.sand.ai/docs/model-pricing/)). So animating a still costs the same, restyling costs double on Muse (ten 4 s shots: US$6.40 against US$3.20), and Muse Image 2's US$0.01 a picture loses to Cloudflare FLUX's free allowance in `image.mjs`.

**Rejected**
- A Muse route for animated stills. Why not: same price at lower resolution; worth revisiting only if speed, native sound or clips over 10 s matter more than 1080p, or Muse adds 1080p, a batch price or stops billing input seconds.

**Status**: committed · **Reversible**: yes

### D-short-video-reference: one shared page for public posts, read by three skills [committed] · 2026-12-24

`skills/_shared/references/short-video.md` holds openings, topics, platform rules and the after-posting routine for `motion-clip`, `ai-animation` and `carousel-builder`, so a rule has one home. Source: 89 posts from viralish and tudormorari.ai, filed as 33 notes in the knowledge store, each claim checked against vendor or platform pages on 24/12/2026.

| Claim from the feeds | What the check found |
|---|---|
| 90% retention at 6 s is the top 1%; 1,000 views pick a winner | No source; the page gives sample sizes instead |
| Hold the answer to the very end | Kept as "near the end", with the stake clear by 6 s |
| Comment WORD to get it | Against Meta's spam policy on gating |
| Character sheet as a video; nine angles | Kling documents a clip or up to 4 pictures; BytePlus advises against multi-view sheets on Seedance, which also corrected our own older text |
| 3D blockout before every hard shot | fal documents it; his own demo came out better without it on a simple shot |

Score loop: 11, 15, 16 of 20 (fresh sonnet judges, target 18 not met at the three-round cap); the last five defects were fixed after round 3 and not re-scored. Headless haiku: `ai-animation` opened neither page until § 4 made reading them the first step, then opened both. 1.605.1 adds the film's plan as four files (bible, shots, assets, takes) with `_approved` in a picture's name; his eight separate agents were left out, since in his own walkthrough they are one chat. What is untested is in § Next Steps.

Engine and story file, music cues, OpenFilm checks, voice-over, the HyperFrames trial and the one-line decisions table (centring, Three.js, title cards, showcase, store presets, 30 fps and the rest) live in `decisions/engine-and-voice.md`: D-engine-and-story, D-cues-from-film, D-openfilm-borrow, D-voice-over, D-openfilm-default (superseded 2026-10-21), D-hyperframes-trial.

### D-grid-film: labelled grid, camera path and shot names, outside the story engine [committed] · 2026-12-31

`scripts/grid_film.py` (guide `references/grid-film.md`) joins existing clips into a named grid or draws a camera's path under one. It is a PIL and ffmpeg script rather than an engine feature, since the engine animates stills and this plays clips. `prompt-recipe.md#names` lists shot names to offer, untested on any model. Source: one AI creator's feed, filed in the knowledge store. Judge 13 then 16 of 20 (bar 17, two rounds); its four last points were fixed and not re-scored. A fresh Haiku session asked in plain words did not open `video`; named, it reached the script. The wrap-up's reviewers then found bad input still crashing, wide frames left mostly empty, no key on the path drawing and small reference pictures, all fixed and tried again, not re-scored. Tested on synthetic clips only, so the first real film is its first real test.

### D-canvas-capture: video and draft frames are read from the canvas, not screenshotted [committed] · 2026-12-31

`render.mjs` takes each frame with `canvas.toDataURL`, after comparing it with a screenshot at every 2 s and the last frame. It screenshots instead when the page holds anything besides the canvas, when the two differ or when the canvas cannot be read; `CAPTURE=screenshot` forces that. Source of the idea: [motion-js](https://github.com/aj47/motion-js), which encodes inside Chrome with WebCodecs.

**Measured** (one Mac, 180 frames): canvas read 1.8 to 2.5 s against 5.3 to 10 s for screenshots with 4 workers, decoded frames byte-identical. **Rejected:** WebCodecs (about 1 s, but absent from Playwright's default headless build and files 3 to 4 times larger); raw GPU drawing (no faster); `h264_videotoolbox` (bigger files); a lighter x264 preset (the encode is not the bottleneck). Haiku judges scored it 13, 13 and 9 of 20 (bar 18, three-round cap). The last found a real crash on a canvas tainted mid-film with several workers, since fixed and reproduced as fixed; not re-scored.

---

## Critical Gotchas

### Rendering
| Issue | Rule |
|-------|------|
| zsh does not word-split `$TIMES`, so every still renders as `NaN` | Pass still times literally; `render.mjs` refuses non-numeric times |
| Whole phone at two-thirds of a 9:16 frame leaves UI unreadable; a desktop screenshot in 9:16 is smaller still | Camera keyframes push in to the part the caption is about |
| Captions ran into the picture only in 1:1 and 16:9 | Review a contact sheet per aspect ratio; side layouts use smaller captions and a quarter of the camera zoom |
| A 4:5 frame takes the side-by-side layout (`W/H < 0.8` is the vertical test) | Check with a still before promising 4:5 |
| Tiling stills of different sizes into one sheet distorts them | One contact sheet per aspect ratio |
| Judges read a borderless tiled sheet as pieces in corners (four of six did, 10/12/2026) | Tile with `padding=8:margin=8:color=0x222222` so each frame is separate, and say in the brief that each frame centres its pieces |
| `-color_primaries`/`-color_trc` flags left the video tagged `unknown` once a `scale` filter ran (the filter's frame properties win) | Set them in the chain: `setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv`. Untagged, `#2D6EE9` played back as `#256DEE`; tagged, `#2C6CE7` |
| An engine edit changes what an existing film renders | Count an edit as safe when old and new engine give identical output, compared (Syafiq's machine only) in two scratch copies of `~/herd/autorentic-launch-clips-1406`, one of them carrying the skill's `templates/film.html` and `scripts/render.mjs`: matching sha256 on the stills from `PLAYWRIGHT_DIR=~/herd/autorentic node render.mjs stills <w> <h> x <times>` and a clean `cmp` of the `render.mjs cues` output. Byte-identical at 12 timestamps across three sizes on 2026-10-21 |
| A longer earlier render left stale frames, and a frame cache keyed by name alone reused them | `scripts/exact-motion/voice_cut.py` clears old `f_*.jpg` before each render; the cache keys on mtime, size and fps and builds in a `.part` folder (1.578.84, verified on the Azlan film). Each cached set records its clip's path in `source.txt`, so a re-made clip's older sets go once the new one is saved (1.628.1). The path stays unresolved, since resolving a symlink let one name delete frames another was reading. Sets saved before 1.628.1 have no record and stay |
| A patch rendered into the full film's folder would draw the panel twice on old frames, and the overlays took time from a frame's position in the folder | `SHOTS=5,6` writes only those shots, under their film frame numbers, and refuses a folder holding other frames; `controls_panel.py` and `draw_sight.py` read the number in the filename, and `join_patch.py` takes every other shot from the old film by the two timelines' `first_frame`. A changed line goes in with `splice_line.py`, since transcribing the whole voice again moved cuts by up to 8 frames on the Azlan parking film; a timeline from before 1.630.0 is rounded, so the join holds the next frame where the old shot could show (1.630.0, patch frames byte-identical to a full render) |

### Capture (Flutter)
| Issue | Rule |
|-------|------|
| Every glyph renders as a box in goldens | Load each font with `FontLoader` before the first pump |
| Icon font missing | Family is `packages/<package>/<family>`, file in the pub cache |
| DEBUG ribbon in every capture | `WidgetsApp.debugAllowBannerOverride = false` |

### Scripts and paths
| Issue | Rule |
|-------|------|
| `python3 -I` hides numpy, which lives in user site-packages | Run `score.py` with plain `python3` |
| Every path `render.mjs` reads or writes resolves against the script's own folder, not the shell's | Look for output beside the script |
| Every `~/herd/...` folder named in this doc exists only on Syafiq's machine | A reader has the facts recorded here, not the folders |

---

## Last Session

- 24/12/2026: 1.605.0 and 1.605.1 (D-short-video-reference) checked by three judges and four headless Haiku runs; 1.605.2 was review fixes to ai-animation, motion-clip and learn-feed (Seedance on fal is open, approved-picture exceptions, last-frame reads).

---

## Next Steps {#next-steps}

### Blocking release to colleagues
- [ ] 🔴 Trigger test in a session started after the upgrades ship ("make a launch clip for X" or "make a promo video for <product>", without the skill name)

### Score loop: launch moves, 1.578.60 (11/12/2026)

Stop rule: 18/20 from a fresh judge, plus one fresh headless session asked for a launch clip that uses a new move. Ten criteria, 0/1/2: (1) each new beat reads cleanly on a phone at 9:16, 1:1, 16:9; (2) motion reads in the rendered video (flip, pop-in, one-way orbit with no jump, pill zoom); (3) real input holds: long labels, 12 items, `safeZone: 'tiktok'`, large `size`, dark brand colours; (4) old films unchanged and `check` passes; (5) bad input gives a clear error; (6) sound lands on the beats; (7) a session asked for a launch clip can find the moves and the storyboard lists them; (8) docs match the code, every key; (9) when to use each and what would be a false claim; (10) CHANGELOG says what a colleague does, manifests match, no em dash, no private name. Not defects: placeholder screens and logo; a long chip name shrinking (documented); the user's pick of these four moves over others on the account.

Scores (fresh judge each round): 14, 15, 17, 18. Round 3 added two readings (contrived input costs no point; hard cuts between beats are not defects), so it restarted the baseline. The fresh headless session passed after round 1: it used switch, cloud and pill and asked whether the feature really has a switch. Round 4's three rendering bugs (white logo on a white chip, wide switch icon cropped, subtitles over a chip) were fixed after the score. Ceiling stayed 6.5/10.
- [ ] 🟡 Launch moves, not built from the score: a bigger orbit on 16:9 and 1:1 with soft shadows.
- [ ] 🟡 Launch moves, not built from the score: an accent bloom after the switch flips.
- [ ] 🟡 Launch moves, not built from the score: joined transitions between beats.
- [ ] 🟡 Launch moves, not built from the score: a text-overlap test in `render.mjs check`.
- [ ] 🟡 Not run for 1.578.60: a real brand film with real screens and logos, and a listen to the sound mix (nobody has listened to it yet).

### Next build
- [ ] 🟡 D-canvas-capture: `templates/phone-proof/render.mjs` and `templates/cards/render.mjs` still screenshot each frame; whether their pages could read the canvas is unmeasured
- [ ] 🟡 Not run for 1.605.0 and 1.605.1 (D-short-video-reference), each to be tried on the next real film: Flow saved characters, the Seedance 3D blockout, holding frames on twos on a real clip, Wan 3.0, Kling 4.5
- [ ] 🟡 If teaching films continue: a `sign` key in `voice_cut.py` that switches a "now" sign on from `frames.json` (today it is drawn by hand or through `controls_panel.py`'s `cap`), and a `sweep_cue.py` that varies start point, lane width and steering speed and prints what clears
- [ ] 🟡 Illustrated announcement gaps from round 4 (14 and 12 of 20): the 9:16 frame leaves empty bands above and below (a vertical stack layout), no photo sample in the starter, `labels` is self-declared so a placeholder listed there passes. Not these gaps: 1.578.21 built, from the `/done` motion and simplify reviews, confetti burst and fall, `drift`, per-key `snap`, ease-out exits and shared drawing helpers; not re-judged
- [ ] 🟡 Illustrated announcement round-4 asks, not proven either way: the "You" tab clipped in the opening close-up; a duplicate 0 and 0.8 s frame; the closing counter scene mostly an empty field; a `source` that only has to be non-empty.
- [ ] 🟡 Not run for 1.578.18: a headless `/read-summary` session with Syafiq's own line, a full video render with music of the announcement starter, a real brand film
- [ ] 🟡 Not run for 1.580.2 to 1.580.4: a film built after the SKILL.md refresh.
- [ ] 🟡 Not run for 1.603.2 to 1.603.4: a scored loop with judges, and a finished film made with `rate=`, `frames.json` and `SAMPLES`.
- [ ] 🟡 Not run for 1.578.82 and 1.578.83: a full score loop with judges (the check was a reproduction test plus one fresh headless session).
- [ ] 🟡 1.514.0's open look gap: a white-bordered opaque square logo still draws hard-cornered (the docs ask for a transparent PNG).
- [ ] 🟡 1.513.0 score loop: an optional fifth fresh round against the frozen rubric (the loop ended 19/20 at its four-round cap). The rubric lived in a scratch file, so restate it from the 1.513.0 decision row before judging.
- [ ] 🟡 Autorentic App Store cut is not upload-ready: the captured screens show "RM 1,649.91" and due dates. Recapture with demo data that has neither (`~/herd/autorentic-launch-clips-1406` on Syafiq's machine; the 19/10 version is in `v1/`, details in its `docs/brief.md`).
- [ ] 🟡 D-travelling-world (1.578.70) open from its score (14, 15, 16, 15 of 20; target 18 not met): phone text is unreadable at phone size.
- [ ] 🟡 D-travelling-world, weakness left open at the end of the score loop: the one-word "Paid." beat.
- [ ] 🟡 D-travelling-world, weakness left open at the end of the score loop: the series is teal instead of the guide's navy.
- [ ] 🟡 Not run for 1.578.70: a listen to the mix, and a headless `/read-summary` session with the user's own line.
- [ ] 🟡 `references/overlay-on-footage.md` (1.505.4) is a recipe, not a script: the next overlay job writes its own renderer from it. If a second job comes, lift the video-zikry engine into `skills/motion-clip/scripts/` as a tested script
- [ ] 🟡 Read the Neuron cost of one Klein 4B still in the Cloudflare dashboard (first `image.mjs` run worked 2026-10-21)
- [ ] 🟡 Read Mixkit's music licence in a browser before any Mixkit track goes into a published film
- [ ] 🟡 Data-driven batch mode (one story template, one record per clip), from the GitHub Unwrapped and Spotify Wrapped cases
- [ ] 🟡 Flash check (WCAG 2.3.1, three flashes a second): ranked fifth and not chosen; needs a pass over every frame, not every 0.5 s
- [ ] 🟡 Apple's rule 2.3.4 allows "video screen captures of the app itself", the engine animates stills inside a device frame, and nothing on Apple's pages settles whether that passes: ask Apple before the first App Store upload (unenforced for stills and frames; under `PRESET=app-store`, `check` stops only `backdrops`)
- [ ] 🟡 Voice pace mixes sources: when some lines have word timings and others don't, the untimed lines go unmeasured

### Deferred / accepted
- [ ] 🟡 First real ElevenLabs or OpenAI voice run through `voice.mjs`: its request shapes and default voice id are unconfirmed (ElevenLabs' API itself works for Malay: `eleven_multilingual_v2`, `language_code: "ms"`, a Starter plan, 13/12/2026)
- [ ] 🟡 `setup-local.sh` on Linux: the CPU torch and faster-whisper branches have never run
- [ ] 🟡 The final music mux (SKILL.md §5) uses `-shortest` with `-c:v copy`, so a `score.wav` shorter than the clip would cut it; safe while loudnorm keeps the score at film length
- [ ] 🟡 A brief skeleton beside the starter story: the Autorentic `docs/brief.md` is the working example until then
- [ ] 🟡 A first real `browser` or `none` film: both modes are tested on screenshots only, never shipped as a clip
- [ ] 🟡 Scrolling through a long page: not built; the skill says to push between viewport captures at different scroll offsets
- [ ] 🟡 Unrun live: a `STORY=<file>` stills render into `out/stills/<name>/` and a `SAFE_ZONE` check on a real 4:5 film (1.509.0; `verify`'s App Store rules were tested on generated videos, these two need Playwright and a film)
