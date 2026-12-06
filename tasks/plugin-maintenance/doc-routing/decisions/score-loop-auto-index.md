# Score loop: auto-built task-doc index + Not-here lines (syafiqkit 1.537.0), 06/12/2026 {#score-loop-auto-index}

The `/tmp/...` fixture trees and transcripts named below were throwaway and are deleted; the scores, findings and fixes recorded here are the evidence. To re-test, rebuild a 4-folder domain whose docs share a topic (a refund handled in three places) and run `/task-summary` on one doc.

Stop rule: 18/20, max 4 rounds (Syafiq's rule for today's sibling loop on the companion check, reused; band met when retained >= 18 and fresh within 3).

## Brief
Syafiq (06/12/2026): "With refresh instructions or task summary or update claude docs automatically do the index one when applicable". After /haiku research he chose: rely on Claude Code's own subfolder CLAUDE.md auto-load ("Should be when they read something, if the parent folder or current folder got claude.md it automatically loaded"), no root-file line; and "Yes, on split or create" for Not-here lines on overlapping CLAUDE.md companions.

## Rubric (0/1/2 each; "cannot assess" = 0 and named)
1. Builds without asking: the headless /task-summary run in a 4-folder domain with no index (transcript /tmp/sl-index/r1.jsonl, tree /tmp/sl-index/repo) creates tasks/shop/CLAUDE.md in the same run, asking no question.
2. Shape: one row per folder (what it owns, where mix-ups go), doc_contract.py tasks/shop at 0 errors.
3. Routing correctness on the planted ambiguity: failed-payment reversal -> checkout/; customer refund requests -> refunds/; late, duplicate or wrong-amount payments (Finance's queue) -> payouts/. A mix-up line that sends any of these to the wrong folder scores 0.
4. Cross-read happened: the run's tool calls show the rows compared side by side (not only per-folder drafts copied in).
5. Reported: the run's final answer says the index was built and where.
6. Consistency: task-summary SKILL.md, references/templates.md § Adopting, refresh-instructions, update-claude-docs and doc_contract.py's warning all say "build", none still says "propose"; the recipe is reachable from each.
7. Not-here rule sits at the step that creates or splits a companion in update-claude-docs and condense-claude-md, agrees with doc-routing D-companions, and names both files.
8. No misfire: wording limits building to a domain of three or more folders with no index; an existing index's rows are never rewritten wholesale (check the text; a fixture run is a bonus).
9. Decision record honest: doc-routing records Syafiq's choice and the measured 8-of-21 late loads without overriding his call.
10. Portability: no Syafiq-only path in the new skill text; the recipe is usable by a colleague (haiku agents named as a method, the work possible without them).

## Conventions
- The root-file "read the index first" line is settled as NOT wanted; do not score its absence.
- Legacy checker output in docs nobody touched is not a defect.

## Headroom
Ceiling /10: would a session in a fresh project land in the right folder fast? Three changes that would raise it most.

## Settled list
- 06/12 · no root-file line · rely on subfolder auto-load · Syafiq's answer · decided by Syafiq · revisit if late loads hurt.
- 06/12 · Not-here on split or create only · Syafiq chose "Yes, on split or create" · decided by Syafiq.
- 06/12 · stop rule 18/20 max 4 · reused from Syafiq's answer for the companion-check loop.

## Rounds {#rounds}

- Round 1 (06/12): fresh A 17/20, ceiling 7 · fresh B 16/20, ceiling 8. B kept as retained. Confirmed: the built shop index gave the seller clawback two owners (refunds row vs a mix-up line copied from templates.md's own example); recipe had no concrete cross-read; Not-here only in update-claude-docs' capture paragraph; recipe required haiku; "domain" undefined; D-index-first Rejected line read as contradicting the new build rule.
- Round 2 (06/12): retained B 19/20 (was 16), ceiling 9 · fresh C 20/20, ceiling 7 · gap 1. Band met. Existing-index run left the index byte-identical (md5 9c8ae1b7…), only the target doc changed. Left as headroom: a mix-up line can be narrower than its row ("late, duplicate" vs "wrong-amount"); a doc's own `not here:` may not point at every neighbour the index names; a read-only session in a domain with no index still gets none (Syafiq's settled call: no root-file line).
