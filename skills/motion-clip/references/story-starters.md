# Story starters and engine features {#story-starters}

Moved out of SKILL.md section 2. The story rules that must hold while writing (no timers or state between frames, frame 0 complete, one stills render first) stay in SKILL.md.

## Starters and examples {#starters}

`story.js` is a 15 s browser starter, `launch.story.js` an 18 s launch film (for TikTok add `safeZone: 'tiktok'`); `templates/examples/autorentic.story.js` is a finished 20-second phone film for timing and camera work. An old engine ignores a newer key without an error.

## Engine features {#engine}

The engine already holds closed-form springs (`snappy`, `smooth`, `playful`) instead of easing curves, one camera timeline across the three shapes, centred text (`align: 'center'`; the starter sets it, keep it), 3D devices and full-frame title cards. Readable camera sizes, centring, 3D fields and title cards are in `premium-motion.md` (`#camera-size`, `#centring`, `#three-d`, `#title-cards`).
