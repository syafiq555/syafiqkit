# Score loop: flat task docs named in a project setting (row 50, 1.540.0)

<!--LLM-CONTEXT
Status: Loop stopped after round 2 (band met: retained judge 23/24, fresh judge 24/24); the items left are listed with whose call each is.
Domain: the score loop for row 50 (issue #40's flat `Knowledge/projects/*.md` task docs named by `.claude/syafiqkit.json` `taskDocs`); not here: the build itself → ../current.md row 50, the previous loop → score-loop-1539.md
Gotchas (critical): the setting is read from the session folder only, and a pattern matches only files the 400-folder scan reached; a `**` pattern must not list a task doc's `decisions/` file as its own group.
Related: `../current.md` (index), `score-loop-1539.md` (previous loop)
Last updated: 06/12/2026, rubric frozen before round 1
-->

## Brief {#brief}

Syafiq, 06/12/2026, about issue #40's flat `Knowledge/projects/<slug>.md` task docs shown only in OTHER DOCS: "can they also get this size bar status mark at least, changed lately"; "cant we also put it in a tree also using the design skills". He picked "Named in a setting" (a per-project `.claude/syafiqkit.json` `{ "taskDocs": ["Knowledge/projects/*.md"] }`, the shape Munajaf suggested in the issue) over a heuristic or every Other doc. Design pass (uiux, impeccable critique, taste lens) on a #40-shaped layout (`/tmp/k40probe/options.md`): Option B, their own TASK DOCS group out of OTHER DOCS, scored 27/40 against 23/40 for keeping them inside the closed OTHER DOCS tree.

## Stop rule {#stop-rule}

Syafiq, 06/12/2026: "Same as last: 22/24, 3 rounds". Met when the retained judge reaches 22 and the fresh judge in the same round is within 3. Round 1 has two fresh judges; one is kept as the retained judge from round 2.

## Rubric (24 yes/no checks, frozen) {#rubric}

| # | Criterion | Checks |
|---|---|---|
| 1 | The three signals | a. each named doc's row shows the size bar and `lines/limit` figure like a `tasks/` doc; b. it shows the status mark and status words from its `Status:` line; c. named docs appear in CHANGED LATELY by age; d. an over-limit named doc counts in the "over the size limit · show" line |
| 2 | Its own group | a. named docs sit in a TASK DOCS group whose header names their folder (`TASK DOCS · Knowledge/projects (n)`); b. the group comes before nested-repo groups; c. it reads as a task-doc group (same row grammar, ordering over-limit first) with no redundant inner fold repeating the folder name; d. the group can be closed and reopened |
| 3 | No duplicates, nothing lost | a. a named doc never also appears under OTHER DOCS; b. a doc already listed as a `tasks/` task doc is never listed again by a pattern; c. OTHER DOCS still lists every other `.md` (README, topic files); d. a folder emptied by the setting drops out of the OTHER DOCS tree |
| 4 | The setting | a. `*` matches inside one folder and `**` across folders; b. a single string as well as a list is accepted; c. invalid JSON shows a plain one-line note naming the file, and the pane still works; d. a pattern that matches nothing says so in words a colleague understands |
| 5 | Cost | a. no named doc's text is read before the pane opens (reads go through `fillDocMeta`); b. a repo without the setting does no extra reads beyond one folder listing of `.claude/`; c. OTHER DOCS still reads no doc text |
| 6 | Names and widths | a. named rows show the file name without `.md`; b. in CHANGED LATELY a named row's name is not prefixed with its folder (the source column carries it); c. at a 40-column pane no header or row is wider than the pane |
| 7 | Desktop | a. on the Desktop surface the group and rows draw (header, rows, source text); b. folding works on Desktop |

## Conventions {#conventions}

- Not defects: the setting is read from the session folder only (not parents), recorded as a design call; Enhance's quick read (`prompt/enhance.js`, `findAllTaskDocs`) does not use the setting; `read-summary`, `done` and `task-summary` do not yet read the setting (the issue's "bonus", later work); a pattern only matches files the 400-folder scan reached (the cut note already says so); terminal folds never close by default (existing `foldsByDefault` is Desktop-only).
- Evidence is a kit render (`claude plugin test` with a throwaway spec in a `/tmp` copy of the repo, per `hooks/CLAUDE.md`), reading node labels and texts, never the source alone. Width checks use label length against the pane columns the test mounts.
- Cannot assess from here: how the terminal or Desktop actually paints (colour, hover); score those on the tree and name them.
- The suite result is the main session's: 206 pass, 0 fail before round 1 (`/tmp/k40-suite.txt`). Judges run no full suite.

## Rounds {#rounds}

- **Round 1 (06/12/2026):** two fresh judges, A 22/24 (fails 3b, 4d), B 22/24 (fails 2a, 4d); ceilings 8 and 7.5. Judge A kept as the retained judge from round 2. Code reviewer on the diff: a `**` pattern listed a task doc's `decisions/` file as its own group; root-level named docs merged into the session's `tasks` fold (and a named folder equal to a deep repo's root merged with it); the Shrink request told Claude to split a flat doc with `current.md` as the router. Built: the pattern exclusion set covers decisions files (`taskDocPaths`); every named group gets its own root (`<folder>#taskDocs`) and a source label (the session folder's name at the root); a pattern matching nothing, or a setting with no `taskDocs` list, shows a note whatever else is listed; `flatTaskDocShrinkRequest` condenses in place and never splits; the named group's header counts over-limit docs (`⚠ n over limit`, A's headroom pick, since the inner fold that carried it is gone); `sessionFolderNote` skips named docs; backslashes and a BOM are tolerated. Suite 210 pass. Held as nit: `{a,b}` braces unsupported; CHANGED LATELY source middle-clips `Kno…edge/projects` at 40 columns.
- **Round 2 (06/12/2026):** retained A 23/24 (was 22, 1 closed: 3b) · fresh C 24/24 · gap 1: **band met, loop stopped.** Ceilings 8.5 and 8. A's 4d: one mistyped pattern beside a working one stayed silent (the note fired only when nothing matched). Built after the scores, kit-tested, not judged: the note lists each pattern that matches no file (`unmatchedPatterns`, over every listed `.md`, so a pattern matching only docs already listed is not called a typo); the header drops the words "over limit" (keeps `⚠ n`) when they would push out the folder name. C's "39 buttons after close and reopen against 51" checked on a 200-row pane: 17, 11, 17, so it was the 30-row test window, not a defect.
- **Left, with whose call:** `{a,b}` braces unsupported and unmentioned (nit); the setting is read from the session folder only (design call); CHANGED LATELY's source middle-clips `Kno…edge/projects` at 40 columns (nit, shared `clipPath`); a one-line group summary ("36 of 40 over the limit · oldest edit 41 days", A's headroom idea, not built); `read-summary`, `done` and `task-summary` do not yet read the setting (issue #40's bonus).

## Settled list {#settled}

| Criterion | Decision | Why | Date | Decided by | Revisit when |
|---|---|---|---|---|---|
| 4 | Docs become task docs only when `.claude/syafiqkit.json` `taskDocs` names them | Owner picked "Named in a setting" over a heuristic or every Other doc | 06/12/2026 | Syafiq | never in this loop |
| 2 | Own TASK DOCS group, not inside OTHER DOCS | Design pass, Option B 27/40 vs 23/40; supersedes score-loop-1539 settled row 4 ("Other docs tree for now") | 06/12/2026 | Syafiq (asked for the design pass) | never in this loop |
| 1 | The three signals are size bar, status mark, Changed lately | Syafiq's words | 06/12/2026 | Syafiq | never in this loop |
