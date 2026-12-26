# Capturing a web app's real screens {#capture-web-ui}

Several things make a capture wrong without any error; each is listed under the step where it bites.

## Setting up the throwaway spec {#setup-spec}

A throwaway Playwright spec in the product repo gives the truest pictures. It drives the real flow on the local dev site, signs in through the suite's own storageState, and builds its starting state through the suite's API helpers. Keep a copy in the clip folder so shots can be re-taken, and delete it from the repo when done. Check `git status` first; afterwards remove only what you added.

## Before shooting {#before-shooting}

- **The site can serve an old build.** With the dev server down, a local site often falls back to the last production build on disk. You get retired screens, and the spec fails on selectors that exist in the source but not on the page, which looks like a broken spec. Capture is safe once the dev server is up (the framework's own marker, such as Laravel's `public/hot`) and a screen you know changed recently renders the new way.
- **Dev overlays get into every shot.** Framework devtools (Refine's DevTools pill, React Query devtools, the Next.js indicator) show only in dev mode, sit in a fixed position and often render inside a shadow root or a canvas, so matching them by text finds nothing while they stay in every frame. Hiding any `position: fixed` element that touches the bottom edge and is narrower than a toolbar, before each screenshot, removes them; one zoomed capture confirms it.
- **Test fixtures look fake.** Seeded rows carry names like `e2e-assign-6-…@app.test`, `E2E Worker 6 Project`, or a worker name in the sidebar footer. Plausible demo names go in through the API responses: a `page.route('**/api/**')` handler fetches, replaces the names and fulfils, writing nothing so other specs keep their rows. A more specific route that fulfils from its own `route.fetch()` bypasses that handler, so swap there too. Renaming rows in the local database also works: restore them in a `finally` block (other specs look them up by seeded name) and read them back. Never use a real customer's data.

## Shooting {#shooting}

Shots match the frame's size from the table in SKILL.md (1440x900 at `deviceScaleFactor: 2` for `browser`) and are taken once toasts and transitions have settled (about 700 ms). A toast still on screen is fine; a half-faded one isn't.

- **The suite's own `page` fixture isn't at `deviceScaleFactor: 2`,** and its context comes from the suite's config, so its shots come out half-size beside yours; a new context with the fixture's `storageState` and the viewport and scale above avoids it.
- **A stubbed row the page writes back to raises an error toast.** Clicking a stubbed notification marks it read; the PATCH for a row that doesn't exist answers 404 and a red "connection error" toast lands in the next shot. A log of every response of 400 or more while capturing shows these, and stubbing the write stops the toast.

Each subject (the chip, the card the caption is about) is scrolled to the viewport's middle before its shot: the film's camera stops at the picture's edge, so a subject near the bottom can't be centred or pushed into, however high the zoom.

## Tap points and destinations {#tap-points}

- **Hand-guessed tap points miss.** In the spec, record each clicked element's box before the click as a fraction of the viewport (`(box.x + box.width / 2) / vw`), write them to `taps.json`, and copy them into the story's `taps[].to`. A value above 1 means the target is off-screen, so the shot needs a scroll first. The box is measured without scrolling: a helper that calls `scrollIntoView` (or centres the element) before reading the box records where the target sits after a scroll the screenshot never saw, and every marker and ripple lands on the wrong control. The box belongs to the screenshot taken just before the click.
- **Hidden duplicates report 0,0.** A mobile-only copy of a desktop button, or a file input behind its styled label, reports 0,0; place those taps from the screenshot.
- **A tap that leaves the site still needs a real next screen.** An order or contact button that opens WhatsApp, a payment page or a map has a destination the viewer expects to see. The button's real `href`, opened in a new page of the same phone context, is that screen. `wa.me` resolves to WhatsApp's own page showing the prefilled message, which proves the prefill better than any caption; a beat that only pans to the button leaves the tap with no response. Capture the destination for real; a placeholder number or account is labelled by the film's preview line instead.
