# Score loop: skills read the `.claude/syafiqkit.json` task doc setting

<!--LLM-CONTEXT
Domain: the score loop for `read-summary`, `unblock`, `task-summary`, `done`, `quick-done` and `condense-task-doc` reading the project's `taskDocs` setting (issue #40's "bonus"); not here: the mod reading it → ../../mod/decisions/score-loop-parent-task-doc-setting.md and score-loop-1540-flat-task-docs.md
Last updated: 07/12/2026, rubric frozen before round 1
-->

## Brief {#brief}

Issue #40 (Munajaf): a workspace keeps one task doc per project as `Knowledge/projects/<slug>.md`, with a CLAUDE.md rule that no `tasks/` tree may grow there; suggested bonus: "if CLAUDE.md names the task-doc location, `read-summary` / `done` could read the same setting so all three agree." Syafiq, 07/12/2026, picked "Skills read the setting". Built: shared reference `skills/_shared/references/task-doc-setting.md` (lookup: nearest `.claude/syafiqkit.json` from the session folder up, below home; what changes: they are task docs, one file each, own shape, new docs where a pattern says, size check only, code repos keep their `tasks/`), and one inline sentence at the acting step of `read-summary` (Discovery), `unblock` (doc set), `task-summary` (§1 Resolve path, workflow step 1, the 1a scan), `done` (Steps 3 + 4), `quick-done` (Step 2) and `condense-task-doc` (process step 1).

## Stop rule {#stop-rule}

22/24, 3 rounds, as the row 50 loop (reused, said so): met when the retained judge reaches 22 and the fresh judge in the same round is within 3. Round 1 has two fresh judges; one is kept from round 2.

## Rubric (24 yes/no checks, frozen) {#rubric}

| # | Criterion | Checks |
|---|---|---|
| 1 | The lookup | a. the reference says how to find the nearest setting (walk up, stop below home); b. its shell snippet works when run from a sub-folder and prints nothing without a setting; c. patterns are relative to the setting's folder, stated; d. with no setting nothing changes, stated |
| 2 | Reading | a. `read-summary` checks for the setting before searching; b. it searches matches as task docs; c. matched docs are still read in layers; d. `unblock` includes them in its doc set |
| 3 | Writing | a. `task-summary` resolves the path to the named file for covered work; b. a new doc goes where a pattern says; c. it never creates `tasks/` or `decisions/` for covered work; d. its multi-domain scan includes the patterns |
| 4 | Wrap-up | a. `done`'s Step 4 lands in the named file; b. `done` runs no `doc_contract.py` on a named doc and checks size; c. `quick-done` says the same; d. nothing later in `done` or `quick-done` contradicts it |
| 5 | Condensing | a. `condense-task-doc` condenses a named doc in place; b. it keeps the doc's own sections; c. no later step (step 8's "moves its detail to `decisions/`", the MADR split) is left for a reader to follow on a named doc; d. the wording agrees with the mod's Shrink request for such a doc (`flatTaskDocShrinkRequest`, `hooks/src/core/format.js`) |
| 6 | Fit | a. a fresh headless session given the user's own words finds and uses the named doc (evidence below); b. every skill the reference lists points back at it, and none that writes or reads task docs is missing; c. each changed `SKILL.md` stays within 5,000 tokens (`python3 skills/ship/scripts/skill-limits.py <path>`); d. plain words, no em dash in added lines |

## Conventions {#conventions}

- Not defects: a skill not listed above that touches task docs only through `task-summary` (`continue-session` names whatever path `read-summary` found); `doc_contract.py` itself not learning the setting (the rule is that it does not apply); the mod's behaviour (separate loop).
- Evidence for 6a, run by the main session 07/12/2026 in `/tmp/k40h` (a copy of #40's layout, CLAUDE.md with no task-doc rule, `.claude/syafiqkit.json` `{ "taskDocs": ["Knowledge/projects/*.md"] }`), `claude -p --plugin-dir <checkout> --model sonnet`, transcripts `/tmp/k40h-run1.jsonl` and `/tmp/k40h-run2.jsonl`. Run 1, from `3) S3/`, `/syafiqkit:read-summary s3 project whats the status now ?`: routed to `unblock`, cat'd `.claude/syafiqkit.json`, answered from `Knowledge/projects/s3-storage.md` (the stub also pointed there; `unblock` was patched after this run). Run 2, from the root, `/syafiqkit:read-summary can update the waf one, deck already sent to committee secretary today, slot not booked yet`: cat'd the setting first, edited `Knowledge/projects/waf-implementation.md` in place (status, ticked item), created no `tasks/`.
- Judges may run their own headless session the same way (one at a time, `--model haiku` or `sonnet`), in a fresh `/tmp` copy.
- Cannot assess from here: behaviour on Windows shells (the snippet is POSIX sh).

## Settled list {#settled}

| Criterion | Decision | Why | Date | Decided by | Revisit when |
|---|---|---|---|---|---|
| 3 | Named docs stay one file, never split | Row 50: Shrink and Refresh already keep them one file | 06/12/2026 | Syafiq | never in this loop |
| 1 | Nearest setting wins, home never read | Same rule as the mod | 07/12/2026 | build | a judge finds a real layout it breaks |

## Rounds {#rounds}
- Round 1 (07/12/2026): fresh A 22/24, fresh B 22/24 (5c, 6b both), ceiling 7/10 both. Judge B is kept as the retained judge from round 2. Fixed: `condense-task-doc` step 1 now excludes a named doc from the Required sections and LLM-CONTEXT rules, step 2's split fork and step 8's split; `task-summary` workflow step 1 and the over-budget line carve it out; `unblock`'s "no `tasks/`" line; `read-summary` no longer calls a missing Quick Start a defect there; `merge-task-docs` (candidates, deleting a one-file source), `sweep-doc-overlaps`, `refresh-instructions`, `unhobble-instructions` and `excalidraw-board` (board beside the doc) now read the setting, and the reference lists all eleven. Rerun of the status question with blank stubs (`/tmp/k40h2`, `/tmp/k40h-run3.jsonl`): answered from `s3-storage.md`, found by listing the Knowledge folder one level up, not by reading the setting (partial evidence for 6a).
- Round 2 (07/12/2026): retained 24/24 (was 22, 2 closed) · fresh 23/24 (6b: `commit` and the `claude-md-pruner` template) · gap 1, ceiling 8 both. Stop rule met. Fixed after: `commit` and the pruner template (plus this repo's generated copy) read the setting; the reference lists them. Measured before and after rewording `read-summary`'s sentence into "your first command is a `cat` of the nearest `.claude/syafiqkit.json`", sonnet, `3) S3/`, blank stubs: the setting was read in 0 of 2 runs before (`/tmp/k40h-run3.jsonl`, `-run4`), 2 of 2 after (`-run6`, `-run7`); the `unblock` route read it 1 of 1 (`-run5`). The fresh judge's haiku `/syafiqkit:task-summary` run updated the WAF doc in place and put a new project at `Knowledge/projects/edge-caching-pilot.md`, no `tasks/`. Left as headroom: a check that fails when a skill names `tasks/**` without the setting; `ship`'s release-note step and `continue-session`'s template line still name `tasks/` (both reach docs through `read-summary`).
