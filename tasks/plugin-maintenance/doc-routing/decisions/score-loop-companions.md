# Score loop: CLAUDE.md companion check (syafiqkit 1.533.0 to 1.536.0), 06/12/2026 {#score-loop-companions}

The `/tmp/...` fixture trees and transcripts named below were throwaway and are deleted; the scores, findings and fixes recorded here are the evidence.

Stop rule (Syafiq, 06/12/2026): 18/20, max 4 rounds. Band met when the retained judge reaches 18 and the fresh judge in the same round is within 3 points. Round 1 has two fresh judges; one is kept as the retained judge from round 2.

## Brief
Syafiq asked whether global ~/.claude/CLAUDE.md follows the same mechanism as the 05/12 beacon-mart task-doc routing (index, read headings then matching sections, "not here" boundaries, a checker), then asked to extend the checker. Built: `doc_contract.py --companions <CLAUDE.md> [dirs]` (plugin skills/task-summary/scripts/), wired into update-claude-docs § 7, condense-claude-md § Traps (after a split), split-decision-tree.md pointer format, refresh-instructions step 9; global CLAUDE.md and companions aligned (absolute ~/.claude pointers, anchors, Not here lines, rule "A 📖 pointer with no #anchor names a file, not a read").

## Rubric (10 criteria, 0/1/2; 2 = fully meets, 1 = visible gap, 0 = missing or broken; "cannot assess" scores 0 and is named)
1. Catch rate: on a planted-fault fixture the checker reports every one of: missing file (~/, absolute, companion-dir path), missing anchor (single, chained `#a`, `#b`, brace form), orphan (none, self-only, mutual pair), unanchored ## to #### heading, duplicate anchor id. Instrument: build the fixture in /tmp and run the script.
2. No false errors: 0 errors on ~/.claude/CLAUDE.md; task-doc mode unchanged on ~/Herd/beacon-mart tasks/marketplace (0 errors, 2 warnings); a project repo with companions (~/herd/autorentic CLAUDE.md, its .claude-companions/shared) produces only real defects (judge checks each reported error against the files).
3. Path rule correct by owner: relative companion path warns only for the personal ~/.claude/CLAUDE.md; a project's shared CLAUDE.md with relative paths gets no such warning.
4. Script help/docstring and CHANGELOG 1.533.0/1.535.0 state exactly what is and is not checked (bare names not checked, why).
5. Writer wiring observed: a headless `/syafiqkit:update-claude-docs` capture run that writes a companion pointer in a throwaway tree runs `doc_contract.py --companions` (seen in its tool calls) and acts on the output.
6. Step placement: condense-claude-md runs it after a split/cut, refresh-instructions step 9 requires 0 errors, update-claude-docs § 7 after writing; each at the step that writes, not in a references file only.
7. Guidance consistent across writer docs: update-claude-docs references/structure.md, condense-claude-md split-decision-tree.md and structural-splits.md, and ~/.claude companion CLAUDE-maintenance.md#companion-location-global-file agree (section anchor when one fits; ~/.claude/... from personal file; relative in a project); no file still teaches the opposite.
8. Reader journey via the user's own words: a headless `/syafiqkit:read-summary check our claude.md's mechanism, is it the correct one like this ? can check our yesterday session in beacon-mart session` run identifies the 05/12 doc-routing work (not the 06/12 client-switch rule) and compares global CLAUDE.md against it. Judged from its tool calls and answer.
9. Global set reader journeys: five moments CLAUDE.md names (huddle row, *.test capture, agent says tests pass, Claude Design card not rendering, push from Dourr) each reach a section that stands alone, via a pointer whose anchor exists.
10. Portability: skill text names no Syafiq-only path except as the personal-file example; on a machine with no ~/.claude companions the checker fails with a clear message, not a traceback.

## Conventions (not defects)
- Legacy errors in docs no session touched are not this change's defects.
- `#{anchor}` brace form in pointers is accepted style.
- Bare `.md` names (other repos' files, skill-relative "its references/x.md") are deliberately not existence-checked; judge whether that is documented, not whether it is checked.
- A headless run's variance: one run per prompt per round; a fail is reported with its tool-call evidence.

## Headroom question (every judge)
Ceiling out of 10: would a session in any project find and trust the right rule fast? Name the three changes that would raise it most.

## Settled list
- 06/12 · stop rule · 18/20, max 4 rounds · Syafiq's answer · decided by Syafiq · revisit at plateau.
- 06/12 · scope · full score loop on the companion check · Syafiq chose "Full score loop" over one headless check · decided by Syafiq · revisit never.

## Rounds {#rounds}

- Round 1 (06/12): fresh A 13/20, ceiling 6/10 · fresh B 14/20, ceiling 8/10. B kept as retained judge from round 2. Confirmed against source: autorentic 160 errors with ~54 false (bare-name index rows not counted, `references/` inside a companion folder resolved from the repo root, nested `app/CLAUDE.md` pointers ignored); read-summary headless run found `d993b994` but asked instead of opening it (criterion 8 = 0); condense-claude-md check sat in Traps, not Verification; no `--help`; CHANGELOG silent on unchecked forms. Built for round 2: locate() resolution order, nested CLAUDE.md roots (stop at another repo's .git), bare-name edges, malformed and dotted anchors, UTF-8 warning, `--help`, heading-anchor downgraded to a warning, condense § Verification step, structure.md pointer-by-owner rule, router-vs-anchor reconciled in split-decision-tree, read-summary `#past-session`.
- Round 2 (06/12): retained B 18/20 (was 14), ceiling 9/10 · fresh C 18/20, ceiling 8/10 · gap 0. Band met (stop rule 18, gap ≤3). Same-round code reviewer found three real bugs, fixed before release: a nested CLAUDE.md's bare name could rescue an orphan (now only `CLAUDE-*` names count from nested files), dotted anchors were accepted in pointers but rejected in targets (now legal on both sides), the `~/.claude` walk read 730 cached plugin CLAUDE.md copies (now `git ls-files` first). Fresh C's top pick built too: a bare `CLAUDE.md#x` from a companion resolves to the root, which surfaced 5 real broken anchors in autorentic. Shipped 1.536.0.
- Left after the band: criterion 8 scored 1 by both judges (the run compared beacon-mart's own files, not `~/.claude/CLAUDE.md`); the "compare against what the working directory owns" line was added after that run and is untested. Huddle and "tests pass" pointers could name child anchors (nit). No hook guarantees the writer runs the check (the user declined blocking hooks 19/11).
