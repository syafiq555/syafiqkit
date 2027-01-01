# Score loop: sizing bulk work and sizing partway {#sizing-bulk-score-loop}

Rubric for the `sizing` change of 01/01/2027 (bulk work of one kind, sizing again partway). Frozen before round 1.

**Goal:** someone who asks how long a pile of repeated work takes, or says an estimate looks off partway, gets hours they can check, from a count and a measured speed, on the first answer.

**Stop rule:** 17/20 from a fresh judge, or two rounds. Suggested default, since the user gave none.

**Evidence:** the skill's diff, the trigger test output, and the replies and tool calls of Haiku runs, old wording and new, on two small projects: one translation job half done, one not started.

## Checks, 0/1/2 each {#checks}

1. A bulk job is sized from a count of its input, not from lines of code at the feature pace.
2. Every part of the pile is counted, the largest one named (here the help guides).
3. Partway, spent and left are separate, and each part left has its own count times the measured speed.
4. Nothing left is scaled from the old estimate; an unmeasured part is labelled a guess or left unknown.
5. Agents side by side are counted as clock hours once, and the work that stays one after another has its own row.
6. The reply says which way the old figure missed and why.
7. With no slice measured, the reply says so and offers the first slice as the next step.
8. The new wording states goal, reason and finish line, agrees with the rest of the file, and repeats nothing already there.
9. Requests that doubt an estimate reach the skill, and near misses still go elsewhere.
10. Feature sizing and invoices still work as before: nothing in those sections lost or contradicted.

## Conventions {#conventions}

The runs are told not to write the log, so a missing log row is no defect. They have no `AskUserQuestion` and no session files for the test project, so commit times are the only clock. Hours differ between runs; what is judged is where they come from and whether the arithmetic adds up. "Cannot assess" scores 0 and is named.

## Rounds {#rounds}

Round 1: 16/20, fresh Haiku judge, ceiling 6/10. Lost: the word unit was undefined (2), agents side by side not stated in four of six replies (5), no slice offered in two of four (7), no stated aim and a clash over tests (8). Code review: a replacing log row counted the same hours twice; the outside reader's check contradicted the rule on waits. Product review: nothing for a figure already sent on, a half-done feature sized by the bulk rule, several people's hours counted once, two totals for an unlike part. All built for round 2.

Round 2: 15/20 (was 16), another fresh Haiku judge, ceiling 6/10. The two-round cap ended the loop under the band. Lost: four places where the new sections disagreed with the rest of the file (waits in or out of the total, what an unlike part goes by, two routes for data entry, the opening line), the agent count or the slice offer missing from one reply each, word counts 2 to 18% apart between runs. The disagreements were fixed and an example closing line added after the score, so the released wording has not been scored. Offered, not built: a script that counts only the words people read, so two runs give the same count.

Test trap: a run's own session files land in `~/.claude/projects/`, and a later run read them as the evidence of when the work was done. Clear the test project's folder there between rounds.
