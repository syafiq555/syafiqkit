# Website scroll: a real page scrolling on a phone and a laptop {#website-scroll}

Read when: a film must show a website or web app *moving* (its scroll, a tap, scroll-linked motion such as a scrubbed video, pinned chapters or sections that slide over each other), or a client must compare several design options of one page. Screenshots pushed one after another lose all of that motion, which is usually what makes a design feel like itself.

The engine does not scroll a page, so this route records one: `templates/website-scroll/` holds a recorder, a shared rig and a story writer, first built 11/12/2026 for three design options of one info page.

## How it works {#how}

- **`capture.mjs` records frame by frame, not in real time.** Playwright opens each variant (phone 390x844 at 2x, laptop 1440x900 at 1.5x). For every frame at 30 fps it sets `scrollY` from an eased timeline, waits two animation frames and any video seek, and screenshots into `assets/footage/<variant>-<part>/NNN.jpg`. Effects driven by scroll position (a scrubbed `<video>`, CSS `view-timeline`, sticky pinning) come out exactly, since each frame is that scroll position. A real-time recording stutters on exactly these effects.
- **Time-based CSS animation is slowed to match.** A frame takes 65 to 85 ms to capture but stands for 33 ms of film. So the recorder sets `Animation.setPlaybackRate` through DevTools, per part (`animRate`), and prints the frame time each rate wants. `animRate` is right when the printed ms/frame matches.
- **Scroll stops are declarative.** `MARKS` names each stop as a selector plus where its top should sit on screen (a viewport fraction below the sticky header; negative scrolls past it). The timeline's keys name those marks, with holds (two keys at one mark) and `cut: true` for a hard jump. One tap (`TAP`) clicks a real element during a hold and records its screen position, which the rig draws as a press and ripple.
- **`rig.js` is one film for every variant.** The engine's `footage` key loads frames; its `board` hook reads them through the engine's globals `footageImgs`, `footageKeys` and `footageUrl` (reachable because `film.html` is a classic script). It then draws them inside its own phone and browser frames, with a title, captions per stop, the tap, a phone-to-laptop move and an ending where both devices settle as a pair over the name. The footage entries sit off-canvas (`box: [-4000, 0, 1, 1]`) so the engine's flat draw never shows. `make-stories.mjs` writes `stories/<variant>.js` (a `DESIGN` header plus the rig) and refuses a variant whose frame folder and `meta.json` disagree.

## Lessons from the first build {#lessons}

| Seen | Rule |
|---|---|
| A fast scroll through full-screen sticky chapters flashed each chapter for one frame, which the user called "a problem with the scrolling" | Full-screen sections do not survive a whip-scroll: ease into the next one slowly, then `cut: true` to the far stop |
| A laptop stop landed inside a chapter's hold, so the last 1.5 s froze | Scroll past a pinned section far enough to show its next move, the same distance in every variant |
| The laptop frame showed a grey box for 3 frames | The engine loads footage only from `from - 0.1` s: start any footage the rig shows before its own `from` early (hold frames cover the lead) |
| Two captions overlapped at each stop change | Fade the old caption out before the new one fades in |
| Stops measured before the tap went stale once the tap changed the page | The recorder taps, then measures, then reloads to record; a missing selector stops the run |
| The first plan copied an older clip's screenshot-push structure; the user asked for "much better" | An earlier film is evidence of what worked, not the structure to reuse: research how studios present site work (holds on sections, a real phone-width layout, moving from the first second, phone and desktop joined by one continuous move) |

## Several design options {#options}

When the viewer picks between options, use one rig for all of them: same ground, frames, stops, timing, captions and track, so only the design differs. A name that says what the option looks like ("Big photo", "Price list") beats an internal letter, and the same words and prices in every option make the choice about design, not copy. A stop that flatters one option (a better crop, a richer section) shows on the frame sheets, so look there before rendering.

## Adapting the template {#adapting}

1. `templates/website-scroll/*` goes beside `film.html` and `render.mjs`, plus the three files `rig.js` loads that the template does not ship: `assets/fonts/PlusJakartaSans-800.woff2`, `assets/fonts/DMSans-600.woff2` and `assets/logo.png` (or change those paths in `rig.js`).
2. `capture.mjs` takes `VARIANTS` (key and URL; behind a login, add the storage state to `newContext`), `READY` (a JS expression the page sets once hydrated, or `null`), `TAP`, `MARKS` and each part's keys.
3. `make-stories.mjs` takes `BRAND`, `URL_LABEL` (the address the laptop frame shows) and the variants' display names. The title reads "DESIGN n OF m" unless a variant sets `label`, so a single-site film sets one. `rig.js` takes `stops` per variant for its captions; its colours, title and ending are the brief's to change.
4. `node capture.mjs` comes first; once a frame sheet per part (every 24th frame tiled) looks right, `node make-stories.mjs` writes the stories and SKILL.md step 4 carries on. A re-record after a content change reruns `capture.mjs` and `make-stories.mjs` together.
