# Score loop: pictures fit the screen and reach Moshi (row 53, 1.581.0) {#score-loop-pictures-fit}

<!--LLM-CONTEXT
Status: round 1 judged 19/20 and failed check 11 (fixed); the caps changed after the round and were not re-judged
Domain: the score loop for row 53 (pictures fit the screen, phone pictures through Moshi, 1.581.0); not here: the build itself and its later rows → ../current.md row 53
Gotchas (critical): the 512 KB give-up path had no kit test at round 1 (held); the fixed caps replaced a half-of-`viewport.rows` cap after scrolling froze in a reloaded session, and that change was not re-judged
Related: `../current.md` (index), `score-loop-parent-task-doc-setting.md` (row 51)
Last updated: 17/12/2026 (LLM-CONTEXT header added; sections ordered brief, stop rule, rubric, rounds, outcome; no content changed)
-->

## Brief {#brief}

Brief (14/12/2026): a deck slide drew under an answer at about 190 columns by 60 rows inside Herdr, flickered and left blank gaps on scroll, and never showed on the phone through Moshi. Build: cap answer and Read pictures to the screen; where Moshi is installed, `show_image` also writes a phone page and returns its `::moshi-visual` line; the pictures prompt tells Claude.

## Stop rule {#stop-rule}

Stop rule: 18/20 or 3 rounds, fresh judge each round, judged from the code, kit tests and the host types in place of a headless run.

## Rubric (20 yes/no checks, frozen before round 1) {#rubric}

1. Answer pictures (mermaid and file pictures) use a row cap tied to the screen height.
2. Read-row pictures use the same cap.
3. Width is capped at 100 columns and never wider than the screen.
4. With no `viewport.rows`, a fixed sensible cap applies.
5. A very short screen still gets a readable minimum height.
6. The `/task-docs` reader and the gallery keep their previous size.
7. `show_image` writes a phone page only where Moshi is installed.
8. The page is one self-contained HTML file, picture as a `data:` URL, no network request.
9. The page stays under Moshi's 512 KB limit, shrinking further when needed, and gives up with a logged reason.
10. The returned line matches Moshi's documented `::moshi-visual{file="..." title="..."}` form, absolute path.
11. Caption and title text cannot break the HTML or the directive (quotes, angle brackets, newlines).
12. Files are named so a re-send of the same picture reuses its page, and different pictures with one name do not collide.
13. Without Moshi, `show_image` and the prompt are byte-for-byte unchanged in behaviour.
14. The prompt sentence appears only where Moshi is installed and says how to use the line.
15. A failure making the phone page never stops the gallery result or throws.
16. Every `$` call goes through `core/api.js` wrappers; `$` only into declared functions (`hooks/CLAUDE.md`).
17. No new program is run beyond what `hooks/CLAUDE.md` lists (or the doc is updated).
18. `hooks/CLAUDE.md` names the new write location.
19. Kit tests cover the size cap, the Moshi page and line, and the no-Moshi case.
20. CHANGELOG tells a colleague what changed, what they do, and that nothing changes without Moshi.

## Rounds {#rounds}

**Round 1 (14/12/2026)**: fresh sonnet judge 19/20, band met. Failed 11: the title stripped `"`, `\` and newlines but not `\r` or `}`; fixed (`[\s"\\{}]+` collapses to a space). Its extra notes, also fixed: Moshi detection now needs the `moshi-visuals` skill file too (Moshi's off-switch removes it), a page key includes the caption, the stray marker in `~/.moshi/visuals/` is gone. Held: the 512 KB give-up path has no kit test.

## Outcome {#outcome}

**After the round**: Syafiq reported scrolling froze in a reloaded session; the half-of-`viewport.rows` cap was replaced by fixed caps (24, and 10 under Herdr by his pick), and the Moshi prompt became on-request after the product reviewer found it would print raw `::moshi-visual` lines on the Mac. Rubric checks 1, 4 and 5 now read "a fixed cap"; not re-judged.
