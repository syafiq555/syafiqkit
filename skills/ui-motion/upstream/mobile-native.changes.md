# Source

Vendored from emilkowalski/skills by Emil Kowalski: https://github.com/emilkowalski/skills (folder `skills/mobile-native/`), commit `64eb3deb9a5fbfa041faf783e0bc3fd635872e9c` (15/11/2026), copied 21/11/2026. Licence: MIT, kept in `LICENSE` beside this file.

## Changes from upstream

- Folder and frontmatter `name` are `emil-mobile-native` (upstream `mobile-native`), so the seven copied skills sort together and don't collide with other plugins' generic names (`animate`, `gestures`).
- `description`: sibling skill names are re-pointed to the `emil-` names, and one sentence is appended routing a general design request (polish, redesign, critique, "use design skills") to `uiux` first and a public page build to `taste`.
- In the body, mentions of the other bundled skills (`animate`, `review-animations`, `remove-animations`, `../choreograph/`, `../pick-ui-library/`) point at the `emil-` folders (the pick list at `../emil-design-eng/references/pick-ui-library.md`). Mentions of upstream skills not bundled here (`improve-animations`, `find-animation-opportunities`, `animate-expo`, `animation-performance`) carry "(not bundled)".
- Moved the device test procedure (Fix 11) to `references/rare-branches.md` § Device test procedure, with a pointer in SKILL.md.
- Moved the installed PWA theme-colour line (Fix 10) to `references/rare-branches.md` § Installed PWA theme colour, with a pointer in SKILL.md.
- Moved the scroll-snap carousel alternative (Fix 9) to `references/rare-branches.md` § Native-scroll carousel, with a pointer in SKILL.md.
- Moved the overscroll-on-a-scrolling-document note (Baseline) to `references/rare-branches.md` § Scrolling document overscroll, with a pointer in SKILL.md.
- Apart from these lines, the moves above, and the added `LICENSE`, `SOURCE.md` and `references/rare-branches.md`, `diff -r` against the commit above shows nothing else changed apart from the 22/12/2026 rewording below.
- 22/12/2026 (refresh-instructions): the body prose was reworded reason-first, with narration condensed and negated commands rewritten as the outcome wanted plus its reason; headings, line order, tables, values and links are unchanged, so a three-way merge against `upstream/SKILL.upstream.md` still aligns. Re-apply the rewording on a re-copy.
- 26/12/2026 (refresh-instructions): small cuts in Operating Posture, Fix 5 and Output; Initial Response, Hard Rules (numbering kept), Symptom Table intro, Fixes 1 to 7, 10 and 11, Baseline, Never Ship intro, Tone and `rare-branches.md` § Device test procedure reworded. Fix 3 now says the `100vh` fallback line is one to add (upstream refers to a line its code block does not hold). Re-apply on a re-copy.

## Updating

Re-copy `skills/mobile-native/` from a newer upstream commit, re-apply the changes above, update the commit and date here and in the other six `emil-*/SOURCE.md` files, and note it in the plugin CHANGELOG. Upstream has twelve more skills (Swift, Expo, Sonner, audits, prototypes); add one the same way when a session needs it.
