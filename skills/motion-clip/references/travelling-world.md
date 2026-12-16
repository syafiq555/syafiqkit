# Travelling world {#travelling-world}

A launch film where the camera flies through one big space: each scene is a station, the camera whips or dives from one to the next, and the product's own screens and cards carry the story. Built 12/12/2026 for the Autorentic tenant app. Worked example: `templates/examples/world/world.html` (Autorentic demo labels and figures; swap in the product's own, and put its font and white wordmark beside the page as `assets/Manrope-800.ttf`, `assets/logo-white.svg`, `assets/logo-dark.svg`: `world.mjs` names any file it cannot load).

## When to use it {#when}

- **Use it** for a film meant to make people who don't know a software product want it: a launch, an ad, "ours looks like a slideshow next to their reel".
- **Not for** a how-to or setup walkthrough (the speech-bubble `phone-proof.md` style, slower on purpose), one idea in ordered steps (`whiteboard.md`), or a casual feature announcement (`illustrated-announcement.md`). This style is fast: a new picture about every 2 s.

## Step 0: find the brand's approved video look first {#brand-look}

Do not invent a look. A brand that has shipped video usually has one the team already approved, and it is in the product repo: marketing task docs and their decisions, a series-style sheet, finished films, the brand guide's colour and logo rules. Read those before any option is drawn, and reuse the look; the new film earns its energy from the camera and the sound, not from a new identity.

Rules carried over from the Autorentic series look: no strike-through on a wrong claim, one proof element lifts out, never a capture strip with empty white under it, nothing readable in the bottom third. Three invented looks in a row were each rejected as "patched together" while this approved one sat in the product repo's marketing docs.

## Build in layers, each approved before the next {#layers}

How studios work (script and voice, style frames, storyboard, animatic, animation, sign-off; https://boords.com/blog/the-seven-steps-of-animation-production), and the user's rule: show each layer and wait.

1. **Script and voice.** Offer two or three scripts (the problem, the question, the relief) with only claims the product's own screens support. The free narrator is Kokoro (`voice.mjs`).
2. **Stills.** One idea first, then two or three looks beside each other, each its own composition. Check the safe zone and the brand's colour and logo rules on the stills.
3. **Rough cut.** The stills against the voice with plain cuts: only the pace is on trial.
4. **Motion.** Test one scene change, then the camera route. Strength is the user's call: settle it on a 7 s test before the whole film.
5. **Sound and finish**, then the score loop (`film-judging.md`).

## How the world is built {#world}

One page, pure functions of `t` (`window.seek(t)`, `window.done`), rendered by `scripts/world.mjs`.

- **Stations.** Each scene is a 1080x1920 block placed at its own spot in a world layer, drawn in screen coordinates as if the camera sat at zoom 1 on it.
- **Camera.** Keyframes `[time, x, y, zoom, ease, dip]` (the world point at screen centre). A *travel* eases between stations and `dip` pulls the zoom back in the middle so the world around is seen going by (0.52 to 0.6). A *dive* is two keys one frame apart: zoom 8 to 9 into a number or the Pay button (cubic ease-in), then the next station from zoom 3 settling to 1 (ease-out), with a white flash and a ring burst on the arrival. Interpolate zoom in log space.
- **Depth.** Three layers moved at different speeds: faint brand marks far behind (0.55), the world (1), soft light discs close to the lens (1.45).
- **Margins under zoom.** A zoom of 1.06 moves a line at x 120 to x 95. Keep text at x 150 or more and its width at 780, and when zoomed in above 1, shift the camera up by `620 * (1/z - 1)` so the top margin holds (weight it to zero by z 2 so dives are untouched).
- **Light and dark.** One scene flips to a bright background (the payoff) with a giant word and a ticking check; the wordmark never appears there if it would vanish (white on white).
- **Cards.** The proof lifts out of the phone as a card with a ring; its numbers count up, rows tick over from a spinner to a check one at a time.

## Type {#type}

- Typed text that repeats the narrator is a subtitle. Show only the key phrase, highlighted in a chip, or the opening line already complete on frame 0 (a half-typed first line is a poor thumbnail).
- Typed per character, with a caret, in time with the narrator; each character is its own span, the chip is drawn per revealed character with a 1 px side shadow (otherwise seams show), and no `<wbr>` inside a chip, or it wraps mid-chip.
- Leave room under a chip: line-height 1.34, chip padding `2px 0 12px`. Text drifts a few pixels against the camera (clamped to 10 px) so it feels part of the world.
- Counters and typed progress read `Math.round(t * 30) / 30`, not `t`: the frame blend averages three sub-frames, and counters that differ between them show ghost digits.

## Choreography {#choreography}

One thing leads at a time ("emil-choreograph"): the typed line finishes before the card it introduces lifts; the card's number counts after it lands; the cursor arrives, presses, leaves; the dive follows the press. Each scene change grows out of the last (dive, ring burst, flip), never a cut.

## Sound {#sound}

- A real licensed track beats the generated bed. Pixabay blocks scripted downloads; the user downloads the file (or you click Download in their Chrome when they ask), or use the generated bed (`real-track.md` has the licence checks). Before choosing, open the track page: a "Content ID" label means a platform can flag it for ads; note any "AI generated" label. Record the track and its page in the clip README.
- Cut it so its drop lands on a dive: find the energy step with a 50 ms RMS read, set the offset to `drop - dive time`, and put every cut on the track's beat grid (measure the period; one track ran 0.63 s).
- `score.py --track=` lays taps, whooshes, chimes and typing `clicks` over it and ducks it under the voice. Put whooshes on travels, a tap on each card lift and press, a chime on the tick, and a click for every second typed character.

## Make your own {#make-your-own}

1. Copy `templates/examples/world/` into a clip folder outside the product repo and put the brand's font and logo in `assets/` (the page's header comment lists what is engine and what is story).
2. Replace the scenes and screens: draw the phone UI in HTML from the product's real labels, or place a capture (`<img src="assets/screens/x.png">`; sizes in `capture-web-ui.md`). Edit `TYPES`, `AT`, the card times in `seek()` and the camera keys `K`.
3. Write the narrator lines into `cues.json` (copy `cues.example.json`: `voice[{at,text}]`, plus `taps`, `whooshes`, `chimes`, `clicks`, `ending`, `bpm`, `mood`; it is hand-written for this style, since there is no `story.js` to derive it from). `sh setup-local.sh voice` once, then `node voice.mjs cues.json`, then `python3 score.py cues.json score_raw.wav [--track=music.wav]` and loudnorm as in `SKILL.md` step 4. Time `at`, `taps` and `clicks` to the page's own seconds, and re-time `K` and the typed phrases to the voice.
4. The rough cut (layer 3) is the page rendered with plain scene changes at low motion, or an ffmpeg concat of `--stills` against the voice: judge only pace.
5. No approved video look in the repo (the product is new to video)? Take palette, font and logo from its app screens and brand kit, show that one look, and get a yes before layer 2.

## Render {#render}

```
export PLAYWRIGHT_DIR=<a project root that has playwright>
node scripts/world.mjs world.html --stills 0.5 4.4 8.6          # look at frames first
node scripts/world.mjs world.html 15.2 out/film.mp4 --audio score.wav
```

Frames are drawn at 90 a second and blended three to one (weights 1 2 1) down to 30: that is the motion blur. A 15 s film took about 3 minutes on an M-series Mac. Run it in the foreground with `caffeinate -dims`.

## Gotchas {#gotchas}

- The logo stays upright, flat and un-glowed (brand rule); it may blur in during its entrance. A team rule of "logo in every visual" may still apply to the channel: say what the film drops, and ask before posting.
- In a `&&` chain one failed step (macOS `sed -i` needs a suffix) silently skips the render, and the next step runs on stale files.
- Do not tilt screens or cards; depth comes from scale, parallax and the camera.
- A station's oversized backdrop (the bright payoff's ground, drawn past 1080x1920 to cover zoom margins) must not reach any other station's 1080x1920 block, or its edge shows as a flat strip over that scene for the rest of the film. Re-check it whenever a station moves (moving one closer to cut a travel's ghosting caused it, 16/12/2026): overlap = this station's y + backdrop top + backdrop height − the next station's y.
- `--stills` names each picture by its time, zero-padded (`0004.50.png`), so a glob tiles a contact sheet in time order.
