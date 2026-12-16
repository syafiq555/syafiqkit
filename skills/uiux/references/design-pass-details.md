# Design pass details

Detail behind the design-pass steps in `SKILL.md`, each section read at the moment its pointer names. Paths are relative to this folder (`references/`).

## Finding the page (step 0)

Measuring needs a URL a browser can open: the project's served URL (its `CLAUDE.md`, a `Run locally:` line, `.env` `APP_URL`, a Herd `*.test` host), started if it isn't running. A signed-in screen needs a saved login (`--storage-state`, § Saved login); `check-render` exits 2 on a sign-in page, and `impeccable detect` needs a `--cdp` route behind one. Record `Run locally:` and `Signed-in state:` lines in the frontend `CLAUDE.md`, beside `Token lint:`, so the next session doesn't rediscover them. An email or static page renders from its `.html` file. The browser is Chrome, Edge or a Playwright Chromium, and `CHROME_PATH` overrides the one found.

**A state that only a journey reaches** (sign up and a code, then a pick step, then a pre-filled form) has no URL a saved login opens. Capture it from a throwaway copy of the feature's own end-to-end spec: insert a full-page screenshot at each state, at a phone and a desktop viewport, wait about two seconds before each (an entrance fade captures blank), run the copy, then delete it. The spec's own fixtures and cleanup do the seeding. When the insertion is scripted, the screenshot paths contain `/`, so use another substitution delimiter. `check-render` stays the default wherever a URL reaches the state.

**A state that only server data reaches** (a warning the local records never trigger: a year with no holidays, a lapsed setting) is captured by editing the page's data in flight, never by changing a shared database. In a Playwright script, `page.route` the page's own URL, `route.fetch()` it, edit the server props in the HTML (an Inertia app's page JSON: replace `"missing":null` with the object the warning reads), and `route.fulfill` with the response's status and headers minus `content-encoding` and `content-length`. Launch Chromium with `--disable-features=BlockInsecurePrivateNetworkRequests,PrivateNetworkAccessSendPreflights,LocalNetworkAccessChecks`: without it a fulfilled document on a local host has every script and stylesheet refused as "not a secure context", and the page renders blank white with no page error. Say in the report that the state was injected. Several such states, layout options, or judges clicking while builders work: 📖 `real-page-lab.md` mounts the real page with props you write.

**A native app (Flutter) has no URL**, so `check-render`, `check-pass` and the web detectors cannot run; `probe-design-system.mjs` does read a Flutter repo (since 1.578.92: `pubspec.yaml`, theme classes of `static const` tokens, `lib/widgets/` with import counts, and literal `Color(0x`, `EdgeInsets`, `BorderRadius.circular`, `SizedBox`, `Duration` and `fontSize` numbers in screens). Render the app's REAL screens to PNG from a throwaway widget test instead: no simulator, backend or database. Start from `scripts/flutter-capture/screen_capture_test.dart` (copy it into the app's `test/` as a `zz_` scratch file and fill its three TODOs: theme, dependency wrapper, screens); it already carries the font, phone-size, scroll and small-phone handling below. Override the data providers with fakes (the repository, plus every provider the screen's `build` watches) and mock any plugin channel the screen listens to (the template's comment above `main`; unmocked, it fails the next test, not its own), load real fonts first with `FontLoader` from the SDK's `bin/cache/artifacts/material_fonts/` (`Roboto-*.ttf`, `MaterialIcons-Regular.otf`; the test default font draws boxes, and bold or medium text keeps drawing boxes until the theme's `textTheme` is `.apply(fontFamily: 'Roboto')` and a `DefaultTextStyle.merge` builder wraps the app), set `tester.view.physicalSize`, `devicePixelRatio` and `padding` for a 390x844 phone, wrap the app in a `RepaintBoundary` and write `toImage()` output inside `tester.runAsync`. A live state (playing, recording) comes from overriding the state notifier with a subclass returning fixed state; scroll-follow needs several pumps after the change. Directions are variant widgets built from the app's own atoms, drawn beside Today and laid out with `scripts/contact-sheet.mjs`. Draw the extremes too (empty, one, 20+, longest title): on 13/12/2026 the empty-library drawing was the only thing that caught a layout crash. Keep the harness out of the repo, record its recipe in the app's `CLAUDE.md`, and label the pass "check-render: not run: native app" with the captures you opened. `app-kit/scripts/lint.mjs` reads no `.dart` either, so that grep of your diff stands in for it. With no `PASS COMPLETE` possible, the pass is complete when its record holds: before and after captures of every changed screen (opened, extremes included), both isolated `impeccable` critique reports written on those captures, contrast measured from token hex values rather than estimated, the diff grep, and the motion moments with their frames, with and without reduced motion (`motion-routing.md` § Motion every screen ships), or "motion unverified: <why>"; `done`'s and step 6's demand for the `PASS COMPLETE` line reads as this list for a native app (13/12/2026: a Flutter brand pass met it this way and the critiques found the colour-meaning and contrast defects).

## Saved login (step 0)

Make one per account with `LOGIN_PASSWORD=… node ../scripts/save-login.mjs --url <login page> --email <login> --out <file>`, right before each batch (or take the file from the project's e2e setup). `check-render` then takes `--storage-state <file>`.

`impeccable detect` takes no saved login: behind one it reads the page through `--cdp` from a Chromium signed in with that file (steps: `../../impeccable/reference/critique.md` § Assessment B, the paragraph ending "close that browser afterwards"), because a source-file scan runs regex rules only.

## Reading an app's language (before the first edit)

- Read `frontend/CLAUDE.md` or a similar conventions doc. Docs name tokens and rules, but the answer is often a component already built for this job. If none exists, infer the language from sibling pages and shared components.
- A component reused in a new place brings its old audience: judge reuse by who reads it and what contains it, not by shared fields. Reuse the logic, rebuild the surface when either differs, and say so in the builder's brief (`design-incidents.md`, the staff-modal form).
- A new section must read as its siblings do on that page (same card, label and value pattern), so name the sibling in the brief.
- With no `Token lint:` line in any listed frontend `CLAUDE.md`: show the probe's raw-value counts, then ask once through `AskUserQuestion` whether to add a build-failing lint rule for raw values (ESLint, stylelint or oxlint, per the stack). Where the project runs none of those, or the breaches are Tailwind arbitrary values a linter config can't target cheaply, copy `scripts/token-lint-starter.mjs` to the project's `scripts/lint-tokens.mjs`: it has no dependencies, runs first in `build`, and checks only a `GUARDED` folder list that starts with the screens this pass cleaned and widens as each next one is cleaned, so untouched screens don't break the build. A Docker frontend stage that copies only source and config needs its own `COPY scripts/lint-tokens.mjs` line, or the deploy fails at `npm run build`. The probe reports it as present once `package.json` runs it. Record the answer in that `CLAUDE.md` as `Token lint: added <date>` or `Token lint: declined <date>`, so the next session doesn't ask.

## Reading an app's language: the probe

`node scripts/probe-design-system.mjs <repo root>` lists the token sources, the shared components with how often each is used, the files carrying raw colours, arbitrary values and inline styles, and whether a token lint exists. The brief names the atoms it found that this surface must reuse.

## Detector commands (step 2)

Run on the before page: `../impeccable/scripts/impeccable detect <page>`, and `taste`'s review path. Inside an app that is `app-kit/scripts/inspect.mjs --app <page>` and `app-kit/scripts/lint.mjs --app <changed source files or folders>` (both live under `uiux`, not `../taste`; lint reads source, so a URL returns "Not found"). On a marketing page (landing, company site, portfolio), `../taste/scripts/consistency.mjs <page> --profile <temp dir> --quick` and `../taste/scripts/copy-lint.mjs`. Signed out is not marketing: a sign-up, login, invite, apply or payment step is an app screen and takes the app path, since `consistency.mjs` grades it on landing-page rules (hero, h1, "needs a visual", page margins) and buries its few real findings (01/12/2026: 28 to 39 FAILs per direction on an apply step, two of them real). When the user said "design skills" (or "use all"), `impeccable`'s critique joins in the same pass: its `detect` output plus `Read` `../impeccable/reference/critique-rubric.md`, scored against the before page.

## Shop storefront home (step routing)

A shop's own storefront home (a marketplace or grocery home of product rails, deals and grids) is a shop screen, not a marketing page. `taste`'s page rules (one section per screen, the hero alone on the first screen) would strip what makes it a shop. Deal its directions as rendered prototypes from captured live shops, borrowing `taste`'s `photos.mjs` (licensed stand-ins) and `shoot.mjs` (captures).

## Rendering tools over text mockups

A dev-server page of the real components (SKILL.md § Scope and Blast Radius) shows type, weight, spacing and colour; where standalone HTML is allowed, Claude Design's tools (`mcp__claude-design__*`) or artifacts do too; box-drawing shows none of it, and the ASCII fallback happens silently. Use one where stakes are highest (page redesign, new visual direction, brand or palette), usually one `ToolSearch` away. Reserve text mockups for layout order and hierarchy.

## New look: the deal

Palette, type and layout language come from a script: `app-kit/scripts/draw.mjs --app` for screens inside an app (sheet: `app-kit/references/app-screens.md`), `taste`'s own deal for a public page. A deal that returns the style the app already uses is redealt (`draw.mjs` with another `--kind`). It is shown as two or three real screens beside today's, for the user to pick or reject. Each option is a whole direction: its own dealt hero and section layouts as well as palette and type (on a `taste` page, run its hero deal once per option so the history steers each to a different hero). Type or colour variants of one layout are a refinement to offer after the pick, not the options: on 11/12/2026 a redesign offered one layout in three font pairings, and once the user had picked one they asked for "other 2 designs so i can choose", which cost a second session.

In an app with components, the screens are copies of the real page on a temporary local-only route, built from its real components and data, with new parts as opt-in variants; never shipped. The pick replaces the real page, and the copies and unused variants are deleted. Standalone HTML is only for an app with no components yet or a look they can't express (`design-incidents.md` § Options built as HTML hid the real parts).

## Pass folder (step 1)

The probe's `--json`, each script's `--out`, `lint.txt`, and each `impeccable` reviewer's report saved as `critique-a.md` and `critique-b.md` all go into the one pass folder. `scripts/check-pass.mjs --help` prints the layout, and step 6's gate reads it. The before run belongs here too: with `--since`, check-pass grades only check-render runs newer than the last edit, so a before run's FAILs are the record of what the pass fixed, not a block on it (14/12/2026: two before runs failed a finished pass until this changed). Decide the `--selector` scope for a screen inside a shared app shell at step 1 (§ Captures, "A FAIL outside the change"), so the before and after runs measure the same region.

## Captures (step 4)

`scripts/check-render.mjs` captures 320, 375, 768 and 1280 px in each colour scheme and measures what a model reading a screenshot keeps missing; its check table, with each level, is in `scripts/README.md`. Captures go to a temp folder unless `--out` names one.

Flags for the screens that need them: `--storage-state` behind a login, checking the final URL is not the sign-in page; `--wait-for <css>` on any screen that fetches data after load, naming something only the loaded screen has, or phone captures grade its spinner; a state behind clicks, such as a modal, takes `--steps` with `--selector '[role=dialog]'`, rather than a hand-written capture script. Flags and step format in `scripts/README.md`.

**A FAIL outside the change is exempted by scoping, not by prose.** `check-pass.mjs` fails a pass on any FAIL in a pass folder's `report.json`, so an older shared part on the same page (an app shell's nav label, a neighbouring board) blocks a change that never touched it. Run the full page once into a folder outside the pass (the record of what was left and why), confirm no FAIL selector sits inside the changed region, then capture the pass folder's run with `--selector` on that region: `main` when only the shell fails, the new component's own selector (`section[aria-labelledby=...]`) when its neighbours do. The Design row names both runs (12/12/2026: nav and an older schedule board failed both screens of an Owes redesign whose own regions measured clean).

## Laptop widths and clickthrough (step 4)

Why a shared header or nav also runs `--widths 1024,1366`: the default widths (320 to 1280) and `taste`'s gate (1440, 390) both skip laptop widths, where a desktop menu runs out of room. Every language's labels get their own run, since a longer one collides first. 25/11/2026: a shop menu overlapped its header button at 1024 to 1439 px in English while every default check passed.

Clickthrough: `node ../scripts/record-clickthrough.mjs <url> --steps steps.json` at a phone and a desktop width. A screen people operate (ticks, steppers, toggles, drawers, search, dropdowns) gets one. Read its frame sheets for a control that greys, a label that flashes or a card that jumps after a click; no still capture shows those. The steps format is in `../scripts/README.md`.

## Look (step 5) {#look}

Open the after captures yourself, phone and desktop width. Several screens or directions at once go through `scripts/contact-sheet.mjs`, which lays their captures side by side in one image. The `-blur8` capture is NN/g's squint test: the main element and the groups should still separate when blurred. The script cannot judge hierarchy, crowding or readability, so the last edit is opened by eye as well (§ Captures a static shot misses, `verification-checklist.md`).

## Showing on a phone (step 6)

A path or Markdown image sent to a user on a phone (Remote Control, the mobile app) renders as "Load Image", and tapping it asks to open a Mac path as a web link. The gallery pane is desktop-only. Send the pictures with `SendUserFile` (`display: render`). 22/11/2026: the user asked twice to see the shots. Show the step-6 pictures through `show_image` where that tool exists; otherwise name their four file paths in the reply.

## Check-pass capture names (step 6) {#check-pass-captures}

The four step-6 pictures are check-render's `w375-…-top` and `w1280-…-top` captures, before and after the change. A native app has no web gate: its record is listed in § Finding the page (step 0), native app.
