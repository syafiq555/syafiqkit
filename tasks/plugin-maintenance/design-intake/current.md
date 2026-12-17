<!--LLM-CONTEXT
Status: ✅ Shipped 13/12/2026 in 1.578.87, follow-ups in 1.578.88 (three more skills, clips for new motion, a goal-line hook, the "design skills" hook no longer fires on notices); one gap open: vague asks handed off by read-summary
Domain: plugin-maintenance / how design, still and motion skills work out what the user wants before building; not here: open-ended "what should we build" exploration → the brainstorming skill and skill-authoring/
Gotchas (critical; full list in ## Critical Gotchas below):
  - The goal line fires only from each skill's top ("Step 0, before any tool call"); the same rule in the shared reference alone never fired
  - Several target SKILL.md files sit at 4,99x/5,000 tokens; any wording change there must replace words
Related: tasks/plugin-maintenance/motion-clip/current.md, tasks/plugin-maintenance/skill-authoring/current.md, tasks/plugin-maintenance/external-guidance/current.md
Last updated: 2026-12-17
-->

# syafiqkit: Design Intake Summary

## Quick Start (read this first in next session) {#quick-start}

**Where we are**: shipped. Twelve skills open with a "Step 0" goal line (the nine plus `emil-gestures`, `emil-remove-animations`, `design-handoff`); the full rule is `skills/_shared/references/design-intake.md`; a `UserPromptSubmit` hook in `hooks/hooks.json` adds a goal-line reminder to design, still and motion messages. Precise asks, links, screenshots, Malay requests, asks with no `/read-summary`, and "ok" replies pass.

**Immediate next actions (in order)**:
1. The open gap: a vague ask through `/read-summary` that loads an owner with long arguments (the motion clip, the full redesign) puts the goal inside the Skill arguments instead of the reply, even with the hook (rounds 5 to 7). Next idea to try: have the owner skill print the goal line from its own arguments as its first reply, rather than asking read-summary to
2. Decide whether redesign directions must be rendered pictures rather than five-line word sets (§ Next Steps)

**Blocked**: nothing.

**Key facts for cold start**:
- Test record, rubric, cases and per-round scores: `score-loop.md` beside this file (rounds 1 to 4: 0, 1, 3, 4 of 5; round 5: 6 of 9; rounds 6 and 7: the three failing cases only)
- The test cases are Syafiq's own past `/read-summary` lines, run in throwaway git worktrees of autorentic and beacon-mart

---

## Overview

**The ask** (Syafiq, 13/12/2026): "all designing, motion and all should catch the user intent first instead of jumping straight away sometimes they are not that good with words in order to give the best result". Same-day evidence: Mamat, the Azlan Drive client, got his video style across with a TikTok link and an example video, not by describing it.

**Decisions (Syafiq, 13/12/2026, by AskUserQuestion)**:
- All nine skills get the step: `uiux`, `taste`, `impeccable`, `motion-clip`, `product-still`, `carousel-builder`, `emil-animate`, `emil-choreograph`, `emil-design-eng`.
- Always say the goal back in one line, even for a precise ask; directions and questions only for a vague ask.
- Pictures for new work; a change to something existing may offer plain-word options with the current version shown.
- Score loop stop rule: all 5 cases pass in two rounds back to back, cap 4 (raised to 5 after round 3). After round 4 (4/5) Syafiq chose to ship ("run /done then /ship").
- When the wording kept failing, Syafiq chose researched rewording over extending the `UserPromptSubmit` hook ("/haiku research wordings then reword once more").

**The rule as built** (`design-intake.md`): `Goal: for [who], so they [feel or do]: [what]` before any capture, render, download, measuring command or edit; a vague ask (look or feel unstated) gets 3 directions, never more than 4, different in kind and rough, with a mix invited, plus at most 3 questions, in one `AskUserQuestion` or in the reply when that tool is refused; an example the user sends is read and what they like in it is said back; a headless run states the goal and directions and proceeds. Research behind the numbers (URLs checked 13/12/2026): NN/g parallel design (3 minimum, 5 maximum, rough; the merged design beat the best single one), Samantha Warren's style tiles (full comps make a "Frankencomp"), Boords (style frames and storyboard before an animatic), Shopify (a brief even for a small update), Lovable's docs (ask about the look only when the prompt leaves it unstated).

---

## Task Status

| Piece | Where | State |
|---|---|---|
| Shared rule | `skills/_shared/references/design-intake.md` | ✅ |
| Step 0 line under each title | the nine `SKILL.md` files, plus `emil-gestures`, `emil-remove-animations`, `design-handoff` (1.578.88, Syafiq: "All three") | ✅ (case 5 passed in round 5) |
| Clips for new motion | `design-intake.md` § Where the pictures come from, the four `emil-*` Step 0 lines (Syafiq: "Clips for new motion") | ✅ |
| Goal-line hook | second `UserPromptSubmit` command in `hooks/hooks.json`: reads the prompt field only, skips notices and peer messages | ✅ fires headless (probe); fixed round 7's case 8, not cases 1 and 2 |
| "design skills" hook skips notices | first `UserPromptSubmit` command in `hooks/hooks.json` | ✅ tested on six prompt shapes |
| Three direction sets, not one | `uiux` § A design pass (the five lines), `taste` § 4 step 1 | ✅ |
| Goal line before hand-off, new routes | `read-summary/SKILL.md` (preamble ⚠️), `references/branches.md#skill-routing` | ✅ |
| Vendored-skill notes | `impeccable/SOURCE.md`, `emil-*/SOURCE.md` | ✅ re-apply on a re-copy |

---

## Recorded calls before design work {#recorded-calls}

Syafiq agreed (17/12/2026, through the Chief session) that design work must not start without what was said on recorded calls. Rule: `skills/_shared/references/recorded-calls.md`, reached from `read-summary` § Reading Order, `uiux` Step 0 and `design-intake.md` § 1. Built as 1.591.3.

- **Search in two steps**: why and the failed run are in `recorded-calls.md` § How.
- **The `Calls:` line needs a fixed shape and belongs in the final reply.** "Say in one line what they held" gave a search and no report in 2 of 2 runs; `Calls: [...]` worked for `uiux` called directly but was lost in the `read-summary` hand-off until the line said "the final reply carries". After that, 2 of 2 hand-off runs (homepage, order tracking) reported it.
- **Runs**: old wording, 0 of 1 searched; new wording, every design request searched (6 of 6); a "how does X work" question did not search, as intended. All read-only, Sonnet, on a clone of beacon-mart.
- 1.591.4 put the line in the Step 0 of `taste`, `motion-clip`, `product-still`, `carousel-builder`, `impeccable` and `design-handoff`, and a lookup in `unblock`, after both `/done` reviewers found only `uiux` had it. `weekly-report` reads the week's work calls itself and offers the list to keep or drop (Syafiq, 17/12/2026: "Yes, add it"); one read-only run skipped the personal calls unopened and found no work call that week. The `emil-*` skills still carry it through `design-intake.md` alone: they tune one element, seldom discussed on a call. When a rule joins one owner's Step 0, grep every skill `design-intake.md` lists for it. Fresh direct runs: `taste` and `motion-clip` searched and wrote the line (the clip run opened the transcript and quoted a delivery-date request with its time), and `unblock` listed the recent calls.

---

## Critical Gotchas

- **Placement decides whether the line fires.** Round 1 put the rule in the shared reference behind a pointer mid-skill: 0/5 wrote the goal first, and three sessions read the reference and still captured first. Moved to the top of each skill as "Step 0, before any tool call: write one line of text" with a one-clause reason (Anthropic's Fable 5.2 prompting page measured a plain "say in a line what you're about to do" giving a message before the first tool call in every run), scores went 3/5 then 4/5.
- **A skill loaded late misses its own Step 0.** Round 4's case 5 read the code, then loaded `emil-design-eng` and edited with no text at all; "before any tool call" read as already past. The `emil-*` line now says "your reply to this skill loading, before your next tool call (even if you already read the code)".
- **Skills asking for one direction override the rule.** `uiux` and `taste` said to show five direction lines and stop for a yes, so a redesign offered one direction until both were changed to three sets.
- **Headless test runs write into the user's real folders.** A `motion-clip` or `carousel-builder` case makes its clip or series folder outside the repo, so rounds 1 to 7 created four folders in `~/Autorentic TikTok` (moved out to `/tmp/di-loop/moved-from-home/` on 13/12/2026). After any such round, `find ~/"Autorentic TikTok" -newermt <round start>` and move what it made.
- **Even a hook does not move the read-summary hand-off.** With the goal-line reminder injected, the motion clip and full redesign cases still read the docs and passed the goal inside the Skill arguments (round 7). Wording on read-summary's line failed four times before that.
- **Token budget** (17/12/2026): `taste` 4998, `motion-clip` 4999, `read-summary` at 4997 and `uiux` at 4999 (17/12/2026); measure with `python3 skills/ship/scripts/skill-limits.py` after every edit.

---

## Next Steps {#next-steps}

- [ ] 🟡 Test `product-still`, `carousel-builder`, `impeccable` and `design-handoff` searching recorded calls when called directly; `taste`, `motion-clip` and `unblock` did so in fresh runs (§ Recorded calls before design work)
- [ ] 🟠 Close the read-summary hand-off gap (cases 1 and 2 in `score-loop.md`): try making each owner's Step 0 echo the goal from its own arguments as its first reply, so the line is written where the model already puts it; re-test those two cases at least twice
- [ ] 🟡 Redesign directions still arrive as five-line word sets beside today's screenshots (round 4 case 2: "These are words only"); decide with Syafiq whether a redesign of an existing screen must render one rough thumbnail per direction
- [ ] 🟡 Still untested: the could-not-open-link fallback and "(guess)" on guessed halves. Round 5 covered the rest (no prefix, "ok", Malay pass; the screenshot case passed only with the hook)
- [ ] 🟡 `taste` § 4 step 1 does not say a fresh build stops for the pick or shows one hero capture each (the reference's table says so); `taste` is at 4999/5000, so this needs words cut elsewhere first
- [ ] 🟡 `motion-clip` § 1 asks sound, length and devices as a fixed list; it should offer defaults and ask only what the chat leaves open ("devices" is jargon to the user)
