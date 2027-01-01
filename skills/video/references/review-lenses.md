# Reviewing the contact sheet through four lenses {#lenses}

One read of a contact sheet catches whatever strikes the reader first and misses the rest. Four passes, each asking only its own questions, catch more. The split follows Every's product-launch-video skill, whose README describes "4 parallel critics check design, readability, pacing, and brand consistency" (github.com/everyinc/product-launch-video, read 2026-10-21; an author's claim, no measured outcome).

Each pass gets the sheets for every size, the brief and one lens below, and names its three worst problems with the frame time: four agents in parallel where the session can spawn them, else four passes of your own, each written down before the next starts so one doesn't colour another. The review is finished when the worst three across the merged lists are fixed and the sheet is re-rendered.

A builder agent cannot spawn the lens agents, so its own look at the sheet is not this review. It hands back the sheet paths, and the four lenses (with `impeccable` critique and `ui-motion`'s motion review on the story) are the dispatching session's to run before anyone sees the film.

## Design {#design}
- Do captions, pictures and subtitles collide or crowd each other, in each size? A clean vertical sheet says nothing about the square one.
- Is there one clear focal point per frame, or do the text and the picture compete?
- Does the camera push in far enough that the UI the caption talks about is the biggest thing on screen?
- Is any phone or laptop body cut by a straight line inside the frame on a zoomed beat? Fix per `premium-motion.md` (the zoom paragraph): a floating screen card or a wider frame.
- Could this film belong to another company with the logo swapped? (the brief's one line on this)

## Readability {#readability}
- Is the hook readable in the first two seconds, at the size someone sees it on a phone?
- Is text inside the pictures legible at that size, not just the captions? Sizes and positions compare fairly at the same offset into each beat, since a push-in scales the whole frame, so beats measured at different moments read as layout drift no fix can close.
- Does every caption stand out against what's behind it, including a moving or generated background?
- Does `render.mjs check` list text that is on screen too briefly, or a caption shrinking to clear the picture? Those come first, since the sheet can't show time.
- Does the camera hold still while a caption or a screen is being read? A push or slide during the read makes both the caption and the UI hard to follow; moves belong between beats. A client who calls the clip hard to read usually means this (2026-10-27: a storefront clip was redone with a voice-over and 3.5 to 5 s still holds per screen).

## Pacing {#pacing}
- Does something new happen every two to four seconds?
- Is the product on screen by 3 s (10 s for Google Play)? `render.mjs check` reports the time for the story as it stands now.
- Does the voice, where there is one, leave each caption up long enough, and does the music hit where the picture changes?
- Is the ending short and does it continue the film's own picture (📖 `premium-motion.md#ending`), not a separate card that starts from an empty frame?

## Brand {#brand}
- Are the colours, fonts and logo the brand's own, with nothing the brief bans?
- Is every claim on screen true, and does the number carry its source?
- Does each line speak from the user's side ("Shop by product, or by what you need"), not to the client as the approver ("your brief", "as you asked")? A showcase of a client's own site still speaks as their shopper; proof of what the brief asked for belongs in the handover notes. Measured 2026-10-27: a storefront script written as a checklist to the client read as "weird"; the rewrite narrated from the shopper's side, as agency case studies, Shopify theme pages and brands' own launch posts do.
- Is the call to action written as it will read after launch, with no date that will go stale?
- Does any frame show something private (real emails, phone numbers, notifications, other tabs)?
- Does a real screen carry the thing the film says the viewer does not need (an "e-Invoice Verified" QR on an invoice in a film saying "no e-Invoice from you")? Crop any such thing out, since it contradicts the film (29/11/2026: no judge caught it).
- Captions in a local language use the words its people post, not its formal register (a Malaysian shop: catchy BM-English mix, not "kini dalam talian"); would the brand post each line as is, read aloud?

## Check warnings {#check-warnings}

`check` draws a frame every half second in two shuffled orders and compares them: anything depending on more than `t` (a random number, a clock, state kept between frames) fails with the times named. It exits 1 on error. A pass says the film is consistent, not good; the sheet judges that.

`node render.mjs check` warns about: a font that isn't on the machine and has no file (the browser silently draws a fallback), flat-colour frames, missing pictures, text on screen too briefly to read (under 5/6 s or 0.3 s a word, over 20 characters a second: Netflix's and the BBC's subtitle rules), a voice over 3 words a second, a product first seen after 3 s, and, once `score.wav` exists, loudness off -14 LUFS or a true peak above -1 dBTP.

### Check failures {#check-failures}

`check` fails (exit 1) on:
- **Nothing moving for 2 s or more**, judged from the half-second frames it already draws (`STATIC_MAX=<seconds>` changes the limit, `0` turns it off). Feeds read a held frame as a stalled video. The idea and the 2 s default come from HyperFrames' motion audit (`packages/cli/src/utils/motionAudit.ts`, Apache-2.0).
- **Text under the platform's UI**, with `PRESET=tiktok`, `instagram-reels` or `youtube-shorts` at a 9:16 size. It records each text run the film draws (any engine copy, via the canvas's `fillText`), keeps those that stay put across two samples (a line sliding in is not judged mid-slide), and names each line, its time and band. The phone frame's own clock and URL bar are exempt as product pixels. Text under 12 px tall is ignored. Text drawn onto a canvas of another size and pasted in as a picture (`drawImage`) is not seen, nor is text inside a screenshot: an engine that pre-renders its captions needs its own zone check.

A flagged TikTok line has its fixes in this order: `safeZone: 'tiktok'` in the story (it works on 9:16 with `align: 'center'`), then a caption's position or `subtitles: { y }`. Leave the preset on, so a passing `check` means the text really moved.

Bands and sources are in `../../stills/references/presets.md`; the two scripts carry the same numbers, so a change to one goes into the other. Any other shape or margin (a 4:5 feed post at 1080 1350, or a platform whose published figures differ from these) takes `SAFE_ZONE="top:14%,bottom:35%,left:6%,right:6%"` instead of a preset: percentages of the frame, any side left out is clear, checked at any size. The per-platform idea follows ghost-editor's `scripts/lib/safezone.mjs` (MIT), but the numbers are the platforms' own.

### Platform safe zones {#platform-zones}

The bands are the platforms' published ones and leave a tall middle strip: in 9:16 that rules out subtitles low in the frame.

The starter story's vertical layout predates these bands and fails `PRESET=tiktok` as shipped, so a TikTok film moves its hook, captions and subtitles inside x 120 to 780 (960 above y 840) and y 240 to 1260 from the first draft, and gives the freed bottom third to a picture (the phone running off the bottom edge, a photo) or a colour block, since text there fails `check`. "Fill the frame" means fill it with pictures, since a caption in the band fails `check`.

### Screens and rings {#screens-and-rings}

A platform preset passes screens that run into the bottom band (a screen is a picture), so enlarging a screen there is allowed (a full-width screen's own text can still sit under the buttons on a tall phone: check a still with `../../stills/scripts/in-app.py`), but the subtitle pill then lands on its text. So end the screen above the pill slot or keep the pill on blank page, show one cue at a time (`subtitles: { single: true }`), and keep each on screen at least 0.8 s.

**A brief that says "redraw the screens" does not mean an HTML copy of the screenshot.** A replica keeps all the app chrome, comes out small and off-centre and leaves the lower frame empty. A redrawn screen is a simplified view, centred, about 840 px wide inside the 120 px side margins, showing only what the current voice line is about (for a payment line: the name, the code, the amount and the status chip). Its values and labels are copied from the capture, nothing invented. Give it a short proof beat of the real screen (about 1 s), entering with a move (push, slide or morph) instead of a hard cut, so the viewer sees the simplified view is the real one.

A ring goes round one line big enough to read (28 px cap or more on the 1080 frame) with a gap around it, and not round a block whose labels are small.

## Verify {#verify}

`node render.mjs verify <w> <h> <file.mp4>` checks the finished file, after the mux, without a browser. It fails on a wrong size, a length more than 0.15 s off `cues.json` (a render or mux that stopped early), a single-frame flash (one frame's brightness more than 30 levels from both neighbours, which are within 12 of each other), and an audio dropout: digital silence under -80 dBFS with sound on both sides, for 20 ms to 1 s when the folder has a `score.wav` (a music bed never stops, so any such hole is a clipped sound). For a voice-only mix (`VOICE_ONLY=1`, or no `score.wav`) only 20 to 120 ms fails and 0.12 to 1 s warns, because Kokoro leaves 0.15 to 0.4 s of exact digital silence inside its lines.

Verify also warns on black stretches, a picture frozen 2 s or more, silences over 1 s and the finished loudness, and stops with ffmpeg's own message when ffmpeg cannot scan the file at all, rather than passing a file it never read. The detectors follow ffmpeg-skill's `scripts/check.py` (MIT), built on ffmpeg's `blackdetect`, `freezedetect`, `signalstats` and `silencedetect`. A flash in the background's own colour (white on a near-white page) changes too little brightness to detect, and the viewer barely sees it either.

## Review page {#review-page}

`check` also writes `out/check_<w>x<h>.json`, which `review` reads.

`node render.mjs review <w> <h>` writes `out/review_<w>x<h>.html`: one still per beat (hook, each caption, cut, voice line, number, lockup), each with its words and voice line, the zone hits from the last `check` under the frame they belong to, the other check results at the top, the platform's bands shaded (with the same `PRESET`), a note box per beat and a "Copy change list" button. The idea follows ghost-editor's `scripts/approval_sheet.py` and ffmpeg-skill's `scripts/_review.py` (both MIT). It needs `review-page.mjs` beside `render.mjs`.

A run with `STORY=story_ms.js` writes `out/review_story_ms_1080x1920.html` and `out/draft_story_ms_1080x1920.mp4`, so language cuts keep separate files.

## Approval gates {#approval-gates}

Each change to a finished film costs a full re-render. Two gates before the expensive render (the storyboard, then the draft with sound) took Lago from about twelve feedback rounds to one.

The review page lets an approver point at beat 4 instead of answering "looks good" or "change the middle bit".

## Render pitfalls {#render-pitfalls}

- **Stills**: the fourth argument is the output path, which stills ignore, hence the `x`. The times are examples; yours come from your own story's beats. `STORY=<path>` renders a story file other than `story.js`, and its stills go to `out/stills/<story name>/` so two stories in one folder keep their own sheets (the run prints the folder; point the contact-sheet glob there). A folder whose film moved to a second engine page (`film2.html`) also needs `FILM=film2.html`: without it, stills and video render the older page with no error, so both go together whenever that file exists.
- **Comparing art options inside a finished film**: copy the clip folder (`cp -Rc` on macOS, cheap), overwrite the scene's footage frames and still backdrop in the copy with the candidate art on that scene's ground, and render stills at the scene's times. That shows every caption and overlay exactly as the film draws them. Erasing the old art from a rendered frame by pixel difference fails: overlays the colour of the backdrop vanish, and moving art bleeds through.
- **Watching while writing**: serve the clip folder (`python3 -m http.server` in it) and open `film.html?story=story.js&w=1080&h=1920`. In an ordinary browser it plays on a loop; when the story or a font can't load it says why on the page. Opened straight from disk, brand fonts may not load, because the renderer serves over local HTTP (fonts from `file://` are unreliable).
- **Laptop sleep**: a sleep mid-render shows as a capture that times out (`locator.screenshot: Timeout -<N>ms`, a negative timeout, where frames are screenshotted), and Low Power Mode or a closed lid as 30-second canvas timeouts. The canvas timeout also hit on power with the lid open and Low Power Mode off, about 10 minutes in (the display-sleep setting); the same renders passed under `caffeinate -dims` (2026-11-10). `caffeinate -i` does not stop lid-close sleep; `WORKERS=1` eases a throttled CPU.
- **A render that leaves the computer usable** {#render-load}: the skill's `render.mjs` opens up to 4 pages in one browser at 30 frames a second, half the cores at most; `WORKERS=1` is the gentle setting, and right when other sessions are running tests. A page film with its own capture script starts at one or two pages too: on a 10-core Mac, six browsers at 60 frames a second held the CPU at 100% (load 140, 78°C), frames timed out from the crowding, and two browsers were expected to take about as long (01/01/2027). Give such a script low priority (`nice -n 15`, or `taskpolicy -b` on macOS for the low-power cores), and have it save finished pieces, so stopping it loses nothing.
- **Stills on a fixed grid catch transitions mid-way.** A `fade` lasts 0.18 s and a push about 0.6 s, so a reviewer handed one still every 0.5 s sees two screens overlapping whenever a `from` falls just before a sample, and scores a defect the video never shows long enough to read. A `from` at least 0.2 s before the next grid time (5.8 rather than 6.0) avoids it.
- **Camera moves lag their keyframe.** The camera is a spring too: a keyframe that frames a beat's subject lands about 0.5 s after it is set, which a move starting on the screen change itself, not 0.3 s later, absorbs (25/11/2026: three beats opened with their button just off-frame for half a second).
- **Motion check strip**: `ffmpeg -ss <start> -t 0.8 -i out/clip_9x16.mp4 -vf "select='not(mod(n\,2))',scale=180:-1,tile=12x1" -frames:v 1 -update 1 out/strip.png` (the `-frames:v 1` counts tiled images, not source frames; set it to 12 and ffmpeg errors after writing one).
- **Story built by code.** A story generated from a list (screens and taps in a loop) wraps itself in `(() => { ... })()`: it shares the page's global scope with the engine, so a top-level `const camera` or `screens` fails to load with "already been declared".
- **Engine copies.** Each delivered film keeps its own `film.html`, and a newer template copied over it breaks the film: a whole-file swap changes defaults the old story relied on (one swap blanked a hook and moved captions under a platform's buttons), and only a render of every beat shows it. A newer feature reaches an older film as ported code: diff the two files and carry over the hunks that feature needs, leaving the rest.
- **three.js in headless Chromium.** A `device3d` or other `three: true` scene needs software GL, so `chromium.launch` takes `args: ['--enable-unsafe-swiftshader']` (`render.mjs` already passes it); a custom capture script or an older copy of `render.mjs` without it draws the 3D parts blank or throws "WebGL is not available".
- **Stills and missing files.** The renderer logs any file it cannot load; screens draw as "missing" until they are captured.
- **Picture paths.** Renderer paths are relative to the folder `render.mjs` sits in, not the shell's, and the render server serves only that folder: a `../` picture 404s and draws as "missing", so copy each picture into that folder.
- **A background run** only reports that it exited, so `ffprobe` it for size and frame count before trusting it.
- **Still times are literal.** `node render.mjs stills 1080 1920 x 1.4 4.5`: zsh does not split a `$TIMES` variable, so it renders one bad time.
- **Render slots.** Several builders rendering on one machine each take a slot: `mkdir /tmp/<project>-render-slot-1` (else `-2`), and when its render ends `rmdir`s only the slot it made (unenforced), since another slot belongs to a builder still rendering.
- **Frame 0 is the thumbnail.** WhatsApp, Chat and most feeds show the first frame before anyone presses play, so a hook that reveals from a blank page shares as an empty square (18/11/2026: a client's launch clip went round WhatsApp blank). An `in` below 0 on the first hook line puts it on frame 0.
