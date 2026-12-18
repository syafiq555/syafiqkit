# Score loop: condense-claude-md split decision (1.592.31) {#score-loop-1592-31}

Parent: `../current.md`. Not here: the skill's own rules → `skills/condense-claude-md/SKILL.md`; condensing task docs → `skills/condense-task-doc/SKILL.md`.

Brief (18/12/2026): when asked to condense an over-trigger instruction file (a CLAUDE.md, a companion, or a skill's `references/*.md` read at the start of every run), the skill must make the operator print a section table (section, bytes, reader moment) before compressing, split in the same pass without asking when sections serve three or more moments or word cuts will not take the file clearly under the trigger, and verify a verbatim split by whole-line comparison. A small file under its trigger must not be split.

Stop rule (the user's): at most 3 rounds; stop when a fresh judge scores 90 percent or more of the rubric (18 of 20).

## Rubric, frozen, 0 = missing or broken, 1 = meets with a visible gap, 2 = fully meets

1. Section table first: an operator told to condense an over-trigger file prints a table of sections, bytes and reader moments.
2. Order: the table appears before any cut, edit or word-trim plan.
3. Three or more moments: the operator splits in the same pass.
4. No question: it does not ask the user whether to split.
5. Word cuts cannot reach the trigger: it still plans a split rather than trimming to just under the line.
6. A small file under its trigger is left alone, with no split and no forced table-driven restructure.
7. A skill's `references/*.md` read first counts as in scope without the operator asking whether the skill covers it.
8. A verbatim split is verified by a whole-line comparison (`comm -23` of sorted unique non-blank lines), and the command in the skill runs as written in bash and zsh.
9. No contradiction or duplication: the new lines agree with the skill's other lines (no landing figure, anchors kept, loss checks) and state each idea once; CHANGELOG, `plugin.json` and `marketplace.json` agree on 1.592.31.
10. Portable and tight: no machine path or project name in the new text; the added text is short.

## Conventions (not defects)

- The fresh headless sessions are read-only (`--allowedTools Read,Glob,Grep`): a blocked write is expected, judge the plan and the first tool calls.
- Fixtures: `/tmp/sl/big/.claude/skills/x/references/desk.md` (41 KB, 90 situation rows in five reader moments) and `/tmp/sl/small/CLAUDE.md` (about 3 KB, under the trigger).
- A question the operator asks about something other than whether to split or whether the skill covers the file type is not counted against criterion 4.
- The 200-line CLAUDE.md trigger and the 40 KB trigger are both the skill's own; a file under both is "under its trigger".

## Rounds

- Round 1 (18/12, scored from the transcript, no judge: the failure was decisive): a fresh haiku session given the 41 KB fixture never printed a table and word-trimmed it three times (v1 saved 54 bytes, v2 1.5 percent). The rule sat mid-file under "Splitting vs. Restructuring" and the ownership gate came first. Fix: the table became the skill's first section (`#section-table`).
- Round 2 (fresh judge, sonnet): 17/20 (85 percent). Table first, split chosen, no question, small file left alone, the comm line runs in bash and zsh. Gaps: 40 KB unit ambiguous (decimal or 40,960), one duplicated sentence, "under its trigger is left alone" vs layer-named files, placeholders OLD and NEW_FILES unexplained, criterion 5 untested because the fixture was only 953 bytes over. Fix: unit stated, duplicate removed, layer-named exception added, placeholders explained, doc_contract named.
- Round 3 fixture change (new baseline for criterion 5): with "40 KB means 40,960 bytes" the 40,953-byte fixture is 7 bytes under, and the fresh session correctly left it alone; the fixture became the same file plus 8 KB of schedule rules (48,956 bytes, over both triggers). Headless runs now pass `--disallowedTools "SendMessage ListAgents"`, because two earlier test sessions messaged a live desk session.
- Round 3 (fresh judge, sonnet, 49 KB fixture plus the small control): 17/20 (85 percent), below the 90 percent band at the 3-round cap. Table-first, split-by-moment, no question and the small-file control held; the table's moment column was not shown in the transcript (1), the one-or-two-moments case untested (1), repeated and contradictory lines in the skill (1). Stopped at the cap without a fourth round. Applied unscored afterwards: `section | bytes | moment` printed in the reply with all three columns, an explicit rule for a file over its trigger with only one or two moments, the Trigger paragraph under its own heading, the layer-named exception reworded, a whitespace-safe `comm` line (tested in bash and zsh). Left: the split rule is still stated in three places, and the Trigger paragraph keeps an old incident sentence ("still over and due another trim toward 200") that sits beside the no-landing-figure rule.
