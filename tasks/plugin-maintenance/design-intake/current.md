<!--LLM-CONTEXT
Status: ✅ Shipped 13/12/2026 in 1.578.87 (c55345df on master; installed copy updated; posted to the Syafiqkit WhatsApp group), after round 4 of the score loop at 4/5, Syafiq's call; follow-ups open
Domain: plugin-maintenance / how design, still and motion skills work out what the user wants before building; not here: open-ended "what should we build" exploration → the brainstorming skill and skill-authoring/
Gotchas (critical; full list in ## Critical Gotchas below):
  - The goal line fires only from each skill's top ("Step 0, before any tool call"); the same rule in the shared reference alone never fired
  - Several target SKILL.md files sit at 4,99x/5,000 tokens; any wording change there must replace words
Related: tasks/plugin-maintenance/motion-clip/current.md, tasks/plugin-maintenance/skill-authoring/current.md, tasks/plugin-maintenance/external-guidance/current.md
Last updated: 2026-12-13
-->

# syafiqkit: Design Intake Summary

## Quick Start (read this first in next session) {#quick-start}

**Where we are**: built and shipped. Nine design, still and motion skills open with a "Step 0" goal line; the full rule is `skills/_shared/references/design-intake.md`; `read-summary` writes the goal line itself before handing off and routes width checks, "nice idea" links and presses that feel off to their owners.

**Immediate next actions (in order)**:
1. Re-test the `emil-*` Step 0 rewording (written after round 4, untested) with `/tmp`-worktree headless runs as in `score-loop.md`
2. Decide whether redesign directions must be rendered pictures rather than five-line word sets (§ Next Steps)

**Blocked**: nothing; the follow-ups are buildable or need one product call from Syafiq.

**Key facts for cold start**:
- Test record, rubric, cases and per-round scores: `score-loop.md` beside this file (0, 1, 3, 4 of 5)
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
| Step 0 line under each title | the nine `SKILL.md` files | ✅ (`emil-*` rewording after round 4 untested) |
| Three direction sets, not one | `uiux` § A design pass (the five lines), `taste` § 4 step 1 | ✅ |
| Goal line before hand-off, new routes | `read-summary/SKILL.md` (preamble ⚠️), `references/branches.md#skill-routing` | ✅ |
| Vendored-skill notes | `impeccable/SOURCE.md`, `emil-*/SOURCE.md` | ✅ re-apply on a re-copy |

---

## Critical Gotchas

- **Placement decides whether the line fires.** Round 1 put the rule in the shared reference behind a pointer mid-skill: 0/5 wrote the goal first, and three sessions read the reference and still captured first. Moved to the top of each skill as "Step 0, before any tool call: write one line of text" with a one-clause reason (Anthropic's Fable 5.2 prompting page measured a plain "say in a line what you're about to do" giving a message before the first tool call in every run), scores went 3/5 then 4/5.
- **A skill loaded late misses its own Step 0.** Round 4's case 5 read the code, then loaded `emil-design-eng` and edited with no text at all; "before any tool call" read as already past. The `emil-*` line now says "your reply to this skill loading, before your next tool call (even if you already read the code)".
- **Skills asking for one direction override the rule.** `uiux` and `taste` said to show five direction lines and stop for a yes, so a redesign offered one direction until both were changed to three sets.
- **Token budget**: `taste` and `motion-clip` sit at 4999/5000, `read-summary` at 4970; measure with `python3 skills/ship/scripts/skill-limits.py` after every edit.

---

## Next Steps {#next-steps}

- [ ] 🟠 Re-test the `emil-*` Step 0 rewording on case 5 (`score-loop.md` § Cases), at least two runs
- [ ] 🟡 Redesign directions still arrive as five-line word sets beside today's screenshots (round 4 case 2: "These are words only"); decide with Syafiq whether a redesign of an existing screen must render one rough thumbnail per direction
- [ ] 🟡 Untested since /done added them to `design-intake.md`: plain-word options in the user's language, a marked pick that "ok" or "you decide" accepts, the confirm after saying back an example, the could-not-open fallback, goal line once per request with "(guess)" on guessed halves. A next round should add a design ask with no `/read-summary` prefix, an "ok" reply, a screenshot and a Malay prompt (product review, 13/12/2026)
- [ ] 🟡 `taste` § 4 step 1 does not say a fresh build stops for the pick or shows one hero capture each (the reference's table says so); `taste` is at 4999/5000, so this needs words cut elsewhere first
- [ ] 🟡 `motion-clip` § 1 asks sound, length and devices as a fixed list; it should offer defaults and ask only what the chat leaves open ("devices" is jargon to the user)
