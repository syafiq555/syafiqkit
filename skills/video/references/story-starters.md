# Story starters and engine features {#story-starters}

Detail for SKILL.md section 2. The rules that hold while writing a story (no timers or state between frames, frame 0 complete, one stills render first) are in SKILL.md.

## Starters and examples {#starters}

`story.js` is a 15 s browser starter, `launch.story.js` an 18 s launch film (for TikTok add `safeZone: 'tiktok'`); `templates/examples/autorentic.story.js` is a finished 20-second phone film for timing and camera work. `announcement.story.js` (same folder) is the drawn-pieces starter (📖 `illustrated-announcement.md`). `launch-moves.story.js` (same folder) shows the switch, logo cloud, orbit and pill beats (📖 `premium-motion.md#launch-cards`); it uses `placeholder/`.

An old engine ignores a newer key without an error. A clip folder made before 1.578.18 renders `announce` as a blank film until that feature is ported into its own `film.html` (📖 `review-lenses.md#render-pitfalls`, "Engine copies": a whole-file swap breaks the older film).

Files to copy into the clip folder, with `assets/` beside them: `templates/film.html`, `templates/story.js` (or `launch.story.js` saved as `story.js`, with `placeholder/`), `scripts/render.mjs`, `scripts/score.py`, `../_shared/scripts/review-page.mjs`, and whichever of `voice.mjs`, `kokoro_tts.py`, `words.py`, `image.mjs` and `depth.py` the brief needs. For `three: true`, also `../_shared/vendor/three/three.module.js`, `three.core.js` and `../_shared/scripts/device3d.js`.

## Engine features {#engine}

The engine already holds closed-form springs (`snappy`, `smooth`, `playful`) instead of easing curves, one camera timeline across the three shapes, centred text (`align: 'center'`; the starter sets it, and left in place it centres every line on the space it owns), 3D devices and full-frame title cards. Readable camera sizes, centring, 3D fields and title cards are in `premium-motion.md` (`#camera-size`, `#centring`, `#three-d`, `#title-cards`).

## Optional beats and moves {#beats}

Number beat: `stat` and `number` scenes, 📖 `premium-motion.md#number-examples`. `backdrops` (slow push-in behind everything; `depth: true` needs `$PY depth.py <picture>`): 📖 `voice-captions-backgrounds.md#backdrops`. When a device beside captions reads as basic, 📖 `premium-motion.md#which-move` before using any extra move; before/after effort counters and the logo blend are in `#counters` and `#logo-blend` there. Bubbles, calendars, cuts, hook panels, the wordmark end card, launch switch, "Now live" pill, logo cloud and 3D orbit are keys (below).

## Keys in story.js {#keys}

`story.js` holds the frame, colours, fonts (a `file` per brand font, or none for a system font), logo, picture size, when each picture shows and how it enters (`via: 'push'` or `'fade'`), taps, camera, captions, number scene, lockup and `showcase` (several screens at once). `screens`, `number`, `stat`, `success`, `taps`, `music`, `voice`, `subtitles`, `backdrops` and `lockup` are optional; a film without `lockup` ends with no logo, so the brief says whether that is intended. Further keys (bubbles, calendars, cuts, hook panels, the wordmark end card): `premium-motion.md#story-options`. Launch switch, "Now live" pill, logo cloud, 3D orbit: `premium-motion.md#launch-cards`, `#showcase`.
