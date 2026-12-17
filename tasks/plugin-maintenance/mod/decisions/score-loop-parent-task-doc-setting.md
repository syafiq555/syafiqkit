# Score loop: task doc setting read from parent folders (row 51)

<!--LLM-CONTEXT
Status: stop rule met in round 2 (retained and fresh judges both 24/24)
Domain: the score loop for the mod reading `.claude/syafiqkit.json` `taskDocs` from a parent folder (issue #40 leftover); not here: the skills reading the same setting → ../../doc-routing/decisions/score-loop-task-doc-setting.md, the setting itself → score-loop-1540-flat-task-docs.md
Gotchas (critical): only the nearest setting is read (a design call, not a defect); `{a,b}` brace patterns are still unsupported (both under Conventions)
Related: `../current.md` (index), `score-loop-1540-flat-task-docs.md` (the setting's own loop)
Last updated: 07/12/2026, rubric frozen before round 1
-->

## Brief {#brief}

Syafiq, 07/12/2026, picked "Read from parent folders" from the row 50 leftovers: a session started in a sub-folder of a workspace (a code repo under `Source Code/`, a `3) S3/` submission folder) should still find the workspace's `.claude/syafiqkit.json` and list the task docs it names. Built: `findTaskDocSettings` walks up from the session folder, stopping below home, nearest file wins; a setting in the session folder works as in 1.540.1 (matched against the folder scan); a parent setting resolves its patterns from its own folder with `globTaskDocFiles` (literal prefix walked straight to, 400-folder budget, hidden and vendored folders skipped); its groups read `TASK DOCS · parent: <folder>/<path>`, after the session's own `tasks/`; notes name the file (`ws/.claude/syafiqkit.json`) and a cut search.

## Stop rule {#stop-rule}

22/24, 3 rounds, as the row 50 loop (Syafiq gave no new rule; reused and said so): met when the retained judge reaches 22 and the fresh judge in the same round is within 3. Round 1 has two fresh judges; one is kept as the retained judge from round 2.

## Rubric (24 yes/no checks, frozen) {#rubric}

| # | Criterion | Checks |
|---|---|---|
| 1 | Finding the setting | a. a setting in a parent is found from a sub-folder session; b. the nearest setting wins over one further up; c. a `.claude/syafiqkit.json` in the home folder is never read; d. a setting in the session folder behaves as in 1.540.1 (the earlier tests still pass unchanged) |
| 2 | Matching from a parent | a. patterns resolve relative to the folder holding the setting; b. `*` stays in one folder and `**` crosses folders; c. `CLAUDE.md` / `CLAUDE.local.md` never become task docs; d. a doc already listed as a `tasks/` task doc (or its `decisions/` file) is not listed again |
| 3 | Placement and labels | a. the group header says it comes from a parent and names the folder (`parent: <ws>/Knowledge/projects`); b. the session's own `tasks/` group comes first; c. rows use the task-doc grammar (stem, size or bar, status, age) and join CHANGED LATELY; d. at a 40-column pane the header fits |
| 4 | Notes | a. an unmatched pattern names the parent file; b. invalid JSON in a parent file names that file; c. a glob search cut at the folder budget says so; d. every note is plain words a colleague understands |
| 5 | Cost | a. no doc text is read before the pane opens (only the setting file); b. a repo with no setting anywhere pays only one `.claude` listing per level up to home; c. the parent walk is bounded (400 folders, literal prefix walked straight to); d. hidden and vendored folders are skipped when a wildcard expands |
| 6 | Code | a. the host's `$` rules hold (top-level function declarations, no `$` in objects); b. tests cover parent, nearest, home and unmatched; c. `claude plugin validate .` passes; d. a parent-matched doc that also sits under the session folder is not shown again under OTHER DOCS |

## Rounds {#rounds}
- Round 1 (07/12/2026): fresh A 24/24, fresh B 24/24, ceiling 8.5/10 both. Judge B (code review) is kept as the retained judge from round 2. Off-rubric defects fixed after the round: a `**` pattern cut at the shared 400-folder budget made a later literal pattern read "No file matches" (now a cut pattern is never called unmatched); a `..` or `.` segment listed files outside the workspace (now rejected and named as unmatched). Tests added for the cut note, `..`, invalid JSON in a parent file, and a session inside a named folder (222 pass). Headroom asks not built: one group per matched folder under a `**` pattern (row 50 design, settled list row 2); a line saying a nearer file hides a parent's (nearest-only convention); naming the settings file in the group header.
- Round 2 (07/12/2026): retained 24/24 (no change, all round 1 fixes confirmed) · fresh 24/24 · gap 0, ceiling 9 (retained) and 8.5 (fresh). Stop rule met. Built after: plain patterns are walked before `**` ones, so a wide pattern cannot spend the budget a literal one needs (retained judge's first headroom ask; test extended, 222 pass). Left as headroom, offered to the owner: count each folder once across patterns (a listing cache); name the settings file in the group header and avoid "parent:" for docs inside the session folder; a line when a nearer file or the 12-level cap hides a farther setting.

## Conventions {#conventions}

- Not defects: only the nearest setting is read (no merging of a parent's patterns into a nearer file's), a design call; Enhance's quick read does not use the setting; terminal folds never close by default; `{a,b}` brace patterns still unsupported (separate backlog item).
- Evidence: kit tests (`hooks/register.test.ts`, the five new ones at the end) and the code; a throwaway spec in a `/tmp` copy of the repo when a check needs a render no test makes. The main session's live terminal check, 07/12/2026: from `/tmp/k40p/Source Code/repo-a` the pane showed `TASK DOCS (1)` with `billing/invoices`, then `▾ TASK DOCS · parent: k40p/Knowledge/projects (3)`, and `No file matches taskDocs in k40p/.claude/syafiqkit.json: Knowledge/nope/*.md.`
- Suite: 218 pass, 0 fail (`/tmp/kp-suite.txt`). Judges run no full suite.
- Cannot assess from here: Desktop painting.

## Settled list {#settled}

| Criterion | Decision | Why | Date | Decided by | Revisit when |
|---|---|---|---|---|---|
| 1 | Read the setting from parent folders | Picked from the row 50 leftovers | 07/12/2026 | Syafiq | never in this loop |
| 2 | Own TASK DOCS group per matched folder | Row 50 design pass | 06/12/2026 | Syafiq | never in this loop |
