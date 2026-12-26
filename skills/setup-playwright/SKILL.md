---
name: setup-playwright
description: >
  Set up or harden a Playwright E2E suite: config, auth storage state, first spec, or flaky specs that
  race or time out as workers rise. Use whenever tests pass on one machine and fail elsewhere, even if
  unnamed. Phrases: "set up playwright", "our e2e tests are flaky", "specs pass alone but fail together".
---

# Set Up / Harden a Playwright E2E Suite

Two entry points: **scaffolding** a suite that doesn't exist yet, or **hardening** one that isn't trusted.

A suite that passes locally and nowhere else is the common state, and the causes are almost always one of five: workers sharing rows, fixture data nobody seeds, auth that trips a rate limit, a local server that can't serve the requests parallel browsers make, or the browser/environment itself differing from wherever it's failing.

## Establish first

Before either path, these facts, read from the app's own conventions rather than an assumed stack, decide most of what follows:

| Question | How to settle it | Why it forks the work |
|---|---|---|
| Is a dev server already running? | Check the project's own docs/CLAUDE.md for a local URL before adding a `webServer` block | Herd/Valet/Docker setups already serve the app; adding `webServer` there makes Playwright fight the running one |
| What creates test data? | Look for a seeder/factory layer; ask if there's none | Decides whether fixtures come from a seeder or from hardcoded rows you'll have to replace later |
| Is the login endpoint throttled? | Grep the route's middleware for a throttle/rate-limit | Decides whether auth can drive the UI form at all, see Auth below |
| Does the failure reproduce with no data race, no missing fixture, and no throttle? | Rule out the other three first | Points at environment/browser drift, see below |

## Scaffolding a new suite

Install with `npm i -D @playwright/test && npx playwright install chromium`, through the project's own package manager (a pnpm project: `pnpm add -D` and `pnpm exec playwright install chromium`). The scaffold stands when the config has a `setup` project (auth) that the main project depends on, `baseURL` pointing at the running dev server, and `ignoreHTTPSErrors` if that server uses a self-signed cert, and `package.json` has a script that runs the suite. Snags on the way:

- pnpm 10+ may write a `pnpm-workspace.yaml` holding the placeholder `esbuild: set this to true or false`, which is invalid YAML for the setting: set it to `true` and re-run `pnpm install`.
- Add package scripts by editing `package.json`, since `pnpm pkg set scripts.e2e:public=...` rejects a colon in the name.
- On a Filament login form, `getByLabel('Password')` also matches the show/hide buttons and fails strict mode, so locate the password with `getByRole('textbox', { name: 'Password' })`.

Specs that post to a real integration handler need the `BASE_URL` refusal under "Specs that post to real integration handlers" below, written into this first config.

Set these explicitly even at Playwright's defaults, since they stay invisible until you tune them: `timeout` (30s), `expect.timeout` (5s), `forbidOnly: !!process.env.CI`, `retries` (0 local / 2 CI), `workers`, and a CI-aware `reporter`.

Local `retries` stays at 0: a retry re-runs a whole `describe.serial` block from the start, so it converts the fixture races this skill exists to remove into intermittent passes.

Write the first spec against a flow the user actually cares about, and follow the assertion rules below from the start. If it will compare screenshots pixel for pixel, the zero-tolerance note under "Environment and browser drift" comes before the first baseline.

## Hardening an existing suite

### One browser project covers one viewport

A suite with a single desktop project silently has no coverage of any layout that changes below a breakpoint. 📖 `references/hardening-incidents.md#viewport-coverage` for the examples and why the gap stays quiet.

Responsive layout swaps call for a second project with a device descriptor, running just the tagged specs that assert them, since most specs assert data, which does not change with width.

The half that's easy to miss: **the tag needs both a `grep` and a `grepInvert`.** Restricting the mobile project alone leaves desktop still matching those files, so they run at desktop width, where the mobile-only markup does not exist, and fail for the wrong reason. The result is a red suite that looks like the new specs are broken:

```ts
{ name: 'chromium', use: { ...devices['Desktop Chrome'] }, grepInvert: /@mobile/, dependencies: ['setup'] },
{ name: 'mobile',   use: { ...devices['Pixel 7'] },        grep:       /@mobile/, dependencies: ['setup'] },
```

The split is proven when each project, run separately, reports a different count, since a tag typo yields a mobile project that silently matches nothing and reports as a pass.

A layout sized to the screen (a pinned scroll scene, a sticky stage, a `100svh` hero) needs specs inside the mobile project that call `page.setViewportSize` to 375×667 and 320×568 and assert the key element and action still fit, because the descriptor alone passes while a shorter phone clips. 📖 `references/hardening-incidents.md#viewport-coverage` for the Pixel 7 measurement.

### Failures that grow with the worker count

The signature: element-not-found and page-load timeouts spread across unrelated specs, rare at one worker and common at several. **Load one page the way a spec loads it and count its requests by host and path** (a short script with `page.on('request')`, grouped). That count names the mechanism in half a minute, so take it ahead of any settings change. The usual culprits it shows, and the wrong theories a suite tends to get blamed for, are at 📖 `references/hardening-incidents.md#worker-count-signature`.

To get the load right, stub in the shared fixture what no spec reads, serve static files from disk, and pick the worker count from a measured pass rate, since the core count says nothing about what the local server can serve.

**A fix that consists of stopping a process is not a fix until you know what starts it.** A process restarted mid-run turns the second half of the suite into noise that reads as fresh failures, which is what happens when a run never re-checks something stopped earlier in the session. So each run re-checks that it is still stopped (port listener, the hot file it writes), or runs under a watchdog.

When what starts it is the local host's own tooling (a site manager that relaunches the project's dev command after it dies), make the run immune instead: the developer keeps hot reload and the tests get the build. 📖 `references/hardening-incidents.md#hot-file-immunity` for the Laravel/Vite switch and the guard change, read when a run serves the dev server again.

Make each failure carry its cause, so the next diagnosis reads rather than guesses: a shared fixture that fails a test the moment the app shows its crash screen (a page binding plus `page.close({ reason })` interrupts the pending wait with that message), covers popups and calls still in flight, attaches the same-origin failed requests, 5xx and errors printed inside a 200, and raises its own error even when the test already failed (else the cause sits in an attachment beside `Received: undefined`), and `trace: 'retain-on-failure'` (`'on-first-retry'` with local retries at 0 never saves one). 📖 `references/fixture-snippets.md#server-errors` for the fixture and its probe. A save that fails only in full runs is often a field the page fills after load: 📖 `references/hardening-incidents.md#late-loading-field`.

### The cross-file race

The signature: two spec files that each pass alone fail together, on assertions unrelated to what either one mutates.

`test.describe.serial` orders tests only *within* one file. Under `fullyParallel`, two files touching the same rows land on different workers and interleave, and no Playwright construct serialises them, because the database is external to the runner and workers are separate processes.

A fix shows as a moved failure RATE, so reproduce the race first: take a baseline over enough runs that the failure appears more than once, then require the fix to move that same number. The rate comes from looping whole runs and counting, since `--repeat-each` yields none on a `describe.serial` file. Confirm a collision from `--reporter=json` output written to a file, by `parallelIndex` (not `workerIndex`) and start times. 📖 `references/hardening-incidents.md#race-repro` for the mechanism.

A correlation is not yet a mechanism, so before acting on "X fails because Y", run the one command that would differ if Y were false.

**Fix by partitioning, because a lockfile mutex does work but becomes a global bottleneck and fails in ways that read as unrelated bugs.** Give each worker its own data (its own account/tenant/org and everything hanging off it) so no two can collide. 📖 `references/hardening-incidents.md#partition-not-lock` for the stale-lock and hook-timeout failures. A report or count that totals the whole table can't be partitioned by rows: filter it by a key seeded per worker and assert before/after deltas (📖 `references/fixture-snippets.md#aggregate-report`, with a dependency-free reader for a downloaded `.xlsx` at `#xlsx-reader`).

Partition on `workerInfo.parallelIndex`, since `workerIndex` keeps incrementing as replacement workers spawn. 📖 `references/hardening-incidents.md#parallel-index` for the measured collision.

Then cap `workers` at the number of fixture sets you seeded, and assert it, since a machine with more cores silently re-creates the race:

```ts
if (workerInfo.parallelIndex >= FIXTURE_COUNT) {
  throw new Error(`${workerInfo.parallelIndex + 1}+ workers but only ${FIXTURE_COUNT} fixture sets; workers would share rows.`)
}
```

### Fixture data nobody seeds

Specs that hardcode local row ids work on one machine until someone resets the database, then fail as confusing assertion errors far from the cause.

The fix is a seeder building N self-contained fixture sets, one per worker, idempotent so a re-run repairs a partial wipe. It writes known-password accounts and would be destructive against real data, so guard it to local/dev/test environments and verify that guard with a negative control (run it with the env var flipped and confirm it refuses).

**`firstOrCreate`-style helpers apply their defaults only on insert**, so a re-run never repairs a column a killed worker left mutated, and the "just re-run it" recovery silently does nothing. Re-assert those fields explicitly after the create. 📖 `references/hardening-incidents.md#seeder-mechanics` for the parent-FK scoping rule.

Tidy fixtures alone let a form pass every spec and fail on the first old record, so seed the untidy shapes real data holds too (an empty JSON column, a legacy row missing a newer foreign key, a record with no optional children). To run a spec on the rows a server really holds: 📖 `../pull-db/references/test-copy.md`.

The seeder is done when a second run leaves row counts unchanged, a sabotaged field reads back repaired after a re-run, and a precondition check fails naming any missing rows and the exact seeder command.

### A local dev server that serves the dev database

When the app runs locally under a server that reads one env file (Herd, Valet, a Docker app container), specs pointed at it write into the developer's working database. CI already avoids this with its own database; give local runs the same thing rather than another cleanup script. Run a second app process on its own port with the database overridden in that process's environment, point `BASE_URL` at it, and keep the plain run against the dev server untouched for quick checks. The runner must refuse any database name that isn't the test one, start its servers so stopping it stops everything they spawned, and keep login state in its own folder. 📖 `references/isolated-database-run.md` for the runner's shape and the traps a first run hits.

**Specs that post to real integration handlers (a payment callback, a device receiver, a password mailer) make the target a safety matter**, since a `BASE_URL` left pointing at a shared or client server sends those posts for real. Have the config throw unless `BASE_URL`'s origin, host and port both, is one of the local run's: a remote server tunnelled to `127.0.0.1` passes a host-only check.

### Auth, and the throttle that breaks it

Driving the login **form** once per identity is the obvious approach, and it stops working once the suite needs more than a handful, because login routes are commonly rate-limited per IP, and the SPA swallows the 429, so the spec hangs on a login page that reads as a broken selector.

Grep the login route's middleware for a throttle before choosing. Behind one, authenticate through the API (one request per identity), write `storageState` by hand and reuse a still-fresh state file instead of re-authenticating every run.

Build that state from what the app actually persists, since an assumed shape misses things: log in once through the UI, dump `storageState` and mirror those keys. 📖 `references/hardening-incidents.md#persisted-state` for the token-level and role-payload traps.

**A throttle applied as route middleware counts successful logins too, so caching state does not save the specs that log in through the form on purpose** (a landing-after-login test, a wrong-password test). Reset the counters for the fixture accounts before each run, from the idempotent seeder or whatever runs before the suite (`globalSetup`, a setup project). 📖 `references/hardening-incidents.md#throttle` for the limiter's key format and how to prove the reset works.

Cap the setup project's parallelism (`fullyParallel: false` on that project, since `workers` is not a per-project option) so a cold start doesn't burst.

**Caching the state and still paying for it every run is the common end state: `dependencies: [setup]` re-runs the whole setup project whether or not the cached state is fresh, so you wait on a login you already have on disk.** Iterating goes faster with `--no-deps`; drop it when auth genuinely changed (a seeded reset, an expired token, a login failing at the app layer) or when a failure implicates the session. 📖 `references/hardening-incidents.md#no-deps` for the measured cost.

### Environment and browser drift

The signature: "works on my machine", with the three checks above all clean.

Look for what differs from the failing machine, the browser binary first: `npx playwright install --with-deps` pins the exact Chromium/WebKit/Firefox build the test was written against, so a machine that ran `playwright install` at a different time can silently diverge from CI or a teammate's machine. Timezone/locale (date and currency assertions) and installed system fonts (layout-sensitive screenshot/pixel assertions) differ by machine too, and neither shows up as a Playwright error, just a wrong value or a failed visual diff.

**A screenshot assertion with zero tolerance (`toHaveScreenshot` or `toMatchSnapshot` at threshold 0, `maxDiffPixels: 0`) can fail on the same machine with the same code, because Chrome's GPU rendering is not deterministic.** Gradients and soft edges shift a few pixels from run to run, which looks like a flaky app. Before trusting such a suite, run it twice with no change and confirm the images are identical. If they differ, launch Chromium (these flags are Chromium-only, and they do not make a baseline taken on one OS match another) with `launchOptions: { args: ['--disable-gpu', '--force-color-profile=srgb', '--disable-lcd-text', '--font-render-hinting=none'] }`. Re-run that check yourself: a setting that makes every run match is also what a check that cannot fail looks like. 📖 `references/hardening-incidents.md#zero-tolerance-proof` for the repeat-run result that showed it. A pixel test that fails on a rerun with no code change tempts you toward `maxDiffPixels`, but loosening the threshold hides real one-pixel regressions, so the fix is the determinism flags.

### Assertion and locator conventions

Prefer role/label/text locators over CSS. Web-first assertions (`await expect(locator).toBeVisible()`) retry until the condition holds, where `expect(await locator.isVisible()).toBe(true)` checks once and does not; likewise wait on a condition, since `waitForTimeout` only guesses at one.

Two that repeatedly catch real bugs:

- Assert absence with `toHaveCount(0)`, since `not.toBeVisible()` passes for something rendered off-screen or inside a collapsed section while it is still in the DOM.
- A blank or errored page satisfies every `toHaveCount(0)` in the file, so an absence-only spec passes hardest exactly when the app is most broken: ahead of an absence assertion, assert something that only a working page shows.

The success toast proves little, so prove a save by reloading and reading the value back. 📖 `references/hardening-incidents.md#save-proof`. A spec that stubs the API with `page.route` proves only that the screen renders a given reply; keep at least one unstubbed round-trip per write path.

**A spec that asserts state it never establishes passes vacuously.** To prove it is not vacuous, invert its fixture in the database and re-run (to check a gate, remove the guard): it must go red. If it still passes, confirm the mutation landed before calling the spec vacuous. 📖 `references/hardening-incidents.md#vacuity`.

### Recording the run as video

Worth wiring even when nothing is failing. Offer it once a suite covers real user journeys. A designed launch or promo video is `video`'s job. 📖 `references/recording-video.md#why-record`.

Video is a **context-creation** option: `use.video` reaches only the runner's own `page` fixture, so hand-built contexts (a multi-party flow with two sessions open) need the context-level `recordVideo` option. Setting only one leaves half the suite silently unrecorded. 📖 `references/recording-video.md#context-creation` for the two-directory gather.

- **Encoding stops the moment a context closes**, so hold each context open briefly behind the recording flag. 📖 `references/recording-video.md#encoding-naming`.
- **Name the file after the test** from inside the test while the page is open, through one close helper, since the runner reports a hand-built context's file nowhere.

**A green run does not show what the recording holds, so look at a frame.** Extract one near the end and view it before the file reaches the user. 📖 `references/recording-video.md#verify-frame` for the ffmpeg command and each trap, including the rebuild before grading.

Config placement is a trap: `test.use({launchOptions: {slowMo}})` cannot sit inside a `describe` block. Put it at file top level, gated by the recording flag. A per-test timeout raise is legal inside the block via `describe.configure`. 📖 `references/recording-video.md#placement` for the exact error text.

**Gate the framing, not the claim**: reveal, pace and hold go behind the flag, while every `expect` runs in recording and normal runs alike, since a gated one runs only when someone records. An API read verifies state; the rendering needs its own assertion. 📖 `references/recording-video.md#gate-framing`.

Content below the fold or not yet populated is missing from the film, so scroll the subject into shot and perform any interaction the spec skips, both behind the same flag. 📖 `references/recording-video.md#viewport-framing` for the cropped-modal case.

## CI

Wiring CI is often the stated goal and is frequently the wrong next step. Check the pipeline's triggers: a step on deploy branches only gates *after* merge. CI also needs fixture rows, so the seeder is a prerequisite, not a parallel task. Where CI should stay deferred, say so plainly with the reason.

## Report

Give the user the numbers, not adjectives: tests passing before and after, the race reproduced at N/8 before and 0/8 after, and the exact command to run the suite including any seeding step. If something was deliberately not done (CI, a fix that fought the framework), say so and why, so it does not read as an oversight.
