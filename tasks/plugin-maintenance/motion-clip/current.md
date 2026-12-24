<!--LLM-CONTEXT
Status: in use; newest work is the shared page for public posts (1.605.0, D-short-video-reference) and exact-motion's learner steering speed (1.603.2, corrected in 1.603.4; § Files). Open work is listed in § Next Steps.
Domain: plugin-maintenance / motion-clip skill; not here: how skills are authored and verified to fire → skill-authoring/
Gotchas (critical; full list in ## Critical Gotchas below):
  - A trigger test only means something in a session started after the skill was written
  - film.html is the engine all films share, so a film's own content goes in its story.js
  - SKILL.md is at 4,999 of the 5,000 tokens kept after compaction (24/12/2026, `skills/ship/scripts/skill-limits.py`), so new detail fits in references/, behind a pointer that replaces words already there
  - `voice.mjs`'s ElevenLabs/OpenAI paths have never run with a real key (ElevenLabs' API itself was run directly for Malay on 13/12/2026)
Related: tasks/plugin-maintenance/skill-authoring/current.md, decisions/media-and-approvals.md
Last updated: 2026-12-24
-->

# syafiqkit: motion-clip skill

## Quick Start (read this first in next session) {#quick-start}

`/motion-clip` makes 15 to 30 second promo and explainer films from real pictures, as code, in three aspect ratios, with an optional music bed and voice-over. The engine is the only path; each film is one `story.js` file.

- **Built**: the engine, the illustrated-announcement style (1.578.18) and the exact-motion scripts, whose newest part is the learner steering speed for "turn now" films (1.603.2, corrected in 1.603.4; § Files).
- **Unblocked, next** (each is a Next Steps checkbox): the illustrated-announcement gaps from round 4 (its score loop ended 12 to 14 of 20 at its four-round cap, short of 18+); the trigger test in a fresh session, still open and marked 🔴 blocking in Next Steps (the skill itself is already on origin/master); the Autorentic App Store cut recaptured with demo data; the travelling-world gaps (target 18 not met, phone text unreadable).
- **Waiting on a decision or a key**: the first App Store upload (Apple's rule 2.3.4 on animated stills is unsettled, so the question goes to Apple before anything is uploaded); the paid voice paths in `voice.mjs` (ElevenLabs, OpenAI) until a real key runs them.

---

## Overview

Came from a third-party PDF playbook ("the prompt is 10%, the harness is 90%": a renderer drawn from time `t`, contact-sheet self-critique, springs, sound on a beat grid, three aspect ratios). The session applied it to the Autorentic tenant app, packaged it as a skill, and on the user's instruction ("it's to be meant for anything, not Autorentic only") generalised it: three frames (`phone`, `browser`, `none`) and a per-film story file. Not covered: long teaching videos and footage editing. Manoeuvres, animated stills and AI clips cut to a voice go to exact-motion (films drawn wholly from AI prompts go to `ai-animation`), and drawn pieces are allowed for casual announcements; character animation left the out-of-scope list in 1.578.84.

---

## Files

- `skills/motion-clip/SKILL.md`: steps 0 to 6 (tools check, brief, gather pictures, write the story, self-review, music, deliver) and what it does not cover. Step 1 greps the knowledge store for film techniques (`knowledge-store/current.md`, 13/12/2026). At 4,999 of 5,000 tokens, an addition fits by cutting something or moving it to references/. SKILL.md refresh (13/12/2026): a three-pass refresh took it from 4,998 to about 4,900 tokens; voice-over detail and the TikTok fix order now sit in their references.
- `skills/motion-clip/templates/film.html`: the engine. Loads `story.js` (or `?story=`), defaults every optional field and fails fast with a named error on a bad story, springs, masked text reveals that shrink to fit, phone / browser / frameless frames, pictures cropped to fill, camera, layouts per aspect ratio, a "missing" card for uncaptured pictures, `number` and `stat` scenes, `window.cues`. A film with no `screens` runs on hook, stat and lockup alone.
- `skills/motion-clip/templates/story.js`: starter, a 15-second browser film with placeholder words and system fonts.
- `skills/motion-clip/templates/examples/autorentic.story.js`: the finished 20-second phone film.
- `skills/motion-clip/scripts/render.mjs`: serves the folder over HTTP, drives Chromium; modes `stills`, `video` (PNG frames into ffmpeg, H.264 yuv420p CRF 16, tagged BT.709), `cues` and `check` (D-openfilm-borrow); `STORY` env picks the story file, `AUDIO` the sound `check` measures (default `score.wav`), `PRESET` the App Store or Google Play rules, `WORKERS` the number of pages rendering `video`/`draft` in parallel (D-hyperframes-trial). `STORY=<file>` stills go to `out/stills/<path with / as ->/`, except `story.js`.
- `skills/motion-clip/scripts/score.py`: numpy music bed plus taps, whooshes, chimes from a cues JSON; `mood` picks `bright` (Fmaj7, Am7, Bbmaj7, C6, the original), `calm` (half-time kick, no clap) or `dark` (Dm7, Bbmaj7, Gm7, A7sus). With `cues.voice`, ducks the whole mix to 0.35 under each line (0.12 s in, 0.3 s out), adds the voice at peak 0.85, renormalises to 0.89; stops if a voice file is missing.
- `skills/motion-clip/scripts/voice.mjs`: text to `assets/voice/NN.wav` (48 kHz mono s16) for each `cues.voice` line; Kokoro by default when installed, through `kokoro_tts.py`; D-voice-over, D-local-voice-captions.
- `skills/motion-clip/scripts/words.py`, `depth.py`, `image.mjs`, `setup-local.sh`: word timing, depth maps, Cloudflare images, the local-tools installer (decisions/media-and-approvals.md). On Syafiq's machine the venv is `~/.local/share/motion-clip/venv` (Homebrew Python 3.12), with Whisper and Kokoro in the Hugging Face cache; colleagues run `setup-local.sh <parts>` (1.406.17). `render.mjs` also has `draft` and `board` modes, and `film.html` `backdrops`, `subtitles` and the `?draft=1` stamp.
- `skills/motion-clip/references/voice-captions-backgrounds.md`: setup, voices, subtitles, images and backdrops in detail, moved out of SKILL.md for the token budget.
- `skills/motion-clip/references/capture-real-ui.md`: the Flutter golden-test capture.
- `skills/motion-clip/references/review-lenses.md`, `store-presets.md`, `real-track.md`: the four review lenses, the App Store and Google Play rules behind `PRESET`, and cutting a licensed track to the film (D-text-store-checks).
- `skills/_shared/vendor/three/` (three r187 `three.module.js` + `three.core.js`, unmodified, with LICENSE and a sha256 README) and `skills/_shared/scripts/device3d.js` (`createStage`, `createDevice`, `poseAt`, `createSlab`; no imports, THREE passed in): the 3D shared by `film.html` (`three: true`) and product-still's `still.html` (`device3d` key).
- `skills/motion-clip/templates/examples/three-demo.story.js`: 15 s phone film using `align`, `three`, `device3d`, `cards` and `lockup.three`; it names the Autorentic clip's screens, logo and fonts.
- `skills/motion-clip/references/premium-motion.md` `#centring`, `#three-d`, `#title-cards`; `references/deliver.md#cover`; `references/store-presets.md#store-screenshots`.
- `skills/motion-clip/references/explainer.md`: the news-style explainer fields.
- `skills/product-still/templates/examples/film-cover.html` (the file name picks 16x9, 9x16 or 1x1) and `hero-3d.html`.
- `skills/motion-clip/scripts/cover.mjs`: covers in three shapes from a story, run in place from the clip folder (it reaches product-still's `film-cover.html` and `render.cjs` through its own location).
- `skills/motion-clip/references/illustrated-announcement.md` and `templates/examples/announcement.story.js`: the `announce` beat (cards, tabs, tags, counters, avatars, drawn stickers, spring camera with `tall` overrides) for casual feature announcements; `film.html` `validateAnnounce` stops the render on an unlisted label, a counter with no source, or an emoji without `announce.emoji` (D-illustrated-announcement). The starter's "Item one", "Item two" and "Product name" are deliberate placeholders, not owed work.
- `skills/motion-clip/templates/launch.story.js` and `templates/placeholder/` (`screen-1.png`, `screen-2.png`, `logo.png`): the launch-film starter and the placeholders it runs on.
- `skills/motion-clip/templates/examples/launch-moves.story.js` and `references/premium-motion.md` `#launch-cards`, `#showcase`: the switch, pill and cloud card kinds and the `orbit` showcase (D-launch-beats).
- `skills/setup-playwright/SKILL.md`: recording section points promo-video requests here.
- `skills/motion-clip/scripts/exact-motion/` with `references/exact-motion-restyle.md` (1.578.81 to 1.578.83, built on Syafiq's Azlan Drive tiga penjuru explainer):
  - `vehicle_path.py` also turns the wheel at a learner's speed (`rate=`, 1.603.2), carried between chained moves by `wheel_angles` (1.603.4: without it a full-lock turn at rate 0.65 straightened at 90.1 degrees instead of 97.4, so a cue test passed too easily). `scene_multicam.py` writes `frames.json` (position and wheel angle per rendered frame) and takes `SAMPLES`.
  - `vehicle_path.py` and `example_three_point_turn.py` compute a manoeuvre's path; `scene_multicam.py` renders it plain in Blender from several cameras; `magi.py` restyles each clip with MAGI-2 (Sand AI) from reference videos; `cut.py` joins silent shots with banners.
  - `magi_frame.py` (1.578.82) animates a still as the first frame of a clip. MAGI-2's native `/v2/generations` takes references only, so it uses the Ark-compatible route (`role: first_frame`). It saves `<out>.task` before polling, retries a failed poll, and `--resume` fetches a paid task. Measured: 6 clips of 4 s at 1080x1920, about 6.5 minutes each, US$0.08 a second, faces and outfits held. The start still's camera decides how a head turn reads (a back-seat camera made "facing the lens" read as looking back).
  - `voice_cut.py` and `voice_cues.py` (1.578.82) cut a narrated film from a JSON plan where each shot starts on a spoken phrase in the mlx_whisper word timings. A re-recorded voice re-times every cut, banner and sound cue. `voice_cut.example.json` (1.578.84) is the plan to copy. Verified: they reproduced the 77 s Malay film's 27 cuts with 0.0 s difference from its project script, and a fresh headless Sonnet session given a plain Malay request picked both scripts and the right steps.
  - 1.578.84 (13/12/2026, from `/done`): the product review found no cost and consent gate before MAGI-2, no shot-list approval, no full mux command and no starter plan. All added. Also fixed: font fallback sized, end-card padding, polling that retries network and parse errors.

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

### D-video-provider: MAGI-2 stays the AI video route; Meta Muse not added [committed] · 2026-12-17

**Problem**: Meta launched Muse Video 2 and Muse Image 2 on its Model API (16/12/2026 per news reports; Meta's pages give no date). Syafiq asked whether it is cheaper than MAGI-2 and should be wired in.

**Chosen** (Syafiq, from options: keep MAGI-2 only, add Muse for animated stills, save the comparison): no code change; the comparison went to the knowledge store (`research/meta-muse-2026-12`). Measured from the vendors' own pages 17/12/2026: Muse Video 2 bills US$0.08 a second generated plus US$0.08 a second of input video, 720p only, 4 to 30 s with sound, 1 to 4 minutes a render ([pricing](https://dev.meta.ai/docs/pricing-rate-limits), [guide](https://dev.meta.ai/docs/muse-video)); MAGI-2 bills US$0.08 (US$0.05 batch) at 1080p ([Sand AI](https://platform.sand.ai/docs/model-pricing/)). So animating a still costs the same, restyling costs double on Muse (ten 4 s shots: US$6.40 against US$3.20), and Muse Image 2's US$0.01 a picture loses to Cloudflare FLUX's free allowance in `image.mjs`.

**Rejected**
- A Muse route for animated stills. Why not: same price at lower resolution; worth revisiting only if speed, native sound or clips over 10 s matter more than 1080p, or Muse adds 1080p, a batch price or stops billing input seconds.

**Status**: committed · **Reversible**: yes

Engine and story file, music cues, OpenFilm checks, voice-over, the HyperFrames trial and the one-line decisions table (centring, Three.js, title cards, showcase, store presets, 30 fps and the rest) live in `decisions/engine-and-voice.md`: D-engine-and-story, D-cues-from-film, D-openfilm-borrow, D-voice-over, D-openfilm-default (superseded 2026-10-21), D-hyperframes-trial.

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
| An engine edit changes what an existing film renders | A regression check is passed when old and new engine give identical output (Syafiq's machine only): two scratch copies of `~/herd/autorentic-launch-clips-1406`, one of them carrying the skill's `templates/film.html` and `scripts/render.mjs`, with matching sha256 on the stills from `PLAYWRIGHT_DIR=~/herd/autorentic node render.mjs stills <w> <h> x <times>` and a clean `cmp` of the `render.mjs cues` output. Byte-identical at 12 timestamps across three sizes on 2026-10-21 |
| A longer earlier render left stale frames, and a frame cache keyed by name alone reused them | `scripts/exact-motion/voice_cut.py` clears old `f_*.jpg` before each render; the cache keys on mtime, size and fps and builds in a `.part` folder (1.578.84, verified on the Azlan film) |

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

- 24/12/2026 (1.605.0 and 1.605.1): openings, platform rules and after-posting shared by three skills, checked by three judges and four headless Haiku runs.

---

## Next Steps {#next-steps}

### Score loop: launch moves, 1.578.60 (11/12/2026)

Stop rule: 18/20 from a fresh judge, plus one fresh headless session asked for a launch clip that uses a new move. Ten criteria, 0/1/2: (1) each new beat reads cleanly on a phone at 9:16, 1:1, 16:9; (2) motion reads in the rendered video (flip, pop-in, one-way orbit with no jump, pill zoom); (3) real input holds: long labels, 12 items, `safeZone: 'tiktok'`, large `size`, dark brand colours; (4) old films unchanged and `check` passes; (5) bad input gives a clear error; (6) sound lands on the beats; (7) a session asked for a launch clip can find the moves and the storyboard lists them; (8) docs match the code, every key; (9) when to use each and what would be a false claim; (10) CHANGELOG says what a colleague does, manifests match, no em dash, no private name. Not defects: placeholder screens and logo; a long chip name shrinking (documented); the user's pick of these four moves over others on the account.

Scores (fresh judge each round): 14, 15, 17, 18. Round 3 added two readings (contrived input costs no point; hard cuts between beats are not defects), so it restarted the baseline. The fresh headless session passed after round 1: it used switch, cloud and pill and asked whether the feature really has a switch. Round 4's three rendering bugs (white logo on a white chip, wide switch icon cropped, subtitles over a chip) were fixed after the score. Ceiling stayed 6.5/10.
- [ ] 🟡 Launch moves, not built from the score: a bigger orbit on 16:9 and 1:1 with soft shadows.
- [ ] 🟡 Launch moves, not built from the score: an accent bloom after the switch flips.
- [ ] 🟡 Launch moves, not built from the score: joined transitions between beats.
- [ ] 🟡 Launch moves, not built from the score: a text-overlap test in `render.mjs check`.
- [ ] 🟡 Not run for 1.578.60: a real brand film with real screens and logos, and a listen to the sound mix (nobody has listened to it yet).

### Blocking release to colleagues
- [ ] 🔴 Trigger test in a session started after the upgrades ship ("make a launch clip for X" or "make a promo video for <product>", without the skill name)

### Next build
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
