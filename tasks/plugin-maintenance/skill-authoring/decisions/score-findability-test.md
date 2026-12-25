<!--LLM-CONTEXT
Status: ✅ Scored (10/10 on re-check); not yet run end to end on a real menu
Domain: plugin-maintenance / skill-authoring (findability test in score-loop); not here: judge setups → skills/score-loop/references/judge-setups.md
Gotchas (critical): the 10/10 is the same judge re-checking its own fixes, not a third fresh score (see Rounds)
Related: `../current.md` (index)
Last updated: 2026-12-25 (status line corrected to match the open real-menu run)
-->

# Findability test: score loop {#findability-score}

Asked by Syafiq 25/12/2026 (picked "Add it"), after GB Mart's menu loop. Source method: tree testing, nngroup.com/articles/tree-testing. Change: `skills/score-loop/references/findability.md`, one bullet in its SKILL.md, one pointer in `uiux`.

**Stop rule:** 9 of 10 checks from a fresh judge, and one Haiku session given Syafiq's words that opens the reference and follows it; two rounds at most.

## Checks {#checks}

  - 1a A reader can run the whole test from the reference alone.
  - 2a Jobs are written before the design, and the text says why.
  - 3a Job wording that gives away the label is ruled out with an example.
  - 4a Today's version is scored first.
  - 5a What a judge sees and does not see at each step is unambiguous.
  - 6a "Found" and "counts" are each defined once and cannot be read two ways.
  - 7a Check jobs: when written, who must not see them, how reported.
  - 8a The limit of AI judges is stated beside the score.
  - 9a The pointer in each skill sits where the reader acts, before a page is moved.
  - 10a Nothing contradicts score-loop's own rules (stop rule, judges, blind).

## Rounds {#rounds}

| Round | Judge | Score | What moved |
|---|---|---|---|
| 1 | Fresh, Sonnet | 7/10, ceiling 6 | Lost 1a (no judge brief), 5a (steps unclear), 10a (stop rule read as ours). Also: check jobs written after round 1 broke the "before the design" rule and had no round 0 |
| 1 | Haiku session, Syafiq's words | Opened the reference and planned round 0 first | Folded findability into the rubric's total, so the text now says two figures and why |
| 2 | Fresh, Sonnet | 8/10, ceiling 7 | Lost 1a (several roles) and 10a (the session that wrote the check jobs could design the menu) |
| after 2 | Same judge, re-checking the fixes only | 10/10 | One more miss found and fixed on the way: step 2 of the judge brief mixed the roles' links |

The round cap was two, so the 10/10 is a re-check by the judge who asked for the fixes, not a third fresh score. The rewritten text has not been run end to end on a real menu yet, and the Haiku session ran on the round 1 text.
