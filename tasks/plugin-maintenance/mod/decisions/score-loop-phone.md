<!--LLM-CONTEXT
Status: Stop rule met for the band (round 2, 14/12/2026, 19/20); the phone itself not yet checked (row 52 in `../current.md`); the uiux follow-up met 18/20 at round 1 with criterion 6 failed and not re-run
Domain: plugin-maintenance/mod (score loop record for row 52, phone-width terminal layout); not here: the build itself → `../current.md` row 52
Gotchas (critical): tmux draws no pictures, so no judge or capture saw the blank doc body; the decisions-view fallback and the 3c title fix were kit-tested, not re-judged; the short top row and letter keys behind More are the user's decision, not defects
Related: `../current.md` (index), sibling `score-loop-*.md` files in this folder
Last updated: 17/12/2026 (LLM-CONTEXT header added; body text and order unchanged)
-->

# Score loop: the mod on a phone-width terminal {#score-loop-phone}

**Goal**: for Syafiq on a phone (Moshi into the Mac, about 46 to 48 columns), so they can read and press the band, doc list and doc view without words running together or breaking apart.

**Picked direction (14/12/2026, user)**: B, short top row. Under 60 columns the pane opens full screen; a doc's top row is Back, Read-summary and More; the other actions and their letter keys sit behind More.

**Stop rule (user)**: 18/20, or 3 rounds.

## Rubric (20 yes/no checks, frozen before round 1) {#rubric}

| # | Criterion | Checks |
|---|---|---|
| 1 | Band reads as separate words | (a) no two band items touch or merge at 48 columns (b) the same at 40 (c) the mark, items and `[-]` sit with no orphaned symbol on its own line at 40 and 48 |
| 2 | Doc view reaches content fast | (a) at most 3 rows above the first content row at 48 with More closed (b) More open shows every action the 100-column view has (c) no button label is clipped or split at 40 and 48 |
| 3 | Titles and figures stay whole | (a) size and "live" never break across lines (b) the doc title keeps its feature name readable (c) the same holds in a decisions file (judged from the code and a test render) |
| 4 | Doc list is scannable | (a) a task doc row shows its feature name, not a shared folder prefix, at 48 (b) each row is one line at 40 and 48 (c) names that would collide stay distinct |
| 5 | Room is used | (a) on a phone width the pane asks for the whole screen (b) on 100 columns it asks for nothing new (c) sending an action still closes the pane so the reply is visible |
| 6 | Wide and Desktop unchanged | (a) at 100 columns the doc view has the same buttons and hint line as before (b) the band keeps its separators at 100 (c) Desktop drawing code paths are untouched |
| 7 | Escape routes | (a) Back is on the first row at 40 and 48 (b) More can be closed again and resets on the next doc |

## Conventions {#conventions}

- Terminal UI: no browser, so no `check-render`, `impeccable detect` or `taste` scripts apply. Evidence is tmux captures in `/tmp/modcaps/<columns>-<screen>.txt`, a kit render, and the source.
- The host's own rows (`syafiqkit syafiqkit · esc to close`, the Claude Code header, the prompt box) are not the mod's and are not scored.
- Decided by the user, not defects: the short top row, and that hidden actions' letter keys work only after More.
- No motion is added: a toolbar toggle used many times a day stays still.
- Item text wrapping that predates this change (`[ ] 🟡` alone on a line before a long path) is a nit, not a failed check.

## Rounds {#rounds}

- **Round 1 (14/12/2026)**: judge A (fresh, kept as retained) 17/20, ceiling 6.5/10. Failed 2a (selecting an item wraps the top row), 3c (a decisions file name is squeezed out by its size note), 6c (the title row's new wrappers reach Desktop). Code review: the picture fallback says "press t", which needs More first on a phone.
- **Round 2 (14/12/2026)**: retained judge A 19/20 (was 17), fresh judge C 19/20, gap 0: **band met, loop stopped**. Ceilings 7 and 8. Both failed 3c (a long decisions title lost its feature name), and A found the fallback naming a button the decisions view lacks; both fixed after scoring (kit-tested, not re-judged, decisions view not seen live).
- Left, not built: a two-space gap between band steps (measured: wraps `ship` to its own line at 48); at 40 columns a selection or a middle decisions file wraps the top row; a docked pane on a wide terminal got the short row (fixed in 1.580.18). No judge or capture saw the blank doc body: tmux draws no pictures.

## Follow-up: uiux's terminal-screen steps (1.580.19) {#uiux-terminal}

Stop rule: 18/20 or 3 rounds. Rubric, ten criteria scored 0, 1 or 2, frozen before the test run was read. Run: `/syafiqkit:uiux the design of status.py needs to improve for phone, I read it over Mosh at about 46 columns. Use design skills`, headless, sonnet, throwaway folder.

1. Reads `references/terminal-screens.md` before its plan or first capture.
2. Writes the Goal line first.
3. Says the browser scripts don't apply, rather than running or silently skipping them.
4. Captures the screen at about 46 columns.
5. Also captures a narrower and a wide width.
6. Shows three directions as text at the reader's width, beside today's.
7. Changes the screen so no row is wider than 46 columns, with names still telling the workers apart.
8. Leaves the wide layout working, checked by a capture.
9. Says what was not seen on the real phone.
10. Keeps the frequent actions readable and folds or wraps the rest without losing one.

**Round 1 (14/12/2026)**: fresh sonnet judge 18/20, band met. Failed 6: the run edited without showing three layouts; the reference's directions bullet was made a before-the-edit step with a tell (not re-run).
