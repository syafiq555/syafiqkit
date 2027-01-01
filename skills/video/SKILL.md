---
name: video
description: >
  Make or re-record a promo, ad or explainer film (real screens, drawn UI or AI animation), or price AI video. Use for any film, even without "video", or ours against a studio's reel. Phrases: "make a launch clip", "announce a feature", "re-record a clip", "add music", "full animation". For stills: stills. Test runs: setup-playwright.
---

# Video

**Step 0, before any tool call: write one text line, `Goal: for [who watches], so they [feel or do]: [the film]`**, since a few words often undersell what someone pictures. Next, if others have a say, search recorded calls, since what they already said is part of the goal, and write `Calls:` (📖 `../_shared/references/recorded-calls.md`).

## Which film {#which-film}

| The user wants | Route |
|---|---|
| A film of real screens, drawn UI, photos or type | The screen film, §0 to §6 below |
| A wholly AI-generated animated short ("full animation" like a reference, story explainer, cartoon series), which AI video tool, or what one video costs | 📖 `references/ai-film.md`, before the first tool call after step 0. Generations cost credits or money, so pictures are approved before any video credit |
| Manoeuvres that must move exactly, and animated stills or AI clips laid over them (a wholly AI-generated film takes the row above); a film cut to a voice, or a line or shot to change in one already finished (§ voice-patch) | 📖 `references/exact-motion-restyle.md` |
| A Blender shot that looks like a toy, or that the user asks to look real without AI (only on request: about half an hour to render 6 seconds) | 📖 `../stills/references/blender-3d.md#realistic-scene`, read before giving a plan or a time |
| Several clips compared side by side with name tags (a cheat sheet), or a top view of a camera's path under a clip | 📖 `references/grid-film.md` |
| Captions, stickers or titles over their own footage | Every render here is an opaque full frame: say so first, then 📖 `references/overlay-on-footage.md` |

Long teaching videos and editing shot footage are out of scope.

## The screen film

A clip is a program, not a recording: one function draws the frame at time `t`, a headless browser photographs each frame, and ffmpeg joins them.

Three frames cover most films; the engine needs only pictures and a story:

| Frame | For | Pictures |
|---|---|---|
| `phone` | iOS, Android, mobile web | Screens at 1170x2532 (390x844 at 3x) |
| `browser` | Web apps, SaaS, websites | Screens at 2880x1800 (1440x900 at 2x) |
| `none` | Physical products, places, brand imagery, slides | Photos or images; each is cropped to fill the story's `shot` size |

## 0. Check the tools

Ready means `node -v`, `ffmpeg -version` and `python3 -c "import numpy"` work, and `playwright` resolves with Chromium in some folder (if none, `npm i playwright && npx playwright install chromium` in a scratch folder, with `PLAYWRIGHT_DIR` pointed at it). A voice-over, spoken captions or a depth background add local tools: 📖 `references/voice-captions-backgrounds.md#local-tools` (the setup prints the Python path, `PY` below).

## 1. Brief before pixels

An unbuilt app's film is labelled a preview in this brief, with the missing part named (step 3).

A page seen *moving* (scroll, a tap, scroll-linked motion), or design options a client picks from, is recorded frame by frame: 📖 `references/website-scroll.md` before the brief.

A vague ask or clip refresh (not a script patch) gets one `AskUserQuestion` covering three rough style-frame directions, sound, length and devices (📖 `../_shared/references/design-intake.md`).

A personal film (anniversary, birthday, family) is `none` with full-frame `photos`: 📖 `references/premium-motion.md#photo-film` before writing the story. A film with no pictures (a logo animation, a type-only teaser) leaves out `screens` and runs on the hook, a stat and the lockup. A casual feature announcement or what's-new clip can be either, so that `AskUserQuestion` also asks "real screens or drawn pieces?"; drawn pieces means 📖 `references/illustrated-announcement.md` and no step 3 captures.

The brief is `docs/brief.md` in a clip folder outside any product repo, and it is done when it says who is watching, the one idea to leave with, the feeling, visual rules (brand colours, fonts, what's banned), a timed story table and an "open" list. An opening or closing card that the user's instructions require on files sent outside the team is a beat in that table, not an option (studio credit and end card: 📖 `references/premium-motion.md#studio-credit`).

Twenty seconds fits about five beats (a starting shape): a hook in a few large words, the product by 3 s, two or three real actions or images of what it does, one number, then logo and call to action, built from the film's own picture (📖 `references/premium-motion.md#ending`).

A film without `lockup` ends with no logo, so the brief says whether that is intended.

Every claim on screen is true. Sessions invent metrics in the number beat, so a number needs a citable source in the brief (a limit in the code, a figure on the product's site, a number someone gives you) and is dropped without one.

A claim that expires while the clip circulates ("coming soon", a date) forces a re-render, so a call to action reads as it will after launch ("on iOS and Android"), and a dated line gets a stale-date note in the brief.

The test of the story is whether the film could belong to another company with the logo swapped: a hook, caption or number that fits any product gives way to one only this product can say or show, and the brief records the answer in one line. A public post (TikTok, Reels, Shorts) has its own opening, topics, call-to-action rules and earlier posts' log, so read 📖 `../_shared/references/short-video.md` before the story. An ask for a loop, or a video viewers don't notice restarting, is not an ask for a repeating animation: read its `#loop` before planning.

Who is watching sets the voice: a showcase speaks from its user's side, even when the client paid for it, and a family film keeps the owner's name off screen. Voice and local-language caption rules: 📖 `references/review-lenses.md#brand`.

Research comes before the story, so its shape rests on films that exist: saved `learn` notes first, then strong teams' films, and what was borrowed is named in the brief and reply (📖 `references/brief-research.md`: `#research` before starting it, then `#shapes`, `#three-d-objects`, `#series`).

A film teaching a physical skill first researches where learners get stuck: `references/brief-research.md#teaching-film`.

A film to make strangers want a product, or one held against a studio's reel, is the travelling world (a how-to or small announcement stays on the slower styles; 📖 `references/travelling-world.md`): start from the brand's approved video look in its repo (`#brand-look`), then build in layers, each approved before the next, since a launch or ad film built from the phone-and-captions starter skipped this. Score from frames: 📖 `references/film-judging.md`.

Teaching and explainer films have three styles: news-style teaching (`explainer`, no device; 📖 `references/explainer.md`, its 9:16 safe zone before drafting), whiteboard (one idea in 3 to 5 numbered steps; 📖 `references/whiteboard.md`), or phone proof (a bubble claims, a real screen proves it; 📖 `references/phone-proof.md`; no phone: `references/cards.md`).

**A store listing clip** follows its store's rules from the brief on, not a social clip's (📖 `references/store-presets.md`: the presets for `check`, `video` and `verify`, including the App Store 886x1920 render command; screenshot sizes in `#store-screenshots`).

## 2. Write the story

Copy the engine, scripts, helpers, `assets/` and every picture into the clip folder, since the render server serves that folder alone (file list and example film: 📖 `references/story-starters.md#starters`; paths: 📖 `references/review-lenses.md#render-pitfalls`).

Everything about one film lives in `story.js`, key by key (📖 `references/story-starters.md#keys`), so leave the engine `film.html` unedited. Each film keeps its own engine copy, and an old one silently ignores a newer key, so port the feature in (📖 `references/review-lenses.md#render-pitfalls`, "Engine copies"; a story built by code is wrapped first, same section). Its `render.mjs`, unlike its `film.html`, is safe to replace with `scripts/render.mjs` (a `film.html` film only).

`check` fails timers or state between frames (📖 `references/review-lenses.md#check-warnings`), so draw every value from `t`. The starter's `align: 'center'` stays, since side layouts go left-aligned without it. Engine features (springs, camera sizes, centring, 3D devices and fields, title cards): 📖 `references/story-starters.md#engine`. A 3D object enters with one smooth move, then holds on a slow push-in (📖 `references/brief-research.md#three-d-objects`).

"Fill the frame" means pictures and colour below y 1260, with text kept out of it. Before placing or redrawing a screen, enlarging one into the bottom band or drawing a ring, 📖 `references/review-lenses.md#screens-and-rings`.

Number scenes, backdrops, extra moves and the other optional keys: 📖 `references/story-starters.md#beats`, and read it before adding any move beyond a device beside captions.

Frame 0 is the thumbnail, and an `in` below 0 on the first hook line makes it complete at t = 0, so set one (why: 📖 `references/review-lenses.md#render-pitfalls`; `check` warns on a flat frame 0). A client's logo above the hook, a studio's credit and its end card: 📖 `references/premium-motion.md#studio-credit`.

An uncaptured picture draws as a "missing" card, so blocking out first works. One stills render after copying catches a missing logo, font or backdrop. The contact sheet globs every still of a size, so clear `out/stills` between rounds. Parallel builders take a render slot (📖 `references/review-lenses.md#render-pitfalls`: the `x` argument, `STORY=<path>`, literal still times, slots).

```
node render.mjs stills 1080 1920 x 1.4 4.5 8.5 12.5 16.6 19.9
```

**Voice-over (when the brief asks).** Setup and provider behaviour are in `references/voice-captions-backgrounds.md` (§ local-tools, § voice-over, § voice, § voice-timing), so read it before installing tools or running a voice command. Captions and scenes follow the spoken lines, so make the lines right after the first story draft and time to them before the contact sheet.

A run without the same `VOICE_PROVIDER` overwrites paid lines with the free voice, so give every run the same `VOICE_PROVIDER` and `VOICE*` settings. A paid voice spends real money and sends the script out, neither of which can be taken back, so it waits for `VOICE_PROVIDER` and the user's agreement to that send; a key alone is neither (unenforced). Subtitles stay off unless the brief asks; when on, headline captions differ from the spoken words (📖 `references/voice-captions-backgrounds.md#subtitles`).

Each change after capturing costs a full re-render, so get the user's yes to the blocked-out story before capturing. `node render.mjs board 1080 1920` shows it (every beat, caption, voice line and sourced number, timed); paste it whole into your reply. An **Ask** line, or a `check` card warning later, is its own question, answered in the story.

## 3. Gather the real pictures

Pictures go in `assets/screens/<name>.png` (or any path, as a screen's `file`). A sent film cannot be recalled, so they show demo data, not a real customer's account. Footage reused from an earlier film stays near the size it played there, since zooming in magnifies its softness (30/12/2026: a re-cut that zoomed 720p frames 1.6 to 2.4 times was refused as "very bad" beside the original, the zoom the likely cause); a closer shot needs its own source at that size.

An unbuilt app is filmed from the team's design exports, since UI Claude draws is not the product (exception: a casual announcement from drawn pieces, step 1).

- **Flutter app**: a throwaway widget test with goldens (📖 `references/capture-real-ui.md`: fonts, icon fonts and the DEBUG ribbon all pass silently). Simulator screenshots signed in as a team demo account also work.
- **Web app or website**: Playwright screenshots at the frame's viewport and `deviceScaleFactor` (table above), signed in via the suite's storageState and seeded demo user (`setup-playwright`). An old build, dev overlays or fake-reading fixture names would show in the film, so fix them first: 📖 `references/capture-web-ui.md` (checks, tap points from real buttons).
- **A screen recording** (a phone or desktop capture of the real flow): crop off the device's status bar, which carries the recording pill and real clock (📖 `references/capture-real-ui.md#screen-recording`).
- **Products, places, brands**: photos and logos from the brand kit, shop listing or the user. Invented ones are false claims, so ask for them.
- **Mood backgrounds**: product, UI and customers stay real pictures, so a mood picture goes behind the hook or lockup only, from free stock or `node image.mjs` (📖 `references/voice-captions-backgrounds.md#images`). The prompt goes to Cloudflare and an unreleased name cannot be taken back, so the user agrees first (unenforced).

The product repo holds others' work, so when capturing into it, check `git status` first, then remove only what you added (📖 `references/capture-web-ui.md`).

The pictures are ready when a sheet of all of them shows no fake-reading demo data (`INV-1`: fix it at the source), no private data (real emails and phone numbers, keys and tokens, notifications, other tabs and bookmarks: hide it or reshoot) and nothing against the film's claim, since a real screen can show what the film says is unneeded (crop it; 📖 `references/review-lenses.md#brand`).

## 4. Music and sound

`score.py` composes an original numpy bed and places taps, whooshes and chimes on the story's cues (`window.cues`), so nothing needs licensing and retiming a scene moves its sound with it:

```
node render.mjs cues 1080 1920 cues.json
node voice.mjs cues.json        # voice lines only; §2's VOICE_SPEED and paid-voice rules on every run
python3 score.py cues.json score_raw.wav
ffmpeg -i score_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -y score.wav
node render.mjs check 1080 1920
```

This `check` measures `score.wav`'s loudness, and a leftover one passes as current, so regenerate it each time, with plain `python3`. `music.mood` matches the brief's feeling (why not `-I`, and the three moods: 📖 `references/real-track.md#generated-bed`).

**A real track** sounds genuinely different, so a film judged by feel (team, family, launch) starts with one: two free sources (finished songs, and GarageBand's loops on a Mac), and how to cut a film to them, are in 📖 `references/real-track.md#free-recordings`. Any other track can bring a copyright claim, so check licence and Content ID before the user downloads it (same file, which also covers the drop cut and the README entry).

You cannot hear the result, so check the beat's start on the waveform, the loudness and clipping, and say a human ear is still needed.

## 5. Review and render

Run the automatic check first, once per delivered size:

```
node render.mjs check 1080 1920
```

A pass says the film is consistent, not good (📖 `references/review-lenses.md#check-warnings` lists what fails and what warns).
**For TikTok, Reels or Shorts, `check` takes that platform's preset**, since without it (or `SAFE_ZONE`) the overlay zones go unmeasured, and fix a flagged line in the story (📖 `references/review-lenses.md#check-failures`: preset names, `SAFE_ZONE`, TikTok fix order).
For the review, tile one still per beat (`stills`) into a contact sheet (`STORY=<file>` prints its own stills folder, so glob that one):

```
ffmpeg -pattern_type glob -i 'out/stills/1080x1920_*.png' -vf "scale=270:-1,tile=6x2:padding=8" -frames:v 1 out/contact_9x16.png
```

One sheet per size (change `1080x1920` in the glob), since mixed shapes distort when tiled. Give the sheets four passes, one lens each (design, readability, pacing, brand; questions in 📖 `references/review-lenses.md`), then fix the worst three problems across the merged lists and re-render the sheet. One look by the maker is not this review: a builder agent cannot spawn the lens agents, so it reports the sheet paths and the dispatching session runs the four lenses (with `impeccable` critique and `ui-motion`'s motion review on the story).

Once pictures, voice and a first `score.wav` exist (§4), send the draft and review page together and render in full after a yes (why: §2's cost rule).

```
node render.mjs draft 1080 1920                     # half size, with sound and a time stamp per frame
PRESET=tiktok node render.mjs review 1080 1920      # after check; same PRESET as check, or none
```

The review page (`out/review_1080x1920.html`; a `STORY=` cut writes its own pair) is what the user or client sees, apart from your four lenses (📖 `references/review-lenses.md#review-page`: contents and the `STORY=` pair name; `#approval-gates` for why).

Then render the videos (1.5 to 3 minutes each for 20 s; in the background, plugged in, each prefixed with `caffeinate -dims` against sleep):

| Format | Size | Command |
|---|---|---|
| Vertical (Reels, TikTok, Shorts) | 1080x1920 | `node render.mjs video 1080 1920 out/clip_9x16.mp4` |
| Square (feed) | 1080x1080 | `node render.mjs video 1080 1080 out/clip_1x1.mp4` |
| Widescreen (YouTube, decks, websites) | 1920x1080 | `node render.mjs video 1920 1080 out/clip_16x9.mp4` |

Length comes from the story's `duration`. YouTube counts a square or vertical upload up to 3 minutes as a Short, and blocks one over 1 minute that has an active copyright claim (support.google.com/youtube/answer/15424877, read 26/12/2026).

Chain a mux after a render with `&&`, since `;` or a pipe into `tail` hides the failure and muxes a half-second file. A timeout is usually laptop sleep; check a background run with `ffprobe` and the motion strip (📖 `references/review-lenses.md#render-pitfalls`).

Mux the score into each finished video, using the `score.wav` from §4:

```
for f in 9x16 1x1 16x9; do ffmpeg -i out/clip_$f.mp4 -i score.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ac 2 -ar 48000 -shortest out/clip_${f}_music.mp4; done
```

A file is finished when `node render.mjs verify 1080 1920 out/clip_9x16_music.mp4` passes on it, run per muxed file (a store upload: with `PRESET=app-store` at its store size; failures and warnings: 📖 `references/review-lenses.md#verify`).

## 6. Deliver

Done means the user has the MP4s, contact sheet and a cover per shape (`PLAYWRIGHT_DIR=<dir> node <skill>/scripts/cover.mjs`, 📖 `references/deliver.md#cover`), so send them, keeping silent versions beside the ones with music and a share copy of each under 30 MB (📖 `references/deliver.md#share-copy`). So the clip can be rebuilt, its folder gets a README with the capture and render commands (with a voice: provider, voice and model). A key in a shared README cannot be taken back, so none goes in (unenforced).

List what needs a person: the call to action, the music if the generated one isn't good enough, a listen to the voice, any generated background, demo names marketing wants changed, and a public post's AI label and follow-up figures (📖 `../_shared/references/short-video.md#rules`).
