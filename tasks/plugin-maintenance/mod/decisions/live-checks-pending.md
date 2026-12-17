<!--LLM-CONTEXT
Status: Open live checks for mod builds shipped before being seen; one step list per check.
Domain: plugin-maintenance/mod (live checks); not here: how a session finds and reads task docs (read-summary, domain index) → doc-routing/
Gotchas (critical): a check passing in the kit proves the code, not the host; the unverified parts named per item are the likeliest defects.
Related: `../current.md` (index, § Next Steps → Verify keeps one line per item and row 49's full item), `live-checks.md` (older investigations and standing checks), `builds-29-48.md`
Last updated: 2026-12-06 (moved verbatim out of the index Next Steps and Quick Start)
-->

# The Mod: pending live checks

Routed from `../current.md` § Next Steps → Verify, in the same order, newest first. Each heading is one Verify line and each body is the step list for a real session. A fix found by a check ships as a new version. Row 49's check stays in the index.

### Phone pictures through send_to_self (row 53, 1.583.0)

The pictures prompt (`ANSWER_PICTURES_PHONE`, every terminal session) sends phone pictures through the WhatsApp tool's `send_to_self` (no approval, own chat only; `tools/whatsapp-mcp/CLAUDE.md`). Moshi Chat View needs Moshi Pro, so Syafiq chose this free route (`::moshi-visual` is used only when asked). Steps: `/mcp reconnect whatsapp`, then the first real `send_to_self` from a new session, unverified until it runs. Then decide whether the prompt still holds, since Moshi over SSH into Herdr drew a Read-row picture on 14/12/2026 (row 56 check).

### 1.514.6 line counts

Open `/task-docs` in a new session and check a known 200-line `CLAUDE.md` reads 200, not 201 (shipped 03/12/2026 as 602570db, scored 19/20; `score-loop-1514-line-count.md`).

### 1.509.0 doc-reader follow-ups

1.509.0 (doc-reader follow-ups, pushed 29/11/2026 as 85e2323, `git ls-remote origin master` matched, each scored 19/20 by a fresh judge, `decisions/score-loop-doc-reader-followups.md`): live check in iTerm2 and a Desktop **New** session. Open a skill page (one dim `model · allowed-tools` line under the first sentence); see the dim hint row under Back, Changes and Copy, with `o:`, `t:`, `r:`, `k:` prefixes showing; open `agent-architecture/decisions/concurrency-and-delegation.md` (themes as dim labels, entries with a dim status tail), press an entry, step with `h` and `l`, return with `i` (the left entry is marked `›`, but the list does not scroll to it). Keys are `h`, `l`, `i` because the host refuses `[` and `]` as hotkeys.

### Row 48 cut line (1.508.0)

Row 48's cut line (1.508.0, pushed as 86e56de): open a skill over 5,000 tokens (none today; check out `470134d`'s `motion-clip` into a scratch plugin, or pad a test skill) and see the quoted "Cut line, about here" paragraph in the rendered page, Text view and a Desktop **New** session, at a paragraph break near its cut heading. The Typst template draws the quote correctly (rendered through `hooks/render/md.typ` by the round-3 judge); a live Desktop session is unseen.

### Row 48 skills list (1.506.0)

Row 48 after `/reload-plugins` (the `/task-docs` list reads `mod v1.506.0`), in iTerm2 at full width and at about 60 columns: the skills group shows the legend, `⇅ Order: A to Z`, `▸ Reference files (N)`; `motion-clip` and `refresh-instructions` read under 5k once their refresh ships (4,597 and 4,230), so no skill is yellow unless one has grown; `unhobble-instructions` shows `description 1,491/1,536` (or `d 1491/1536` when narrow); pressing `⇅` reorders by headroom; unfolding references shows them indented with token sizes; a reference opens in its skill's page with Prev/Next. `mod.log` has `skill tokens: N counted with tiktoken (python3)`.

Unverified: Desktop rows and chips, and the first-open "counting…" legend in a live pane.

### Row 47 doc reader (1.505.2)

Row 47 after `/reload-plugins` (the `/task-docs` list reads `mod v1.505.2`), in iTerm2: open Skills → `motion-clip`; no giant heading, a dim one-sentence description, `m: ▸ Show full description` reveals the rest; the toolbar is one row at about 88 columns. Wheel-scroll it, a 40 KB decisions file (e.g. agent-architecture's `concurrency-and-delegation`) and the same file in Text view (`t`): smooth, no blank band, no jump (a band or jump in Text view points at `markdownRows`); `u` jumps to the top; Prev/Next between decisions starts each at the top. Then with Typst off PATH: the hint shows and text still windows. In a Desktop **New** session: a skill shows the header, a decisions file draws as before.

### 29/11 redraw fix (1.505.1)

The 29/11 redraw fix (read only while waiting, coalesced bumps), in a fresh iTerm2 session on 1.505.1 (pushed to master 29/11/2026 as 5a8dba2; the `/task-docs` list reads `mod v1.505.1`): resume the video-zikry session (`claude --resume 69735b99-7be6-4afb-b1b2-13e53d3c053a`, dozens of Read frames) and scroll fast several times; scrolling should also be smooth. A crash then is retested with `SYAFIQKIT_MOD=0`: no crash there means mod redraws remain (next cut: per-picture tick buckets, so a finish wakes only its own rows), a crash there is Claude Code's own (`/bug`).

Unverified: whether `session.start` sets `state.disabled` before a resumed transcript's first renders.

### Row 46 parent folders (1.491.0)

Row 46 after `/reload-plugins` (the `/task-docs` list reads `mod v1.491.0`). The test layout is `/tmp/k39` (`ws/tasks/{auth,billing/v2}`, `ws/docs/PRD.md`, `ws/fe/tasks/auth/login`, empty `solo/sub`; recreate if `/tmp` was cleared). Start `claude` in each folder and open `/task-docs`: `ws/fe` shows `TASK DOCS (1)` then `▸ TASK DOCS · parent: ws (2)` folded, and pressing it opens it; `ws/tasks/billing/v2` shows `Session folder: ws/tasks/billing/v2`, `TASK DOCS · parent: ws (2)` open and `PROJECT DOCS · parent: ws`; `mono` (`mono/{be,fe}/tasks`) shows `TASK DOCS · nested: be (1)` open and `▸ TASK DOCS · nested: fe (1)` folded; `solo/sub` shows `No tasks/ folder in sub, above it, or one folder down.`; repeat `ws/fe` in a Desktop **New** session. Screenshot each for score-loop round 2.

### Rows 44 and 45 (1.477.0)

Rows 44 and 45 in iTerm2 after `/reload-plugins` (the `/task-docs` list reads `mod v1.477.0`): Read a PNG, a JPEG and an overwritten screenshot twice; each picture shows under the folded line and once in ctrl+o, and the earlier row keeps the old screenshot. `/sk` is no longer a command; the push and ship chips' confirm Cancel closes the pane when pressed from the line with no pane open, and returns to a doc being read.

Unverified: whether the host accepts children beside a `ToolGroup` line, whether a resumed session's Read results still carry `base64` (if not, the picture is copied from disk), and whether a picture appears without a manual redraw once its preview lands (the kit tests force rerenders).

### Row 43 (1.463.44)

Row 43 after `/reload-plugins` (the `/task-docs` list reads `mod v1.463.44`), in `~/herd/autorentic` (121 task docs), in a Desktop **New** session and in iTerm2: `/task-docs` opens at once, `Reading N of M` runs then goes, a doc opens mid-load, the size-limit count shows `…` until done, and `mod.log` has a `docs listed:` line; a second open logs mostly `cached`. Then ask Munajaf for his `docs listed:` line and whether he uses Desktop.

### Row 41 (1.437.2)

Row 41 in iTerm2 after `/reload-plugins` (the `/task-docs` list reads `mod v1.437.2`), in beacon-mart `/task-docs`: every figure whole (`195/300`, `112/300`), ages in one column, no blank gap after `delivery`, `uat` or `quotation`, no wrapped bar, no `[ ↑ Top ]` over rows; a gentle wheel scroll leaves the top without snapping back; scrolled down, `u` jumps to the top (unverified: whether a hotkey on a button scrolled off screen fires). Also a ~60-column pane.

### Row 40 (1.414.0)

Row 40 in iTerm2 after `/reload-plugins` (the `/task-docs` list reads `mod v1.414.0`): `w` sends done with no pane; Refresh and Shrink from a doc send at once and Docs reopens that doc; Push and Ship still confirm; no `↪ Handoff` row after `/clear`.

### Row 37 (1.407.2)

Row 37 in iTerm2 after `/reload-plugins` (the `/task-docs` list reads `mod v1.407.2`): press done; the chip turns blue and stays blue while review agents run (if it goes green early, `mod.log` lacks `wrap-up still running … agents open`, meaning subagent turns carry no `agentId` and the hold needs another signal); green when the last turn ends; edit a file, amber. Commit through the chip: green within 5 s; push: green; edit after: all amber. `git pull` and a branch switch must not light commit. In Desktop **New**: chips keep their tint and labels stay readable; a narrow pane wraps the strip.

### Row 36 (1.406.2)

Row 36 in iTerm2 (the `/task-docs` list reads `mod v1.406.2`): scroll a long rendered doc with the wheel and PageDown for ten seconds: smooth, no blank band, no flicker at window shifts (if pages stutter at each shift, the terminal re-sends a picture on remount and the window must stay put longer); `u` mid-doc jumps to the top; a doc with 15+ open items scrolled to the middle shows the right page; `t` round trip brings the float back in Text view. A narrow pane wraps the toolbar past the 4 rows `DOC_TOP_ROWS` assumes; the half-screen margin absorbs the offset error.

### Row 35

Row 35 in iTerm2 after `/reload-plugins`: in the CLAUDE.md chain only near or over-limit rows carry a bar (CLAUDE.local.md at 239/200 should be yellow and first among its peers), the bar does not touch the figure, companion names read without `CLAUDE-`, and search shows `local project companion` in full. If rows with no bar read as missing data, a near-limit count in the section header is the next step.

### 2026-10-19 work (rows 31 to 34)

2026-10-19 work in iTerm2 after `/reload-plugins` (rows 31 to 34): the `/task-docs` list reads `mod v` plus the `plugin.json` version; `/task-docs` on a long task doc draws pictures, not a blank pane (if blank, press `t`, then `claude --debug`'s `ui.render (Pane)` line names the refusal); text size matches the terminal (sized from the `/dev/tty` cell read) and a ~40-column pane keeps pictures inside it; the video frame under an answer naming a real `.mp4` path; Mermaid draws dark; Discard shows Claude Code's question box, and Cancel or closing it discards nothing.

### Clean install of 1.405.7

Remaining from the clean install of 1.405.7 (2026-10-19; a `git clone` into an empty `CLAUDE_CONFIG_DIR` loaded, `claude --debug` logged `hooks module syafiqkit@syafiqkit loaded`, and its kit tests passed): `/task-docs` opened by hand in that profile (it had no login), and a GitHub-sourced marketplace install (the clone was added as a directory).

### Desktop Discard

Desktop: Discard's question box in a **New** session, and that the doc reader and answers stay text.

### Band beside the pane (row 30)

Band beside the pane (row 30), in a Desktop **New** session without `/reload-plugins`: open `/changes`, check the band stays beside the pane and pressing `c` acts on the pane, not Commit; close with ✕, `< Close` and Esc, and after each check Commit's `c` works again. Then pick items in a task doc and press the band's Docs, then Changes: the view switches without the pane flashing or refocusing oddly, and pressing Docs on the Docs list keeps its filter. The blank expanded frame after close is Desktop's own bug (it stayed blank with no mod redraw, 2026-10-12); no code change for it.

### Enhance (row 29)

Enhance (row 29) after the review fixes: press Cancel during a long silent step (a sub-agent) and run `ps aux | grep "claude -p"` to see the child is gone; send another message (or let a task notification arrive) mid-run and see it keep going; press Enhance with a pane open and see the row update; check Undo survives the fill (whether the host fires `prompt.edit` for the mod's own `$.prompt.fill` is unmeasured).

### Rows 27 and 28

Rows 27 and 28 live at ~40 columns, Desktop and terminal (`decisions/live-checks.md` item 00000).

Unmeasured: whether a Desktop Pane render carries `bodyColumns` (logging `e.props.bodyColumns` once would say whether Desktop could use the terminal's width switch); whether `windowedRows`' fixed `topRows` (3 for the single-file page, `LIST_TOP_ROWS` for the list) still lands right when the toolbar wraps to 2 rows at ~40 columns; whether the dim on unpicked Desktop open items vanishes (Text inside a Button loses its colour). Polish, left: the Desktop gallery strip's buttons can squeeze the image name to nothing; terminal menu hints truncate to fragments.

### Row 26 (1.397.3)

1.397.3 (row 26) in a new terminal session: the five checks in `decisions/live-checks.md` item 0000. A true full-item highlight for keyboard focus is not possible (the host lights one line); if the extra Tab stops (one per row, 3 per long item) annoy, drop the clickable continuation rows. The doc-list figure mixes units (small docs show KB against the 40 KB limit, measured docs show lines against 300).

### Syntax colours (row 22)

Syntax colours (row 22) live in a Desktop New session and in iTerm2: rows look like the native panel; a tall window on a long dense file stays drawn (the kit measured a 200-line dense PHP page under the 95k warning at its default 60-row window only); light theme (colours are fixed for dark; on a light terminal the yellow type and grey comment colours on a light row may be hard to read)

### Pinned bars (row 23)

Pinned bars (row 23) in a Desktop **New** session, in order: (1) the absolute Box draws at all; (2) on a long All changes page the top row and file bar stay put and the file bar names the file under it, also deep in a 20-file page (a wrong name means Desktop's wrap estimate needs measuring); (3) a pinned Next ›, Back or Stage pressed deep in a page lands at the top of the new view (`goto` resets only the mod's offset; if the host keeps it, call `$.ui.scroll` to the start in `goto`, which the kit cannot press-test); (4) a pinned `/task-docs` folder fold keeps you at that folder; (5) how tall the pinned block is in a narrow window, and whether `#1e1e1e` matches the pane background; (6) whether Home/End fire `ui.scroll`

### Pinned `/task-docs` Filter

Pinned `/task-docs` Filter (user chose to pin it, 2026-10-12): two `Input`s share `state.filter`; check live that typing in the pinned one keeps focus across the redraw and the other box shows the same text. Terminal pinning was declined by the user (Desktop only; ↑ Top covers the terminal)

### ↑ Top (row 21)

↑ Top (row 21) live: does Desktop draw a `position: 'absolute'` Box in the Pane (first use in the kit), does the press scroll to the top, does it cover a diff line's end rather than a button, and is a redraw per wheel tick in the terminal noticeable on a long list (on a rendered doc it was: the user reported lag 2026-10-19, so rendered docs dropped the float, row 36; terminal lists dropped it in 1.437.2, row 41, and only Desktop and the changes views keep it). Fallback if it doesn't draw: a page-bar button, which scrolls away on Desktop

### Desktop session basics

Desktop, in a session started with New: `/task-docs`, `/changes` (not known to be intercepted there; the docs are silent), the band's buttons opening a pane, and whether a small PNG draws through `Svg` (nested `<image>` data URI; the docs do not say it is allowed, and a failure would be an empty box with the viewer button beside it). Also whether `tool.call` carries the surface, so `show_image` could tell Claude where the user will see the picture

### Terminal windowing (row 18)

Terminal windowing in iTerm2 (row 18, kit only): does keyboard scrolling (PgUp, arrows) fire `ui.scroll`; do rows keep drawing past two screens; can a file's `+` far down be reached by Tab (off-screen buttons are not in the tree); do wide characters (emoji, CJK) only clip at the edge.

### Desktop `/changes`

Desktop `/changes` still unseen: the folder `view`, a fully staged tree, an empty new file, a new file over 256 KB, light-theme contrast for `DIFF_PALETTE.light` and `DESKTOP_TONE`, a wide window with long markdown lines (estimate blank band), and the `sips` copy of a big gallery picture

### Linux

Linux: `sips` absent, so the gallery shows the viewer button and `mod.log` says "no smaller copy"; never run

### Docs list in autorentic (Desktop)

The docs list in autorentic (106 task docs, Desktop): it drew blank in 1.388.0–1.389.0 (`mod.log`: "pane list (desktop): about 240k characters", about 1.45k per row). 1.390.0 folds folders when there are over 40 task docs (`LIST_FOLD_FROM`), folds Skills on Desktop, and windows the list (`LIST_TOP_ROWS`). Check it draws, a folder opens, and opening several folders stays under the limit. The filter and over-limit pages are still unwindowed (filter caps at 40)

### Other panes in Desktop

Other panes in Desktop, ranked by the product review's risk: the gallery (12 `Svg` pictures), the doc reader's long `Markdown`, the confirm pages (their `autoFocus` sits on Cancel, so the first click on Send or Discard may be lost)

### Gallery stack in iTerm2

The gallery stack in iTerm2: does the pane scroll with 12 tall pictures, do Close and Clear stay reachable after scrolling (Esc closes), and does Clear want a confirm

### Resume, hotkeys, drafts

Resume under bypass permissions, band hotkeys while typing, a draft overwritten by `prompt.submit`, a submit that lands mid-turn

### Older Claude Code

One Claude Code older than 2.1.287 against the shared `hooks.json`; the ruleset hook is the first thing to check if a colleague reports it missing

### `SYAFIQKIT_MOD=0` under settings

`SYAFIQKIT_MOD=0` under `env` in `settings.json`: does it hide the band? (The shell route did, checked live 2026-10-10.)

### Windows run

Windows run: diagrams (`npx` must be on PATH); written without shell calls but never run there; `nameOf` in `git/status.js` splits on `/` only, so a Windows path shows whole

### `/changes` last fix round

`/changes` last fix round live: folder select then `+ Stage folder`, unstaging a staged rename (both paths now passed), and `-uall` status cost in a repo with many untracked files

### `show_image` permission

Whether Claude Code asks the user to allow `mcp__syafiqkit__show_image` on its first call (it did not on 2026-10-10 in a bypass-permissions session), and the Open in viewer button on the user's Mac

### `/changes` hidden-staged hint and Doc button

`/changes` hidden-staged hint (section, folder and file focus) and `Doc` / `Open doc` (also on the collapsed one-line rows; reader's diff button reads `Doc diff` when opened from `/changes`) live: not seen. Unbuilt: a deleted doc shows the button and opens an unreadable page; no 'Opening…' state on a slow doc

### `unstagePaths` before a first commit

`unstagePaths` before a first commit (`git rm -r --cached`) for a file that is staged and then modified again (`AM`): not run

### Editor-free diagnostics

Editor-free diagnostics (the user opened VS Code for errors; 2026-10-10): with VS Code quit, a Read of a scratch `.js` file returned TypeScript errors, but PHP after the quit and an Edit that adds an error were not retried (the first run's edit error was not reported), and an undefined function call was never flagged. If errors should be visible to the user, the Changes pane has no diagnostics view and the mod host API has no language-server call
