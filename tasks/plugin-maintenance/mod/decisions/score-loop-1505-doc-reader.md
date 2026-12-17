<!--LLM-CONTEXT
Status: ✅ Loop stopped at round 3 (fresh 19/20, retained 20/20), 29/11/2026; live check in a real terminal still open
Domain: plugin-maintenance/mod (score loop for row 47, doc reader frontmatter and scroll lag); not here: the build itself → ../current.md row 47
Gotchas (critical): the kit cannot measure terminal draw cost, so judge lag by Markdown characters drawn and redraw frequency; round 3's "fails against HEAD" was proven only on a `git archive HEAD` copy (5a8dba2), 8 of 9 new tests failing there.
Related: `../current.md` (index), `score-loop-doc-reader-followups.md`
Last updated: 2026-12-17 (LLM-CONTEXT header added and sections reordered; no wording changed)
-->

# Score loop: doc reader frontmatter and scroll lag (29/11/2026)

Goal: a skill, agent or task doc opened in `/task-docs` reads cleanly (frontmatter is a small header, never a giant heading), and scrolling the doc or a decisions file never redraws the whole file per wheel tick.

Stop rule (Syafiq's): a fresh judge at 18/20 or more, at most 3 rounds.

Baseline (kit probe, real `skills/motion-clip/SKILL.md` and a 40.6 KB decisions file, 15 scroll offsets, 40-row body): doc while rendering or in text view drew 20,934 Markdown characters per render; decisions view drew 40,644 per render; and both redrew on every wheel tick past offset 3 (`mod.js` `ui.scroll` hook: `noTopFloat` was set only on a fully rendered doc). After round 0 build: 5,185 characters, decisions view rendered as windowed pages, both pages set `noTopFloat`.

## Rubric (frozen, 10 criteria, 0/1/2 each, total 20)

2 = fully meets, 1 = meets with a visible gap, 0 = missing or broken. "Cannot assess" scores 0 and is named.

1. A leading YAML frontmatter block never reaches Typst or the host `Markdown` (SKILL.md shape with a folded `description: >`, an agent file with list values, a decisions file); a `---` later in the doc is kept.
2. The frontmatter header shows what a reader opening the file wants first: the description, clipped to a fixed number of rows with a visible cut mark, and one press that names what it reveals; a `name` equal to the doc's own label is not repeated.
3. Header rows have exact heights (one Text per wrapped row), so `windowedRows` offsets stay right.
4. On the terminal, the doc view and the decisions view are windowed in every state (pages rendering, rendered, render error, text view, no Typst), measured as Markdown characters or Images drawn at a deep offset versus the whole file.
5. Neither page redraws on every wheel tick: both set `state.noTopFloat`, and ↑ Top is offered as the `u` button at the end, never as an element that comes and goes with the offset.
6. The rendered (Typst) view gets real tables; the host `Markdown` paths (text view, Desktop, `/changes` preview) still get the table-to-bullets reshape (design call D-tables-to-bullets).
7. Desktop behaviour is unchanged where nothing was measured there (no new windowing of Desktop doc pages, Desktop still draws Markdown with reshaped tables).
8. No new host call kinds (`claude plugin validate .` calls line identical to HEAD's) and every `$` rule in `hooks/CLAUDE.md` holds (function declarations, wrappers in `core/api.js`).
9. `claude plugin test .` passes, and tests cover criteria 1, 4, 5 and 6 and fail against HEAD's code.
10. Conventions: no explanatory code comments, new numbers in `core/constants.js`, no em dashes in new strings, page copy cut to what the reader needs (labels, divider, hints), toolbar fits one row at about 88 columns for a skill.

## Conventions (not defects)

- The terminal's own draw cost cannot be measured in the kit; judge lag by what is drawn and how often (criteria 4 and 5), from the code and the probe figures above.
- The transcript picture-crash work (`answers/*`, `core/state.js` `bumpPictures`, its constants, its test and its `hooks/CLAUDE.md` sentence) belongs to a peer session and is out of scope.
- `state.meta` and `state.showMeta` are assigned without a field in `core/state.js` because that file carries the peer's uncommitted hunks; adding the fields waits for its commit.
- Rendered pages are transparent PNGs; judge them from the composited copies at `/tmp/skrender/*-dark.png` (before88, after88, after60, dec88).
- The suite for each round is saved at `/tmp/syafiqkit-docreader-suite-rN.txt`; judges read it and run nothing broader than that.

## Rounds

- Round 1: 15/20, fresh judge (product-reviewer, sonnet), ceiling 6/10. Lost: 2 (toggle hotkey hint, header unseen), 3 (toggle label could wrap), 7 (Desktop decisions, labels and wait text changed unmeasured), 9 (no agent, CRLF/BOM or narrow tests), 10 (toolbar width unmeasured). Code reviewer beside it: frontmatter regex swallowed text between two thematic breaks (medium), decision Prev/Next could draw a stale window, `markdownRows` trailing-blank and list-width drift, `unquote` on inner quotes. All built in round 2's tree, plus `meta`/`showMeta` declared in `core/state.js` once the peer committed (the state.js convention above no longer applies), dead `docParse` removed. Judge's `(m)` ask declined: the terminal prints a plain button's hotkey itself (`hooks/CLAUDE.md`, band bullet). Retained judge from round 2: the round-1 judge.
- Round 2: retained 19/20 (judge wrote 18; its lines add to 19), fresh 17/20, ceilings 6.5 and 6/10. Retained: 10 (terse Text/Rendered labels). Fresh: 4 and 9 (no deep-offset test for Text view or a failed render, `markdownRows` unmeasured, `hooks/CLAUDE.md` Long pages still said only a rendered doc is windowed), 7 (`wantDiagrams` on Desktop decisions, Desktop loading text, Desktop docs gain the header and lose frontmatter). Built: labels back to Text view / Rendered view (85 columns), `wantDiagrams` terminal-only, Desktop `_Loading…_` restored, two deep-offset tests, Long pages bullet rewritten. Kept as built: Desktop docs dropping frontmatter and showing the header, since criterion 1 requires frontmatter never reach host `Markdown` on any surface (the giant heading shows on Desktop too).
- Round 3: retained 20/20, fresh 19/20 (both totals re-added), ceilings 7 and 6.5/10. Stop rule met (fresh at 18 or more). Fresh docked 9 for "fail against HEAD" unproven: run afterwards on a `git archive HEAD` copy (5a8dba2) with this test file, 8 of the 9 new tests fail there; the rule-then-rule test passes on HEAD by design (it guards the new parser). Suite 169/169, validate calls line identical to HEAD.

## Settled list

- Header shape (description clipped, press for the rest) is uiux's call inside the approved plan, 29/11/2026, revisit if Syafiq dislikes it live.
- Transcript lag left to the peer session (Syafiq, 29/11/2026).

## Left after the loop

- Not seen live: header, toolbar, `m` toggle, text-state windowing (blank band or jump while a text-state doc scrolls would point at `markdownRows`), Desktop decisions end row. Check in iTerm2 and a Desktop New session after `/reload-plugins`.
- Nits held: `(m)` not added (the terminal prints a plain button's hotkey), `noTopFloat` not set on the read-error page (one line), no decisions-file frontmatter header, a giant fenced block is one chunk.
- Headroom (judges' ceiling 6.5 to 7/10), not built, for Syafiq to pick: (1) a decisions file opens as an index of its entries with a press or `[`/`]` to jump between headings; (2) the skill header gets a one-line gist plus `model` and `allowed-tools` as one dim line; (3) a stable first paint, so the swap from text to rendered pages does not move the page under the reader.
