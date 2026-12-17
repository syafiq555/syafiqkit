<!--LLM-CONTEXT
Status: 1.514.6 (line count and over-limit CLAUDE.md warnings) shipped 03/12/2026 as 602570db, scored 19/20; not yet seen live.
Domain: plugin-maintenance/mod (score loop); not here: how a session finds and reads task docs (read-summary, domain index) → doc-routing/
Gotchas (critical): `refresh-instructions` step 9 calls `ship/scripts/skill-limits.py` by sibling path, so renaming that folder breaks it silently.
Related: `../current.md` (index), `score-loop-skill-limits.md`
Last updated: 2026-12-06 (moved verbatim out of the index Quick Start)
-->

# The Mod: 1.514.6 scoring (shipped as 602570db)

## Brief {#brief}

Routed from `../current.md` § Quick Start and § Next Steps → Verify. Live check: open `/task-docs` in a new session and check a known 200-line `CLAUDE.md` reads 200, not 201.

Change: `countLines` (`hooks/src/docs/discovery.js`) makes `/task-docs` line counts match `wc -l` (the list read one line high); `skills/refresh-instructions/SKILL.md` step 9 re-measures every file after the last write and after any later release or fix, and reports a file that cannot shrink as still over with the reason. Syafiq asked for both ("Fix after release"), then for another scoring round before `/done` and `/ship`.

## Rubric {#rubric}

**Stop rule**: out of 20, 16 or more with no blocking gap; fresh sonnet judge.

**Rubric** (0/1/2 each): 1 newline-terminated count equals `wc -l`; 2 no-final-newline, empty and CRLF files; 3 flags and figures consistent with limits; 4 tests prove it; 5 no broken consumer or stale cache; 6 the step says what to measure, in which unit, and when done; 7 covers files touched by later edits; 8 no contradiction or stale citation; 9 portable, `SKILL.md` within 5,000 tokens; 10 a headless session behaves accordingly.

## Rounds {#rounds}

**Round 1: 15/20, ceiling 7/10.** Lost points: 2, 6, 7, 8, 10 (1 each). Since then, unscored: step 9 rewritten (owner's measure per file type, exit for files that may stay over, later writes covered); empty file counts 0; CRLF and 300/301 tests added; 196 mod tests pass, `SKILL.md` 4,439 tokens.

**Probes 03/12/2026** (sonnet, `--plugin-dir`, new step 9 vs a copy with the HEAD skill, n=1 each, fixtures in `/tmp/rp-1514`): A, a follow-up adds 62 rules to a refreshed 193-line `CLAUDE.md`: both arms reported it over (250 vs 267 lines), and both follow-ups ran `update-claude-docs`, not the refresh, so step 9 never fired. B, 130 rule lines plus a 99-line verbatim clause: new split rules out to 149 lines; old stopped at 236 citing the clause. C, a 220-line verbatim clause: new reported "Still over the line limit" with the reason; old gave bytes only, never the 242-line overage.

**Round 2: 17/20 (was 15), fresh sonnet judge, ceiling 7/10.** Stop rule met, no blocking gap. Lost: 3 (task-doc unit: step 9 excludes Next Steps, `/task-docs` counts the whole file; step 9 now says so), 7 (a later edit goes through other skills), 10 (n=1, A did not separate arms). Code review: no bugs. Syafiq chose to close the after-release gap before shipping: `update-claude-docs` § 7 measures every CLAUDE.md it wrote and reports one over 200 lines or 40 KB with `/condense-claude-md`; `ship`'s limit step also measures changed CLAUDE.md files and repeats any overage in the final report (warn-only). 

**Round 3: 19/20 (was 17), fresh sonnet judge, ceiling 7/10.** A re-run twice per arm: both new runs called the follow-up's 247 and 249 lines over and named `/condense-claude-md`; old runs gave one table cell, or "under your 40 KB trigger" with no line overage at all. Lost: 7 only (task docs are re-measured by refresh and `/done` step 4, not by a direct `task-summary`, `merge-task-docs` or `update-plugin`). Unbuilt headroom: one shared measure-after-write reference for every skill that writes a CLAUDE.md, task doc index or `SKILL.md`; `ship` is 4,889 of 5,000 tokens, so its next addition goes to a reference.

## Outcome {#outcome}

**`/done` review fixes after round 3 (unscored, wording only):** `ship`'s CLAUDE.md check applies in every repo (it had sat inside the "repo with a root `skills/` folder" sentence), covers files in the commits being pushed, and lands in the Commit row plus Operator commentary; `update-claude-docs` § 7 holds companions to 40 KB only and subfolder layers to `condense-claude-md`'s slack; `/done` step 3 carries a reported overage into its Knowledge row. Not built: the mod showing the Next Steps share beside a task doc's count; `refresh-instructions` step 9 calls `ship/scripts/skill-limits.py` by sibling path, so renaming that folder breaks it silently.
