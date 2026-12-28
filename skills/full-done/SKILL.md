---
name: full-done
description: >
  The long wrap-up for special cases: design skills with research on the changed screens, then /done. Add "ship" to put it live as well.
argument-hint: "[work to finish first] [ship]"
disable-model-invocation: true
---

# Full Done

The biggest of the three wrap-ups, typed by the user when a session deserves more than `/done` (the default; `/quick-done` is the cheap one).

**Goal:** the session ends with its screens polished against real research, its code reviewed, its docs accurate, and, when the user typed `ship`, the work live. It is finished once the Output below is written.

## Read the arguments

A deploy reaches users and cannot be recalled, so without `ship` as an instruction to deploy, push nothing to a branch that deploys (unenforced). "ship", "then ship" and "and ship it" are that instruction and turn step 3 on. "Not ship", "ship later" and the word inside a feature's name ("the shipping form") are not. When it is unclear, leave step 3 off and say so in the Output.

Whatever else is typed ("fix the two gaps", "drop the toast") is work to finish in this session, so build it before step 1, where the review still covers it.

## The chain

Each step works on what the one before it left, so run them in order, each through the `Skill` tool, which loads that skill's own instructions. A sub-skill's closing summary can read like the end, but mid-chain it is one step finished and the reply carries on (📖 `../_shared/references/one-turn-chain.md`).

1. **Design pass, when the session changed something a person sees**, a deck, document or film built outside the repo included. The aim is screens that hold up against how real products handle the same situation. It is `done`'s Design review run early, with that research: `syafiqkit:uiux`, `syafiqkit:impeccable` and `syafiqkit:taste` (its review path inside an app), dispatched as 📖 `../done/references/design-review-merge.md` says. Fix what they find here, so step 2 reviews the final code. When nothing a person sees changed, skip it and say so.
2. **`syafiqkit:done`.** Every step of `done` runs as written. Its Design row takes step 1's pass folder and results, so the screens to measure again are the ones edited since then.
3. **`syafiqkit:ship`, only when the arguments asked for it.** It runs last so the docs `done` updated go out with the code. It looks for `done`'s Session table first, so write that table at the end of step 2, and by `ship`'s own rule, review any code changed after step 2 before it goes out. An unanswered question or a red test stops this step, while the other steps still run and the Output says what did not.

## Output

The last skill's own Output closes the reply (`ship`'s when it ran, else `done`'s). When nothing was shipped, it also carries a **Ship** row saying why: "not asked for", or what stopped it.
