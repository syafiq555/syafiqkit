<!--LLM-CONTEXT
Status: Archive of earlier Last Session blocks, kept for the user decisions and measurements they record: 3 dated session blocks (12/10/2026 to 15/10/2026) and 8 index bullets (27/11/2026 to 07/12/2026); not current state, read `../current.md`.
Domain: plugin-maintenance/mod (session-history); not here: current state → ../
Gotchas (critical): none recorded here
Related: `../current.md` (index), `builds.md`, `design-calls.md`, `enhance.md`, `live-checks.md`, `pictures.md`
Last updated: 2026-12-17 (restructured; newest entry 07/12/2026)
-->

# The Mod: Session history

Earlier Last Session blocks, kept for the user decisions and measurements they record. Routed from `../current.md` § Last Session.

## Last Session bullets moved from the index, 06/12/2026

Older `Last updated` chain from the index's LLM-CONTEXT block, moved verbatim on 17/12/2026 (newest first; the index keeps its latest entry): 2026-12-14 (row 56, 1.589.0: wide pictures cut into stacked pieces on a phone. Before: row 55, 1.588.0: Herdr pictures at 24 rows like every terminal. Before: row 54, 1.587.0: Herdr pictures at 18 rows plus an Open button on every read and answer image. Before: row 53, 1.581.0: pictures fit half the screen, `show_image` writes a Moshi visual for the phone. Before: row 52, 1.580.19: phone-width layout, shipped as b8b7fe66. Before: 2026-12-07 row 51, 1.541.0: setting read from parent folders; rows 49 and 50 seen live in a terminal, issue #40 closed. Before: 2026-12-06 row 50, 1.540.0: flat task docs named in `.claude/syafiqkit.json`; earlier the same day: condensed, row 49 released as 1.539.0. 2026-12-14: condensed, rows 46 to 51 and Doc discovery detail moved to decisions/)

- 07/12/2026 (row 51): rows 49 and 50 seen live in a terminal through tmux (`claude` driven with `send-keys`, read with `capture-pane`; pictures do not draw there, the lists do, and PageDown does not reach the pane, so use the filter or a 250-row window). Issue #40 commented on and closed. Syafiq picked both flat-task-doc follow-ups: the mod reads the setting from parent folders (row 51) and the skills read it too (`../../doc-routing/current.md` D-task-doc-setting); both loops met in round 2; released as 1.541.0.
- 06/12/2026 (row 49): the open item "domain index missing from Nested" traced to `tasks` in `NESTED_SCAN_SKIP`; fixed, then widened on Syafiq's screenshot ("this is bad ux": names cut to `…n-maintenance/CLAUDE.md`), his ask that every `.md` be listed with proper UX, and "this is not only my laptop" into row 49, folding in issue #40 (Munajaf). A haiku study counted uncovered `.md`: 170 in syafiqkit, 506 in autorentic (mostly agent memory, skill internals, worktree copies, now excluded). Released as 1.539.0 after the score loop met the stop rule in round 3 (`decisions/score-loop-1539.md`). Same pass renamed `tools/webread-mcp/tests/*.test.ts` to `*.spec.ts`, so `claude plugin test .` runs green (it loaded them as mod tests and failed 9 on `bun:test`). Same day, row 50: Syafiq picked "Named in a setting" for the flat docs' marks; a kit render of #40's layout showed them three folds deep in OTHER DOCS with only a KB size; the design pass picked their own group; built, score loop met in round 2, released as 1.540.0.
- 29/11/2026, later (1.509.0): the three doc-reader follow-ups built through `/unblock`, one score loop each (`decisions/score-loop-doc-reader-followups.md`): header line 19/20, quieter toolbar 19/20, decisions list 16 then 19/20. A real-file check found 22 of 35 decisions files put `###` entries under `##` themes and a few mix in trailing `##` sections, so entries are every `###` plus every `##` with no `###` child. Gallery captions now survive a re-show without one (control: the new test fails on the old code). Suite 194 pass, validate calls line unchanged.
- 29/11/2026 (doc reader, row 47): Syafiq's screenshot of `motion-clip` as a wall of bold text, plus "laggy when scrolling, in fact anywhere". Transcript lag was left to a peer session (his call), which shipped it as 1.505.1. Lag elsewhere, read from the code and not measured live: the docs list still redraws every tick (`redrawEveryScroll`, kept since 1.437.2), `/changes` is windowed. Syafiq picked all three follow-ups (decisions jump list, fuller header, quieter toolbar) for after the release: § Next Steps → Decide. Not picked: renaming Shrink. Later the same day he asked for skills "like the 5k tokens one, description too, follow the guidance and show the reference file" (row 48): tiktoken first with a marked estimate, references in the list and the page, stop at 18/20 or 3 rounds (reached 17/20). From the judges' options he then picked the headroom sort and references folded by default, and had `refresh-instructions` run on the two over-limit skills (`motion-clip` 5,300 → 4,597, `refresh-instructions` 5,149 → 4,230 tokens; his rule: no size target, cut until behaviour would change, so the next edit does not tip a skill over). After 1.506.0 shipped he picked two more: a warning at `/ship` when a released skill is over a limit (not a commit block), and the visible cut line in an over-limit skill's page, built now rather than when a skill next goes over.
- 27/11/2026: issue #39 (Munajaf) built as row 46, 1.491.0, and pushed with a peer session's Enhance work (1.490.0 and the read-only fix 1.492.0, `decisions/enhance.md`) as origin/master 5a4b33c. Score loop and review passes: `decisions/score-loop-1491.md`.
- A Bash `cd` in this harness does not move the session folder (each call starts in the start folder), so the issue cannot be reproduced from inside a session here: the live check starts `claude` in the subfolder instead. Whether the reporter's version moved the session folder on `cd` (his status line showed `v2`) is unverified.
- 27/11/2026, later: 1.490.0 to 1.495.0 had shipped without a `/done`, so one ran over them (code, simplifier and product reviewers) and its fixes became 1.496.0: the Enhance quick read used only the session folder's `tasks/`, an older `claude` rejecting `--fork-session` on stderr was never treated as lasting, a failed chat read gave no sign, and the nested scan had no cap. Kit 159 pass, with controls: the parent-doc test fails on the old path join, the cap test fails without the cap. A child repo's doc is labelled `<repo>/<doc>` (`docLabelOf`). A headless run raised that the user's saved allow rules (`~/.claude/settings.json` allows `Bash(git push:*)`, `Bash(mkdir:*)`) might pass through the fork's `dontAsk`; a probe with the fork's exact flags asked to `mkdir` was denied and wrote nothing, so `--allowedTools` under `dontAsk` is the whole grant. Left open: `forkFailedSession` never clears, so after `/compact` a session too long for the fork stays unforked; a session outside home walks up to `/`.
- #39 commented on and closed 27/11/2026, asking Munajaf to update and report anything off in his workspace; a reply from him reopens the work.

## Key Technical Decisions {#decisions}

Entries are grouped by session date, newest first. A user decision names who made it and when; a measurement keeps its number and version. Build numbers, commit hashes and shipping checks are in `builds.md` and git history.

### 2026-10-15 {#2026-10-15}

- **User report (2026-10-15):** sent a Desktop screenshot of the doc reader at about 40 columns, with the toolbar clipped after "Hand", and asked for other places to be checked too.
- **Fixes (1.398.2 to 1.399.0):** the handoff row's wrap was removed, since its truncating text already kept Resume visible; the missed single-file diff toolbar was added; the narrow `/changes` caption was clipped. Two unmeasured risks were recorded in Next Steps.

### 2026-10-14 {#2026-10-14}

- **User report (2026-10-14):** sent screenshots of the terminal `/task-docs` reader: long open items cut off, and only the first row of an item highlighted. Asked for the UX to be rethought and researched.
- **Measured:** the host highlights only the first line of a multi-line button, and `inverse` on a multi-line `Text` stops there too. A `ui.focus` hook logged nothing live, so the full-item highlight through focus was dropped (`hooks/CLAUDE.md`, The Mod, records both). A hover group, which the kit cannot see, produced the whole-item light-up seen in 1.397.1.
- **Research:** case studies (fzf, bubbles, ratatui, Textual, Ink, WCAG) agreed on marking state on every row of a multi-line item with a gutter, and spacing items apart.
- **User decision (2026-10-14):** a 3-row cap with an expand key, a blank line after multi-row items, and clickable rows.
- **Finding:** a "Heads up" survey hidden by the band was a missing `hasSurvey` check.
- **`/done` review:** no defects. Product review found that the `… N more lines` row toggled the pick (fixed: it expands), and a picked capped item hid its extra rows (fixed: `(included)`). Left in Next Steps: three Tab stops per long item, and the gauge's mixed units.

### 2026-10-12 {#2026-10-12}

Bullets keep the original block's order. "Before that" and "Earlier" place an item in time against the bullets around it, not against the bullet above.

- **User report, latest (2026-10-12):** two Desktop faults, with screenshots: Close leaving a blank expanded pane, and blank space under a rendered new `.md` in `/changes`.
- **Measured:** four Desktop runs disproved the post-close redraw that earlier agents blamed. The frame stays blank with no redraw, and there is one module copy.
- **Shipped:** only the band is restored, plus diagnostics (`live-checks.md` item 000). A `/done` review rejected a Desktop-only "band stays visible beside the pane" variant (shortcut collisions, stale launch row). The code and docs say the frame is unfixed.
- **Earlier:** the user could not see the `/sk` version stamp. Cause: the stale cache bundle (`live-checks.md` item 000); fixed by copying `hooks/register.js` into the 1.396.0 cache folder.
- **User post (2026-10-12):** the `/task-docs` CLAUDE.md CHAIN panel (3 rows, global 250/200), asking where the companions and nested CLAUDE.md files were.
- **Chain change:** the panel now also lists nested `CLAUDE.md` files and `.claude-companions/shared` folders (`design-calls.md`, the CLAUDE.md chain row). `/done` review: nested rows were ordered by `fs.list` completion time (now sorted by path). The product reviewer's claim that dot-folders are walked was wrong (`isDirectory` drops them).
- **Desktop Hand off form:** the label now sits above a full-width field, after the user said "this uiux need to improve" (taken through `uiux`). The "Move" tag in their screenshot is probably Desktop's drag-handle label, not drawn by the mod (unconfirmed).
- **User report after running in a real app (25 chain rows, five named `CLAUDE.md`, mixed KB and line counts):** "i have trouble reading this".
- **Rebuilt as four foldable sections:** Loaded every session; Nested · load when touched; Global companions · on demand; Project companions · on demand. Nested rows show their path with the end kept when clipped (`clipStart`). Every chain doc is measured, so each row reads N/200. Review: no defect; one unconfirmed risk, long nested paths wrapping in Desktop, is handled by the clip and not yet seen in a real Desktop session.
- **User decisions (2026-10-12):** leave companions in the chain list; a companion over 200 lines keeps the Shrink button. 75 tests pass.
- **Earlier the same day, user question:** whether Desktop was crashing. `~/Library/Logs/Claude/main.log` showed no crash, and `mod.log` carried size warnings from builds older than 1.390.0.
- **Measured:** a new 313-file dense-diff kit test found a real blank-pane cause, a spacer `Box` over 10,000 rows. Fixed in 1.393.0 (Desktop-log notes live in `CLAUDE.local.md`).
- **Pinned bars (row 23, 1.392.0):** `/done` review tightened the `Domain:`/`(hub` match (still marks exactly `marketplace/core` and `crp45/delivery` in `~/herd`); the rest went to Next Steps.
- **User screenshots and decision (2026-10-12):** showed a `/changes` file bar scrolled out of view. The user asked that "all the headers / actions" stay sticky, and chose every page, plus the current file's bar on All changes.
- **`/done` review:** no high-confidence defect. Medium findings (raw vs clamped offset, stale offset after a page change, the root re-parenting on scroll) were fixed. Product review's obvious fixes (Add repo left out of the pinned copy, the swap happening late) were applied; the rest are in Next Steps.
- **Tests:** 73 pass. Installed at 1.392.0 (cache bundle replaced by hand after the fixes and the pinned Filter).
