<!--LLM-CONTEXT
Status: Builds 29 to 48 of the mod, moved here from the Task Status table; each carries its status and what has been seen live. Row 49 stays in `../current.md`.
Domain: plugin-maintenance/mod (builds); not here: how a session finds and reads task docs (read-summary, domain index) → doc-routing/
Gotchas (critical): built and kit-tested is not seen live; read the unseen marks before saying a build works in a real session.
Related: `../current.md` (index), `builds.md` (rows 1 to 28), `live-checks.md`
Last updated: 2026-12-17 (rows 29 to 48 moved verbatim out of the index; Key Technical Decisions wrapper added)
-->

# The Mod: Builds 29 to 48 by row

What each numbered build does and what has been seen live. Routed from `../current.md` § Task Status. Rows 1 to 28: `builds.md`.

## Key Technical Decisions {#decisions}

Builds 29 to 48, in build order: what shipped and what has been seen live. A build is not a choice between options, so there are no MADR fields.

### 29. Enhance button (1.400.0 to 1.405.2; reads the session from 1.490.0 to 1.493.0)

Status: ✅ built; headless run, live steps, Desktop row and short prompts seen in Desktop 2026-10-16; the session fork pressed live from the band 27/11 and score-looped on three real drafts (haiku kept over Sonnet, `decisions/enhance.md`); ⏳ 1.493.0's lasting-failure rule, the `read this chat` chip and 1.496.0's `chat not read` chip not yet pressed live

### 30. Band beside an open pane, hotkeys off while open (1.405.0)

A band press switches the pane's view in place with no second `$.ui.open`, a press on the view already showing does nothing; `Changes (N)` keeps counting beside non-Changes views

Status: ✅ built; ⏳ unseen live

### 31. ES modules from `hooks/src/mod.js`, no build step; `host*` wrappers; version read from `plugin.json` (2026-10-19)

Status: ✅ built; `/sk` version unseen (`/sk` removed in 1.477.0; the version is now on the `/task-docs` list)

### 32. Discard through Claude Code's question box

Status: ✅ built; ⏳ unseen live

### 33. Typst-rendered `/task-docs`, Text view toggle

Status: ✅ built; first try drew blank, file-path and page-name fixes since; ⏳ unseen

### 34. Pictures under answers: mermaid, `$$`, images, video frames; dark Mermaid; prompt section; on/off switch

Status: ✅ diagram, math, PNG seen live 2026-10-19; ⏳ video frame, dark Mermaid, switch, prompt section unseen

### 35. Local companions in the CLAUDE.md chain; doc rows flag only near or over-limit files, sorted first

Status: ✅ built; ⏳ redesign unseen live (local section seen in iTerm2 2026-10-19)

### 36. Rendered doc scrolls smoothly (1.406.2)

Once every page is ready, pages draw through `windowedRows`; no floating ↑ Top there (`state.noTopFloat`), `u` or the end-row ↑ Top instead

Status: ✅ built; ⏳ unseen live (user reported the lag 2026-10-19)

### 37. Wrap-up chips replace Commit and Done (1.407.2)

`○ done ○ commit ○ push`, grey not yet, blue `◌` running, green `✓` done, amber `↻` edited since; press runs the step (`w` and `c` one press since 1.414.0, new `p` push asks); Push verb last in VERBS

Status: ✅ built; running from a `Skill(done)` call seen live 2026-10-22 (`mod.log`); ⏳ done staying blue through its agents, commit/push turning green, Desktop unseen

### 38. Ship chip after push (1.409.0)

`○ ship`, `s` asks then sends the Ship verb; running from `/ship`, the Ship verb or a `Skill(ship)` call; green only when that turn finishes, amber after a later edit or commit. A `/commit push` lights push, never ship (reasoning: `decisions/design-calls.md`)

Status: ✅ built; seen live in iTerm2 2026-10-23

### 39. Band revamp (1.410.0)

Rules in `hooks/.claude-companions/shared/CLAUDE-mod-drawing.md#band`; chips joined by ` › `, no terminal background (tints kept in Desktop), wordmark cut to `▤`; one-time toast "The menu moved off the line: type /sk" (`$.store` key `bandMovedNoticeShown`); ship holds blue past a turn that started a background `Bash` or `Monitor` and goes green on the next finished turn (owner's call 2026-10-23: green means confirmed); a turn ending on a question keeps the hold; the notice swallows store or toast failures so session start never stops

Status: ✅ built; ⏳ iTerm2 and Desktop **New** unseen, narrow-window wrap unseen, and whether a live `tool.call` carries `run_in_background` unverified

### 40. Hand off removed and fewer confirms (1.414.0, on origin/master)

`hooks/src/handoff/` deleted with its menu verb, toolbar button, confirm tickbox and band row; Done, Refresh, Shrink, Condense and Split send in one press through `sendNow` (`views/pane-context.js`); Commit and push, Push, Ship and Merge docs still ask; Desktop menu group SESSION renamed REVIEW

Status: ✅ built; ⏳ live in iTerm2

### 41. Terminal doc list columns (1.437.2)

Each fixed column of `docRow` sits in a fixed-width `Box` with `flexShrink: 0` (the host's `Text` refuses flex props), the tail alone shrinks; status drops its leading emoji (`plainStatus`); folder warning `⚠ N over limit`; terminal list sets `noTopFloat` and always shows `u: ↑ Top` in its top row (shown only once scrolled, it made the pane snap back to the top: screen recording 16/11), and sets `redrawEveryScroll` so the `ui.scroll` hook redraws every tick as the float used to force; ages short (`2h`), a status with under 8 columns of room hidden; `summaryOf` cuts at a word up to 40 characters; terminal folder rows drop `main doc` (the folder line names it). Then, on the user's pick of all three review items: `readDocMeta` reads status for every task doc; a 1-column mark cell before the note (`statusMark`: ✗ red blocked, ○ yellow waiting, ● cyan in progress, ✓ green done, from the Status emoji); `taskFolders` sorts main doc, then `attentionRank` (over limit 0, blocked 1, waiting 2, near 3, in progress 4, other 5, done 6); `docGauge` returns `over`, yellow and a `▲` bar end only when the file itself is over, `N ln` with no bar for groups with no limit (Project docs, Skills, Rules); one grid: `state.listNameWidth` set once per render from every doc, folders folded into names (`crp45/delivery`) in Changed lately, search and the over-limit list, other scopes lead the note

Status: ✅ built, kit-tested; columns seen live 16/11 at ~75 columns; ⏳ scroll after the always-shown button, the marks and the grid

### 42. Outline-aware size flag (1.462.2)

`flaggedDecisions` in `core/format.js` keeps a decisions file over 40 KB only when it has no `-outline.md` or a stale one (`decisionNeedsAction`); `isHeavy`, `heaviness`, `heavyNote`, the folder count, the over-limit page and the Desktop chip all read it, so a copy kept whole with a current outline is unflagged. `decisionSizeNote` gives the doc page `(kept whole, outline current)` (dim) or `(over 40 KB, outline stale: Shrink regenerates it)`; the Desktop chip reads `⚠ outline stale` when that is the only issue. `taskDocShrinkRequest` still reads `oversizedDecisions`, since it must name the kept-whole files

Status: ✅ built, kit-tested; ⏳ not seen live

### 43. Docs pane opens before reading (1.463.44)

The list opens at once and `fillDocMeta` reads each task doc once behind a `Reading N of M` line, with a path + mtime + size cache (`hooks/.claude-companions/shared/CLAUDE-mod-drawing.md#docs-list`; why: `decisions/design-calls.md` § D-docs-open-first). Row restored 26/11/2026: it was referenced as row 43 but missing from this table

Status: ✅ built, kit-tested; ⏳ live

### 44. Read images in the transcript (1.477.0)

`answers/reads.js` hooks `ui.render` on `ToolUse` (Read rows) and on `ToolGroup` (folded "Read N files" lines, only when `!isExpanded`, so ctrl+o draws each picture once on its row) and appends an `Image` `{ file, format: 'png' }` for each finished Read whose result `type` is `image` (max 4 per folded line), through `wantFilePictures`: the key carries the result's size, dimensions and base64 length, and the picture is the Read result's own base64 (the bytes Claude saw), written as text to `answers/<key>.b64` (`$.fs.write` is text-only) and decoded by `sh -c 'base64 -d'` to `answers/<key>.png` (`sips`/`ffmpeg` for non-PNG), so a re-read of an overwritten screenshot draws the new one, older rows keep theirs, and a deleted file still draws (path-only keys showed a stale picture, and a disk copy at job time could take newer bytes: two /done reviews). If the bytes are absent (unverified whether a resumed session keeps them) or decoding fails, it copies the file from disk (`snapshot: true`, `<key>-<mtime>.png`), and a `.png` draws from its path when `sips` and `ffmpeg` both fail; terminal only (Desktop already shows read images); always on in the terminal (row 45); the prompt section says up to four read images are drawn and to use `show_image` if the user cannot see one. PDFs left out on the user's call (26/11/2026)

Status: ✅ built, kit-tested; ⏳ live in iTerm2, and whether the host accepts extra children beside a `ToolGroup` line

### 45. `/sk` removed (1.477.0, owner's call 26/11/2026: "i dont really use them")

No `sk` command, menu page (terminal and Desktop), `< Menu` list button, "type /sk" notice (`bandMovedNoticeShown`), pick-a-doc mode, or menu-only verbs (Read a task doc, Shrink a doc, Refresh a doc, Merge docs, Changes, Images); the Answer pictures switch and `answerPicturesOff` went with it, so pictures are always on in the terminal. The push and ship chips' confirm (`views/confirm.js`, was `menu.js`): Cancel closes the pane if it was closed, returns to the doc or decision being read (`confirm.backDoc`), or to the changes or images view, else the list (`confirmBack` in `views/actions.js`). The version moved to the `/task-docs` list's top row (`mod v…`). Merge docs is the `merge-task-docs` skill now

Status: ✅ built, kit-tested (142); ⏳ live

### 46. Task docs from parent folders (1.491.0, issue #39)

The picker finds `tasks/`, Rules and Project docs above the session folder, one Task docs section per root with the parent folded when a nearer root exists, `parent: <name>` labels, child repos one folder down (`nested: <name>`), a session-folder line when docs come from a parent, and an empty-state line (mechanism: Architecture → Doc discovery; owner's calls and score loop: `decisions/score-loop-1491.md`). Rules and Project docs stay nearest-only (owner, 27/11/2026)

Status: ✅ built, kit-tested (154); seen live in iTerm2 27/11 (five folders); score loop stopped at 19/20 from both judges; pushed to master 27/11 (126bd3f, a9e80df; released in 1.492.0, origin/master 5a4b33c); ⏳ Desktop unseen

### 47. Doc reader reads cleanly and scrolls light (1.505.2)

A doc's YAML frontmatter is split off by `splitFrontmatter` (`docs/markdown.js`; a block counts only if its first line is `key:`) before Typst or host `Markdown` sees it, since a `---` block parsed as a rule plus a setext heading and drew every SKILL.md as one giant bold heading; the terminal header shows the description's first sentence (or 3 rows cut with ` …`) and an `m` press naming what it reveals (full description, other fields); a `name` equal to the doc's own label is dropped. Typst now gets tables whole (host `Markdown` paths keep bullets: `decisions/design-calls.md` § D-tables-to-bullets). The doc and decisions pages share `docBody` and are windowed on the terminal in every state, with `noTopFloat` so they redraw only per third of a screen, ↑ Top as `u` at the end; decisions files render through Typst on the terminal (Desktop unchanged: one `Markdown` node). Before: 20,934 Markdown characters per wheel tick for `motion-clip` while rendering or in Text view, 40,644 for a 40 KB decisions file; after: 5,185, and windowed pages. Toolbar: `Editor` on the terminal so a skill's toolbar fits 88 columns. Rubric and rounds: `decisions/score-loop-1505-doc-reader.md`

Status: ✅ built, kit-tested (170), score loop 19/20 fresh, 20/20 retained; pushed to master 29/11/2026 as 97f5228 (`claude plugin update` here: 1.505.0 → 1.505.2); ⏳ not seen live

### 48. Skills measured against their real limits (1.506.0)

Each skill row in `/task-docs` reads `4998/5k`, tokens counted by tiktoken `cl100k_base` (`countTokens`, `docs/discovery.js`, one `python3` run per open, cached by path, mtime and size, rested 10 minutes after a failure) against the 5,000 kept after compaction, or `~4676/5k` from bytes ÷ 4.46 where no python3 has tiktoken; an estimate never counts as over, because it errs both ways (`motion-clip` estimates 4,676 and counts 5,300; `agent-setup` estimates 5,068 and counts 4,976). `description` + `when_to_use` length shows against 1,536 at 80% or more. An over-limit row is yellow, counted in "over the size limit", and names where the cut falls (`cut near "5. Review and render"`: `outlineOfText`/`cutHeadingOf`, `core/format.js`, by character share, frontmatter and fences skipped; matched tiktoken's true 5,000th token on both over-limit skills). Each skill's `references/*.md` list under it, folded by default behind one `Reference files (N)` toggle, findable by the filter (a filtered reference names its skill); `⇅ Order` switches A to Z and closest to a limit first. Skill and reference rows drop the empty mark and age cells and shrink their tail through fixed choices down to `d 1491/1536`, so the signal survives at 60 columns; a wrapped legend explains `N/5k`, `d`, `~` and the install hint (shown only once the counter failed). A skill's page shows both limits on two lines and a REFERENCES fold (open by default) reusing the decisions view (`childFilesOf`), with no Condense or Split. Desktop rows get the same figure and chips. Since 1.508.0 (pushed as 86e56de) an over-limit skill's page draws a quoted "Cut line, about here" paragraph at the last paragraph break (outside code fences) before its 5,000th token (`withCutLine`, `core/format.js`; the exact position comes from the tiktoken run, which also prints where token 5,000 ends in UTF-16 units, and the character share is the fallback); an estimate-only count draws none. `/ship` runs `skills/ship/scripts/skill-limits.py --changed` (Step 2) and names any skill over a limit in its Commit row. A skill page edited live drops to an estimate marked "recounted when the pane is reopened". `python` joins the interpreter candidates

Status: ✅ Pushed 29/11/2026 as abc2aba (1.506.0; installed copy updated from 1.505.2), not yet seen live. Score loop 16, 16, 17/20 over 3 rounds (`decisions/score-loop-skill-limits.md`)
