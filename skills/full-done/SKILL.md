---
name: full-done
description: >
  The long wrap-up for special cases: design skills with research on the changed screens, /done, then a full refresh of the docs it touched. Add "ship" to put it live as well.
argument-hint: "[work to finish first] [ship]"
disable-model-invocation: true
---

# Full Done

The biggest of the three wrap-ups, typed by the user when a session deserves more than `/done` (the default; `/quick-done` is the cheap one).

**Goal:** the session ends with its screens polished against real research, its code reviewed, its docs accurate and tidy, and, when the user typed `ship`, the work live. It is finished once the Output below is written.

## Read the arguments

A deploy reaches users and cannot be recalled, so without `ship` as an instruction to deploy, push nothing to a branch that deploys (unenforced). "ship", "then ship" and "and ship it" are that instruction and turn step 4 on. "Not ship", "ship later" and the word inside a feature's name ("the shipping form") are not. When it is unclear, leave step 4 off and say so in the Output.

Whatever else is typed ("fix the two gaps", "drop the toast") is work to finish in this session, so build it before step 1, where the review still covers it.

## The chain

Each step works on what the one before it left, so run them in order, each through the `Skill` tool, which loads that skill's own instructions. A sub-skill's closing summary can read like the end, but mid-chain it is one step finished and the reply carries on (📖 `../_shared/references/one-turn-chain.md`).

1. **Design pass, when the session changed something a person sees.** The aim is screens that hold up against how real products handle the same situation. It is `done`'s Design review run early, with that research: `syafiqkit:uiux`, `syafiqkit:impeccable` and `syafiqkit:taste` (its review path inside an app), dispatched as 📖 `../done/references/design-review-merge.md` says. Fix what they find here, so step 2 reviews the final code. With no changed screen, skip it and say so.
2. **`syafiqkit:done`.** Every step of `done` runs as written, apart from what follows. Its Design row takes step 1's pass folder and results, so the screens to measure again are the ones edited since then.

   Condense and unhobble in step 3 already do the simplifier's work on the docs they refresh, and two writers on one file collide, so those docs come off its list. The list starts from `done`'s whole scope, committed files included, and whatever step 3 will not condense (code, a record file) stays on it, since no other cleanup is coming for it. A file another session is editing comes off too, and the Simplify row names it as not simplified. Anything left on the list means the simplifier runs; an empty list is the one case with none.

   The Simplify row then reads "left to Refresh: <files>" with no ✅, since that work has not happened yet. The Refresh row confirms those files and names any that step 3 skipped after all as not simplified. Reviewers run either way, since they check claims against the code and live state, which a refresh does not.
3. **`syafiqkit:refresh-instructions`, full pass**, on the instruction files and task docs this session wrote to. The command asks for all of restructure, condense and unhobble, so each one runs even on a file that looks tidy or was refreshed earlier that day, overriding that skill's "already tight" shortcut; its verbatim and record-file exemptions are the ones that still apply.

   A file another live session is editing may hold work still in flight, so leave it alone and name it. Which files travel with each one is that skill's call, starting from this session's files, since a whole-repo refresh is a job of its own.
4. **`syafiqkit:ship`, only when the arguments asked for it.** It runs last so the refreshed docs go out with the code. It looks for `done`'s Session table first, so write that table at the end of step 2, and by `ship`'s own rule, review any code changed after step 2 before it goes out. An unanswered question or a red test stops this step, while the other steps still run and the Output says what did not.

## Output

The last skill's own Output closes the reply (`ship`'s when it ran, else `done`'s), with a **Refresh** row (files, size before and after) and, when nothing was shipped, a **Ship** row saying why: "not asked for", or what stopped it.
