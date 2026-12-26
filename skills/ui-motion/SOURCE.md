# Source

Vendored from emilkowalski/skills by Emil Kowalski: https://github.com/emilkowalski/skills, commit `64eb3deb9a5fbfa041faf783e0bc3fd635872e9c` (15/11/2026), copied 21/11/2026. Licence: MIT, kept in `LICENSE` beside this file (the seven copies were identical).

## Merged on 26/12/2026

Seven skills (`emil-animate`, `emil-choreograph`, `emil-design-eng`, `emil-gestures`, `emil-mobile-native`, `emil-remove-animations`, `emil-review-animations`) became `ui-motion`. Step 0, the greeting, the should-it-animate gate, purposes, easing, curves, durations and the rules every edit shares moved into `SKILL.md`; each old `SKILL.md` body is a branch file in `references/`.

| Upstream folder | Old path under `skills/` | New path under `skills/ui-motion/` | Pristine upstream copy |
| --- | --- | --- | --- |
| `skills/animate/` | `emil-animate/SKILL.md`, `RECIPES.md` | `references/build.md`, `references/build-recipes.md` | `upstream/animate.SKILL.upstream.md` |
| `skills/choreograph/` | `emil-choreograph/SKILL.md`, `RECIPES.md` | `references/choreograph.md`, `references/choreograph-recipes.md` | `upstream/choreograph.SKILL.upstream.md` |
| `skills/emil-design-eng/` | `emil-design-eng/SKILL.md`, `references/*.md` | `references/polish.md`, `references/` (same names) | `upstream/design-eng.SKILL.upstream.md` |
| `skills/pick-ui-library/` | `emil-design-eng/references/pick-ui-library.md` | `references/pick-ui-library.md` | `upstream/pick-ui-library.upstream.md` |
| `skills/gestures/` | `emil-gestures/SKILL.md` | `references/gestures.md` | `upstream/gestures.SKILL.upstream.md` |
| `skills/mobile-native/` | `emil-mobile-native/SKILL.md`, `references/rare-branches.md` | `references/mobile-native.md`, `references/mobile-rare-branches.md` | `upstream/mobile-native.SKILL.upstream.md` |
| `skills/remove-animations/` | `emil-remove-animations/SKILL.md` | `references/remove.md` | `upstream/remove-animations.SKILL.upstream.md` |
| `skills/review-animations/` | `emil-review-animations/SKILL.md`, `STANDARDS.md` | `references/review.md`, `references/review-standards.md` | `upstream/review-animations.SKILL.upstream.md` |

Upstream ships `RECIPES.md` and `STANDARDS.md` with no pristine copy here.

## Changes from upstream

Each old skill's own change log up to the merge is in `upstream/<name>.changes.md` (`design-eng` for `emil-design-eng`). Their paths and "Updating" sections describe the layout before the merge; this file replaces them.

## Updating

Diff `upstream/<name>.SKILL.upstream.md` against the newer upstream file and apply each change to the branch file in the table, or to `SKILL.md` where the passage is now shared (gate, easing, curves, durations, reduced motion, hover gating). For `RECIPES.md` and `STANDARDS.md`, diff the two upstream commits and apply to the renamed file. Keep the frontmatter and routing in `SKILL.md`. Then overwrite the pristine copy, update the commit and date here, and note it in the plugin CHANGELOG. Upstream has twelve more skills (Swift, Expo, Sonner, audits, prototypes); add one as another branch file when a session needs it.
