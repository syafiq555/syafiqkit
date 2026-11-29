# Score loop: skills measured against their limits in /task-docs (29/11/2026)

Brief (Syafiq, `/read-summary` 29/11/2026, with a screenshot of the docs list): "i think skills can do like the 5k tokens one, description too, follow the guidance and show the reference file use design skill and score loop". Answers to the plan's questions: tiktoken where installed, else an estimate marked as one; reference files in the skill's page AND in the list; stop at 18/20 from a fresh judge, or after 3 rounds.

Guidance the work follows (root `CLAUDE.md` § Skill and Command Structure; `skills/update-plugin/references/harness-constraints.md`): only a skill's first 5,000 tokens re-attach after compaction; count with a tokenizer (`tiktoken` `cl100k_base`), never `bytes ÷ 4` (corpus 4.46 bytes/token, up to 17% off per file); `description:` plus `when_to_use:` share a 1,536-character cap; references load only when opened, so they carry no token budget.

## Rubric (frozen before round 1; ten criteria, 0/1/2 each, N/20)

2 = fully meets, 1 = meets with a visible gap, 0 = missing or broken. "Cannot assess from here" scores 0 and is named.

1. **Token limit per guidance.** Skill rows and the skill page show tokens against 5,000, counted by tiktoken when a python3 with tiktoken is reachable (including with a hook's bare PATH), else an estimate visibly marked as one. Measured: the counter script run on the real `skills/` tree, compared against `python3 -c tiktoken` for `motion-clip` (5,300) and `refresh-instructions` (5,149).
2. **Description limit per guidance.** `description` + `when_to_use` length compared with 1,536, shown when at or over 80% (1,229) or over, and on the skill page always. Measured: the mod's count against a YAML parser on real skills.
3. **One unit per skill row.** Every skill row uses the same unit and format; no `ln` / `KB` mix in the skills group.
4. **Over-limit is visible and actionable.** A skill over either limit is flagged like other over-limit docs (yellow, ⚠, counted in "over the size limit"), and the page says what the overage means for the reader.
5. **References reachable from the list.** Each skill's `references/*.md` appear under it, can be hidden and shown, are findable by the filter, and open.
6. **References reachable from the skill page.** A REFERENCES fold lists them with their size; each opens with Prev/Next and Back; task-doc-only actions (Condense, Split, 40 KB notes) are not offered on a reference.
7. **Scannable at real scale.** With 72 skills and about 196 references, the list stays readable at 100 and 60 columns: rows stay one line, tail notes don't repeat healthy numbers, the figure fits its column (judged from the code's widths and the kit tree).
8. **Mod rules hold.** Every host call via `core/api.js` wrappers; no new call kinds on validate's `calls:` line; long lists through `windowedRows`; no flow element added or removed by scroll offset; function declarations for `$`-taking functions; the python run is bounded (timeout) and not retried every open after a failure.
9. **Tests cover the behaviour.** Kit tests for exact counts, the estimate fallback and no-retry, description near/over, references in list, page and filter; the existing suite still passes.
10. **Conventions and words.** No code comments, constants in `core/constants.js`, no em dashes, copy short and plain (a reader learns what `~` and the over-limit note mean without docs).

## Conventions (not defects)

- The live terminal draw is not checkable from here: judge layout from the code's widths and the kit tree; the live check is Syafiq's.
- Desktop drawing of these rows is unverified in a live Desktop session; judge only that Desktop rows get the same gauge.
- `/changes` does not open skill files as docs (its `DOC_PATH`); out of scope.
- Claude Code's own tokenizer is not `cl100k_base`; the guidance names `cl100k_base`, so that is the standard.
- Standing TypeScript diagnostics in `register.test.ts` (implicit any) predate this work.

## Stop rule

18/20 from a fresh judge, or 3 rounds (Syafiq). Fresh judge each round, plus a code reviewer on the diff.

## Settled list

- References are shown in the list as well as the page (Syafiq, 29/11/2026). After round 3 he picked them folded by default behind one toggle, and an `⇅ Order` switch (A to Z, closest to a limit first) in place of the duplicate "Closest to a limit" block; both built after the loop and not re-scored.
- tiktoken first, marked estimate otherwise (Syafiq, 29/11/2026).

## Rounds

- **Round 1: 16/20, fresh judge, ceiling 6/10.** Lost: 2 (description note vanishes at 60 columns and on Desktop), 4 (over-limit description unexplained), 7 (narrow rows drop the token figure; 9-char figure clips), 10 (`~` unexplained). Headroom: show where the 5,000th token falls; a "nearest the limit" block; same signal on narrow and Desktop rows.
- **Round 2: 16/20 (no change), fresh judge, ceiling 7/10.** Built since round 1: estimates never flag over; narrow rows keep the figure; legend; "Closest to a limit" block; cut heading on the page (matches tiktoken's true cut on both real over-limit skills); Desktop chips; code-review fixes (isSkill keyed on group, special-token text counted, 10-minute retry, page header row no longer wraps). Still lost: 2/7 (description note has no room at 60 to 77 columns), 4 (list note for an over description has no meaning), 10 (legend truncates when narrow). Headroom: cut heading on the list row; references collapsed by default (settled list says shown, so held for Syafiq); a compact limit cell at every width.
- **Round 3: 17/20 (was 16), fresh judge, ceiling 7/10. Stop rule reached (3 rounds), 18 not met.** Built since round 2: list row names the cut heading (`cut from "5. Review and render"`, matches tiktoken's true cut); skill rows drop the empty mark and age cells, age moves into the tail, and the tail shrinks through fixed choices down to `d 1491/1536`; legend wraps; over-description note says "cut in list"; counting state painted and owned per run; heading finder skips frontmatter and code fences. Still lost: 2 (page limits row clips the description figure on the two over-limit skills), 7 (`motion-clip`'s double flag clips at 60 columns), 10 (legend does not define `d`, `⚠ cut` or bare reference figures). Built after round 3 (plain fixes from its judge and code reviewer, not re-scored): the page's two limit lines stack, so the description figure always shows (window offset counts the extra row); the double-flag short form is `⚠ cut  d 1422`, which fits 60 columns; the legend defines `d` and says references have no limit, shows "counting…" until the count settles, offers the install hint only when the counter failed, and wraps at 40 on Desktop; fences close per CommonMark (same character, at least as long, nothing after); an empty tail choice no longer hides the age; a stale run never claims the counting flag. 173 tests pass, validate unchanged. Headroom (unbuilt, for Syafiq): a visible cut marker inside the rendered SKILL.md with a "move this section to references" action; a sort-by-headroom or bar for every skill instead of the duplicate "Closest" block; references collapsed by default (settled list).
