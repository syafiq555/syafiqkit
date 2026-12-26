# Trigger Wording for a Skill's `description:`

Read when a skill fails to fire on a wording users type, or before changing its `description:`. `SKILL.md` Step 5 gives the length cap and where a trigger goes.

## Which words

Lead with what the skill does, then the situations it serves as the user's intent ("whenever someone wants X, even if they don't say Y"), so a paraphrase with none of its words still matches. Name too the artifacts users mention and the edge cases that separate this skill from its neighbours. Anthropic's guidance asks for "what the Skill does and specific triggers/contexts for when to use it" (platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) and warns that Claude tends to "undertrigger", so a description should say to use the skill whenever the user wants that outcome "even if they don't explicitly ask" for it by name (github.com/anthropics/skills, `skill-creator`). A phrase list matches only the wordings collected; an intent clause covers the rest. No source, and none of this plugin's trigger rounds, has measured one style against the other. Keep the concrete things it acts on, such as "a reply on a team thread", beside that clause: an A/B run on 01/12/2026 lost cases where they were cut.

Then add one to three distinctive phrases the user really types, written as any user of the plugin would type them, with generic wording in place of project, person or team names: "check the latest chat on this project", in place of one owner's project chat.

Pay for each added word by cutting elsewhere (caps: `harness-constraints.md` § The description is the complete trigger surface).

Compare old and new wording on real requests with `../../skill-creator/scripts/trigger-ab.sh` (recipe: `../../skill-creator/references/trigger-testing.md`).

## Neighbours

The description carries routing vocabulary, and enforcement logic lives in the body. A boundary clause belongs in the description as the one phrase that routes a near-miss to another skill; the reasoning behind the boundary lives in the body, which is not read until after the skill has fired. Stacked negations (`Do NOT use for…`) usually only lengthened the description without improving triggering, since the body already enforces them. Widening a description is a claim about every other trigger, so read the `description:` of each adjacent skill before adding vocabulary, rather than grepping for your own words. A sibling that overlaps usually claims the *category* term, which your grep never searches (`tackle` owning "continuation" against a new `continue-session`, 2026-09-17). Where the ground is genuinely shared, the boundary clause belongs in **both** descriptions; one side deferring leaves the other still claiming it.

## Position

`SKILL.md` Step 5 says where a missed trigger goes; a trailing "Also fires when..." clause is the shape that misses (both measured misses below were fixed by repositioning). Check first whether the miss's vocabulary is already in the description's tail. If it is, the tail is where it got missed, so move it up rather than adding to it. Measured twice: `Explore`'s carve-out (fixed by repositioning) and `uiux`'s research trigger (2026-10-07, first patched by extending the same trailing clause, then moved to the front after the user flagged it).
