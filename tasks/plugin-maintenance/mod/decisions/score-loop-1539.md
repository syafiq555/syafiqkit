# Score loop: docs pane folder trees (row 49, 1.539.0)

<!--LLM-CONTEXT
Status: loop stopped after round 3, band met (retained A 24/24, fresh D 22/24, gap 2); the CJK width pass is left as the owner's call
Domain: the score loop for row 49 (folder trees, Other docs, deep repos for issue #40); not here: the build itself → ../current.md row 49
Gotchas (critical): terminal and Desktop painting cannot be judged from here, so those checks are scored on the tree and named; widths are string lengths, so double-width names can wrap
Related: `../current.md` (index), sibling score loops in this folder (`score-loop-1477.md`, `score-loop-1491.md`, `score-loop-1496.md`, `score-loop-1505-doc-reader.md`)
Last updated: 06/12/2026, rubric frozen before round 1
-->

## Brief {#brief}

Syafiq, 06/12/2026: "this is bad ux" (nested rows cut to `…n-maintenance/CLAUDE.md`); "make every .md can be listed there too with proper ux, use design skills"; "show proper ux for deep nested one if got multi connected systems, also if they are using different folder name than tasks"; "this is not only my laptop, it could be one of syafiqkit users too". Issue #40 (Munajaf): repos 2 to 3 folders down and flat `Knowledge/projects/*.md` task docs not shown.

## Stop rule {#stop-rule}

Syafiq, 06/12/2026: 22/24 checks, at most 3 rounds. Met when the retained judge reaches 22 and the fresh judge in the same round is within 3. Round 1 has two fresh judges; one is kept as the retained judge from round 2.

## Rubric (24 yes/no checks, frozen) {#rubric}

| # | Criterion | Checks |
|---|---|---|
| 1 | Names readable | a. each nested CLAUDE.md row shows the folder that tells it apart, never only `…/CLAUDE.md`; b. at a 40-column pane a deep row keeps its last folder name; c. no list row or fold label is wider than the pane (terminal) or its column (Desktop) |
| 2 | Tree shape | a. depth shown by indentation; b. single-folder chains merge into one fold (`apps/web/`); c. a folder holding its own CLAUDE.md and subfolders shows both; d. every fold shows its file count |
| 3 | Scale | a. a section with over 12 files starts with its folders closed; b. OTHER DOCS starts closed; c. when the 400-folder budget cuts the scan the pane says what may be missing and what to do |
| 4 | Any layout | a. a CLAUDE.md under a folder not named `tasks` (e.g. `planning/<domain>/`) is listed; b. a repo 2 or 3 folders down with `tasks/` gets its own TASK DOCS group; c. that group's header shows the repo's name; d. a session in the home folder lists no other projects' task docs |
| 5 | Every .md reachable | a. README and CHANGELOG are reachable from the list; b. the Filter finds an Other doc by file name; c. no file appears in two sections; d. hidden folders (agent memory, worktrees) and vendored folders stay out |
| 6 | Cost | a. opening the pane reads no Other doc's text (only folder listings); b. no file read was added before the list opens |
| 7 | Desktop | a. on the Desktop surface the trees draw with indentation; b. fold presses open and close on Desktop |
| 8 | Words | a. section titles say what is in them in plain words; b. the empty state ("No tasks/ folder …") is true for what was searched; c. the folder-limit line is understandable to a colleague who never read the code |

## Conventions {#conventions}

- Not defects: the flat `Knowledge/projects/*.md` docs showing only in Other docs without gauge or status (owner's call 06/12/2026); syafiqkit's own skills absent from Other docs (they have the Skills section); `tasks/` trees counting against the 400-folder budget (domain indexes live there).
- Evidence is a kit render (`claude plugin test` with a throwaway spec in a `/tmp` copy of the repo, per `hooks/CLAUDE.md`), reading node labels and texts, never the source alone. Width checks use the label string length against the pane columns the test mounts.
- Cannot assess from here: how the terminal or Desktop actually paints (colour, focus ring, hover); score those checks on the tree and name them.
- The suite result is the main session's: 202 pass, 0 fail before round 1.

## Rounds {#rounds}

- **Round 1 (06/12/2026):** two fresh judges, A 21/24 (fails 1c, 3c, 8c), B 20/24 (fails 1b, 1c, 3c, 8c); ceiling 7/10 from both. Judge A kept as the retained judge from round 2. A's failing list: TASK DOCS headers wider than a 40-column pane (fixed 44-character clip); the folder-limit note truncated (147 characters, `truncate-end`) and naming a depth, not the 400-folder limit; the empty-state line truncated at 40 columns. Built: notes wrap with `wrapWords` to the pane; note reads "Folder search stopped after 400 folders …"; TASK DOCS headers clip to the pane; `clipPath` keeps a ` local` suffix and middle-clips a too-long last folder; folders holding `pyvenv.cfg` skipped, plus `target`, `out`, `bower_components`; the Filter matches an Other doc on its path only; `CLAUDE.md CHAIN` casing. Held as nit: a CLAUDE.md deeper than 4 folders is skipped with no note (a note would show in most code repos).
- **Round 2 (06/12/2026):** retained A 24/24 (was 21, 4 closed) · fresh C 20/24 (fails 1b, 1c, 2d, 5d) · gap 4, so the band is not met. Ceilings 7.5 and 7. C's failing list: fold labels wider than a 30-column pane and Desktop folds clipped to a fixed 36 columns; the `(n)` count clipped off long fold labels; sibling folders differing only at the end (`handbook-2024`/`-2025`, `-eu`/`-us`) drawn identically; Filter rows from different folders all `…/README.md`; `deps`, `third_party`, `external`, `Carthage` (and `_build`, `tmp`) not skipped. Code reviewer: Desktop notes wrapped at 100 columns; a 30-column TASK DOCS header could wrap to a third row. Built: `foldLabel` clips only the name and keeps the count, width from the pane on both surfaces (Desktop falls back to 40 when no width is given); `clipPath` keeps a file's middle-clipped parent folder; section header Text truncates; `sourceLabel` floor lowered to 4; CHANGED LATELY source lines left-clip; home-folder empty state says to start Claude inside a project; the six folder names added to the skip list.
- **Round 3 (06/12/2026):** retained A 24/24 (no change) · fresh D 22/24 (fails 2d, 4c, 5d) · gap 2: **band met, loop stopped.** Ceilings 8 and 7. D's 2d (Desktop fold buttons without a count) checked against the source: Desktop folder heads draw the count as a separate `Text` beside the button, so it is not a defect. Built after the stop, kit-tested, not judged: `bin`, `obj`, `Library`, `site-packages` skipped; a TASK DOCS header under 10 columns of path room drops its `nested:` prefix to keep the repo name; `clipPath` never exceeds its width with a ` local` suffix.

## Settled list {#settled}

| Criterion | Decision | Why | Date | Decided by | Revisit when |
|---|---|---|---|---|---|
| 2 | Indented tree for Nested and Other docs | Owner picked "Indented tree" over grouping by top folder and a flat list | 06/12/2026 | Syafiq | never in this loop |
| 5 | Other docs is one folded section; search is the top Filter | "folder section with proper indent too, search we can search at the top there" | 06/12/2026 | Syafiq | never in this loop |
| 4 | Flat task docs outside `tasks/` stay in Other docs; no task-doc setting | "Other docs tree for now" | 06/12/2026 | Syafiq | more colleagues use that layout |

- **Left, with whose call:** CJK and other double-width names are measured by string length, so a Chinese repo name can wrap a header or row (D; a cell-width pass across `clip`/`clipMiddle`/`clipPath`, a mod-wide change, owner's call); the nested name column caps at 26 characters even on a wide pane (D, nit); filter rows from Project docs and Other docs both read `README.md` without the folder (A, nit); task rows from two repos read the same (`a`, `a`; A, nit); a CLAUDE.md more than 4 folders down is skipped with no note (A, C, D, nit).

