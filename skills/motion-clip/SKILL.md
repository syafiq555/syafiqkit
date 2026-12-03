---
name: motion-clip
description: >
  Make or re-record a promo or explainer film from real screens, as MP4s with music or voiceover. Use whenever someone wants a film, even if they never say "video". Phrases: "make a launch clip", "promo video", "improve the video", "re-record the clip", "add music". Not for editing footage or test runs (setup-playwright).
---

# Motion clip

A clip is a program, not a recording: one function draws the exact frame for any time `t`, a headless browser photographs each frame, and ffmpeg joins them. Render any single moment, look at it, fix it, re-render.

The engine needs only pictures and a story. Three frames cover most films:

| Frame | For | Pictures |
|---|---|---|
| `phone` | iOS, Android, mobile web | Screens at 1170x2532 (390x844 at 3x) |
| `browser` | Web apps, SaaS, websites | Screens at 2880x1800 (1440x900 at 2x) |
| `none` | Physical products, places, brand imagery, slides | Photos or images; each is cropped to fill the story's `shot` size |

A personal film (anniversary, birthday, family) is `none` with full-frame `photos`: 📖 `references/premium-motion.md#photo-film` before writing the story. A film with no pictures (a logo animation, a type-only teaser) leaves out `screens` and runs on the hook, a stat and the lockup.

What it does not do: character animation, scrolling a long page (capture viewport shots at several offsets and push between them), long-form teaching videos, or editing footage someone already shot. Captions, stickers or titles meant to sit on another video are not this output (every render is an opaque full frame): say so before promising a `motion-clip` result, then 📖 `references/overlay-on-footage.md` (separate renderer, ProRes and green-screen deliverables). An app not yet built is filmed from the team's design exports, labelled as a preview in the brief, never from UI Claude draws. Name the missing part rather than improvising.

## 0. Check the tools

Confirm `node -v`, `ffmpeg -version`, `python3 -c "import numpy"`, and a folder where `playwright` resolves with Chromium. If none, run `npm i playwright && npx playwright install chromium` in a scratch folder (downloads Chromium), then point `PLAYWRIGHT_DIR` at it.

A voice-over, spoken captions or a depth background need the local tools, installed for only the parts the brief names: 📖 `references/voice-captions-backgrounds.md#local-tools` (install and disk cost; the setup prints the Python path, `PY` below).

## 1. Brief before pixels

A request to refresh, re-record or improve an existing clip starts here too, not with a patch to its capture script: what the viewer should take away, sound (silent, music, voice), length and devices go to the user in one `AskUserQuestion` before research, since each answer reshapes the story (01/12/2026: a refresh patched by hand was redone once the user asked for intent, research and design passes).

Make a clip folder outside any product repo with `docs/brief.md`: who is watching, the one idea to leave with, the feeling, visual rules (brand colours, fonts, what's banned, and any opening or closing card the user's own instructions require on files sent outside the team, which then go in the story table as beats rather than as options; a studio branding rule usually asks for both a credit on the first and last screens and an end card, so tick each part of it against the story before the board), a timed story table, and an "open" list. Twenty seconds is about five beats: a hook in a few large words, the product by 3 s, two or three real actions or images of what it does, one number, then logo and call to action.

Every claim on screen must be true. The number beat is the trap: a session wants a metric and invents one. Use a citable fact (a limit in the code, a figure on the product's site, a number someone gives you) and write its source in the brief. Never invent a metric: drop the number beat without one. A claim must stay true while the clip circulates: "coming soon" or a date forces a re-render once it passes. Write the call to action as it will read after launch ("on iOS and Android"); a dated line needs a stale-date note in the brief.

The five beats are a starting shape; followed blindly they make every film look the same. Ask whether the film could belong to another company with the logo swapped; a hook, caption or number that fits any product is filler, to be replaced with something only this product can say or show. Write the answer as one line in the brief. Who is watching sets the voice: a showcase speaks from its user's side, even when the client paid for it, and a family film keeps the owner's name off screen. Voice and local-language caption rules: 📖 `references/review-lenses.md#brand`.

**Research before the story.** An agent fetches a URL per claim on how strong teams make this kind of film; without web access, it uses examples it knows and says so. The brief notes what it borrowed. A room-presented film and a client walkthrough watched on a phone use full-frame `photos`, not a device beside captions: 📖 `references/premium-motion.md#room-presentation` and `#walkthrough` (capture widths).

**A store listing clip** follows its store's rules from the brief on, not a social clip's (📖 `references/store-presets.md`: the presets for `check`, `video` and `verify`, including the App Store 886x1920 render command; screenshot sizes in `#store-screenshots`).

## 2. Write the story

Copy `templates/film.html`, `templates/story.js` (or `launch.story.js` saved as `story.js`, with `placeholder/`), `scripts/render.mjs`, `scripts/score.py`, `../_shared/scripts/review-page.mjs` (and whichever of `voice.mjs`, `kokoro_tts.py`, `words.py`, `image.mjs`, `depth.py` the brief needs, plus for `three: true` `../_shared/vendor/three/three.module.js`, `three.core.js` and `../_shared/scripts/device3d.js`) into the clip folder, with `assets/` beside them. Copy pictures in (📖 `references/review-lenses.md#render-pitfalls`: the server serves only the clip folder).

`film.html` is the engine and is not edited per film. Everything about one film lives in `story.js`: frame, colours, fonts (a `file` per brand font, or none for a system font), logo, picture size, when each picture shows and how it enters (`via: 'push'` or `'fade'`), taps, camera, captions, number scene and lockup. `story.js` is a 15 s browser starter, `launch.story.js` an 18 s launch film (for TikTok add `safeZone: 'tiktok'`); `templates/examples/autorentic.story.js` is a finished 20-second phone film for timing and camera work. An uncaptured picture draws as a "missing" card, so the story can be blocked out first. Wrap a story built by code first (📖 `references/review-lenses.md#render-pitfalls`).

The engine already holds:

- **Time is the only input.** Every value comes from `t`; no timers, no state carried between frames, no unseeded random.
- **Springs, not easing curves.** Closed-form springs (`snappy`, `smooth`, `playful`) give weight.
- **A camera that pushes into the picture, one timeline in three layouts.** Zoom to the part the caption is about; 9:16, 1:1 and 16:9 are re-composed, not cropped (📖 `references/premium-motion.md#camera-size`: readable sizes, the 80% shrink warning).
- **Text on one centre line.** `align: 'center'` (set in the starter; keep it) centres captions, hook and subtitles on the space each owns, and `check` warns on any line off it (📖 `references/premium-motion.md#centring`). Composed stills need `series.mjs` `layout: 'centre'` to match.
A modelled 3D phone or laptop carrying the real screen, or a 3D logo: `three: true`, 📖 `references/premium-motion.md#three-d`. Full-frame word cards between close-ups, for 16:9 or when a phone beside captions looks plain: `cards`, `#title-cards`.

Number beat: `stat` and `number` scenes, 📖 `references/premium-motion.md#number-examples`. `backdrops` (slow push-in behind everything; `depth: true` needs `$PY depth.py <picture>`): 📖 `references/voice-captions-backgrounds.md#backdrops`. A news-style teaching film uses `explainer` instead of a device: 📖 `references/premium-motion.md#explainer` (its 9:16 safe-zone line before the first draft). When a device beside captions reads as basic, 📖 `references/premium-motion.md#which-move` before using any extra move; before/after effort counters and the logo blend are in `#counters` and `#logo-blend` there.

`screens`, `number`, `stat`, `success`, `taps`, `music`, `voice`, `subtitles`, `backdrops` and `lockup` are optional; a film without `lockup` ends with no logo, which the brief should mean on purpose. Chat bubbles, a calendar, a hook card, a wordmark end card, cuts and single subtitles are further keys: 📖 `references/premium-motion.md#story-options`.

**Frame 0 is the thumbnail.** Feeds show it before anyone presses play, so give the first hook line an `in` below 0 to be complete at t = 0 (why: 📖 `references/review-lenses.md#render-pitfalls`; `check` warns on a flat frame 0). A client's logo above the hook, a studio's credit and its end card are in 📖 `references/premium-motion.md#studio-credit`.

Run one stills render after copying to catch a missing logo, font or backdrop. Take the times from your own beats and clear `out/stills` between rounds or old frames mix into the sheet (📖 `references/review-lenses.md#render-pitfalls`: the `x` argument, `STORY=<path>`, watching while writing).

```
node render.mjs stills 1080 1920 x 1.4 4.5 8.5 12.5 16.6 19.9
```

Pass the still times literally: zsh does not split a `$TIMES` variable.

With a voice-over, make it right after the first story draft (steps in §4, Voice-over), and time captions and scenes to the spoken lines before the contact sheet (📖 `references/voice-captions-backgrounds.md#voice-timing`).

Block the story out before capturing, since each change after costs a full re-render: run `node render.mjs board 1080 1920` (every beat, caption, voice line and sourced number, timed), paste it whole into your reply and get the user's yes; an **Ask** line, or a `check` card warning later, is its own question, answered in the story.

## 3. Gather the real pictures

Collect the pictures into `assets/screens/<name>.png` (or give any path as a screen's `file`), with demo data, not a real customer's account.

- **Flutter app**: a throwaway widget test with goldens (📖 `references/capture-real-ui.md`: fonts, icon fonts and the DEBUG ribbon all pass silently). Simulator screenshots signed in as a team demo account also work.
- **Web app or website**: Playwright screenshots at the frame's viewport and `deviceScaleFactor` (table above), signed in via the suite's storageState and seeded demo user (`setup-playwright`). Fix an old build, dev overlays or fake-reading fixture names before shooting: 📖 `references/capture-web-ui.md` has the checks and how to record tap points from real buttons.
- **A screen recording** (a phone or desktop capture of the real flow): crop the device's status bar off before use, since it carries a recording pill and the real clock (📖 `references/capture-real-ui.md#screen-recording`).
- **Products, places, brands**: photos and logos from the brand kit, shop listing or the user. Ask for them rather than generating them.
- **Mood backgrounds** (a city at night) behind the hook or lockup, never the product, its UI or people shown as its customers: free stock or `node image.mjs` (📖 `references/voice-captions-backgrounds.md#images`, allowance and fallback). The image prompt goes to Cloudflare, so ask before sending unreleased product names. Depth motion: `$PY depth.py` on the picture now.

Capturing into the product repo: check `git status` first and remove only what you added afterwards (📖 `references/capture-web-ui.md`). Look at a sheet of every picture: fix fake-reading demo data (`INV-1`) at the source. Check the same sheet for private data (real emails and phone numbers, keys and tokens, notifications, other tabs and bookmarks) and hide it or reshoot; a video gets shared further than a screenshot. Read each picture against the film's own claim too: a real screen can carry the very thing the film says the viewer doesn't need, so crop it out (📖 `references/review-lenses.md#brand`).

## 4. Music and sound

`score.py` composes an original numpy bed (pad, bass, plucks, kick, hats) and places taps, whooshes and chimes on the story's cues (`window.cues`), so nothing needs licensing and retiming a scene moves its sound with it:

```
node render.mjs cues 1080 1920 cues.json
node voice.mjs cues.json        # only for a story with voice lines, see below
python3 score.py cues.json score_raw.wav
ffmpeg -i score_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -y score.wav
node render.mjs check 1080 1920
```

This `check` also measures `score.wav`'s loudness; a `score.wav` left from an earlier round is measured as if current, so regenerate it each time.

Run it with plain `python3`, not `python3 -I`: isolated mode drops the user site-packages where numpy lives. `music.mood` (`bright`, `calm` or `dark`) matches the brief's feeling (📖 `references/real-track.md#generated-bed`).
**A real track** gives a genuinely different sound. Check licence and Content ID before the user downloads it (📖 `references/real-track.md`, which also covers the drop cut and the README entry).

You cannot hear the result. Check what you can (the beat's start on the waveform, the loudness figure, no clipping) and say a human ear is still needed.

**Voice-over (only when the brief asks).** Story `voice` lines, `say` spellings and the provider rules: 📖 `references/voice-captions-backgrounds.md#voice-over`. Pass the same `VOICE_SPEED` on every run; one run without it silently re-records every line at speed 1. A paid voice runs only with `VOICE_PROVIDER` set, never from a key alone, and only after the user agrees to send the script there. With subtitles on, headline captions differ from the spoken words (📖 `references/voice-captions-backgrounds.md#subtitles`). `check` fails while a voice line has no file, and `score.py` stops on one.

## 5. Review and render

Start with the automatic check, once per size you will deliver:

```
node render.mjs check 1080 1920
```

It fails, with the times named, on any frame that depends on more than `t`, and on 2 s or more where nothing moves; its other warnings and the exit code are in 📖 `references/review-lenses.md#check-warnings`. A pass says the film is consistent, not good; the sheet judges that.

**A film for TikTok, Reels or Shorts is checked with that platform's preset** (`PRESET=tiktok`, `instagram-reels` or `youtube-shorts` on `check` and `review`; any other shape or margin, a 4:5 post included, takes `SAFE_ZONE="top:14%,bottom:35%"` instead), which fails text under the app's own caption, tabs or buttons, naming the line, time and band. Fix it in the story (on TikTok first `safeZone: 'tiktok'`, then `subtitles: { y }` or a caption's position), never by dropping the preset. The preset passes screens that run into the bottom band (a screen is a picture), so enlarging a screen there is allowed (a full-width screen's own text can still sit under the buttons on a tall phone: check a still with `../carousel-builder/scripts/in-app.py`), but the subtitle pill then lands on its text: end the screen above the pill slot or keep the pill on blank page, show one cue at a time, and keep each on screen at least 0.8 s. A ring goes round one line big enough to read (28 px cap or more on the 1080 frame) with a gap around it, never round a block whose labels are small. Several builders rendering on one machine take a render slot each (`mkdir /tmp/<project>-render-slot-1`, else `-2`, and `rmdir` only the slot they made, when the render ends).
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

The review page (`out/review_1080x1920.html`) is what the user or client sees, apart from your four lenses (📖 `references/review-lenses.md#check-warnings` contents; `#approval-gates` why).

Then render the videos (1.5 to 3 minutes each for 20 s; run them in the background, plugged in, each command prefixed with `caffeinate -dims` so neither the display nor the system idles mid-render):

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

Then run `node render.mjs verify 1080 1920 out/clip_9x16_music.mp4` on each muxed file (a store upload: with `PRESET=app-store` at its store size). It reads the finished video, not the story, so what fails and what warns is in 📖 `references/review-lenses.md#check-warnings`. It measures; a person still has to listen.

## 6. Deliver

Send the MP4s, the contact sheet and a cover per shape (`PLAYWRIGHT_DIR=<dir> node <skill>/scripts/cover.mjs`, 📖 `references/deliver.md#cover`), keep the silent versions beside the ones with music, and make a share copy of each one under 30 MB, since the file-send tool refuses anything over 30 MiB (📖 `references/deliver.md#share-copy` for the encode command). Then write a clip-folder README with the capture and render commands (with a voice: provider, voice and model, never the key). List what needs a person: the call to action, the music if the generated one isn't good enough, a listen to the voice, any generated background, and any demo names marketing wants changed.
