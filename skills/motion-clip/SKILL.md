---
name: motion-clip
description: >
  Make or re-record a promo, launch, ad or explainer film (real screens or drawn UI) as MP4s with music or voiceover. Use whenever someone wants a film, even without "video", or holds ours against a studio's reel. Phrases: "make a launch clip", "announce a feature", "re-record a clip", "add music". Not footage editing or test runs (setup-playwright).
---

# Motion clip

**Step 0, before any tool call: write one text line, `Goal: for [who watches], so they [feel or do]: [the film]`.** Next, if others have a say, search recorded calls, write `Calls:` (📖 `../_shared/references/recorded-calls.md`).

A clip is a program, not a recording: one function draws the exact frame at time `t`, a headless browser photographs each frame, and ffmpeg joins them. Render one moment, look, fix, re-render.

Three frames cover most films; the engine needs only pictures and a story:

| Frame | For | Pictures |
|---|---|---|
| `phone` | iOS, Android, mobile web | Screens at 1170x2532 (390x844 at 3x) |
| `browser` | Web apps, SaaS, websites | Screens at 2880x1800 (1440x900 at 2x) |
| `none` | Physical products, places, brand imagery, slides | Photos or images; each is cropped to fill the story's `shot` size |

A page seen *moving* (scroll, a tap, scroll-linked motion), or design options a client picks from, is recorded frame by frame: 📖 `references/website-scroll.md` before the brief.

Not for long teaching videos or editing shot footage. Manoeuvres, animated stills and AI clips cut to a voice: 📖 `references/exact-motion-restyle.md`. Films drawn wholly from AI prompts: `ai-animation`. Overlays for another video (captions, stickers, titles) are not this output, since every render is an opaque full frame: say so first, then 📖 `references/overlay-on-footage.md`. An app not yet built is filmed from the team's design exports, labelled as a preview in the brief, never from UI Claude draws; the exception is a casual announcement from drawn pieces (step 1). Name the missing part rather than improvising.

## 0. Check the tools

Confirm `node -v`, `ffmpeg -version`, `python3 -c "import numpy"`, and a folder where `playwright` resolves with Chromium. If none, run `npm i playwright && npx playwright install chromium` in a scratch folder, then point `PLAYWRIGHT_DIR` at it.

A voice-over, spoken captions or a depth background also need local tools, only for the parts the brief names: 📖 `references/voice-captions-backgrounds.md#local-tools` (the setup prints the Python path, `PY` below).

## 1. Brief before pixels

**Vague ask or clip refresh (not a script patch): one `AskUserQuestion`, three rough style-frame directions, sound, length, devices** (📖 `../_shared/references/design-intake.md`).

A personal film (anniversary, birthday, family) is `none` with full-frame `photos`: 📖 `references/premium-motion.md#photo-film` before writing the story. A film with no pictures (a logo animation, a type-only teaser) leaves out `screens` and runs on the hook, a stat and the lockup. **A feature announcement or what's-new clip in a casual register asks "real screens or drawn pieces?" in the same `AskUserQuestion`; drawn pieces means 📖 `references/illustrated-announcement.md` and no step 3 captures.**
Make a clip folder outside any product repo with `docs/brief.md`: who is watching, the one idea to leave with, the feeling, visual rules (brand colours, fonts, what's banned, and any opening or closing card the user's own instructions require on files sent outside the team, which then go in the story table as beats rather than as options; studio credit and end card: 📖 `references/premium-motion.md#studio-credit`), a timed story table, and an "open" list. Twenty seconds usually fits about five beats: a hook in a few large words, the product by 3 s, two or three real actions or images of what it does, one number, then logo and call to action, built from the film's own picture (📖 `references/premium-motion.md#ending`).

Every claim on screen must be true. Sessions invent metrics in the number beat, so never invent one: use a citable fact (a limit in the code, a figure on the product's site, a number someone gives you), write its source in the brief, and drop the number beat without one. A claim must stay true while the clip circulates: "coming soon" or a date forces a re-render once it passes. Write the call to action as it will read after launch ("on iOS and Android"); a dated line needs a stale-date note in the brief.

The five beats are a starting shape; followed blindly they make every film look the same. Ask whether the film could belong to another company with the logo swapped; a hook, caption or number that fits any product is filler, to be replaced with something only this product can say or show. Write the answer as one line in the brief. Who is watching sets the voice: a showcase speaks from its user's side, even when the client paid for it, and a family film keeps the owner's name off screen. Voice and local-language caption rules: 📖 `references/review-lenses.md#brand`.

**Research before the story.** First `grep -iwE 'motion-technique|film|video|promo|launch|explainer' ~/.claude/knowledge/INDEX.md` (the user's `learn-feed` notes, if any), open up to 5 that fit (`sources/<creator>/<id>.md`), and name in the brief and your reply what you borrowed, as seen in that creator's reel. Then an agent fetches a URL per claim on how strong teams make this kind of film; without web access, it uses examples it knows and says so. An earlier film for the same client is evidence of what worked, not the structure to reuse. Starting points, lit 3D objects, batch variation: 📖 `references/brief-research.md#research`, `#three-d-objects`, `#series`. Shapes: `#shapes`. **A film teaching a physical skill researches where learners get stuck first:** `#teaching-film`.

**A film to make strangers want a product, or one held against a studio's reel, is the travelling world** (a how-to or small announcement stays on the slower styles; 📖 `references/travelling-world.md`): reuse the brand's approved video look from its repo first (`#brand-look`), then build in layers, each approved before the next. Score from frames: 📖 `references/film-judging.md`. **Tell: a launch or ad film's `story.js` is the phone-and-captions starter on `film.html`.**

A news-style teaching film uses `explainer` instead of a device: 📖 `references/explainer.md` (its 9:16 safe-zone line before the first draft). One idea in 3 to 5 numbered steps, drawn live on a hand-drawn board that pulls back to the whole list, is the whiteboard style: 📖 `references/whiteboard.md` (when to use it, the look, the data, `templates/whiteboard/`). An explainer where a bubble makes each claim and a real screen in a phone proves it is the phone proof style: 📖 `references/phone-proof.md`. One answer proved by a card or two on a light gradient, no phone (a row that lifts out of one card and lands in the next): 📖 `references/cards.md`.

**A store listing clip** follows its store's rules from the brief on, not a social clip's (📖 `references/store-presets.md`: the presets for `check`, `video` and `verify`, including the App Store 886x1920 render command; screenshot sizes in `#store-screenshots`).

## 2. Write the story

Copy the engine, scripts and helpers into the clip folder, with `assets/` beside them (the file list and the example film: 📖 `references/story-starters.md#starters`). Copy pictures in (📖 `references/review-lenses.md#render-pitfalls`: the server serves only the clip folder).

`film.html` is the engine and is not edited per film. Everything about one film lives in `story.js`: frame, colours, fonts (a `file` per brand font, or none for a system font), logo, picture size, when each picture shows and how it enters (`via: 'push'` or `'fade'`), taps, camera, captions, number scene, lockup and `showcase` (several screens at once). Each delivered film keeps its own engine copy, and an old engine ignores a newer key without an error: give an older film a newer key by porting that one feature into its `film.html`, never by copying the newer template over it (📖 `references/review-lenses.md#render-pitfalls`, "Engine copies"). Wrap a story built by code first (📖 `references/review-lenses.md#render-pitfalls`).

Every value comes from `t`, so nothing may depend on timers or state between frames (`check` fails it, 📖 `references/review-lenses.md#check-warnings`). Centred text stays `align: 'center'`. Engine features (springs, one camera timeline, 3D devices, title cards): 📖 `references/story-starters.md#engine`; readable camera sizes, centring, 3D fields, title cards: 📖 `references/premium-motion.md#camera-size`, `#centring`, `#three-d`, `#title-cards`. A 3D object enters with one smooth move, then holds on a slow push-in (📖 `references/brief-research.md#three-d-objects`).

Number beat: `stat` and `number` scenes, 📖 `references/premium-motion.md#number-examples`. `backdrops` (slow push-in behind everything; `depth: true` needs `$PY depth.py <picture>`): 📖 `references/voice-captions-backgrounds.md#backdrops`. When a device beside captions reads as basic, 📖 `references/premium-motion.md#which-move` before using any extra move; before/after effort counters and the logo blend are in `#counters` and `#logo-blend` there.

`screens`, `number`, `stat`, `success`, `taps`, `music`, `voice`, `subtitles`, `backdrops` and `lockup` are optional; a film without `lockup` ends with no logo, which the brief should mean on purpose. Further keys (bubbles, calendars, cuts, hook panels, the wordmark end card): 📖 `references/premium-motion.md#story-options`. Launch switch, "Now live" pill, logo cloud, 3D orbit: 📖 `references/premium-motion.md#launch-cards`, `#showcase`.

**Frame 0 is the thumbnail.** Give the first hook line an `in` below 0 so it is complete at t = 0 (why: 📖 `references/review-lenses.md#render-pitfalls`; `check` warns on a flat frame 0). A client's logo above the hook, a studio's credit and its end card: 📖 `references/premium-motion.md#studio-credit`.

An uncaptured picture draws as a "missing" card, so the story can be blocked out first. One stills render after copying catches a missing logo, font or backdrop; clear `out/stills` between rounds (📖 `references/review-lenses.md#render-pitfalls`: the `x` argument, `STORY=<path>`, literal still times). Parallel builders take a render slot (`references/review-lenses.md#render-pitfalls`).

```
node render.mjs stills 1080 1920 x 1.4 4.5 8.5 12.5 16.6 19.9
```

**Voice-over (only when the brief asks).** Before installing tools or running any voice command, read `references/voice-captions-backgrounds.md` (§ local-tools, § voice-over, § voice, § voice-timing). Make the lines right after the first story draft, then time captions and scenes to the spoken lines before the contact sheet. Pass the same `VOICE_PROVIDER` and `VOICE*` settings on every run (a run without the same `VOICE_PROVIDER` overwrites paid lines with the free voice). A paid voice runs only with `VOICE_PROVIDER` set, never from a key alone, and only after the user agrees to send the script to that service. Subtitles are off unless the brief asks; when on, headline captions differ from the spoken words (📖 `references/voice-captions-backgrounds.md#subtitles`).

Block the story out before capturing, since each change after costs a full re-render: run `node render.mjs board 1080 1920` (every beat, caption, voice line and sourced number, timed), paste it whole into your reply and get the user's yes; an **Ask** line, or a `check` card warning later, is its own question, answered in the story.

## 3. Gather the real pictures

Collect the pictures into `assets/screens/<name>.png` (or give any path as a screen's `file`), with demo data, not a real customer's account.

- **Flutter app**: a throwaway widget test with goldens (📖 `references/capture-real-ui.md`: fonts, icon fonts and the DEBUG ribbon all pass silently). Simulator screenshots signed in as a team demo account also work.
- **Web app or website**: Playwright screenshots at the frame's viewport and `deviceScaleFactor` (table above), signed in via the suite's storageState and seeded demo user (`setup-playwright`). Fix an old build, dev overlays or fake-reading fixture names before shooting: 📖 `references/capture-web-ui.md` has the checks and how to record tap points from real buttons.
- **A screen recording** (a phone or desktop capture of the real flow): crop the device's status bar off before use, since it carries a recording pill and the real clock (📖 `references/capture-real-ui.md#screen-recording`).
- **Products, places, brands**: photos and logos from the brand kit, shop listing or the user. Ask for them rather than generating them.
- **Mood backgrounds** behind the hook or lockup, never the product, its UI or its customers: free stock or `node image.mjs` (📖 `references/voice-captions-backgrounds.md#images`). The prompt goes to Cloudflare: ask before sending unreleased product names.

Capturing into the product repo: check `git status` first and remove only what you added afterwards (📖 `references/capture-web-ui.md`). Look at a sheet of every picture and fix fake-reading demo data (`INV-1`) at the source. Check the same sheet for private data (real emails and phone numbers, keys and tokens, notifications, other tabs and bookmarks) and hide it or reshoot. Read each picture against the film's own claim too: a real screen can carry the very thing the film says the viewer doesn't need, so crop it out (📖 `references/review-lenses.md#brand`).

## 4. Music and sound

`score.py` composes an original numpy bed and places taps, whooshes and chimes on the story's cues (`window.cues`), so nothing needs licensing and retiming a scene moves its sound with it:

```
node render.mjs cues 1080 1920 cues.json
node voice.mjs cues.json        # voice lines only; §2's VOICE_SPEED and paid-voice rules on every run
python3 score.py cues.json score_raw.wav
ffmpeg -i score_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -y score.wav
node render.mjs check 1080 1920
```

This `check` also measures `score.wav`'s loudness; regenerate `score.wav` each time, since a leftover one is measured as current. A phone proof or cards film has its own `render.mjs` instead: its `check` takes no size and instead warns on a stale `score.wav` or a missing voice file, and loudness is `node render.mjs loudness <mp4>` on the muxed file (`cues cues.json` or `cues 1080 1920 cues.json` both work; 📖 `references/phone-proof.md#wire`).

Run it with plain `python3`, not `python3 -I`: isolated mode drops the user site-packages where numpy lives. `music.mood` matches the brief's feeling (📖 `references/real-track.md#generated-bed`: the three moods).

**A real track** gives a genuinely different sound. Check licence and Content ID before the user downloads it (📖 `references/real-track.md`, which also covers the drop cut and the README entry).

You cannot hear the result. Check what you can (the beat's start on the waveform, the loudness figure, no clipping) and say a human ear is still needed.

## 5. Review and render

Start with the automatic check, once per size you will deliver:

```
node render.mjs check 1080 1920
```

A pass says the film is consistent, not good; the sheet judges that (📖 `references/review-lenses.md#check-warnings` lists what fails and what warns). A phone proof or cards film (own `render.mjs`) adds `node render.mjs measure <settled times>`, which flags overlay text outside the safe zone or under 28 px cap, and `node render.mjs loudness <mp4>` on the muxed file (📖 `references/phone-proof.md#wire`).

**A film for TikTok, Reels or Shorts is checked with that platform's preset.** Fix a flagged line in the story, never by dropping the preset: without it (or `SAFE_ZONE`) `check` does not measure that platform's overlay zones (the `PRESET` names, the `SAFE_ZONE` alternative and the TikTok fix order: 📖 `references/review-lenses.md#check-failures`). "Fill the frame" means pictures and colour below y 1260, never text. Before placing or redrawing a screen, enlarging one into the bottom band or drawing a ring, 📖 `references/review-lenses.md#screens-and-rings`.

Then render one still per beat and tile them into a contact sheet (a run with `STORY=<file>` prints its own stills folder; glob that one):

```
ffmpeg -pattern_type glob -i 'out/stills/1080x1920_*.png' -vf "scale=270:-1,tile=6x2:padding=8" -frames:v 1 out/contact_9x16.png
```

One sheet per size (change `1080x1920` in the glob): frames of different shapes distort when tiled, and a clean vertical cut says nothing about the square one. Review the sheets four times, one lens per pass (parallel agents where you can): design, readability, pacing, brand (📖 `references/review-lenses.md` has each lens's questions). Merge, fix the worst three problems and re-render the sheet. A builder agent cannot spawn the lens agents, so its own look at the sheet is not this review: it reports the sheet paths, and the dispatching session runs the four lenses (with `impeccable` critique and `emil-review-animations` on the story; 📖 `references/review-lenses.md` intro). **Tell: you are about to show a film whose only review was the agent that made it.**

Once pictures, voice and a first `score.wav` exist (§4), send the draft and the review page together, and get a yes before the full renders.

```
node render.mjs draft 1080 1920                     # half size, with sound and a time stamp per frame
PRESET=tiktok node render.mjs review 1080 1920      # after check; same PRESET as check, or none
```

The review page (`out/review_1080x1920.html`; a run with `STORY=story_ms.js` writes `out/review_story_ms_1080x1920.html` and `out/draft_story_ms_1080x1920.mp4`, so language cuts never overwrite each other) is what the user or client sees, apart from your four lenses (📖 `references/review-lenses.md#review-page` for its contents; `#approval-gates` for why).

Then render the videos (1.5 to 3 minutes each for 20 s; run in the background, plugged in, each command prefixed with `caffeinate -dims` so the display and system stay awake):

| Format | Size | Command |
|---|---|---|
| Vertical (Reels, TikTok, Shorts) | 1080x1920 | `node render.mjs video 1080 1920 out/clip_9x16.mp4` |
| Square (feed) | 1080x1080 | `node render.mjs video 1080 1080 out/clip_1x1.mp4` |
| Widescreen (YouTube, decks, websites) | 1920x1080 | `node render.mjs video 1920 1080 out/clip_16x9.mp4` |

Length comes from the story's `duration`. Chain a mux after a render with `&&`, never `;` or a pipe into `tail`: either hides the failure and muxes a half-second file. A timeout is usually laptop sleep; check a background run with `ffprobe` and the motion strip (📖 `references/review-lenses.md#render-pitfalls`).

Mux the score into each finished video, using the `score.wav` from §4:

```
for f in 9x16 1x1 16x9; do ffmpeg -i out/clip_$f.mp4 -i score.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ac 2 -ar 48000 -shortest out/clip_${f}_music.mp4; done
```

Then run `node render.mjs verify 1080 1920 out/clip_9x16_music.mp4` on each muxed file (a store upload: with `PRESET=app-store` at its store size). What it fails and warns on is in 📖 `references/review-lenses.md#verify`.

## 6. Deliver

Send the MP4s, the contact sheet and a cover per shape (`PLAYWRIGHT_DIR=<dir> node <skill>/scripts/cover.mjs`, 📖 `references/deliver.md#cover`), keep the silent versions beside the ones with music, and make a share copy of each one under 30 MB (📖 `references/deliver.md#share-copy` for the encode command). Then write a clip-folder README with the capture and render commands (with a voice: provider, voice and model, never the key). List what needs a person: the call to action, the music if the generated one isn't good enough, a listen to the voice, any generated background, and any demo names marketing wants changed.
