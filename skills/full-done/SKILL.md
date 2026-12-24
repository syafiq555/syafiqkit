---
name: full-done
description: >
  The long wrap-up for special cases: design skills with research on the changed screens, /done, then a full refresh of the docs it touched. Add "ship" to put it live as well.
argument-hint: "[work to finish first] [ship]"
disable-model-invocation: true
---

# Full Done

The biggest of the three wrap-ups, typed by the user when a session deserves more than `/done`. `/done` stays the default and `/quick-done` the cheap one.

**Goal:** the session ends with its screens polished against real research, its code reviewed, its docs accurate and tidy, and, when the user typed `ship`, the work live. It is finished when the Output below is written; a sub-skill's closing summary in the middle is a step, not the end (📖 `../_shared/references/one-turn-chain.md`).

## Read the arguments

- **`ship` as an instruction to deploy** ("ship", "then ship", "and ship it") turns step 4 on. A deploy reaches users and cannot be recalled, so without that instruction nothing is pushed to a branch that deploys (unenforced). "Not ship", "ship later" or the word inside a feature's name ("the shipping form") is no instruction; when it is unclear, leave step 4 off and say so in the Output.
- **Anything else is work to finish first** ("fix the two gaps", "drop the toast"). Build it before step 1, so the review covers it.

## The chain

Run in order, each step through the `Skill` tool.

1. **Design pass, when the session changed something a person sees.** This is `done`'s Design review run early and with research into how real products handle the same situation: `syafiqkit:uiux`, `syafiqkit:impeccable` and `syafiqkit:taste` (its review path inside an app), dispatched as 📖 `../done/references/design-review-merge.md` says. Fix what they find here, so step 2 reviews the final code. With no changed screen, skip it and say so.
2. **`syafiqkit:done`.** Its Design row takes step 1's pass folder and results: only screens edited since then are measured again. Every other step of `done` runs as written, with one saving: its simplifier's file list leaves out docs that step 3 will refresh, since condense and unhobble do that work and two writers on one file collide. The list is taken from `done`'s whole scope, committed files included, and anything step 3 will not condense (code, a record file, a doc another session is editing) stays on it; only an empty list means no simplifier. The Simplify row then reads "left to Refresh: <files>" with no ✅, the Refresh row confirms those files, and one that step 3 skipped after all is named as not simplified. Reviewers run either way, since they check claims against the code and live state, which a refresh does not.
3. **`syafiqkit:refresh-instructions`, full pass**, on the instruction files and task docs this session wrote to. Full pass means restructure, condense and unhobble each run, on a file that looks tidy or was refreshed earlier that day too: typing this command asks for all three, so it overrides that skill's "already tight" shortcut, and only its verbatim and record-file exemptions still apply. Another live session's work may still be in flight, so leave a file it is editing alone and name it. The files that travel with each one are that skill's call; it starts from this session's files because refreshing a whole repo is a job of its own.
4. **`syafiqkit:ship`, only when the arguments asked for it.** It runs last so the refreshed docs go out with the code, and it looks for `done`'s Session table first, so write that table at the end of step 2. Code changed after step 2 is reviewed first, by `ship`'s own rule.

A question left unanswered, or a red test, stops step 4; the other steps still run, and the Output says what did not.

## Output

The last skill's own Output closes the reply (`ship`'s when it ran, else `done`'s), with a **Refresh** row (files, size before and after) and, when nothing was shipped, a **Ship** row saying "not asked for".
