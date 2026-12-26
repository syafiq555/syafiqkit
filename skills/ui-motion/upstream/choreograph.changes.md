# Source

Vendored from emilkowalski/skills by Emil Kowalski: https://github.com/emilkowalski/skills (folder `skills/choreograph/`), commit `64eb3deb9a5fbfa041faf783e0bc3fd635872e9c` (15/11/2026), copied 21/11/2026. Licence: MIT, kept in `LICENSE` beside this file.

## Changes from upstream

- Folder and frontmatter `name` are `emil-choreograph` (upstream `choreograph`), so the seven copied skills sort together and don't collide with other plugins' generic names (`animate`, `gestures`).
- `description`: sibling skill names are re-pointed to the `emil-` names, and one sentence is appended routing a general design request (polish, redesign, critique, "use design skills") to `uiux` first and a public page build to `taste`.
- In the body, mentions of the other bundled skills (`animate`, `review-animations`, `remove-animations`, `../choreograph/`, `../pick-ui-library/`) point at the `emil-` folders (the pick list at `../emil-design-eng/references/pick-ui-library.md`). Mentions of upstream skills not bundled here (`improve-animations`, `find-animation-opportunities`, `animate-expo`, `animation-performance`) carry "(not bundled)".
- Kept because `emil-design-eng`, `emil-animate` and `emil-review-animations` send group entrances here by path.
- Nothing else is changed: `diff -r` against the commit above shows only these lines, the 22/12/2026 rewording below and the added `LICENSE` and `SOURCE.md`.
- 13/12/2026, local addition, not upstream: `SKILL.md` gains one bold "Step 0" paragraph right under the title, above § Initial Response: given a task, the reply to the skill loading is one `Goal: for [who], so they [notice what, in what order]: [the sequence]` line before the next tool call, and a vague ask gets three feels shown as short clips, pointing at syafiqkit's `../_shared/references/design-intake.md`. Re-apply on a re-copy.
- 22/12/2026 (refresh-instructions): the body prose was reworded reason-first, with narration condensed and negated commands rewritten as the outcome wanted plus its reason; headings, line order, tables, values and links are unchanged, so a three-way merge against `upstream/SKILL.upstream.md` still aligns. Re-apply the rewording on a re-copy.
- 26/12/2026 (refresh-instructions): in `SKILL.md`, a duplicated scope paragraph under § Initial Response and the closing handoff sentence of "Sequence: when to wait" removed; Step 0, Initial Response, Operating Posture, Hard Rule 6, Steps 1, 2 and 4, Interruption, Implementation, Workflow 1 to 6 and Part 3 reworded. In `RECIPES.md`, CSS stagger and Imperative orchestration reworded. Re-apply on a re-copy.

## Updating

Re-copy `skills/choreograph/` from a newer upstream commit, re-apply the changes above, update the commit and date here and in the other six `emil-*/SOURCE.md` files, and note it in the plugin CHANGELOG. Upstream has twelve more skills (Swift, Expo, Sonner, audits, prototypes); add one the same way when a session needs it.
