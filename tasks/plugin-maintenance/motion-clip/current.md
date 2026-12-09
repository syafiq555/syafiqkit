<!--LLM-CONTEXT
Status: 🔄 1.578.18 committed 10/12/2026 (9dfa6a8a, not pushed): illustrated-announcement style (D-illustrated-announcement), score loop 12 to 14 of 20 at its four-round cap; 1.514.0 shipped 02/12/2026 (7de75786), 1.514.1 /done review fixes (storyboard Ask line in SKILL.md, cover logo and JPEG fixes) in the tree: storyboard asks before title cards share a size (`cardSize: 'shared'`), solid square app icons masked on end screen and cover; 1.513.0 shipped 02/12/2026 (origin/master at 39ba4479, read back through the GitHub API): TikTok-safe centring, launch starter, one-command cover; 1.511.0 shipped the same day (fcdc20da): opt-in centred text, Three.js scenes, title cards, product-still covers and 3D heroes; earlier: approval gates, local voice, word captions, depth backdrops, then reading-time/first-seconds/store checks and a four-lens review, all shipped in 1.406.17 (pushed 0da7044, 2026-10-21); OpenFilm rework dropped; HyperFrames trial 2026-10-22: own engine kept, parallel render shipped in 1.407.4 (D-hyperframes-trial)
Domain: plugin-maintenance / motion-clip skill; not here: how skills are authored and verified to fire → skill-authoring/
Gotchas (critical; full list in ## Critical Gotchas below):
  - A trigger test only means something in a session started after the skill was written
  - film.html is the engine and is never edited per film; each film is a story.js
  - SKILL.md is at 4,973 of the 5,000 tokens kept after compaction (02/12/2026): no room left; new detail goes to references/ with a pointer that replaces words
  - The ElevenLabs/OpenAI voices have never run with a real key
Related: tasks/plugin-maintenance/skill-authoring/current.md, decisions/media-and-approvals.md
Last updated: 2026-12-10
-->

# syafiqkit: motion-clip skill

## Quick Start (read this first in next session) {#quick-start}

**Where we are**: `/motion-clip` makes 15 to 30 second promo videos for any product (app, website, physical product, brand) from real pictures, as code, in three formats, with an original music bed and an optional voice-over. Built from one real run (the Autorentic tenant-app launch clip). Every `~/herd/...` folder named in this doc exists only on Syafiq's machine; another reader has the facts recorded here, not the folders. On 2026-10-21 four upgrades were built, verified and shipped in 1.406.17: storyboard and sound-draft approvals, a free local Kokoro voice, captions timed to the spoken words, and full-frame backgrounds (stock or Cloudflare-generated) that move in depth (decisions/media-and-approvals.md). The user dropped the OpenFilm move the same day; our engine is the only path. A second research round the same day added, in the same release: `check` warnings for text on screen too briefly to read, a fast voice and a product first seen after 3 s; App Store and Google Play presets (`PRESET`); a four-lens contact-sheet review (decisions/media-and-approvals.md D-text-store-checks). As of 1.513.0 (02/12/2026) new films are centred (`align: 'center'`, TikTok via `safeZone: 'tiktok'`), can use Three.js devices and title cards (`cards`), start from `story.js` or the launch-film `launch.story.js`, and get covers from `scripts/cover.mjs`; product-still makes 3D hero stills (decisions table, 1.511.0 and 1.513.0 rows). 1.514.0 adds the storyboard's card-size question and solid-icon handling (decisions table, 1.514.0 row).

**Immediate next actions (in order)**:
1. Push master with 1.578.18 to 1.578.20 (the illustrated-announcement style) once Syafiq says so; its score loop ended 12 to 14 of 20, so the open gaps under Next Steps are the next build for that style. 1.514.0's score loop ended 16/20 at its 4-round cap, short of two fresh judges in a row at 18+; its one open look gap is a white-bordered logo drawing hard-cornered.
2. Optional: a fifth fresh score round on 1.513.0 against the frozen rubric (the loop ended 19/20 at its 4-round cap). The rubric lived in a scratch file, so restate it from the 1.513.0 decision row before judging.
3. The Autorentic re-cut is in `~/herd/autorentic-launch-clips-1406` (Syafiq's machine; the 19/10 version kept in `v1/`, details in its `docs/brief.md`). Its App Store cut is not upload-ready: the captured screens show "RM 1,649.91" and due dates, so recapture with demo data that has neither.
4. In a new session, run the trigger test ("make a promo video for <product>" without the skill name).

**Key facts for cold start**:
- Files: `skills/motion-clip/` with `SKILL.md`, `scripts/render.mjs`, `scripts/score.py`, `templates/film.html` (engine), `templates/story.js` (starter), `templates/examples/autorentic.story.js`, `references/capture-real-ui.md`.
- Regression test (Syafiq's machine only): copy `~/herd/autorentic-launch-clips-1406` twice into scratch folders, put the skill's `templates/film.html` and `scripts/render.mjs` into one, render the same stills in both (`PLAYWRIGHT_DIR=~/herd/autorentic node render.mjs stills <w> <h> x <times>`) and compare sha256, plus `render.mjs cues` output with `cmp`. Byte-identical at 12 timestamps across three sizes on 2026-10-21.
- Local tools on Syafiq's machine: venv at `~/.local/share/motion-clip/venv` (Homebrew Python 3.12), Whisper and Kokoro models in the Hugging Face cache.

**Gotchas that will trip you**:
- Every path `render.mjs` reads or writes resolves against the script's own folder, not the shell's.
- `python3 -I` hides numpy (it lives in user site-packages); run `score.py` with plain `python3`.

---

## Overview

Came from a third-party PDF playbook ("the prompt is 10%, the harness is 90%": a renderer drawn from time `t`, contact-sheet self-critique, springs, sound on a beat grid, three aspect ratios). The session applied it to the Autorentic tenant app, packaged it as a skill, and on the user's instruction ("it's to be meant for anything, not Autorentic only") generalised it: three frames (`phone`, `browser`, `none`) and a per-film story file. Not covered: character animation, long teaching videos, and UI Claude would have to draw. Voice-over became optional in 1.406.0.

---

## Files

- `skills/motion-clip/SKILL.md`: steps 0 to 6 (tools check, brief, gather pictures, write the story, self-review, music, deliver) and what it does not cover.
- `skills/motion-clip/templates/film.html`: the engine. Loads `story.js` (or `?story=`), defaults every optional field and fails fast with a named error on a bad story, springs, masked text reveals that shrink to fit, phone / browser / frameless frames, pictures cropped to fill, camera, layouts per aspect ratio, a "missing" card for uncaptured pictures, `number` and `stat` scenes, `window.cues`. A film with no `screens` runs on hook, stat and lockup alone.
- `skills/motion-clip/templates/story.js`: starter, a 15-second browser film with placeholder words and system fonts.
- `skills/motion-clip/templates/examples/autorentic.story.js`: the finished 20-second phone film.
- `skills/motion-clip/scripts/render.mjs`: serves the folder over HTTP, drives Chromium; modes `stills`, `video` (PNG frames into ffmpeg, H.264 yuv420p CRF 16, tagged BT.709), `cues` and `check` (D-openfilm-borrow); `STORY` env picks the story file, `AUDIO` the sound `check` measures (default `score.wav`), `PRESET` the App Store or Google Play rules, `WORKERS` the number of pages rendering `video`/`draft` in parallel (D-hyperframes-trial).
- `skills/motion-clip/scripts/score.py`: numpy music bed plus taps, whooshes, chimes from a cues JSON; `mood` picks `bright` (Fmaj7, Am7, Bbmaj7, C6, the original), `calm` (half-time kick, no clap) or `dark` (Dm7, Bbmaj7, Gm7, A7sus). With `cues.voice`, ducks the whole mix to 0.35 under each line (0.12 s in, 0.3 s out), adds the voice at peak 0.85, renormalises to 0.89; stops if a voice file is missing.
- `skills/motion-clip/scripts/voice.mjs`: text to `assets/voice/NN.wav` (48 kHz mono s16) for each `cues.voice` line; Kokoro by default when installed, through `kokoro_tts.py`; D-voice-over, D-local-voice-captions.
- `skills/motion-clip/scripts/words.py`, `depth.py`, `image.mjs`, `setup-local.sh`: word timing, depth maps, Cloudflare images, the local-tools installer (decisions/media-and-approvals.md). `render.mjs` also has `draft` and `board` modes, and `film.html` `backdrops`, `subtitles` and the `?draft=1` stamp.
- `skills/motion-clip/references/voice-captions-backgrounds.md`: setup, voices, subtitles, images and backdrops in detail, moved out of SKILL.md for the token budget.
- `skills/motion-clip/references/capture-real-ui.md`: the Flutter golden-test capture.
- `skills/motion-clip/references/review-lenses.md`, `store-presets.md`, `real-track.md`: the four review lenses, the App Store and Google Play rules behind `PRESET`, and cutting a licensed track to the film (D-text-store-checks).
- `skills/_shared/vendor/three/` (three r187 `three.module.js` + `three.core.js`, unmodified, with LICENSE and a sha256 README) and `skills/_shared/scripts/device3d.js` (`createStage`, `createDevice`, `poseAt`, `createSlab`; no imports, THREE passed in): the 3D shared by `film.html` (`three: true`) and product-still's `still.html` (`device3d` key).
- `skills/motion-clip/templates/examples/three-demo.story.js`: 15 s phone film using `align`, `three`, `device3d`, `cards` and `lockup.three`; it names the Autorentic clip's screens, logo and fonts.
- `skills/motion-clip/references/premium-motion.md` `#centring`, `#three-d`, `#title-cards`; `references/deliver.md#cover`; `references/store-presets.md#store-screenshots`.
- `skills/motion-clip/references/explainer.md`: the news-style explainer fields.
- `skills/product-still/templates/examples/film-cover.html` (the file name picks 16x9, 9x16 or 1x1) and `hero-3d.html`.
- `skills/motion-clip/scripts/cover.mjs`: covers in three shapes from a story, run in place from the clip folder (it reaches product-still's `film-cover.html` and `render.cjs` through its own location).
- `skills/motion-clip/references/illustrated-announcement.md` and `templates/examples/announcement.story.js`: the `announce` beat (cards, tabs, tags, counters, avatars, drawn stickers, spring camera with `tall` overrides) for casual feature announcements; `film.html` `validateAnnounce` stops the render on an unlisted label, a counter with no source, or an emoji without `announce.emoji` (D-illustrated-announcement).
- `skills/motion-clip/templates/launch.story.js` and `templates/placeholder/` (`screen-1.png`, `screen-2.png`, `logo.png`): the launch-film starter and the placeholders it runs on.
- `skills/setup-playwright/SKILL.md`: recording section points promo-video requests here.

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
- Real-screen films keep D-real-pixels untouched; SKILL.md line 19 names the one exception.
- Checked: HEAD and new engine render the launch starter's 10 stills and the cues JSON identically (sha256); `check` clean at 1080x1080 and 1080x1920; the emoji guard throws without the flag and renders with it.

**Rejected**
- Copying WhatsApp's assets or photos. Why not: their brand, not ours.
- An emoji warning in `check` only. Why not: a warning is skipped, and the glyph differs per machine, so the engine refuses it.

**Status**: committed · **Reversible**: yes

### D-engine-and-story: one engine, one story file per film [committed] · 2026-10-15

**Problem**
The first template was the Autorentic film with its values spread across ten functions, then a `STORY` block inside the same file; either way every new film edited the engine, and the user wanted the skill for any product.

**Decision**
Chosen: `film.html` is never edited per film; it loads a `story.js` holding frame, colours, fonts, pictures, timings, captions, number scene and lockup. Frames: `phone`, `browser` (window chrome with an address bar), `none` (rounded card).

**Rejected**
- `STORY` block inside `film.html`. Why not: still invites edits to the engine and leaves Autorentic as the default.
- A separate template per frame. Why not: three copies of the springs, layout and camera to keep in step.

**Consequences**
The Autorentic film renders byte-identical stills on the new engine. Colours are semantic (`accent`, `accentSoft`, `highlight`, `surface`) with neutral defaults. Browser and frameless modes were checked on real 2880x1800 screenshots in all three sizes.

**Status**: committed · **Reversible**: yes

### D-cues-from-film: derive music cues from the story [committed] · 2026-10-15

**Problem**
A hand-written `cues.json` duplicated the film's timings; retiming a scene silently desynced the sound.

**Decision**
Chosen: the engine builds `window.cues` from the story; `node render.mjs cues ... cues.json` writes it for `score.py`.

**Rejected**
- Hand-kept `templates/cues.json`. Why not: drifts on every retime with nothing to catch it.

**Consequences**
Verified equal to the old hand-written file. Sound for a new kind of scene needs a line in `buildCues`.

**Status**: committed · **Reversible**: yes

### D-openfilm-borrow: take OpenFilm's checks, keep our engine [committed] · 2026-10-19

**Problem**
The skill said "time is the only input" and left every check to the agent's eye on a contact sheet. OpenFilm (github.com/openfilm/openfilm, v0.2.0, first commit 2026-10-04, MIT) has the same core (a page draws any `t`, headless Chromium, ffmpeg) and spends its effort on checking: its `look` draws each sheet frame twice in two shuffled orders and names any that changed, plus failed fonts, text cut off by the frame or its box (DOM walk), flat-colour clips, per-sound peak and mix LUFS, overlapping clips. Its film is a `film.html` of `<section>` tracks holding `<iframe>` pages, `<video>`, `<img>` and `<audio>` clips (`#t=in,out`, `at`, `speed`, `volume`), one shot per page, edited by hand in a local Studio; voice, music and images come from the user's own provider keys (`openfilm get`). Its renderer tags BT.709 and offers motion blur (sub-frames plus `tmix`), 4K and alpha. Its per-kind skills are short "what has to be true" lists, e.g. motion-graphics "nothing in it could be moved into another company's film" and screen-demo "nothing private in any frame".

**Decision**
Chosen: port the checks that fit a canvas engine into `render.mjs check` (two seeded shuffled passes compared by sha256, every 0.5 s plus the last frame; fonts; flat frames on a 24x24 downscale after 0.5 s; missing pictures and voice files; `score.wav` loudness via `ebur128`, warn off -14 LUFS by more than 1.5 or true peak above -1 dBTP; exit 1 on error), tag BT.709, and add the two review questions to the brief and capture steps.
- The determinism control was run both ways: an injected `Math.random()` in `draw` failed 11 of 41 frames; the unchanged film passed.
- Font check compares canvas text widths against monospace and serif fallbacks, because `document.fonts.check` answers true for a system family that isn't installed. Generic family names are skipped.

**Rejected**
- Switching to OpenFilm. Why not (superseded the same day by D-openfilm-default): two weeks old; the paid-keys point was wrong, since the trial ran on a free track and the `say` voice.
- Its cut-text check. Why not: it walks DOM text, and our text is drawn on a canvas (our engine already shrinks over-wide text).
- Motion blur and a hand editor. Why not: 30 fps without sub-frames was already chosen for UI motion; an editor is a product, not a skill.

**Consequences**
The flat-frame warning can fire on a sparse frame (a small logo on a plain page); it is a warning only. The starter story warns at 12 to 12.5 s, the gap between device exit and lockup.

**Status**: committed · **Reversible**: yes

### D-voice-over: optional, paid voice only by explicit VOICE_PROVIDER, `say` as a wiring draft [committed] · 2026-10-19

**Problem**
The user asked for voice-over as an optional feature. No TTS key exists on this machine.

**Decision**
Chosen: `voice: [{ at, text }]` in the story; `buildCues` emits `cues.voice` (`at`, `text`, `file` default `assets/voice/NN.wav`, `captionOut` = the `out` of the caption whose window holds `at`) only when lines exist, so voiceless cues are unchanged. `voice.mjs` uses macOS `say` unless `VOICE_PROVIDER=elevenlabs|openai` is set with its key (user decision 2026-10-19: a key alone never spends, and Claude warns before unreleased copy goes to the service); overrides `VOICE`, `VOICE_MODEL`, `VOICE_STYLE`; `VOICE_LINES=1,3` makes only those lines; files are remade only when a stamp (provider, voice, model, style, text) changes. It warns when a line runs into the next, outlasts its caption, or ends within 0.3 s of the film's end. The voice is made right after the story's first draft so captions are timed to it.
- Defaults: ElevenLabs voice `21m00Tcm4TlvDq8ikWAM` with `eleven_multilingual_v2`; OpenAI `gpt-4o-mini-tts`, voice `alloy`, `response_format: wav`. Both routes answered 401 without a key (a made-up route answered 404).

**Rejected**
- Subtitles from the voice. Why not: on-screen captions already carry the words, kept matching by hand.
- `say` as a timing reference. Why not: a real voice speaks at another pace; `say` proves the wiring and the duck only.

**Consequences**
`say` text starting with `-` needs `--` before it (fixed).

**Status**: committed · **Reversible**: yes

### D-openfilm-default: make films as OpenFilm projects, our engine as fallback [superseded 2026-10-21] · 2026-10-19

**Problem**
After 1.406.0 the user asked "but i thought alot the link i gave u can do?": the comparison had offered only things to copy. OpenFilm adds what ours lacks: a hand editor (Studio: retype and drag elements, trim clips on a timeline, named versions), any kind of shot (each shot is its own page, so 3D, WebGL, charts), real footage clips with trim and speed, exports (4K, motion blur, GIF, transparent, subtitles, Premiere/Final Cut/DaVinci timeline), ready film types (keynote, screen demo, lyric video and others), and media from the user's own keys. It is free (MIT, no account; only generated media is billed by the user's own service).

**Decision**
Chosen by the user: the skill keeps its brief, real-screens, true-number and review rules and makes each film an OpenFilm project the user edits in Studio; our engine stays as the fallback (offline, three aspect ratios from one timeline).
- Trial, verified: the Autorentic clip rebuilt as an OpenFilm project (on Syafiq's machine at `~/herd/openfilm-trial/autorentic`; 6 pages: hook, home, pay, paid, number, lockup, sharing `shared.css`/`shared.js` with the spring, masked reveal and camera; track 1 the pages, track 2 four voice clips, track 3 music). `npx -y openfilm@latest look` passes (12 frames drawn twice). Its check caught two real bugs on first run: swapped camera and tap arguments, and descenders clipped by the reveal masks (fixed with `padding: 0.2em 0; margin: -0.2em 0` on `.mask`). Studio opens at `127.0.0.1:4747` (Chromium browser; Brave works). Node 22.22 meets its 22.2 floor; the first run downloads a headless Chromium.
- Music in the trial: Mixkit "Motivating Mornings" (`https://assets.mixkit.co/music/33/33.mp3`, 96 s), cut from 9.2 s so its beat lands at 2.5 s, faded over the last 1.5 s, pre-ducked to 0.4 under the voice spans with an ffmpeg `volume` expression, loudnorm -16. Mixkit's licence wording sits in a page pop-up that neither curl nor WebFetch returns; it is unverified.

**Consequences**
Superseded on 2026-10-21 by the user ("Keep own engine, drop OpenFilm"), after the approval gates, local voice, word captions and depth backdrops were built into our engine (decisions/media-and-approvals.md). What a move would have cost, if it is ever reopened: timing lived in three places in the trial (`film.html` `at`, each page's duration, each `<audio at>`); pages hardcoded 1080x1920; no automatic dip under voice and the mix came out -20.2 LUFS; Studio caches media by file name; one OpenFilm project per aspect ratio.

**Status**: superseded · **Reversible**: yes

### D-hyperframes-trial: keep our engine after a HyperFrames trial, take its parallel render [committed] · 2026-10-22

**Problem**
HyperFrames (github.com/heygen-com/hyperframes, Apache-2.0, v0.8.185 on npm, HeyGen's own production renderer, read at commit 2ef60f3) has the same core as ours: a page seeked frame by frame in headless Chrome, frames piped to ffmpeg. Unlike OpenFilm it is mature, so the 2026-10-21 "keep own engine" call was re-tested on evidence. What it has around that core: a film is HTML with `data-start`/`data-duration` clips and a paused GSAP timeline on `window.__timelines`; a `check` (133 lint codes plus runtime, layout, contrast and reading-time checks); `snapshot --review` contact sheets; a Studio editor and desktop app; about 450 ready-made blocks and components; 14 WebGL transitions; parallel browser workers; MP4, WebM, ProRes 4444 with alpha, GIF, HLS, GPU encoders; footage frames pre-extracted by ffmpeg and swapped in; Lambda and Cloud Run rendering; Kokoro TTS and Whisper in its CLI; music from the HeyGen catalog (account) or local MusicGen. Its agent skill already runs our loop: three storylines first, check after each edit, contact-sheet review, render only after approval, "show real things from their source".

**Trial (verified)**
- The Autorentic 9:16 cut rebuilt at `~/herd/hyperframes-trial/autorentic` (Syafiq's machine) as one `index.html` of 207 lines, against our `story.js` of 69. It reuses our screens, Kokoro voice files, `words.json`, and a voice-free numpy bed (loudnorm -16); the bed is ducked to 0.35 under each line with a `data-automation` volume lane.
- `check`: 2 errors on first run (tap cursor moved with `left`/`top`, fixed with x/y), then it passed. It also caught a real defect, a caption hidden under the zoomed phone at 7.8 s (fixed with a page-coloured caption band above the device, as ours does), and a 1.03 s subtitle under its 1.4 s reading floor. 11 warnings remain because it wants one sub-composition file per scene.
- Render: 49 s wall for 20 s at 1080x1920 (4 workers, screenshot capture on macOS), against 177 s for our serial `render.mjs` on the same cut (ours also draws WebGL depth backdrops). Two renders were frame-identical (`framemd5`, 600 of 600). Output H.264 High, BT.709 tagged, AAC 195k; integrated -18.9 LUFS against our final -14.5.
- `render --resolution landscape` on the portrait composition stops with "does not match the aspect ratio of the composition", so 1:1 and 16:9 are separate compositions; ours makes all three from one story.
- Not ported: depth backdrops, the success tick, word-highlight captions, status-bar icons; camera keyframes approximated (the phone sits differently around 10 s).

**Decision**
Chosen by the user on 2026-10-23, after watching both clips ("seems like no change"): keep our engine and add parallel rendering. Ours makes three aspect ratios and the store presets from one 69-line story, where HyperFrames would need three compositions and new checks. Still to borrow if a film needs it: footage through frame extraction, and WebM/ProRes/GIF output.

**Rejected**
- Moving to HyperFrames. Why not: a viewer sees the same clip. Its gains are speed (now taken) and a hand editor, which the user did not choose.
- Its lint rules as a port. Why not: they check DOM and GSAP authoring; our film is drawn on a canvas.

**Consequences**
`render.mjs` `video` and `draft` now split frames across `WORKERS` pages of one Chromium. The default is half the cores, at most 4. Pages take interleaved frames and the writer feeds ffmpeg in order, with at most two frames per page waiting. Autorentic 9:16 went from 177 s to 87 s. Five full 4-page and 8-page renders matched the serial render frame for frame (`framemd5`); 8 pages were no faster than 4 (82 s). Peak memory was 881 MB.
- One early 4-page run differed: one page drew the depth backdrop in a different place (all 40 of its backdrop frames, PSNR down to 18 dB), and later runs never repeated it. The cause is unproven; the likeliest is that WebGL failed on that page and `film.html` fell back to the flat backdrop, whose only signal is a console warning, which extra pages did not report then. So two guards now stop the render: a warning raised by an extra page that the first page did not raise, and any page drawing differently from the first page at probe times every 2 s before capture starts. Both fired in 3 of 3 controls (an injected warning, and a backdrop strength changed on random pages). The probes also cover the last frame. A warning the first page also raises, at any time, does not count.
- A missing or dead ffmpeg now stops the render with "could not run ffmpeg". The first parallel version hung silently there, because every page returned and the writer waited for a frame that never came (checked both ways: the old code ran until a 60 s alarm). A bad `WORKERS` only stops `video` and `draft`.

**Status**: committed · **Reversible**: yes (`WORKERS=1` gives the serial path)

| Decision | Rationale |
|----------|-----------|
| Original music synthesized in numpy | Nothing to license; Claude can't hear it, so loudness, waveform timing and clipping are checked and the sound itself goes to a human ear |
| Richer motion lives in the engine as opt-in story fields, not in OpenFilm (2026-10-22, 1.407.5) | Syafiq called the CRP45 training clips "basic" and chose upgrading our engine over reopening OpenFilm. A research pass ranked the moves for training films: spotlight, zoom re-aim, smoothed cursor and springs help viewers follow; tilt and ambient only decorate, so tilt is limited to entry and exit. Every field defaults off and a story using none renders byte-identical (stills compared old vs new). A licensed track goes through `score.py --track` so the voice dip applies to it too |
| A missing picture draws a "missing" card instead of failing | Lets a story be blocked out before capture; the card is loud on a contact sheet and the renderer logs the 404 |
| Pictures whose shape differs from `shot` are cropped to fill, with a warning | Product photos arrive in mixed shapes; stretching distorted them silently |
| Text that would overflow shrinks to fit; text that fits is untouched | A longer hook ran off a vertical frame; the shrink only fires on overflow, so the Autorentic frames stayed byte-identical |
| `stat` count-up scene beside the `number` merge scene; no citable number means no number beat | The common promo figure ("99.9%", "3x faster") isn't a many-into-one fact |
| Side-layout camera zoom 60% for `browser` and `none`, 25% for `phone` | Desktop UI text in a widescreen frame was too small at a quarter of the zoom |
| News-style `explainer` scene as opt-in story fields (1.502.0, 1.503.0) | Explainer films need a headline over a diagram that builds as the voice speaks: kinds `icon`, `checklist`, `cards`, `bar`, `picture`, `dots`, `flow`, `stamp`, `share`, `quote`; `then` + `untilWord` swaps two diagrams on one screen; `typeSync` types each word on its spoken time or a 0.32 s beat, whichever comes first, since waiting for the voice alone left headlines blank 2 s or more. Older stories render byte-identical (checked frame by frame). Example: `templates/examples/einvoice-explainer.story.js`; fields in `references/explainer.md` |
| Captions or stickers over someone's existing footage are out of scope (1.504.0, 29/11/2026) | Every render is an opaque full frame. Found on the video-zikry vlog pack (Running Man style captions for a CapCut edit), where a separate engine was built: a transparent canvas read as PNG into ProRes 4444 (`prores_ks`, `yuva444p10le`), plus a flat `#00B140` green `.mp4` for CapCut, which has no alpha import, with every translucent layer (shadow, vignette, flash) drawn solid or skipped so the key leaves no halos. The skill says so before promising and builds from `references/overlay-on-footage.md` (1.505.4; a reference rather than a new skill, Syafiq 29/11/2026) |
| Centred text is the opt-in `align: 'center'`, set in the starter (1.511.0, 02/12/2026) | Syafiq saw films with text left or right ("some people are a bit OCD about that"). Side layouts left-aligned every line, the subtitle pill's left edge was pinned to the column so it slid as its width changed, photo rows and the 9:16 explainer sat left with nothing beside them, and the side hook was fitted past the phone. Chosen by Syafiq: captions centre in their column; opt-in only, so films already sent stay byte-identical (132 stills across three films compared every round). Netflix's subtitle guide centres all subtitles. `check` warns on a line more than 1% of W off its area. A TikTok explainer leaves it out (centred diagrams reach the button column) |
| Three.js for new films only, WebGL kept as fallback (1.511.0) | Chosen by Syafiq. three r187 is vendored unbundled (`skills/_shared/vendor/three/`; the npm package ships no minified build since r169, and fetching a bundler was refused), with one shared `device3d.js` that `film.html` and product-still's `still.html` both import. Each part (device, tilt, depth, logo) falls back on its own with a console warning; `render.mjs` launches with `--enable-unsafe-swiftshader` so a GPU-less machine still gets WebGL. Depth through Three is near-identical to the old path (about 89 dB PSNR), not exact |
| Title cards (`cards`) from launch-film research (1.511.0) | Frames read from Linear, Notion, Raycast and Arc films (02/12/2026): none sets words beside a phone; each cuts between a full-frame card of 2 to 8 centred words and a full-frame product close-up. Chosen by Syafiq over "document only" |
| OpenMontage: ideas only (02/12/2026) | github.com/OpenMontageInc/OpenMontage is AGPL-3.0, runs on Remotion or HyperFrames (HyperFrames already trialled and rejected, D-hyperframes-trial), defaults to AI-generated footage and has no thumbnail tool. Chosen by Syafiq: borrow ideas, copy no code. Its after-render checklist added pix_fmt, BT.709 tag, four sampled frames and subtitle checks to `verify` |
| product-still lifts films (1.511.0) | A cover per shape (`film-cover.html`, `references/deliver.md#cover`), a 3D device hero (`device3d` key, degrees, where film keys take radians), `series.mjs` `layout: 'centre'` (16:9 titles centre on x 422, so the film takes `subtitles: { x: 0.22 }`), and store screenshot sizes in `store-presets.md#store-screenshots` for both skills |
| TikTok-safe centring, launch starter, one-command cover (1.513.0, 02/12/2026) | Chosen by Syafiq from the 1.511.0 judges' headroom. `safeZone: 'tiktok'` (9:16 with `align: 'center'`) moves the centre line to x 450 inside x 120 to 780 for the explainer, hook, photo rows (lifted to 0.58 H), subtitles, cards (fit 0.9 of the span) and lockup (0.94); a screen may still enter the button column. `templates/launch.story.js` (18 s: card, full-frame `photos` push, card, push, card, lockup) runs on `templates/placeholder/` (two screens and a margin-padded logo) and leaves `safeZone` off, since x 450 would read off-centre on Reels and Shorts. `scripts/cover.mjs` runs in place from the clip folder, reads hook or `cover.words`, colours, fonts, logo (optional) and the first screen or photo, and renders through product-still's `film-cover.html` and `render.cjs` at 2x. Covers use a soft floor wash and a dark phone bezel, picked by Syafiq over the large blurred glow and the pale accent ring ("the flow surrounding the phone seems unnatural"). Score loop 15, 17, 17, 19 with fresh judges: stop rule (two in a row at 18+) not met at the 4-round cap |
| Card sizes asked per film; solid app icons masked (1.514.0, 02/12/2026) | Chosen by Syafiq. Cards: each still fits its own line by default, since sharing one size also shrinks the hook. Whether to match them "depends on the film", so `board` prints an **Ask** line, and `check` warns, when a card renders 15% or more smaller than another of the same `size`. The film's user then picks shorter copy or `cardSize: 'shared'`: one shrink for all cards, so a `size: 1.5` hook stays 1.5 times the rest. SKILL.md is untouched (already at its token budget), because its storyboard step pastes the board output. Icons: auto-detected. Apple's HIG ("provide square layers so the system can apply rounded corners") and Google Play's icon spec ("dynamically applies the rounded mask") both treat a full-square PNG as an unmasked icon. So a logo filled to the middle of all four edges is drawn at 0.72 of the logo box, with a 22.37% corner and a 0.28 gap. Neither source gives an icon-to-name ratio; about 2.7 times the cap height comes from the 2.5 to 3 times judgement in the research. Any other logo whose visible artwork (white counts as margin under `multiply`) reaches the name's space pushes the name down. `cover.mjs` passes square logos inline (a data URL, since a file:// page cannot read pixels) so `film-cover.html` can mask them, bottom-anchored in the slot. It now reads JPEG sizes too, which had let a JPG logo overlap the headline. Score loop, rubric of 10 criteria at 0 to 2 (default byte-identity, shared-mode correctness, storyboard ask, detection, end-screen look, cover parity, edge cases, docs, code quality, fit with the skill's flow): 17, 15, 17, 16 with fresh judges, stop rule not met at the 4-round cap. Ceiling 7.5 to 8. Its last asks were constants named in the cover and docs split into rows, both built, plus a probe-failure warning in `check`. Unbuilt: a white-bordered opaque square still draws hard-cornered, which the docs answer by asking for a transparent PNG. Regression: 21 stills (three stories, three sizes) and six covers byte-identical to HEAD |
| D-showcase: several screens at once, as cards (1.523.0 to 1.523.2, 05/12/2026) | From animos.app (source #18): showcase films use cards, not device frames, so a film can say "the whole app". Built three of its 70 templates' moves as one full-frame `showcase` beat: `grid` (cards pop in from 0.9 scale with a 0.05 s stagger, the set holds, the camera pushes into `focus` and pulls back), `flow` (cover flow, neighbours turned 40 degrees, `snappy` steps), `deck` (front card falls away on ease-in, next rises). A 5% drift over the beat keeps `check`'s still-frame rule quiet. Phone screens in a wide frame default to one or two rows. Validated: two or more files, 2 s or longer, `focus` an index, `ratio` positive. Rings, orbits, tunnel and isometric stacks were left out. Stories without it render byte-identical (measured against the 1.522.0 engine). Example: `templates/examples/showcase.story.js` |
| 30 fps, no motion-blur subframes | 20 s at 1080x1920 renders in about 1.5 minutes per format with parallel pages (3 serial, D-hyperframes-trial); the playbook's 60 fps with 4 subframes was not needed for UI motion |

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

### Capture (Flutter)
| Issue | Rule |
|-------|------|
| Every glyph renders as a box in goldens | Load each font with `FontLoader` before the first pump |
| Icon font missing | Family is `packages/<package>/<family>`, file in the pub cache |
| DEBUG ribbon in every capture | `WidgetsApp.debugAllowBannerOverride = false` |

---

## Last Session

- 10/12/2026 (1.578.18): the `announce` beat (D-illustrated-announcement), built from Syafiq's WhatsApp Events clip. Verified: launch starter stills and cues identical to HEAD (sha256), `check` clean at 1080x1080 and 1080x1920, emoji and unlisted-label and sourceless-count guards throw. Score loop against a frozen 10-criterion rubric, fresh sonnet judges: round 1 12 and 12, round 2 14 and 14 (composition, 9:16 size, an optional `labels` guard), fixes built each round; round 3 13 and 11, so the stop rule (two fresh judges at 18+) was NOT met. Built after round 3: required `labels`, `source` on counts, bigger 9:16 scale, tab icons, confetti moved off the counter. Open from the judges: no hero-type moment or photo in the starter, no per-aspect camera (the tab bar is small at 9:16 z 1), `labels` is self-declared so placeholders pass, `motionAt` ignores the announce camera (motion blur and the draft's motion test). 1.578.20 (from `/done`): the product reviewer found the style unreachable from an announcement request (description and step 1 now route it, storyboard `board` lists announce pieces) and the code reviewer found missing-text, camera, colour and sticker bugs (fixed, guards tested). A `uiux` pass after round 3 (user asked for more): tighter camera (z 1.3 on cards), avatars with faces, card thumbnails, a hero "Events" headline, a `tall` camera override, `motionAt` counts the announce camera; round 4 (two fresh judges) 14 and 12, so the loop ended at its four-round cap short of 18+. Their open asks: the "You" tab clipped in the opening close-up, a duplicate 0 and 0.8 s frame, the closing counter scene mostly empty field (and 9:16 dead bands above and below), a `source` that only has to be non-empty, the piece table missing `thumb`, `bars`, `highlight`, an "adapt for a new brand" recipe, no photo sample. Not run: a headless `/read-summary` session with Syafiq's own line, a full video render with music, a real brand film. Starter strings "Item one", "Item two" and "Product name" are placeholders.

- 05/12/2026 (1.523.0 to 1.523.2): the `showcase` beat (D-showcase), first used on a 9:16 GB Mart film of nine shopper screens. Score loop 18/20 from a fresh judge; `/done` code review then fixed a top-left crop on mixed-size captures and a short-beat zoom collision, and motion review moved the grid entrance off scale 0.
- 02/12/2026 (1.511.0): centred text, Three.js scenes, title cards, product-still covers and 3D heroes (decisions table above). Score loop out of 20 with a fresh judge each round, stop rule two fresh judges in a row at 18+ (Syafiq): 14, 19, 19; ceiling 7 to 8 of 10. Reviews: code-reviewer found 9:16 `wide` explainer builds pushed right under `align` (fixed with `buildStart`), product-reviewer found the series centre line and the cover render steps missing, motion review moved the demo's device turn out of the beats. A headless `/read-summary` run with Syafiq's own line reached motion-clip and loaded the new SKILL.md. Those three judges' asks were built the same day as 1.513.0 (decisions table).
- 29/11/2026, later (1.509.0, from `/unblock`): `verify` under `PRESET=app-store` checks the muxed file against Apple's app preview rules (read on developer.apple.com/help/app-store-connect/reference/app-preview-specifications 29/11/2026: at most 500 MB, 15 to 30 s with 0.15 s slack for AAC priming, at most 30 fps, H.264, an accepted size, AAC stereo at 44.1 or 48 kHz, 256 kbps asked, under 200 only warns), and a store-sized file verified without the preset warns that it was not store-checked. Google Play takes only a YouTube URL ("by entering a YouTube URL in the "preview video" field", support.google.com/googleplay/android-developer/answer/9866151), so its preset has no file rules. `SAFE_ZONE` margins in percent replace a platform preset at any shape (4:5 included; both set stops). `STORY=<file>` stills go to `out/stills/<path with / as ->/`, except `story.js`. A generated bad file (10 s, 60 fps, mono, 22 kHz) failed all four rules; a good one passed.
- 29/11/2026: a `/done` pass over 1.503.0 to 1.505.2. Motion review approved the explainer motion (stamp, share count-up, quote sweep, travelling dot, mascot hop). The review found the build sounds ran up to 0.5 s early under `typeSync` (fixed, 1.505.3) and the footage-overlay route was one sentence with nothing behind it (`references/overlay-on-footage.md`, 1.505.4, chosen by Syafiq over a new skill). Stamp count-ups got `prefix`/`suffix`; the explainer helper tidy-up was checked against 41 stills and the cue JSON of the e-invoice example (subtitles removed, fonts from the Autorentic clip folder), all byte-identical.
- Earlier sessions (the 06/11 SKILL.md refresh into work order, HyperFrames trial and parallel render, research round two, the Autorentic re-cut) are recorded in Key Technical Decisions and decisions/media-and-approvals.md#research-round-two.

---

## Next Steps {#next-steps}

### Blocking release to colleagues
- [x] Shipped the 2026-10-21 upgrades as 1.406.17 (`0da7044` on origin/master; installed copy reports 1.406.17); changelog tells colleagues to run `setup-local.sh <parts>`
- [ ] 🔴 Trigger test in a session started after the upgrades ship ("make a launch clip for X" without the skill name)

### Next build
- [ ] 🟡 Illustrated announcement gaps from round 4 (14 and 12 of 20): the 9:16 frame leaves empty bands above and below (a vertical stack layout), no photo sample in the starter, `labels` is self-declared so a placeholder listed there passes. Built in 1.578.21 from the `/done` motion and simplify reviews: confetti burst and fall, `drift`, per-key `snap`, ease-out exits, shared drawing helpers; not re-judged
- [ ] 🟡 Not run for 1.578.18: a headless `/read-summary` session with Syafiq's own line, a full video render with music of the announcement starter, a real brand film
- [ ] 🟡 `references/overlay-on-footage.md` (1.505.4) is a recipe, not a script: the next overlay job writes its own renderer from it. If a second job comes, lift the video-zikry engine into `skills/motion-clip/scripts/` as a tested script
- [ ] 🟡 Read the Neuron cost of one Klein 4B still in the Cloudflare dashboard (first `image.mjs` run worked 2026-10-21)
- [ ] 🟡 Read Mixkit's music licence in a browser before any Mixkit track goes into a published film
- [ ] 🟡 Data-driven batch mode (one story template, one record per clip), from the GitHub Unwrapped and Spotify Wrapped cases
- [ ] 🟡 Flash check (WCAG 2.3.1, three flashes a second): ranked fifth and not chosen; needs a pass over every frame, not every 0.5 s
- [ ] 🟡 Ask Apple's rule before the first App Store upload: 2.3.4 allows "video screen captures of the app itself", and the engine animates stills inside a device frame; nothing on Apple's pages settles whether that passes
- [ ] 🟡 Voice pace mixes sources: when some lines have word timings and others don't, the untimed lines go unmeasured

### Deferred / accepted
- [ ] 🟡 First real ElevenLabs or OpenAI voice run: request shapes and default voice id unconfirmed until then
- [ ] 🟡 `setup-local.sh` on Linux: the CPU torch and faster-whisper branches have never run
- [ ] 🟡 The final music mux (SKILL.md §5) uses `-shortest` with `-c:v copy`, so a `score.wav` shorter than the clip would cut it; safe while loudnorm keeps the score at film length
- [ ] 🟡 A brief skeleton beside the starter story: the Autorentic `docs/brief.md` is the working example until then
- [ ] 🟡 A first real `browser` or `none` film: both modes are tested on screenshots only, never shipped as a clip
- [ ] 🟡 Scrolling through a long page: not built; the skill says to push between viewport captures at different scroll offsets
- [ ] 🟡 Unrun live: a `STORY=<file>` stills render into `out/stills/<name>/` and a `SAFE_ZONE` check on a real 4:5 film (1.509.0; `verify`'s App Store rules were tested on generated videos, these two need Playwright and a film)
