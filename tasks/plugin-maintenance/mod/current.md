<!--LLM-CONTEXT
Status: ✅ Shipped through 1.410.0; row 40 (1.414.0) is on origin/master, not yet seen live; row 41 (1.437.2) pushed to master 16/11 (2eec082), columns seen live, marks, grid and scroll not yet.
Domain: plugin-maintenance/mod; not here: how a session finds and reads task docs (read-summary, domain index) → doc-routing/
Gotchas (critical; full list in ## Critical Gotchas below):
  - The host loads `hooks/src/mod.js` and follows its imports; past an import `$` goes only into a `function name($)` declaration, `$` is never put in an object, and a save that fails to load keeps the OLD module running
  - A reload swaps the mod only when it reports "re-read from its folder" (directory source, measured 2026-10-16); otherwise only a new session loads a changed one
  - Older Claude Code versions are unverified against a `modules` key sharing `hooks.json` with the ruleset hook
Related: ../project-docs/current.md (ESSENTIALS entry `{#mod-one-file}` extracts The Mod), ../output-style-hook/current.md (shares `hooks/hooks.json`)
Last updated: 2026-12-14 (row 56, 1.589.0: wide pictures cut into stacked pieces on a phone. Before: row 55, 1.588.0: Herdr pictures at 24 rows like every terminal. Before: row 54, 1.587.0: Herdr pictures at 18 rows plus an Open button on every read and answer image. Before: row 53, 1.581.0: pictures fit half the screen, `show_image` writes a Moshi visual for the phone. Before: row 52, 1.580.19: phone-width layout, shipped as b8b7fe66. Before: 2026-12-07 row 51, 1.541.0: setting read from parent folders; rows 49 and 50 seen live in a terminal, issue #40 closed. Before: 2026-12-06 row 50, 1.540.0: flat task docs named in `.claude/syafiqkit.json`; earlier the same day: condensed, row 49 released as 1.539.0. 2026-12-14: condensed, rows 46 to 51 and Doc discovery detail moved to decisions/)
-->

# Plugin Maintenance: The Mod Summary

## Quick Start {#quick-start}

**Where we are**: The mod is a Claude Code mod inside the main plugin: a band above the prompt, a `/task-docs` reader, a `/changes` source-control view, an image gallery, an Enhance button, Typst-rendered task docs, pictures under Claude's terminal answers, and each image Claude reads drawn under its Read row (row 44).

**Immediate next actions (in order)**:
1. Row 56 (1.589.0, pushed as 8d334913, 14/12/2026): on a phone (about 46 columns) a picture wider than 2.5:1 now draws as 2 to 4 stacked pieces, since width, not the 24-row cap, made a 9-frame click-through sheet draw 5 lines tall; a Mac still draws it whole. Shipped without a score loop or a phone check, at Syafiq's call: next is reading a wide picture in a new Herdr session on the phone (§ Next Steps → Verify, first item).
2. Row 55 (1.588.0, 14/12/2026): Herdr pictures at 24 rows like every other terminal (Syafiq's pick "24 for everyone"; stock Herdr lags more on scroll, his iTerm2 fork does not, and the mod cannot tell them apart). Row 54 (1.587.0): an Open button on every read and answer image. Row 53, smaller pictures (10 rows under Herdr, raised to 18 by row 54, 24 by row 55) and pictures on the phone (1.581.0, then 1.583.0, pushed 14/12/2026): Moshi Chat View needs Moshi Pro, so Syafiq chose the free route: the pictures prompt (`ANSWER_PICTURES_PHONE`, every terminal session) sends phone pictures through the WhatsApp tool's `send_to_self` (no approval, own chat only; `tools/whatsapp-mcp/CLAUDE.md`), and the `::moshi-visual` line is used only when asked. Next: the first real `send_to_self` after `/mcp reconnect whatsapp`, and the 10-row preview in a new Herdr session (§ Next Steps → Verify, first item).
2. Row 52, the phone layout (1.580.19, pushed to master as b8b7fe66 on 14/12/2026): Syafiq tries it on the phone first, then says "commit and push"; 1.580.17 showed a blank doc body there (14/12/2026).
3. Rows 49 to 51 (1.539.0 to 1.541.0, issue #40, closed 07/12 with a reply): seen live in a terminal; Desktop **New** check still owed (§ Next Steps → Verify, its Rows 49 to 51 line). A reply from Munajaf reopens the work.
4. 1.514.6 (shipped 03/12/2026 as 602570db, scored 19/20, `decisions/score-loop-1514-line-count.md`): not yet seen live; open `/task-docs` in a new session and check a known 200-line `CLAUDE.md` reads 200, not 201.
5. Every other build shipped before being seen: one line each in § Next Steps → Verify, steps in `decisions/live-checks-pending.md`; a fix found there ships as a new version.

**Key facts for cold start**:
- Host: `hooks/src/mod.js` loads and follows its imports (folders `core`, `docs`, `git`, `prompt`, `views`, `answers`); every `$` call goes through `core/api.js`. When a pane misbehaves, read `~/.claude/doc-pane-cache/mod.log` first.
- Seen live: Desktop pages worked 2026-10-11 (overview, All diffs, file page, gallery). Most later builds are unseen; the ⏳ marks in Task Status say which. Not yet used by colleagues.
- Tests: `claude plugin test .` from the repo root (`hooks/register.test.ts`); validate: `claude plugin validate .` (`--strict` fails on three standing warnings, so judge by the plain run).
- Off switch: `SYAFIQKIT_MOD=0` keeps the skills and stops what the mod draws and runs, but its hooks still subscribe at load; `claude --safe-mode` drops everything. Since Claude Code 2.1.327 the mod no longer stops Code Mode starting; the owner left Code Mode off anyway (`decisions/design-calls.md` § D-code-mode-not-now).

**Gotchas that will trip you**:
- Mods need Claude Code 2.1.287 or later (Desktop 2.1.286). Nothing draws in `claude -p` or on a phone on Remote Control, and a cloud session draws "not in every session" (phone row under Critical Gotchas). Desktop draws only in a local session started there (see the Desktop row under Critical Gotchas).

## Decisions Files {#decisions-files}

**By question**:

| Read | When |
|------|------|
| `decisions/builds.md` | What a numbered build (rows 1 to 28) does and what was seen live |
| `decisions/design-calls.md` | Why something is built the way it is, and which calls were the user's |
| `decisions/live-checks.md` | The step-by-step check for a build, and what the close-frame and reload investigations measured |
| `decisions/session-history.md` | Earlier sessions' user decisions and measurements |
| `decisions/score-loop-*.md` | A build's brief, rubric, rounds and held headroom: `pictures-fit` (53), `1477` (rows 44, 45), `1491` (46), `1505-doc-reader` and `doc-reader-followups` (47), `skill-limits` (48), `1514-line-count` (1.514.6), `1539` (49), `1540-flat-task-docs` (50), `parent-task-doc-setting` (51), `phone` (52), `1496` (the 1.496.0 review) |
| `decisions/enhance.md` | The Enhance button: research evidence, the study of 3,908 past prompts behind its rewrite rules, the user's calls, headless-run measurements |
| `decisions/pictures.md` | The cc-intelligent-ui study, what it proved about mods, the user's calls on rendered docs and answer pictures, live measurements, licences |
| `decisions/architecture-detail.md` | The full text of the Doc discovery, Enhance, Answer pictures, Changes pane and Repos rows, and the phone probe |
| `decisions/builds-29-48.md` | What builds 29 to 48 do, in full, and what was seen live |
| `decisions/builds-49-50.md` | What builds 49 to 54 do, in full |
| `decisions/live-checks-pending.md` | The step-by-step live check for every open Verify line below |
| `decisions/open-backlog.md` | The evidence behind each backlog line in Next Steps |

## Overview

The user wanted the plugin's daily jobs (commit, commit and push, done, read a task doc, ship, shrink, refresh, merge) one press away, a rendered task-doc browser that costs no model tokens, a changed-files view so VS Code is not needed to review Claude's changes, and e2e screenshots shown in the pane instead of as a `/tmp` path. A mod is the only mechanism that can draw in the interface. It runs with the user's permissions, so anything that acts for the user is a button, and the risky ones show the exact message first.

---

## Architecture / Data Model

| Part | How it works | Notes |
|-------|-------|-------|
| Band above the prompt | `▤`, then quiet `plain` tools `e: enhance`, `d: docs`, `g: changes N`, `i: images N` (only with gallery images), then the done › commit › push › ship chips (rows 37 to 39, `git/wrapup.js`); an Enhance row while a run is going or done. No menu: `/sk` was removed in 1.477.0 (row 45) | Keeps drawing beside an open pane but drops its hotkeys, because the pane owns `c`, `d`, `g`; `redrawBandAfterClose` restores them (1.405.0). The Changes count excludes untracked files (`-uno` status every 5 s); the pane lists them |
| Pane views | `menu`, `list`, `doc`, `decision`, `confirm`, `changes`, `change-file`, `change-all`, `discard`, `images` | One pane id (`doc-pane`), state in module variables |
| Changes pane | From 100 body columns: a fixed-width tree (Staged first, then Changes) beside the diffs, under one toolbar. Below 100 columns the tree is a list, a file press opens its own page, and `All changes` is its own screen | Status polled every 2 s, reads through the serial `gitRun` queue, pages windowed. Signature, cache key and load rules: `decisions/architecture-detail.md` § Changes pane |
| Repos | `git/repos.js`: the session folder's repo plus subfolders one level down holding `.git`; `Add repo` takes any path | Shown only when more than one repo is visible; `state.changes` is always the ACTIVE repo's data. Details: `decisions/architecture-detail.md` § Repos |
| Gallery | `show_image` tool (`$.tool.register`, `isDeferred: false`) adds absolute PNG paths under 12 MiB; the pane never opens by itself | Up to 12 images, stacked, newest first, each with Open in viewer. Terminal: `Image` from `{ png: base64 }` up to 2 MiB. Desktop (`e.surface === 'desktop'` and `Svg` resolves): the PNG inside an `<image>` in an `Svg`. Size fallbacks under Gallery detail |
| Commands | `/task-docs` list, `/changes` source-control view (the `/sk` menu was removed in 1.477.0, row 45) | `immediate: true`, so no model turn; all return `{}` |
| Doc discovery (row 46) | `docs/discovery.js` walks up from the session folder (never past home), then adds child and deeper repos holding `tasks/` as `nested:` groups; Rules and Project docs come from the nearest folder only | One Task docs section per root. Walk limits, fold keys, `state.docsFrom`, the session-folder and nothing-found lines: `decisions/architecture-detail.md` § Doc discovery |
| Enhance | `prompt/enhance.js`: `$.prompt.read` → headless haiku `claude -p`, first as a read-only fork of the live session, then unforked running `/syafiqkit:read-summary`, last a `quick read` fallback; a lasting fork failure skips the fork for the session; a result not from the fork is marked `chat not read` (1.496.0). Full mechanism: `decisions/architecture-detail.md` § Enhance | `state.enhance.phase`: `idle`, `running`, `ready`, `done`; Cancel and the 3-minute stop don't wait on output; spinner redraws the band alone. Evidence and calls: `decisions/enhance.md` |
| Diagram cache | `~/.claude/doc-pane-cache/<hash>[-dark].png`, valid once its `.ok` exists | PNG from pinned `@mermaid-js/mermaid-cli@12.0.0` via `npx` (`-t dark -b transparent` on a dark theme), read back with `$.fs.read({ as: 'bytes' })` |
| Rendered docs | `docs/typeset.js`: each Markdown part becomes Typst pages (`hooks/render/md.typ`, chunks at headings or 40 lines), cached in `doc-pane-cache/typeset/<key>-{p}.png`, drawn as `Image` `{ file, format: 'png' }` | Terminal only; `t` toggles Text view. Typst found on PATH or Homebrew paths, else plain text with a hint. The key carries `TYPESET_RENDER_VERSION`, width, theme and cell size. Pages average about 320 KB, so once every page is ready the body is windowed (row 36) |
| Answer pictures | `answers/pictures.js`: a `ui.render` hook on `AssistantMessage` appends Images for mermaid, `$$` math, `![..](path)` images and video paths (max 4 files) after the text node | Stands aside when the tree already has an `Image` (cc-intelligent-ui); redraw via `picturesTick`, read by a row only while one of its own pictures is still being made, finishes coalesced per 250 ms (29/11/2026: React #185 crash on scroll in an image-heavy session); `SYAFIQKIT_MOD=0` skips both picture views; no switch since 1.477.0 (row 45). Full text: `decisions/architecture-detail.md` § Answer pictures |
| Host calls and state | `core/api.js` holds one `host*` wrapper per `$` method; atoms `enhanceTick` and `picturesTick` are declared in `types/index.d.ts` (`plugin.json` `types`) | Discard asks through `hostUiAsk` (Claude Code's question box); a dismissal discards nothing |

**Gallery detail**: `svgPicture` caps width 720 and source 90,000 characters; Desktop draws an oversize PNG from a `sips` JPEG copy (`shrinkForDesktop`), else the viewer button; `All` stops when the page is full. Full bullets: `decisions/architecture-detail.md` § Gallery detail.

---

## Files

- `hooks/src/` (source), by folder: `core/` (constants, the only hex values; state; `run.js`, the serial `gitRun` queue; `log.js`), `core/api.js` (the only place `$.noun.method` is spelled), `docs/` (discovery, markdown, images, diagrams, reader, gallery, `typeset.js`), `git/` (status, diff, `syntax.js`, actions, repos, controller, `wrapup.js` for the chips), `prompt/enhance.js`, `views/` (band, pane, menu, list, doc, changes, images, `ui.js`, `desktop.js`), `answers/pictures.js`, `mod.js` (the `register` wiring).
- `hooks/render/`: vendored Typst template and packages (`NOTICE.md` lists licences). `types/index.d.ts`: the state contract for the two atoms. `hooks/register.test.ts`: kit tests. `hooks/hooks.json`: `modules: ["./src/mod.js"]` beside the ruleset `hooks`.
- `hooks/CLAUDE.md`: the mod's rules, host traps, debugging and what it runs (moved out of the root `CLAUDE.md` 2026-10-16). Read it before mod work; its automatic load on reading a `hooks/` file is unverified.
- `docs/ARCHITECTURE.md` §8: host-API traps. `docs/ARCHITECTURE-ESSENTIALS.md` `{#mod-one-file}`.

---

## Task Status

Detail, evidence and what was seen live per row: `decisions/builds.md` (rows 1 to 28) and `decisions/builds-29-48.md` (rows 29 to 48) and `decisions/builds-49-50.md` (rows 49 to 54).

| # | Task | Status |
|---|------|--------|
| 1 | Menu and band: one-press Commit and Done (Done confirm and Hand off form removed in 1.414.0) | ✅ |
| 2 | Task-doc browser: filter, recents, size badges, pickable open items, decisions pages | ✅ |
| 3 | Mermaid as pictures; iTerm2 needs `CLAUDE_CODE_FORCE_TERMINAL_IMAGES=1` (Critical Gotchas) | ✅ |
| 4 | Session handoff (haiku summary), Resume starts with `/syafiqkit:read-summary` | ❌ removed in 1.414.0 (user, 27/10/2026) |
| 5 | Done confirm with optional hand-off afterwards | ❌ removed in 1.414.0: Done sends in one press |
| 6 | README front door and `/commit push` wording | ✅ |
| 7 | Source split into `hooks/src/` and bundled; Wrap up renamed Done | ✅ |
| 8 | Diagrams without `mkdir`/`mv`/`openssl` (Windows) | ✅ built, untested on Windows |
| 9 | Real-session soak, older-client check, `SYAFIQKIT_MOD=0` via shell and via settings.json | ⏳ |
| 10 | Decisions file over 40 KB flags its doc; Condense and Split on decisions pages | ✅ |
| 11 | Docs list under folder headers, five recents on top, over-limit flags | ✅ seen on an 8-doc repo only |
| 12 | `/changes`: tree plus stacked diffs, stage/unstage/discard | ✅ seen live except the last fix round |
| 13 | `show_image` gallery, one scrollable stack, Desktop `Svg` and `sips` copies | ✅ terminal and Desktop picture seen; ⏳ `sips` copy and 12-picture stack |
| 14 | `/changes` on big and multi-repo change sets | ✅ built; ⏳ not seen live |
| 15 | `/changes` hidden-staged hint and `Doc` / `Open doc` | ✅ built; ⏳ not seen live |
| 16 | `/changes` in Claude Desktop (narrow layout, `view` per group) | ✅ seen in Desktop |
| 17 | Desktop redesign of every pane | ✅ partly seen; ⏳ light theme, doc reader, confirm |
| 18 | Long pages draw only rows near the scroll position | ✅ Desktop seen; ⏳ real terminal |
| 19 | `mod.log` and tree checks | ✅ |
| 20 | Main-doc tag in `/task-docs` (1.389.0) | ✅ built; ⏳ not seen live |
| 21 | Stage all on the Desktop diff page, floating ↑ Top (1.390.0) | ✅ built; ⏳ press after the blank-page fix unseen |
| 22 | Syntax colours in `/changes` diffs (1.391.0) | ✅ built; ⏳ not seen live |
| 23 | Pinned bars on Desktop (1.392.0) | ✅ built; ⏳ not seen in Desktop |
| 24 | Copy and Open in editor on doc pages (1.395.0-1.395.1) | ✅ built; ⏳ not pressed in Desktop |
| 25 | Close crash fix (1.395.2), non-text diffs (1.396.0) | ✅ built; ⏳ not seen in Desktop |
| 26 | Terminal `/task-docs` open items (1.396.3 to 1.397.3) | ✅ hover group seen in 1.397.1; ⏳ rest unseen |
| 27 | Narrow panes: toolbars wrap (1.398.2, shipped in 1.399.0) | ✅ shipped; ⏳ unseen live |
| 28 | Narrow lists (1.398.3, shipped in 1.399.0) | ✅ shipped; ⏳ unseen live |
| 29 | Enhance button (1.400.0 to 1.405.2; reads the session 1.490.0 to 1.493.0) | ✅ built, seen in Desktop 2026-10-16; session fork pressed live 27/11; ⏳ 1.493.0 lasting-failure rule, `read this chat` and `chat not read` chips |
| 30 | Band beside an open pane, hotkeys off while open (1.405.0); a band press switches the view in place | ✅ built; ⏳ unseen live |
| 31 | ES modules from `hooks/src/mod.js`, no build step; `host*` wrappers; version from `plugin.json` (2026-10-19) | ✅ built; version now on the `/task-docs` list |
| 32 | Discard through Claude Code's question box | ✅ built; ⏳ unseen live |
| 33 | Typst-rendered `/task-docs`, Text view toggle | ✅ built; first try drew blank, fixed since; ⏳ unseen |
| 34 | Pictures under answers: mermaid, `$$`, images, video frames; dark Mermaid; prompt section | ✅ diagram, math, PNG seen live 2026-10-19; ⏳ video frame, dark Mermaid, prompt section |
| 35 | Local companions in the CLAUDE.md chain; doc rows flag only near or over-limit files | ✅ built; ⏳ redesign unseen live |
| 36 | Rendered doc scrolls smoothly (1.406.2): pages draw through `windowedRows`, no floating ↑ Top (`state.noTopFloat`) | ✅ built; ⏳ unseen live |
| 37 | Wrap-up chips replace Commit and Done (1.407.2): `○ done ○ commit ○ push`, grey, blue `◌`, green `✓`, amber `↻` | ✅ built; done running seen 2026-10-22; ⏳ blue through agents, green commit/push, Desktop |
| 38 | Ship chip after push (1.409.0): `s` asks then sends the Ship verb; `/commit push` lights push, never ship | ✅ built; seen live in iTerm2 2026-10-23 |
| 39 | Band revamp (1.410.0): chips joined by ` › `, no terminal background, wordmark `▤`; ship holds blue past a background `Bash` or `Monitor` | ✅ built; ⏳ iTerm2 and Desktop **New**, narrow wrap, whether a live `tool.call` carries `run_in_background` |
| 40 | Hand off removed and fewer confirms (1.414.0, on origin/master): Done, Refresh, Shrink, Condense and Split send in one press | ✅ built; ⏳ live in iTerm2 |
| 41 | Terminal doc list columns (1.437.2): fixed-width columns, status marks, attention sort, one grid, `u: ↑ Top` always shown | ✅ built; columns seen live 16/11 at ~75 columns; ⏳ scroll after the always-shown button, marks, grid |
| 42 | Outline-aware size flag (1.462.2): a decisions file over 40 KB is flagged only with no `-outline.md` or a stale one | ✅ built; ⏳ not seen live |
| 43 | Docs pane opens before reading (1.463.44): `fillDocMeta` reads each task doc behind a `Reading N of M` line (`decisions/design-calls.md` § D-docs-open-first) | ✅ built; ⏳ live |
| 44 | Read images in the transcript (1.477.0): `answers/reads.js` draws each finished Read's image under its row and the folded "Read N files" line; PDFs left out (26/11/2026) | ✅ built; ⏳ live in iTerm2, whether the host accepts extra children beside a `ToolGroup` line |
| 46 | Task docs from parent folders (1.491.0, issue #39; `decisions/score-loop-1491.md`) | ✅ built; seen live 27/11; ⏳ Desktop |
| 48 | Skills measured against their real limits (1.506.0, cut line 1.508.0; `decisions/score-loop-skill-limits.md`) | ✅ pushed 29/11; ⏳ not seen live |
| 47 | Doc reader reads cleanly and scrolls light (1.505.2; `decisions/score-loop-1505-doc-reader.md`) | ✅ pushed 29/11; ⏳ not seen live |
| 45 | `/sk` removed (1.477.0, owner's call 26/11/2026: "i dont really use them"): no `sk` command or menu; the Answer pictures switch went with it; the version moved to the `/task-docs` top row | ✅ built, kit-tested (142); ⏳ live |
| 49 | Folder trees and every markdown file (1.539.0, issue #40): nested CLAUDE.md tree, closed `OTHER DOCS (n)` section, deep repos' task docs | ✅ seen live in a terminal 07/12; ⏳ Desktop |
| 50 | Flat task docs named in `.claude/syafiqkit.json` `{ "taskDocs": [globs] }` (1.540.0, fixes 1.540.1, issue #40) get their own TASK DOCS group | ✅ seen live in a terminal 07/12; ⏳ Desktop |
| 51 | That setting read from parent folders, up to the nearest one below home (1.541.0); the skills read it too (`../doc-routing/current.md` D-task-doc-setting) | ✅ seen live in a terminal 07/12; ⏳ Desktop |
| 52 | Phone-width terminal layout under `NARROW_COLUMNS` (1.580.17 to 1.580.19) | ✅ built; ⏳ on the phone (Moshi) |
| 53 | Pictures fit the screen (fixed caps, never from `viewport.rows`) and reach Moshi via `show_image` (1.581.0) | ✅ built; ⏳ Chat View on the phone, real `~/.moshi` write |
| 54 | Readable pictures in Herdr: 18-row cap plus an `Open <name>` button on every read and answer image (1.587.0) | ✅ built, kit-tested (233); ⏳ live in Herdr |
| 55 | Herdr pictures at 24 rows, same as other terminals (1.588.0; `ANSWER_MULTIPLEXER_ROWS` kept as its own constant) | ✅ seen live in Herdr on the iTerm2 fork, smooth after the first draw |
| 56 | Wide pictures (over 2.5:1) cut with `sips` into 2 to 4 pieces when prepared (`cutWidePicture`), drawn stacked by `pictureImages` only when the whole would fit under a third of the row cap (1.589.0); uiux click-through sheets tiled near-square | ✅ built, kit-tested (234); 1.589.1 fixes piece 1 (`sips --cropOffset 0 0` means "centre", so the first offset is never below 1; measured on colour bands 14/12/2026); ⏳ on the phone; no score loop (Syafiq's call); mermaid and gallery pictures still draw whole |

---

## Key Technical Decisions

`decisions/design-calls.md` holds the 41 calls, each with its reason and whether it was the user's. Five are marked removed in 1.414.0 (the handoff storage, claim and supersede calls, and two Resume calls). Topics, to find a call by name: wrap-up chips, mod placement, main-doc marker, button-vs-confirm, docs list layout, one bundled source tree, `/changes` toolbar, orders, discard, gallery, `sips` copies, windowing, diff caching, `Doc` button, Desktop colours and tokenizer, Desktop design, tree checks, multi-repo, CLAUDE.md chain, doc list rows, `isPromptCovered`, Code Mode.

---

## Critical Gotchas

| Symptom | Cause | Fix |
|---------|-------|-----|
| `returned an Input without an onSubmit function` | Every `Input` needs both `onInput` and `onSubmit` | Add both; the whole render is skipped otherwise |
| A PDF first page is blurry | `sips -s format png x.pdf` renders at 72 dpi (596 x 842) | `qlmanage -t -s 1100 -o <dir> x.pdf` writes `<dir>/x.pdf.png` at 778 x 1100; `pdfFirstPage` tries it first and falls back to `sips` |
| Closing the Desktop pane hangs or crashes with no `mod.log` fault | A render after close drew `state.view = 'list'` (about 240k characters, past what Desktop draws). Cause inferred, not reproduced | `paneView` and `ui.scroll` return `next` while `state.isOpen` is false, so every opener sets `isOpen = true` before `$.ui.open`. Desktop's errors: `~/Library/Logs/Claude/main.log` (`ui_press failed`) |
| `state.stop is not a function` | `$.clock.every` returns `{ cancel }` | Call `timer.cancel()` |
| `"/docs" refused: it is the user's /anthropic-skills:docs` | A command name collides with a skill, and that throw skips the rest of `session.start` | Named `task-docs`; `registerCommand` catches the refusal |
| `reload failed, the previous version stays loaded: $ is passed to "openPane", which is not a function declared at the top of this file` | An edit sequence referenced a function before it was written | Declare helpers above `register`; save the file whole |
| A picture under an answer flickers, leaves a blank gap or lags while scrolling; on the phone (Moshi) no picture ever shows | Claude ran inside Herdr (`TERM_PROGRAM=herdr`), whose client sends pictures as temp files (`t=t`) only to Ghostty and as inline base64 (5.7 MB raw for a 1200 px picture) to iTerm2, so they lag or desync on scroll (open bug herdrdev/herdr#6279); a 60-row picture made it worst. Plain iTerm2 3.7.9 reads and deletes those files (measured with logging, 14/12/2026). mosh and Moshi's terminal carry no pictures at all (mosh#1248, not planned) | 1.581.0 draws a 10-row preview under Herdr and 24 rows elsewhere. The Herdr side is fixed outside this plugin: Syafiq's fork `syafiq555/herdr` lets iTerm2 use that route, smooth after the first picture of each attach (release `v0.9.5-iterm2`, in `~/.local/bin`; detach and re-attach to use it; `~/.claude/.claude-companions/shared/CLAUDE-headless.md#phone-channel`); upstream takes no PR from unapproved accounts. Without it, use a plain terminal tab or Ghostty. For the phone, `show_image` returns a `::moshi-visual` line that Moshi Chat View draws (row 53). **Over SSH (the phone) every picture goes inline and lags, whatever the fork does** (17/12/2026: the `herdr` client's parent is `sshd-session`; two 1200 px pictures both paused). Rejected: stopping pictures when a client came in through `sshd`, detected by `ps` ancestry because panes inherit the server's local environment and `SSH_CONNECTION` is unset; built as 1.592.14 with 235 kit tests, then reverted unshipped at Syafiq's call ("leave it like the previous one"). Herdr has no remote-image setting (PRs #3934 and #5739 closed unmerged; `-C` from #4340 covers only Herdr's own outbound SSH; `terminal.kitty_graphics = false` is all-or-nothing); Moshi Pro's browser preview tunnels a local HTTP server over SSH (getmoshi.app/docs/browser-preview) and is untried for images |
| Pictures show `Diagram not drawn here`, or `Image not drawn here`, in iTerm2 | Claude Code classes iTerm2 3.7.3 as `kittyGraphics=no` though it answers the query. A `{ file, format }` source was tried with the variable unset, so that source type is unproven | Start with `CLAUDE_CODE_FORCE_TERMINAL_IMAGES=1` (in `~/.claude/settings.json` `env`); the gallery uses `{ png: base64 }` like the diagrams |
| Every test fails with `hooks module did not load … $ itself is put in an object` or `$.env.get takes a literal name` | A context object holding `$`, or `$.env.get(name)` with a variable | Pass `$` as its own argument; spell each variable name out |
| Pane draws for a second then goes blank with real data, kit green | A drawn tree the host refuses or fails on: thousands of rows, or two siblings sharing a `key` (the tree's and the diff column's `staged-gap`). The kit validates the tree but did not reproduce it. Desktop refuses a hover scope over 64 characters | Window long lists (`windowedRows`), don't cap them. Keep keys unique among siblings. Hash long names into hover scopes (`hoverScope`). `views/pane.js` catches the key and scope cases and says so on screen; `mod.log` has the reason |
| Whole module refuses to load after an edit that only reshuffled calls | `$` passed to a callee picked by a ternary or a wrapper (`(cond ? a : b)($, x)`, `thenAfterGit(fn)`) | Call each function by its literal name, one branch per call |
| Terminal Images pane opens fully blank (no Close/Clear), `mod.log` silent | The host refuses the whole Pane tree when one `Image` `{ png }` declares a side over 4096 px ("a side is 1 to 4096"), or when the tree's Images together carry over 2,097,152 bytes of source ("more than 2097152 bytes of Image source in one tree"). The mod's own `treeProblem` checks neither, so nothing is logged. Hit 2026-10-19: Playwright `fullPage` shots (750x12858), then 12 normal screenshots (~2.7 MB) | `terminalFault` and a per-render budget `overBudgetPaths` (1.406.9); other `{ png }` Images (Mermaid) are unguarded. `claude plugin test` reproduces a refusal with its reason. Detail: `decisions/architecture-detail.md` § Image budget |
| A `Box` with a `width` inside a row is narrower than asked and its neighbour's text overlays it | Flex shrink; a plain `Button` also adds padding, so a row sized to the box overflows | `flexShrink: 0` on the fixed column, explicit width on the other, one element per row |
| `/changes` lists file names with no diff bodies on a big change set while Claude is editing | A load that a newer poll cancels before it stores anything restarts forever; or, after a repo switch, an old repo's load writes into the new repo's cache (keys are `plane:path`, not repo-qualified) | Store each finished batch; capture the repo root and generation at load start and drop results when the root changed; `resetRepoView` bumps `diffGen` |
| Band, toasts and `/sk` do nothing in Claude Desktop, though `show_image` answers and the `syafiqkit:` skills list | The Desktop window is a view onto a terminal session (`~/.claude/sessions/<pid>.json` says `entrypoint: "cli"`; its `bridgeSessionId` is the id Desktop shows); the mod runs in the terminal process and draws only there, and Desktop sent `/sk` to the model as text. Cost one hour of this session | Test in a session started with New in Desktop; a probe there wrote `surface: "desktop"` for `AbovePrompt`, so the band is raised. `Image` and `Raster` are terminal-only, `Svg` Desktop-only |
| In Desktop the first click after a page change does nothing, and `< Back` seems dead | The pressed button leaves the tree when the page swaps, so nothing in the pane has focus and the next click only gives it focus; stripping `autoFocus`, hotkeys or boxed-button styling on Desktop did not help | Keep `autoFocus` on each page's first button (resolved 2026-10-11) |
| In Desktop the stacked diff page sits on `Diffs: starting` or `Reading diff…` and Back does not respond, kit green | A `Promise.all` batch of 8 `$.process.run` diff reads never returned; the page kept an old drawing while reads finished in about 20 ms each, so Desktop had stopped accepting the growing page | All git calls go through the serial `gitRun` queue. Pages are windowed (row 18). The file page once sat on `Reading diff…` at 103k characters until it was windowed too |
| Long diff lines overlap the next row in Desktop | A row of fixed height 1 holding a line that wraps; nested `Text` ignores `wrap: 'truncate'` | Desktop rows have no fixed height and an estimated one (`DESKTOP_WRAP_CHARS`); the terminal hard-wraps into one-row pieces |
| Mod seems dead anywhere | A refused or failed load leaves no trace in the chat | Read `~/.claude/doc-pane-cache/mod.log` first (refused pages, git failures, `ui.fault`). Then `claude plugin test` from a folder with no mod (can mods load at all), the `mods active` line in `/plugin`, `claude --debug` for `hooks module <name> not loaded:` with the reason |
| Nothing from the mod shows on the phone, backdrop included | A phone on Remote Control draws no mod surface (probe on the iPhone app, 2.1.336, 06/12/2026, zero `ui.render` surfaces): `decisions/architecture-detail.md` § Phone probe | Only text reaches the phone: a `command.run` reply did. Send phone-bound output as a command's text reply or a transcript line |
| No way to drive the Desktop pane from Playwright | Claude Desktop ships with the `EnableNodeCliInspectArguments` fuse off, so no inspector attaches (judged 2026-10-11) | Test Desktop by eye in a New session, with `mod.log` for the silent failures |
| Done chip stays grey through a band-pressed done | The mod's own `$.prompt.submit` does not pass back through its `prompt.submit` hook (why unmeasured; seen 2026-10-22) | `submitPrompt` notes the step itself; the `Skill` tool call (`skill: 'syafiqkit:done'`, top-level field) marks it running |
| Done chip goes green, then amber, while `/done` is still working | `/done` ends its first turn while its review agents run; the simplifier's later edits counted as "edited since" | A step finishes only on a main `turn.complete` with no subagent turns open and no closing question. Whether subagent turns carry `agentId` live is unverified (`mod.log`: `wrap-up still running`) |
| Commit and push tick in a session that never committed | A peer session in the same checkout committed and pushed; the poll saw HEAD move with nothing ahead (2026-10-23) | Only a HEAD move during or just after this session's own Bash `git commit`/`cherry-pick`/`revert` counts; anything else logs `HEAD moved without a commit from this session`. A subagent's commit is not counted |
| Test fails `no implementation for turn.start` | A stub is needed for every host call; `turn.start` must return `{ turnId }`, `prompt.submit` must return `{ text }` | See `docs/ARCHITECTURE.md` §8 |

---

## Bugs Fixed

| ID | Severity | Issue | Fix |
|----|----------|-------|-----|
| B1 | - | `sips` copies, `answers/` previews and `typeset/` pages were never pruned (`typeset/` reached 1.4 GB, 5,142 files, in under a week) | 1.407.7 (2026-10-23): `hooks/prune-caches.sh` deletes them at session startup once untouched for 7 days; a typeset key's `.ok`, `.json` and pages go together, so a marker never outlives its pages |
| B2 | - | A 313-file set with 60-line dense diffs made the `w-below` spacer taller than 10,000 rows; the host refused it ("Box prop height must be a finite number between 0 and 10000") and the whole pane failed | 1.393.0 (2026-10-12): `windowedRows` draws spacers in blocks of `SPACER_MAX_ROWS`. Unseen: whether the "about 100k characters" size warnings recur on 1.393.0 in a new Desktop session |

---

## Last Session

- 17/12/2026: Syafiq's phone still lagged on pictures and scrolling in Herdr; cause measured (SSH client, inline route), a `ps`-based stop built then reverted at his call, nothing shipped; findings sit in the Herdr gotcha row above. The 14/12 session's facts (rows 53 to 56) are in the Task Status rows.
- Earlier sessions (27/11 to 07/12/2026: issue #39, rows 46 to 50, the 1.496.0 review, the 1.509.0 follow-ups): `decisions/session-history.md` § Last Session bullets moved from the index.

---

## Next Steps {#next-steps}

### Verify
- [ ] Row 56 (1.589.0): in a new Herdr session on the phone, Read a wide strip (a one-row contact sheet, about 1900 × 411) and see 3 stacked pieces of about 14 lines; the same Read on the Mac shows one picture. Then decide whether the pictures prompt (`ANSWER_PICTURES_PHONE`, "on a phone none of these pictures draw") still holds, since Moshi over SSH into Herdr drew a Read-row picture on 14/12/2026
- [ ] A facts-only comment on herdrdev/herdr#6279 (no fix or root cause, their rule), which Syafiq told Munajaf he would post: Herdr inside iTerm2 sends pictures inline; plain iTerm2 reads and deletes Kitty `t=t` files
- [ ] Row 54 (1.587.0): a read image's `Open <name>` button opens Preview from inside Herdr
- [ ] Row 53 (1.581.0): scrolling no longer freezes on a reloaded session; on the phone, "I'm on the phone, show me the picture" gives a `::moshi-visual` line that Moshi Chat View draws
- [ ] Row 52 on the phone (Moshi): `/task-docs` opens full screen, a doc shows Back, Read-summary, More, a decisions file reads well, pictures or the Text view fallback
- [ ] Rows 49 to 51 (1.539.0 to 1.541.0) in a Desktop **New** session (terminal seen 07/12): from a copy of #40's layout with `.claude/syafiqkit.json`, the named group with bars, status and ages, gone from OTHER DOCS, the mistyped-pattern note; from its `Source Code/<repo>` sub-folder, `TASK DOCS · <ws>/Knowledge/projects`; in this repo the Nested tree and `OTHER DOCS` opening to README, CHANGELOG and folders (opening it was not tried in the terminal).
- [ ] Steps, evidence and unverified parts for each check below: `decisions/live-checks-pending.md`, same order (older investigations: `decisions/live-checks.md`).
- [ ] 1.514.6 (03/12, 602570db): `/task-docs` in a new session reads a known 200-line `CLAUDE.md` as 200, not 201
- [ ] 1.509.0 doc-reader follow-ups (iTerm2, Desktop **New**): skill header line, dim hint row, decisions `h`/`l`/`i`
- [ ] Row 48 cut line (1.508.0): a skill over 5,000 tokens shows the quoted "Cut line, about here" paragraph
- [ ] Row 48 skills list (1.506.0, iTerm2 full width and ~60 columns): legend, `⇅ Order`, folded references, token figures
- [ ] Row 47 doc reader (1.505.2): no giant heading, `m` reveals the description, smooth scroll, `u`, Typst off PATH, Desktop
- [ ] 29/11 redraw fix (1.505.1): fast scroll in a resumed image-heavy session; a crash retested with `SYAFIQKIT_MOD=0`
- [ ] Row 46 (1.491.0): `/tmp/k39` layout, `claude` in each folder, Desktop **New** for `ws/fe`
- [ ] Rows 44 and 45 (1.477.0, iTerm2): Read PNG, JPEG and an overwritten screenshot; `/sk` gone; confirm Cancel
- [ ] Row 43 (1.463.44): autorentic's 121 docs open at once; ask Munajaf for his `docs listed:` line
- [ ] Row 41 (1.437.2): beacon-mart list columns, marks, one grid, gentle scroll, `u`, ~60 columns
- [ ] Row 40 (1.414.0): `w` sends done with no pane; Refresh and Shrink send at once; Push and Ship still confirm
- [ ] Row 37 (1.407.2): done chip blue through review agents, commit and push green, edit turns amber, Desktop tint
- [ ] Row 36 (1.406.2): smooth wheel and PageDown on a long rendered doc, `u` mid-doc, `t` round trip
- [ ] Row 35: only near or over-limit rows carry a bar in the CLAUDE.md chain
- [ ] 2026-10-19 work (rows 31 to 34, iTerm2): version on list, pictures not blank, text size, video frame, dark Mermaid, Discard box
- [ ] Clean install of 1.405.7: `/task-docs` in a fresh login, and a GitHub-sourced marketplace install
- [ ] Desktop: Discard's question box in a **New** session; doc reader and answers stay text
- [ ] Row 30 band beside the pane (Desktop **New**): `c` acts on the pane, close paths, view switching keeps the filter
- [ ] Row 29 Enhance after the review fixes: Cancel kills the child, mid-run messages, pane open, Undo survives the fill
- [ ] Rows 27 and 28 at ~40 columns: `bodyColumns` on Desktop, `topRows` when the toolbar wraps, dim on unpicked items
- [ ] Row 26 (1.397.3) in a new terminal session: the five checks in `decisions/live-checks.md` item 0000
- [ ] Row 22 syntax colours in Desktop **New** and iTerm2, tall dense file, light theme
- [ ] Row 23 pinned bars in Desktop **New**: six checks in order
- [ ] Pinned `/task-docs` Filter: typing keeps focus across the redraw; terminal pinning declined
- [ ] Row 21 ↑ Top: absolute Box on Desktop, press scrolls, redraw per wheel tick
- [ ] Desktop **New** basics: `/task-docs`, `/changes`, band opens a pane, small PNG through `Svg`, `tool.call` surface
- [ ] Row 18 terminal windowing in iTerm2: keyboard scroll fires `ui.scroll`, off-screen buttons, wide characters
- [ ] Desktop `/changes` unseen parts: folder `view`, staged tree, empty or over-256 KB new file, light contrast, `sips` copy
- [ ] Linux without `sips`: viewer button and "no smaller copy"; never run
- [ ] autorentic docs list on Desktop (106 task docs): draws, a folder opens, several folders stay under the limit
- [ ] Other Desktop panes by risk: gallery (12 `Svg`), doc reader's long `Markdown`, confirm pages' `autoFocus`
- [ ] Gallery stack in iTerm2: scroll with 12 tall pictures, Close and Clear reachable, Clear confirm
- [ ] Resume under bypass permissions, band hotkeys while typing, a draft overwritten by `prompt.submit`, a mid-turn submit
- [ ] Claude Code older than 2.1.287 against the shared `hooks.json`
- [ ] `SYAFIQKIT_MOD=0` under `env` in `settings.json` hides the band?
- [ ] Windows run: diagrams need `npx` on PATH; `nameOf` splits on `/` only
- [ ] `/changes` last fix round: `+ Stage folder`, unstaging a staged rename, `-uall` cost with many untracked files
- [ ] Whether `mcp__syafiqkit__show_image` asks permission on first call, and the Open in viewer button
- [ ] `/changes` hidden-staged hint and `Doc` / `Open doc`: unseen; a deleted doc opens an unreadable page
- [ ] `unstagePaths` before a first commit for a file in `AM`: not run
- [ ] Editor-free diagnostics: PHP after quitting VS Code, an Edit that adds an error, an undefined function call

### Backlog (one line per item; evidence in `decisions/open-backlog.md`, same headings)
- [ ] Flat task docs leftovers (rows 50 and 51): `{a,b}` brace patterns; a group summary line; design review leftovers (Changed lately source, warn tone, header clipping, group order); folder budget counted once; a note when a nearer file hides a farther one
- [ ] Decide: decisions list headroom (`i` scrolls to the entry left, type-to-filter, entry size; 1.509.0 judges, unbuilt)
- [ ] Missing signals: 2026-10-19 review leftovers (default rendered view where `Image` draws nothing, shared cache keys, `readLook` once per session, trusted `.ok` marker, partial `sips` preview, 4-backtick fence)
- [ ] Missing signals: silent caps in the list (180 task docs; the 40-match cap reads `40 of N` since row 49)
- [ ] Missing signals: row 20 leftovers (`docAt` re-runs `discover`, uncached doc shows no `main doc`, two hub docs both tagged)
- [ ] Missing signals: count a doc's decisions bytes toward the size badge; re-read open decision pages on change
- [ ] Missing signals: an edit to an untracked (`??`) file leaves the poll signature unchanged until pressed
- [ ] Missing signals: band `Changes (N)` counts only the session folder's repo; nested untracked repos appear as `sub/` (Discard toasts success without `-d`); no size-based "could not be drawn" fallback

- [ ] Doc list design: warnings show twice (third line and Changed lately); the status mark reads only the first emoji; `u: ↑ Top` hotkey off screen unverified; one grid leaves the note ~20 columns at 60 to 75
- [ ] Navigation: finding one file in a 200-file set on the narrow terminal and Desktop All diffs
- [ ] Copy and polish: colourer rough edges (row 22), long folder name, Shrink picker no longer names the oversized file, narrow layout loads default-focus diffs, `tasks` folder with its own `current.md`, no Dart or Vue language server
- [ ] Deferred: mod on the phone from a cloud session (rerun `/phoneprobe`); Code Mode not adopted 22/11/2026 (`decisions/design-calls.md` § D-code-mode-not-now); answer pictures macOS-first, README should say they stand aside for cc-intelligent-ui
- [ ] Deferred: one `git diff` per batch and poll back-off (measure first); narrow layout has no toolbar; a foreground `gitRun` lane; Discard all on the diff page not built on purpose (needs its own confirm)

