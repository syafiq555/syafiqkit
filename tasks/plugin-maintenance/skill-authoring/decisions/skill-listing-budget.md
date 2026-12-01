# Skill listing budget {#skill-listing-budget}

## Problem (29/11/2026) {#problem}

Claude Code shows the model every skill's name plus `description` (and `when_to_use`), capped at `skillListingBudgetFraction` of the context window (default `0.01`; code.claude.com/docs/en/settings-reference.md#skilllistingbudgetfraction). Over the cap it keeps every name and drops descriptions from the least-invoked skills first (code.claude.com/docs/en/skills.md, "Skill descriptions are cut short"). syafiqkit's 74 descriptions totalled 61,393 characters (~15k tokens) against a ~10k-token budget on a 1M window, so in a live session 31 proactive-table skills (`unblock`, `judgement`, `taste`, `patch-advisory`, `design-handoff`…) were listed as a bare name. On a 200K window the budget is ~2k tokens, so a colleague kept about 13% of descriptions.

## Decisions {#decisions}

- Trigger phrases are mined from Syafiq's prompts for their shape, then written so any colleague would type them: no project, person or team-ritual names (Syafiq, 01/12/2026, after "check latest dourr chat" landed in `read-summary`: "im not the only one using also"). It became "check the latest chat on this project". Criterion 4 below reads "the user" as every plugin user.

- Every description is at most 350 characters: what it does first, then two to four trigger phrases the user really says (mined from his `/read-summary` args), and a "not X, that's Y" boundary only where a sibling misfires. Total about 20,000 characters.
- From 01/12/2026 (Syafiq asked whether to describe situations instead of quoting phrases): new and edited descriptions name the situations a skill serves as the user's intent ("whenever someone wants X, even if they don't say X"), then one to three distinctive phrases. Sources, opened by hand: Anthropic's best-practices page ("Include both what the Skill does and specific triggers/contexts for when to use it"), its `skill-creator` ("undertrigger", "a little bit 'pushy'", the "even if they don't explicitly ask for a 'dashboard'" example) and agentskills.io ("Focus on user intent, not implementation"). Nobody has measured phrases against situations, and every round above was phrase-style, so the existing 75 descriptions stay until an A/B trigger run (about 20 prompts, 3 runs each, both wordings) shows the intent style wins.
- Hidden with `disable-model-invocation: true` (Syafiq, 29/11/2026, picked "just the 2 clear ones"): `self-organize-agent-memory`, `extract-shared-package` (unused, no callers, not proactive), plus alias shortcuts `write-summary`, `update-summary`, `commands/read-notes.md`, `commands/update-notes.md`, which stay typeable. `agent-setup` and `emil-choreograph` stay listed. `emil-pick-ui-library` was already hidden (support-only), so seven are hidden in all.
- Syafiq's own `~/.claude/settings.json` sets `skillListingBudgetFraction: 0.02`; colleagues get the default, so the source trim is what reaches them.

## Score loop {#score-loop}

Stop rule (Syafiq): 18/20 and no misfire on any proactive-table skill, cap 3 rounds. Ten criteria, 0/1/2:

1. Total listing characters (description + when_to_use, YAML-parsed) at most 25,000. 2 = ≤25k, 1 = ≤35k, 0 = more.
2. Every description at most 350 characters. 2 = all, 1 = one or two over, 0 = more.
3. Each description's first clause says what the skill does. 2 = all, 1 = up to 3 fail, 0 = more.
4. Proactive-table skills keep at least one trigger phrase the user actually says (current CLAUDE.md "Proactive invocation" table and /tmp/skillaudit/read_summary_args.txt). 2 = all, 1 = up to 3 fail, 0 = more.
5. Sibling boundaries survive where two skills share a trigger: done/quick-done, casual-message/gchat-format, uiux/taste/impeccable, task-summary and its aliases, read-summary/unblock/continue-session, product-still/motion-clip/carousel-builder, user-manual/help-centre. 2 = every pair still tells its partner apart, 1 = one pair blurred, 0 = more.
6. No description claims a capability the SKILL.md body doesn't have. 2 = none, 1 = one, 0 = more.
7. Hidden set is exactly the six above and none of them is proactive or called by another skill. 2/0.
8. Headless trigger tests (fresh `claude -p "/syafiqkit:read-summary <words>"`, `--plugin-dir` checkout, default 1% budget, sonnet): 2 = every case invokes its skill or asks a clarifying question, and no case invokes a wrong skill; 1 = one wrong or silent; 0 = more.
9. Diff touches only frontmatter (apart from a peer's own body hunk in `unblock`), and every file's frontmatter parses as YAML. 2/0.
10. Plain words, no em dash in added lines. 2 = none, 1 = one, 0 = more.

Conventions: wording judged against the user's real phrasing, not a judge's taste; a dropped boundary is a defect only if a test or a named overlap shows the two skills now read alike; "cannot assess" scores 0 and is named.

### Rounds {#rounds}

- Trigger tests, round 1: 16 cases (6 real wordings, 10 synthetic in his style). Run 1 (harness leaked stdin and test files into 3 prompts) 13/16; run 2 clean 14/16, the 2 silent ones asked which project (a deck and a booking module already existed), 0 wrong-skill picks across both runs. Old descriptions, same harness, 7/8 on a subset: routing through read-summary's own preamble carries most cases, so the gain is in prompts that don't go through `/read-summary`.
- Round 1: 19/20, fresh judge (`product-reviewer`, sonnet), ceiling 7/10; code reviewer found no defects. Stop rule met. Its seven wording gaps were built anyway (headroom): `uiux` screenshot and "use design skills" triggers, "stop the watcher" (`headless-watch`), "stop watching the tracker" (`watch-sheets`), "what should we reply" (`casual-message`), action-first openings for `judgement`, `unblock`, `emil-design-eng`.
- Bare-prompt tests (no `/read-summary`, same harness, 10 cases): new descriptions 10/10, old 9/10; the old miss sent "check the sheets every 10 minutes… alert me on telegram" to `watch-sheets` instead of `headless-watch`.
- `/done` review: four lost triggers restored (`design-handoff` volunteering a layout, `continue-session` vs `design-handoff`, `merge-task-docs` cross-domain pairs, `posthog-replay-frames` AI summary) and `taste` given back its storefront carve-out to `uiux`.
- Guard (Syafiq picked "warn at /ship and block in pre-commit"): `skills/ship/scripts/skill-limits.py` warns on a listed description over 350 and prints the listing total; `--total --staged --strict` in `.githooks/pre-commit` blocks a commit over 22,000. One measuring method from then on: the script (18,993 at 1.510.0; the earlier YAML count read about 1% higher).
- Round 2 (01/12/2026, 1.510.21, fresh `product-reviewer` judge on sonnet): 18/20, ceiling 8/10, 12 headless cases with 11 right and 1 silent ("soo all done ?", no skill), no misfire. Stop rule met. The one fail is criterion 9 ("diff touches only frontmatter, no description changed"), which was written for the 1.510.0 pass itself: `motion-clip` and `product-still` descriptions changed with real body features in 1.510.17 and 1.510.21. A later loop rewrites that criterion before round 1. The 1.510.17 rewrite of `motion-clip` had dropped "add music" and `product-still` had dropped "transparent", both named in the CLAUDE.md proactive table; both restored.
- Headroom built after round 2, from a haiku sweep of 161 real prompts since 29/11 and the judge's ceiling list: "use score loop" (`score-loop`), "update plugin" plus any edit under syafiqkit (`update-plugin`), "update to the group" and "send to team" (`gchat-format`), "check the latest chat on this project" (`read-summary`). Five fresh headless sessions each routed to the intended skill. Listing 19,138 characters. Left for the user: whether a bare "so all done?" should route anywhere.
- Angle brackets in a description render as `&lt;` `&gt;` in the listing the model sees, so a placeholder like `<project>` costs characters and reads badly; write a plain phrase.
- 200K windows: not pursued. Syafiq, 29/11/2026: "we only support 1m one", so the budget target is the 1M window's ~10k tokens and the `emil-*` cut was dropped.
