<!--LLM-CONTEXT
Status: Both loops stopped. The limits display stopped at round 3 (17/20, 18 not met; fixes built after round 3 were not re-scored). The ship warning and cut line stopped at round 3 (18/20) and shipped as 1.508.1 (aea6a52).
Domain: plugin-maintenance/mod (score loop for skills against their 5,000-token and 1,536-character limits in /task-docs); not here: how skills are authored and checked to fire → skill-authoring/
Gotchas (critical): count tokens with tiktoken `cl100k_base`, never bytes ÷ 4; a skill's description limit covers `description` plus `when_to_use`, and the cut line is placed in UTF-16 units.
Related: `../current.md` (index), `score-loop-1505-doc-reader.md`, `score-loop-1514-line-count.md`
Last updated: 2026-12-17 (LLM-CONTEXT header added and sections reordered; no wording changed)
-->

# Score loop: skills measured against their limits in /task-docs (29/11/2026)

Brief (Syafiq, `/read-summary` 29/11/2026, with a screenshot of the docs list): "i think skills can do like the 5k tokens one, description too, follow the guidance and show the reference file use design skill and score loop". Answers to the plan's questions: tiktoken where installed, else an estimate marked as one; reference files in the skill's page AND in the list; stop at 18/20 from a fresh judge, or after 3 rounds.

Guidance the work follows (root `CLAUDE.md` § Skill and Command Structure; `skills/update-plugin/references/harness-constraints.md`): only a skill's first 5,000 tokens re-attach after compaction; count with a tokenizer (`tiktoken` `cl100k_base`), never `bytes ÷ 4` (corpus 4.46 bytes/token, up to 17% off per file); `description:` plus `when_to_use:` share a 1,536-character cap; references load only when opened, so they carry no token budget.

## Rubric (frozen before round 1; ten criteria, 0/1/2 each, N/20) {#rubric}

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

## Conventions (not defects) {#conventions}

- The live terminal draw is not checkable from here: judge layout from the code's widths and the kit tree; the live check is Syafiq's.
- Desktop drawing of these rows is unverified in a live Desktop session; judge only that Desktop rows get the same gauge.
- `/changes` does not open skill files as docs (its `DOC_PATH`); out of scope.
- Claude Code's own tokenizer is not `cl100k_base`; the guidance names `cl100k_base`, so that is the standard.
- Standing TypeScript diagnostics in `register.test.ts` (implicit any) predate this work.

## Stop rule {#stop-rule}

18/20 from a fresh judge, or 3 rounds (Syafiq). Fresh judge each round, plus a code reviewer on the diff.

## Rounds {#rounds}

- **Round 1: 16/20, fresh judge, ceiling 6/10.** Lost: 2 (description note vanishes at 60 columns and on Desktop), 4 (over-limit description unexplained), 7 (narrow rows drop the token figure; 9-char figure clips), 10 (`~` unexplained). Headroom: show where the 5,000th token falls; a "nearest the limit" block; same signal on narrow and Desktop rows.
- **Round 2: 16/20 (no change), fresh judge, ceiling 7/10.** Built since round 1: estimates never flag over; narrow rows keep the figure; legend; "Closest to a limit" block; cut heading on the page (matches tiktoken's true cut on both real over-limit skills); Desktop chips; code-review fixes (isSkill keyed on group, special-token text counted, 10-minute retry, page header row no longer wraps). Still lost: 2/7 (description note has no room at 60 to 77 columns), 4 (list note for an over description has no meaning), 10 (legend truncates when narrow). Headroom: cut heading on the list row; references collapsed by default (settled list says shown, so held for Syafiq); a compact limit cell at every width.
- **Round 3: 17/20 (was 16), fresh judge, ceiling 7/10. Stop rule reached (3 rounds), 18 not met.** Built since round 2: list row names the cut heading (`cut from "5. Review and render"`, matches tiktoken's true cut); skill rows drop the empty mark and age cells, age moves into the tail, and the tail shrinks through fixed choices down to `d 1491/1536`; legend wraps; over-description note says "cut in list"; counting state painted and owned per run; heading finder skips frontmatter and code fences. Still lost: 2 (page limits row clips the description figure on the two over-limit skills), 7 (`motion-clip`'s double flag clips at 60 columns), 10 (legend does not define `d`, `⚠ cut` or bare reference figures). Built after round 3 (plain fixes from its judge and code reviewer, not re-scored): the page's two limit lines stack, so the description figure always shows (window offset counts the extra row); the double-flag short form is `⚠ cut  d 1422`, which fits 60 columns; the legend defines `d` and says references have no limit, shows "counting…" until the count settles, offers the install hint only when the counter failed, and wraps at 40 on Desktop; fences close per CommonMark (same character, at least as long, nothing after); an empty tail choice no longer hides the age; a stale run never claims the counting flag. 173 tests pass, validate unchanged. Headroom (unbuilt, for Syafiq): a visible cut marker inside the rendered SKILL.md with a "move this section to references" action; a sort-by-headroom or bar for every skill instead of the duplicate "Closest" block; references collapsed by default (settled list).

## Follow-up builds (29/11/2026, after 1.506.0): ship warning and cut line {#follow-up-builds}

Syafiq's picks after 1.506.0: "Warn at /ship" (a skill over 5,000 tokens or a description over 1,536 characters is named in the Ship Summary, never blocking) and "Build it now" for the visible cut line in an over-limit skill's page. Stop rule as before: 18/20 from a fresh judge, or 3 rounds.

Rubric (frozen; ten criteria, 0/1/2):
1. The /ship check runs on every SKILL.md the release changed, and only those, at the step where versions are checked.
2. Its figures match the mod's (tiktoken cl100k_base; description + when_to_use from the frontmatter, block scalars folded).
3. Without tiktoken it estimates, marks the estimate, and never reports OVER from one.
4. It warns and never blocks, and the Ship Summary names each skill it reports OVER.
5. `ship` itself stays under the limit with headroom for its next edit, with no rule dropped (each move findable in its reference).
6. The cut line appears only on a skill counted exactly over 5,000 tokens, at a paragraph break outside code fences, at or before the cut.
7. Its words say what is lost and what to do, in plain language, with no em dashes.
8. It reaches every way the page draws (Typst, Text view, Desktop) without breaking windowing or row heights.
9. Tests cover OVER and not-OVER for both, and the suite passes.
10. Conventions: no code comments, constants named, no new host call kinds in the mod.

Rounds:
- **Round 1: 14/20, fresh judge, ceiling 7/10.** Lost: 1 (no command to list changed skills), 3 (an estimate printed "No skill over a limit" for a skill really over), 5 (ship left with 146 tokens), 7 (cut-line words read as "everything below is lost"), 8 (no render seen), 9 (no script tests, no placement unit test). Built for round 2: `--changed` mode, "may be over" for estimates at 80%+, 13 script unit tests, a cut-line placement test importing `cutLineAt` directly (the kit allows importing mod modules), reworded note, Commit row slot, UTF-8 errors no longer stop the run, an empty page gets no line.
- **Round 2: 16/20 (was 14), fresh judge, ceiling 8/10.** Lost: 1 (`--changed` missed untracked skills, diffed against HEAD with no upstream, and a git failure read as "nothing changed"), 5 (ship's headroom is 129 tokens; two condense passes found nothing more that keeps behaviour, so left), 6 (placement by character share, not the real token), 8 (no Text view or Desktop render seen). Built for round 3: `--changed` diffs against the merge-base with upstream or the default branch, includes untracked skills, and names a git failure or missing paths (3 temp-repo tests); the mod's tiktoken run also prints where the 5,000th token ends, in UTF-16 units (19,736 on the old `motion-clip`, matching tiktoken's 19,697 code points plus its emoji), and the cut line and cut heading use it, falling back to the character share without tiktoken.
- **Round 3: 18/20 (was 16), fresh judge, ceiling 7/10. Stop rule met.** Still lost: 5 (ship at 4,871 tokens, 129 headroom) and 8 (Desktop not seen live; the judge rendered the quote through `hooks/render/md.typ` and it drew correctly). Fixed after the round, not re-scored: `--changed` anchors to the repo root, so it works from a subfolder (test added). Syafiq picked all three headroom items; built and shipped as 1.508.1 (aea6a52), reviewed, not re-scored: `skill-limits.py` runs itself under the first candidate python with tiktoken and leads with the install hint otherwise; `shownOffset` removes only the real frontmatter and the comments before the cut (a comment the cut falls in puts the line before it); `ship` Step 5 items 7 to 12 keep their rule sentences with the procedure in references, 4,775 tokens.

## Settled list {#settled-list}

- References are shown in the list as well as the page (Syafiq, 29/11/2026). After round 3 he picked them folded by default behind one toggle, and an `⇅ Order` switch (A to Z, closest to a limit first) in place of the duplicate "Closest to a limit" block; both built after the loop and not re-scored.
- tiktoken first, marked estimate otherwise (Syafiq, 29/11/2026).
