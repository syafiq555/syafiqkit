<!--LLM-CONTEXT
Status: ✅ All three met 18/20 (A and B in round 1, C in round 2), 29/11/2026; built after: see Follow-up
Domain: plugin-maintenance (mod); not here: the doc reader's current behaviour → `mod/`
Gotchas (critical): the host refuses `[` and `]` as Button hotkeys ("hotkey must be one digit 0-9 or one lowercase letter a-z"), so section keys are `h`, `l` and `i`. Round 2's one lost point: one stray `###` turns a `##` file into a `###` file.
Related: `../current.md` (index; the "1.509.0 doc-reader follow-ups" item under § Next Steps, ### Verify), `score-loop-1505-doc-reader.md`
Last updated: 2026-11-29
-->

# Score loops: three doc-reader follow-ups (29/11/2026)

Brief (`mod/current.md` line 253, picked by Syafiq 29/11/2026): (A) a fuller skill header: one dim line with `model` and `allowed-tools` under the first sentence; (B) a quieter toolbar: Back, Changes and Copy stay buttons, Editor, Text view, Refresh and Shrink become one dim hint line; (C) jumping inside a big decisions file: it opens as a list of its entries (D30, D31…) and keys step between headings. Each gets its own loop.

Stop rule (Syafiq's rule for this work): 18/20 from a fresh judge, or 3 rounds. One fresh judge per loop per round, plus one code reviewer on the whole diff.

Settled before round 1: the host refuses `[` and `]` as Button hotkeys ("hotkey must be one digit 0-9 or one lowercase letter a-z"), so the section keys are `h` (previous), `l` (next) and `i` (list).

## Rounds {#rounds}

- **Round 1 (fresh judges, Sonnet; code reviewer beside them; suite 181 pass).**
  - A: 19/20, ceiling 8/10. Lost 9 (field list, separator and key are inline literals). Band met.
  - B: 19/20, ceiling 7/10. Lost 9 (no test for the decisions hint row, a narrow width or the Desktop pinned copy). Band met.
  - C: 16/20, ceiling 6/10. Lost 3 (22 of 35 real decisions files put `###` entries under `##` theme headings, so a theme row opens to its heading alone), 6 (no 200-entry or windowing test), 9 (no reset, Back, real-shape or reference tests), 10 (unnamed `10` and `8` in the title cut). Headroom: themes as labels, status and date as a dim tail, missing tests.
  - Code reviewer: no bug. Risks: the decisions top row mid-section is about 104 columns and wraps past `DOC_TOP_ROWS`; `section N of M` can wrap the header row. Nits: the title cleanup strips `_` inside identifiers; two negative tests would pass on old code. Pre-existing: `cancelConfirm` reloads and the decisions page shows Loading until re-read.
- **Round 2, C only (fresh judge, Sonnet; code reviewer beside it; suite 191 pass): 19/20 (was 16), ceiling 7/10. Band met; loop stopped.** Built since round 1: `##` themes as dim labels over `###` entries, status and date as a dim tail, list and step keys in the hint strip, a count row, named constants, ten tests, and a fix for a decisions page stuck on Loading after a cancelled push. Lost 1 (one stray `###` turns a `##` file into a `###` file: `pictures.md` opens as text, `live-checks.md` folds `## Standing checks` into the entry above). Code reviewer: the same level risk, and `SECTION_TAIL` cuts `D35 — Superseded by D36 (...)` down to `D35`. Built after the round, not re-scored: see Follow-up.

## Follow-up (built after the loop, not re-scored) {#follow-up}

- Entries are every `###` plus every `##` with no `###` child; a `##` with `###` children is a dim label whose text folds into its first child. Real-shape tests from `pictures.md` (4 entries) and `live-checks.md` (`## Standing checks` its own entry).
- A status tail splits off only when the part before the dash is more than a bare id and the tail holds a date or version (`D35 — Superseded by D36 (...)` stays whole).
- `i` marks the entry you left with `›` and bold; it does not scroll the list to it (the `core/api.js` scroll wrapper goes only to the pane's start). `entriesOfText` is memoised by text.
- `/done` product review: the bottom row of a picked entry gained `‹ Section` and `Section ›` beside `List`.
- Suite 195 pass; validate calls line unchanged from HEAD.

## Conventions (not defects) {#conventions}

- The live terminal and Desktop look cannot be checked from here: judge layout from the code's widths, row counts and the kit tree. The live check is Syafiq's.
- Other sessions' uncommitted edits in this checkout (`skills/unblock/`, `skills/motion-clip/`, `.githooks/pre-commit`, `hooks/src/docs/gallery.js` captions) are not part of this work.
- The standing TypeScript diagnostics in `register.test.ts` (implicit any, `claude-code/testing`) predate this work.
- The suite output for each round is saved at `/tmp/syafiqkit-suite-dr-rN.txt`. Judges read it and do not run the whole suite.

## Rubric A: skill header line (frozen, ten criteria, 0/1/2) {#rubric-a}

1. A skill or agent with `model` and/or `allowed-tools` shows exactly one extra line holding just those fields, under the first sentence.
2. The line is absent when neither field exists, and the header is then byte-identical to before.
3. The line is dim and stays one row (`truncate-end`), so a long `allowed-tools` never wraps.
4. List values read naturally (`Read, Bash`), with `model` before `allowed-tools`.
5. The two fields no longer also appear in the "Show …" fold, and that fold still lists every other field.
6. Top-row and window counts (`DOC_TOP_ROWS`, the skill offsets) stay right with the new row, so windowing and the floats don't misplace rows.
7. Desktop gets the same line.
8. Tests cover present, absent and the fold, and the suite passes.
9. Mod rules: function declarations for `$`, no new host call kinds, constants named, no code comments.
10. Copy: no em dashes, plain words, readable without docs.

## Rubric B: quieter toolbar (frozen, ten criteria, 0/1/2) {#rubric-b}

1. Back, Changes and Copy (plus any other primary action, such as Send) stay full buttons.
2. Editor, Text view, Refresh and Shrink are one dim hint row, and each item is still pressable.
3. Hotkeys o, t, r and k still work and are visible in the terminal.
4. Keys `open`, `view`, `refresh`, `shrink` are kept, so tests and callers still find them.
5. The decisions page has the matching hint row (editor, condense, split) with working hotkeys.
6. The row keeps `flexWrap`, fits 60 and 88 columns, and wraps without clipping in a narrow Desktop pane (judged from widths).
7. No duplicate hotkeys anywhere on the page (Desktop refuses them); the pinned and bottom copies hold no duplicates.
8. Nothing that was reachable before is lost (each removed bottom-bar copy is still reachable from the top).
9. Tests cover the new row and pressing an item, and the suite passes.
10. Mod rules and copy as in A9 and A10.

## Rubric C: decisions jump list (frozen, ten criteria, 0/1/2) {#rubric-c}

1. A decisions file with two or more entries opens as a list of its entries (the D-ids and titles readable).
2. Entry detection ignores `##` lines inside code fences and frontmatter, and keeps an intro before the first heading.
3. Pressing an entry shows only that entry's text, from the top.
4. `h` and `l` step to the previous and next entry, and `i` returns to the list; each is also a visible, pressable button.
5. The header says where you are (`section N of M`), and the ends behave (no step past the first or last).
6. A long list (200 entries) goes through `windowedRows`, is never capped, rows stay one line.
7. The state resets correctly: opening another decisions file, cancelling a confirm, Condense or Split, and Back all land on a sensible page with no stale section.
8. A single-entry file and a reference file open straight to text, as before.
9. Tests cover detection (unit), list, pick, step, back, the single-entry case; the suite passes.
10. Mod rules and copy as in A9 and A10.
