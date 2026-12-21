# Trigger Wording for a Skill's `description:`

Read when a skill fails to fire on a wording users type, or before changing its `description:`. `SKILL.md` Step 5 gives the length cap and where a trigger goes; this file says which words, and why the neighbouring skills matter.

## Which words

Lead with what the skill does, then the situations it serves as the user's intent ("whenever someone wants X, even if they don't say Y"), so a paraphrase with none of its words still matches. Keep the concrete things it acts on, such as "a reply on a team thread", beside that clause: an A/B run on 01/12/2026 lost cases where they were cut.

Then add one to three distinctive phrases the user really types, written as any user of the plugin would type them, with generic wording in place of project, person or team names: "check the latest chat on this project", in place of one owner's project chat.

Pay for each added word by cutting elsewhere. The 350-character cap and the plugin-wide total (`harness-constraints.md` § The description is the complete trigger surface) are re-measured after every edit.

Compare old and new wording on real requests with `../../skill-creator/scripts/trigger-ab.sh` (recipe: `../../skill-creator/references/trigger-testing.md`).

## Neighbours

The description carries routing vocabulary: a boundary clause sends a near-miss to the right skill. Widening one is a claim about every other trigger, so read the `description:` of each adjacent skill before adding vocabulary, rather than grepping for your own words. A sibling that overlaps usually claims the *category* term, which your grep never searches (`tackle` owning "continuation" against a new `continue-session`, 2026-09-17). Where the ground is genuinely shared, the boundary clause belongs in **both** descriptions; one side deferring leaves the other still claiming it.

## Position

Position is part of the fix. A missed trigger goes into the description's opening sentence or trigger list, in place of a trailing "Also fires when..." clause (both measured misses below were fixed by repositioning). Check first whether the miss's vocabulary is already in the description's tail. If it is, the tail is where it got missed, so move it up rather than adding to it. Measured twice: `Explore`'s carve-out (fixed by repositioning) and `uiux`'s research trigger (2026-10-07, first patched by extending the same trailing clause, then moved to the front after the user flagged it).
