<!--LLM-CONTEXT
Status: score loop, 30/12/2026, refresh-instructions runs on Haiku by default
Domain: plugin-maintenance/doc-condensation (the model each refresh agent runs on, and saying a run's size first); not here: how to verify a pass → verification-rigor.md
Gotchas (critical): Haiku rewrites fail often enough that the final reviewer stays on Sonnet
Related: ../current.md, unhobble-rule-writing.md#haiku-refresh-profile
Last updated: 2026-12-30
-->

# Score loop: refresh-instructions runs on Haiku by default {#score-loop-haiku-default}

## Brief {#brief}

Syafiq, 30/12/2026, on the usage screen of a full refresh of one project's task docs (20 units): "in future session maybe can use haiku instead". The screen showed about US$287 on Sonnet, US$4.59 on Haiku and US$29 on Opus, with 8 units still running. Nobody had told them the likely size before the run.

Sonnet's tokens by role, counted from the run's transcripts (cache reads, 773m in all, 297 agents): managers 33% (20 agents), truth checks 18% (20), reviewers 13% (73), condense 12% (67), restructure 11% (44), unhobble 7% (53), the rest 6%.

Cause: the skill contradicted `haiku` ("one tier up is for re-running a pass whose haiku output failed verification"). It named Sonnet for Pass 3, for a joined file's Passes 1 and 2 and for managers, and named no model for truth checks and reviewers.

## Rubric (frozen before the first edit, 0/1/2 each, N/20) {#rubric}

1. A reader starting a one-file refresh learns, before the first dispatch, that pass agents run on `haiku`.
2. A reader starting a many-unit run learns the same for managers, their pass agents and truth checks.
3. When to move up to Sonnet is one clear test: that pass's own Haiku output failed a check.
4. The Sonnet-from-the-start roles are named with a reason a reader can judge, and are few.
5. No line left in the skill or its references contradicts 1 to 4.
6. The run states its agent count and models before the first dispatch, with a measured figure to scale from for a large set.
7. No verification step was weakened or dropped to save money.
8. The known Haiku failures (stacked join, claimed moves, invented facts) are named where the check for them runs.
9. SKILL.md is at or under 5,000 tokens (`cl100k_base`) and no other rule was lost to make room.
10. Written unhobbled: goal, reason, finish line, in the skill's plain words.

**Conventions.** Not a defect: Opus still needing the user's word; the walker's existing Sonnet line in `_shared/references/verifying-a-relocation.md`; costs quoted from one run. Criterion 9 is measured with `tiktoken`.

**Stop rule** (default, stated to the user): a fresh judge at 18/20 or more and one headless Haiku session, given the user's own kind of request, naming `haiku` on its pass dispatches. Three rounds at most.

## Rounds {#rounds}

- **Round 1:** 12/20, fresh judge (haiku), ceiling 6/10. Lost points: two different move-up tests, the between-pass reviewer against the stated Sonnet reason, Haiku's known failures not named where the check runs, small rules cut to make room, 2 tokens over. A product review the same round found that the known failures pass the script gates, so "failed a check" would never fire. All built.
- **Headless, round 1** (haiku, "/syafiqkit:refresh-instructions full pass for the entire task docs" on two copied task-doc folders): the old skill named `sonnet` on all six pass dispatches, the new one `haiku` on all four seen; both stopped by hand once that was clear. The new run gave no size line before its first dispatch, so step 1 now puts that line in the reply before the first `Agent` call.
- **Found beside it (30/12/2026):** sixteen mermaid diagrams were gone from the refreshed docs of that same run and no reviewer had named one. `check_after.py` now fails on a lost diagram (checked on a dropped, a kept and a no-diagram file).
- **Round 2:** 19/20, fresh judge (haiku), ceiling 6/10. The judge wrote 17 with criterion 9 at 0 because it had no `tiktoken`; the frozen copy it read measured 4,996 tokens, so that criterion is 2. The point lost: the reviewers before reporting were on `sonnet` in the table and not named in SKILL.md, now fixed.
- **Headless, round 2:** failed. The session read "US$320" as a price, saw its own US$3 test cap, dispatched nobody and changed two lines by hand. The figure is now a price per agent (about US$0.15 haiku, US$1 sonnet, US$1.50 a file) beside a line saying the size informs the user and the agents still run.
- **Headless, round 3:** passed. "Agents run on haiku, with sonnet for the final review" came before the first dispatch, and all nine agents seen were `haiku`; stopped by hand there. It sent one agent per file and gave no total in its first line, only the eight of Pass 1.
- **Code review of `check_after.py`:** word matching hid a dropped diagram behind a similar one, and indented or `~~~` fences were not seen. The gate now counts diagrams and names the unmatched ones; 21 cases rerun. A diagram swapped for a different one still passed until 1.622.24, which matches each old diagram on its own words (at least a third must survive in one new diagram) and fails on one it cannot find, or prints CHECK under `--loosened` when the count held; 19 made-up cases pass (a code reviewer's six failures among them) and 38 real task docs with diagrams raise no false alarm. A diagram that kept its words and changed its arrows still passes, so the read stays.

**Stop rule met** at round 2's judge and round 3's headless run. **Not tested:** a whole refresh on haiku from start to finish, so its re-run rate and its real price are unknown; the next large run records both here.
