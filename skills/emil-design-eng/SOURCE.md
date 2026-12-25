# Source

Vendored from emilkowalski/skills by Emil Kowalski: https://github.com/emilkowalski/skills (folder `skills/emil-design-eng/`), commit `64eb3deb9a5fbfa041faf783e0bc3fd635872e9c` (15/11/2026), copied 21/11/2026. Licence: MIT, kept in `LICENSE` beside this file.

## Changes from upstream

- Folder and `name` unchanged: upstream already calls it `emil-design-eng`, which the six others now match.
- `description`: one sentence is appended routing a general design request (polish, redesign, critique, "use design skills") to `uiux` first and a public page build to `taste`.
- In the body, the two links to `../choreograph/SKILL.md` point at `../emil-choreograph/SKILL.md`.
- The one-line re-read note under the title (added 21/11/2026 because the file was about 6,400 `cl100k_base` tokens) was removed on 28/11/2026: the body is now about 4,100 tokens, under the 5,000-token re-attach point.
- The body was restructured and condensed on 28/11/2026 to fit the 5,000-token re-attach point. Every H2 stays in `SKILL.md` with a pointer and its headline rule; the bodies moved to `references/`: Spring Animations to `spring-animations.md`; CSS Transform Mastery to `css-transform-mastery.md`; clip-path for Animation to `clip-path.md`; Gesture and Drag Interactions to `gestures-and-drag.md`; Performance Rules to `performance-rules.md`; Accessibility to `accessibility.md`; Debugging Animations to `debugging-animations.md`. Moved text is verbatim except light wording tightening; no rule or value was dropped (code blocks identical). Everything else (Initial Response, Core Philosophy, Review Format, Animation Decision Framework, Component Building Principles, Sonner Principles, Stagger Animations, Review Checklist) stays in `SKILL.md`, wording tightened. Em dashes in newly written lines are avoided, so a few upstream ones were replaced.
- The bare-invocation reply ("I'm ready to help...") is kept as upstream wrote it; `uiux` always invokes this skill with the motion task as its argument.
- Apart from the 28/11/2026 restructure above, nothing else is changed. `upstream/SKILL.upstream.md` is the pristine upstream file at the commit above, never edited.
- 09/12/2026 (restructure pass 1): Core Philosophy's three notes (taste, unseen details, beauty) moved to `references/philosophy.md`, with Sonner principles 3 and 6 and "Review your work the next day"; the Sonner list is renumbered (1 to 3 after the condense pass below).
- 09/12/2026 (restructure pass 1): the blur button CSS under "Use blur to mask imperfect transitions" moved to `references/component-recipes.md`.
- 09/12/2026 (restructure pass 1): the legacy `useEffect` mount code under "Animate enter states with @starting-style" moved to `references/component-recipes.md`.
- 09/12/2026 (restructure pass 1): the stagger CSS under "Stagger Animations" moved to `references/component-recipes.md`.
- 09/12/2026 (restructure pass 1): the "Wrong format" `Before:`/`After:` example under Review Format moved to `references/review-format.md`.
- 09/12/2026 (restructure pass 1): the "Perceived performance" bullets moved to `references/perceived-speed.md`.
- 09/12/2026 (condense pass 2): deleted, with no copy beside SKILL.md (`upstream/SKILL.upstream.md` holds them): the Raycast example under "Never animate keyboard-initiated actions", the "deflated balloon" simile, the "`ease-out` at 200ms feels faster than `ease-in`" sentence, "Users never notice these", the cohesion and cascade narration, and the original Sonner principle 5, "Use transitions, not keyframes" (duplicate of "Use CSS transitions over keyframes").

- 10/12/2026 (unhobble pass 3): no change kept. A rewording of the transitions-over-keyframes trigger ("retriggered mid-motion") was reverted, since the Review Checklist still says "rapidly-triggered" and the two would disagree.
- 13/12/2026, local addition, not upstream: `SKILL.md` gains one bold "Step 0" paragraph right under the title, above § Initial Response: given a task, the reply to the skill loading is one `Goal: for [who], so they [feel or do]: [the change]` line before the next tool call, and a vague ask gets three directions shown as clips or quick renders, pointing at syafiqkit's `../_shared/references/design-intake.md`. Re-apply on a re-copy.
- 22/12/2026 (refresh-instructions): the body prose and the `references/` files were reworded reason-first, with narration condensed and negated commands rewritten as the outcome wanted plus its reason; headings, line order, tables, values and links are unchanged, so a three-way merge against `upstream/SKILL.upstream.md` still aligns. Re-apply the rewording on a re-copy.
- 25/12/2026: upstream `skills/pick-ui-library/` moved in here as `references/pick-ui-library.md` (frontmatter and bare-invocation reply removed, reworded reason-first on 22/12/2026), its pristine copy as `upstream/pick-ui-library.upstream.md`; same commit and licence. Update it three-way like `SKILL.md`. `SKILL.md` gains the line under § Component Building Principles that points at it, not upstream: re-apply on a re-copy.

## Updating

Three-way update of `SKILL.md`: diff `upstream/SKILL.upstream.md` against the new upstream `SKILL.md`, and apply each upstream change to the matching passage in our `SKILL.md` or the `references/` file the move list above names (the heading says where it went); re-apply the description sentence and the `../emil-choreograph/SKILL.md` link patches. Then overwrite `upstream/SKILL.upstream.md` with the new upstream file. For the other files (`LICENSE`), re-copy. Update the commit and date here and in the other six `emil-*/SOURCE.md` files, and note it in the plugin CHANGELOG. Upstream has twelve more skills (Swift, Expo, Sonner, audits, prototypes); add one the same way when a session needs it.
