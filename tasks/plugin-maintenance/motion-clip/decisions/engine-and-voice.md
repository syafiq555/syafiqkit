<!--LLM-CONTEXT
Status: engine, music cues, voice-over and parallel-render decisions, shipped 2026-10-15 to 2026-12-05
Domain: plugin-maintenance / motion-clip (engine and story file, cues from the film, OpenFilm checks, voice-over, HyperFrames trial, one-line decisions table); not here: free media sources and approval gates -> decisions/media-and-approvals.md
Gotchas (critical):
  - film.html is the engine and is never edited per film; each film is a story.js
  - D-openfilm-default is superseded (2026-10-21): our engine is the only path
Related: `../current.md` (index), `media-and-approvals.md`
Last updated: 2026-12-24 (the showcase, centring, explainer and announcement score and review records moved in from the index)
-->

# motion-clip: engine, cues, voice and the decisions table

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
| Original music synthesized in numpy | Nothing to license; Claude can't hear it, so check loudness, waveform timing and clipping, and leave the sound itself to a human ear |
| Richer motion lives in the engine as opt-in story fields, not in OpenFilm (2026-10-22, 1.407.5) | Syafiq called the CRP45 training clips "basic" and chose upgrading our engine over reopening OpenFilm. A research pass ranked the moves for training films: spotlight, zoom re-aim, smoothed cursor and springs help viewers follow; tilt and ambient only decorate, so tilt is limited to entry and exit. Every field defaults off and a story using none renders byte-identical (stills compared old vs new). A licensed track goes through `score.py --track` so the voice dip applies to it too |
| A missing picture draws a "missing" card instead of failing | Lets a story be blocked out before capture; the card is loud on a contact sheet and the renderer logs the 404 |
| Pictures whose shape differs from `shot` are cropped to fill, with a warning | Product photos arrive in mixed shapes; stretching distorted them silently |
| Text that would overflow shrinks to fit; text that fits is untouched | A longer hook ran off a vertical frame; the shrink only fires on overflow, so the Autorentic frames stayed byte-identical |
| `stat` count-up scene beside the `number` merge scene; no citable number means no number beat | The common promo figure ("99.9%", "3x faster") isn't a many-into-one fact |
| Side-layout camera zoom 60% for `browser` and `none`, 25% for `phone` | Desktop UI text in a widescreen frame was too small at a quarter of the zoom |
| News-style `explainer` scene as opt-in story fields (1.502.0, 1.503.0) | Explainer films need a headline over a diagram that builds as the voice speaks: kinds `icon`, `checklist`, `cards`, `bar`, `picture`, `dots`, `flow`, `stamp`, `share`, `quote`; `then` + `untilWord` swaps two diagrams on one screen; `typeSync` types each word on its spoken time or a 0.32 s beat, whichever comes first, since waiting for the voice alone left headlines blank 2 s or more. Older stories render byte-identical (checked frame by frame). Example: `templates/examples/einvoice-explainer.story.js`; fields in `references/explainer.md`. Motion review (29/11/2026) approved the stamp, share count-up, quote sweep, travelling dot and mascot hop; stamp count-ups take `prefix` and `suffix`; the helper tidy-up was checked against 41 stills and the e-invoice cue JSON, all byte-identical; the build sounds had run up to 0.5 s early under `typeSync` (fixed, 1.505.3) |
| Captions or stickers over someone's existing footage are out of scope (1.504.0, 29/11/2026) | Every render is an opaque full frame. Found on the video-zikry vlog pack (Running Man style captions for a CapCut edit), where a separate engine was built: a transparent canvas read as PNG into ProRes 4444 (`prores_ks`, `yuva444p10le`), plus a flat `#00B140` green `.mp4` for CapCut, which has no alpha import, with every translucent layer (shadow, vignette, flash) drawn solid or skipped so the key leaves no halos. The skill says so before promising and builds from `references/overlay-on-footage.md` (1.505.4; a reference rather than a new skill, Syafiq 29/11/2026) |
| Centred text is the opt-in `align: 'center'`, set in the starter (1.511.0, 02/12/2026) | Syafiq saw films with text left or right ("some people are a bit OCD about that"). Side layouts left-aligned every line, the subtitle pill's left edge was pinned to the column so it slid as its width changed, photo rows and the 9:16 explainer sat left with nothing beside them, and the side hook was fitted past the phone. Chosen by Syafiq: captions centre in their column; opt-in only, so films already sent stay byte-identical (132 stills across three films compared every round). Netflix's subtitle guide centres all subtitles. `check` warns on a line more than 1% of W off its area. A TikTok explainer leaves it out (centred diagrams reach the button column). Score loop out of 20, a fresh judge each round, stop rule two fresh judges in a row at 18+ (Syafiq): 14, 19, 19; ceiling 7 to 8 of 10. The code review found 9:16 `wide` explainer builds pushed right under `align` (fixed with `buildStart`); the product review found the series centre line and the cover render steps missing; the motion review moved the demo's device turn out of the beats. A headless `/read-summary` run with Syafiq's own line reached motion-clip and loaded the new SKILL.md. The three judges' asks were built the same day as 1.513.0 (below). These score, review and headless-run records cover all of 1.511.0 (centred text, Three.js scenes, title cards, covers) |
| Three.js for new films only, WebGL kept as fallback (1.511.0) | Chosen by Syafiq. three r187 is vendored unbundled (`skills/_shared/vendor/three/`; the npm package ships no minified build since r169, and fetching a bundler was refused), with one shared `device3d.js` that `film.html` and product-still's `still.html` both import. Each part (device, tilt, depth, logo) falls back on its own with a console warning; `render.mjs` launches with `--enable-unsafe-swiftshader` so a GPU-less machine still gets WebGL. Depth through Three is near-identical to the old path (about 89 dB PSNR), not exact |
| Title cards (`cards`) from launch-film research (1.511.0) | Frames read from Linear, Notion, Raycast and Arc films (02/12/2026): none sets words beside a phone; each cuts between a full-frame card of 2 to 8 centred words and a full-frame product close-up. Chosen by Syafiq over "document only" |
| OpenMontage: ideas only (02/12/2026) | github.com/OpenMontageInc/OpenMontage is AGPL-3.0, runs on Remotion or HyperFrames (HyperFrames already trialled and rejected, D-hyperframes-trial), defaults to AI-generated footage and has no thumbnail tool. Chosen by Syafiq: borrow ideas, copy no code. Its after-render checklist added pix_fmt, BT.709 tag, four sampled frames and subtitle checks to `verify` |
| product-still lifts films (1.511.0) | A cover per shape (`film-cover.html`, `references/deliver.md#cover`), a 3D device hero (`device3d` key, degrees, where film keys take radians), `series.mjs` `layout: 'centre'` (16:9 titles centre on x 422, so the film takes `subtitles: { x: 0.22 }`), and store screenshot sizes in `store-presets.md#store-screenshots` for both skills |
| TikTok-safe centring, launch starter, one-command cover (1.513.0, 02/12/2026) | Chosen by Syafiq from the 1.511.0 judges' headroom. `safeZone: 'tiktok'` (9:16 with `align: 'center'`) moves the centre line to x 450 inside x 120 to 780 for the explainer, hook, photo rows (lifted to 0.58 H), subtitles, cards (fit 0.9 of the span) and lockup (0.94); a screen may still enter the button column. `templates/launch.story.js` (18 s: card, full-frame `photos` push, card, push, card, lockup) runs on `templates/placeholder/` (two screens and a margin-padded logo) and leaves `safeZone` off, since x 450 would read off-centre on Reels and Shorts. `scripts/cover.mjs` runs in place from the clip folder, reads hook or `cover.words`, colours, fonts, logo (optional) and the first screen or photo, and renders through product-still's `film-cover.html` and `render.cjs` at 2x. Covers use a soft floor wash and a dark phone bezel, picked by Syafiq over the large blurred glow and the pale accent ring ("the flow surrounding the phone seems unnatural"). Score loop 15, 17, 17, 19 with fresh judges: stop rule (two in a row at 18+) not met at the 4-round cap |
| Card sizes asked per film; solid app icons masked (1.514.0, 02/12/2026) | Chosen by Syafiq. Cards: each still fits its own line by default, since sharing one size also shrinks the hook. Whether to match them "depends on the film", so `board` prints an **Ask** line, and `check` warns, when a card renders 15% or more smaller than another of the same `size`. The film's user then picks shorter copy or `cardSize: 'shared'`: one shrink for all cards, so a `size: 1.5` hook stays 1.5 times the rest. SKILL.md is untouched (already at its token budget), because its storyboard step pastes the board output. Icons: auto-detected. Apple's HIG ("provide square layers so the system can apply rounded corners") and Google Play's icon spec ("dynamically applies the rounded mask") both treat a full-square PNG as an unmasked icon. So a logo filled to the middle of all four edges is drawn at 0.72 of the logo box, with a 22.37% corner and a 0.28 gap. Neither source gives an icon-to-name ratio; about 2.7 times the cap height comes from the 2.5 to 3 times judgement in the research. Any other logo whose visible artwork (white counts as margin under `multiply`) reaches the name's space pushes the name down. `cover.mjs` passes square logos inline (a data URL, since a file:// page cannot read pixels) so `film-cover.html` can mask them, bottom-anchored in the slot. It now reads JPEG sizes too, which had let a JPG logo overlap the headline. Score loop, rubric of 10 criteria at 0 to 2 (default byte-identity, shared-mode correctness, storyboard ask, detection, end-screen look, cover parity, edge cases, docs, code quality, fit with the skill's flow): 17, 15, 17, 16 with fresh judges, stop rule not met at the 4-round cap. Ceiling 7.5 to 8. Its last asks were constants named in the cover and docs split into rows, both built, plus a probe-failure warning in `check`. Unbuilt: a white-bordered opaque square still draws hard-cornered, which the docs answer by asking for a transparent PNG. Regression: 21 stills (three stories, three sizes) and six covers byte-identical to HEAD |
| D-showcase: several screens at once, as cards (1.523.0 to 1.523.2, 05/12/2026) | From animos.app (source #18): showcase films use cards, not device frames, so a film can say "the whole app". Built three of its 70 templates' moves as one full-frame `showcase` beat: `grid` (cards pop in from 0.9 scale with a 0.05 s stagger, the set holds, the camera pushes into `focus` and pulls back), `flow` (cover flow, neighbours turned 40 degrees, `snappy` steps), `deck` (front card falls away on ease-in, next rises). A 5% drift over the beat keeps `check`'s still-frame rule quiet. Phone screens in a wide frame default to one or two rows. Validated: two or more files, 2 s or longer, `focus` an index, `ratio` positive. Rings, orbits, tunnel and isometric stacks were left out. Stories without it render byte-identical (measured against the 1.522.0 engine). Example: `templates/examples/showcase.story.js`. Score loop 18/20 from a fresh judge; the `/done` code review then fixed a top-left crop on mixed-size captures and a short-beat zoom collision, and motion review moved the grid entrance off scale 0 (1.523.0 to 1.523.2, 05/12/2026) |
| 30 fps, no motion-blur subframes | 20 s at 1080x1920 renders in about 1.5 minutes per format with parallel pages (3 serial, D-hyperframes-trial); the playbook's 60 fps with 4 subframes was not needed for UI motion |
| D-travelling-world: one flying camera through stations, on the brand's approved look (1.578.70, 12/12/2026) | The user held our clips against a studio's launch reels (a creator's filmed-laptop reels, about 40 posts studied). Built the Autorentic tenant film as one page the camera travels through (stations, dives into numbers and buttons, a dark to bright flip, ring bursts, typed key-phrase chips, real track cut so its drop lands on a dive, 90 fps blended to 30). Four dead ends came first: 3D glass tiles, a navy identity sheet, a calm phone film, glass plus travel; each was called "patched together" or "too busy" or "too plain", and the cause was inventing a look when the team's phone-proof series look was already approved in the product repo (marketing task docs, 08/12/2026). So: brand look first, build in layers each approved, strength settled on a 7 s test. Score loop on frames, fresh judge each round: 14, 15, 16, 15 of 20 (cap of four rounds, target 18 not met, ceiling 6 to 7 of 10); open: phone text unreadable at phone size, a one-word "Paid." beat, series teal instead of the guide's navy. Not run: a listen to the mix, a headless `/read-summary` session with the user's own line. Team rule not met on purpose: logo in every visual (the user's call, 12/12/2026). Cut to fit the 5,000-token SKILL.md: two one-line asides (still times are literal; render slots), the first restored in `review-lenses.md#render-pitfalls`. |

## Records moved from the index Files (24/12/2026)

- SKILL.md budget: the 13/12/2026 three-pass refresh took SKILL.md from 4,998 to about 4,900 tokens; voice-over detail and the TikTok fix order now sit in references. The current measure is in the index's LLM-CONTEXT.
