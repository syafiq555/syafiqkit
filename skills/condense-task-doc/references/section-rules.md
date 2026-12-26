# Section-by-Section Condensation Rules

Per-section lookup for `condense-task-doc`, not a start-to-finish read; the cut/keep policy and Process live in SKILL.md.

| Section | Rule |
|---------|------|
| `<!--LLM-CONTEXT-->` | Its Gotchas block holds 1-line teasers, since the full explanations live in Critical Gotchas. |
| `## Quick Start {#quick-start}` | Answers next action, commands, state, 1-3 gotchas and success criteria in ≤15 non-blank lines, whatever they weigh, pointing to other sections for detail. Past that, or with lines so long it reads as a second body, each fact belongs in its owning section behind a pointer, and what Bugs Fixed or Critical Gotchas already says goes. Every update rewrites it; in a contested doc the rewrite covers your own lines, leaving a peer's intact (`../../_shared/references/contested-doc-sections.md`). |
| `## Bugs Fixed` | One row per bug. Where Critical Gotchas already covers the same bug ID or topic, the row is `Symptom | → See Critical Gotchas (section, ID)`. Otherwise it holds root cause in 1-2 sentences, fix in 1 sentence and date, with no verification output and no commit SHA beyond the deploy SHA in the fix cell that tells cherry-picks apart. Two different bugs stay two rows, even in one subsystem, unless symptom AND fix are both identical; the explanation is what collapses. |
| `## Critical Gotchas` | A row that passes the keep-test stays, its cells sized by task-summary's row rule: about three sentences for a Gotcha, past that its own subsection (`../../task-summary/references/templates.md` § Sentence Style). |
| `## Key Technical Decisions` | A simple table-row decision stays one row, WHY in ≤1 sentence. MADR-style blocks (Problem/Decision/Rejected/Consequences/Status) stay blocks during condensation, since a table row loses the "why we rejected X" record. A block shrinks in this order: Consequences (the one fact not already elsewhere, or nothing if it is a cross-reference) → Problem (1 sentence) → Decision's implementation bullets (file/symbol names only) → Rejected stays as written (shortest field, structurally irreplaceable). Every step keeps the reasons, rejected options, quotes, figures, dates and names. Demotion to a table row comes from `templates.md`'s demotion rule (settled + unrevisited), outside generic condensing. |
| `## Last Session` | One line of current state for one session, overwritten in place (`doc_contract.py` warns past two). In a contested doc the section stays as it is, since it may be a peer's (`../../_shared/references/contested-doc-sections.md`). A cut bullet's still-load-bearing fact goes into its typed section first (a Decision, Gotcha or Next Steps row). **Count the dated blocks under the heading as well as the newest one's bullets**: sessions append a block above the last, silently making a changelog. With more than one, each block's load-bearing facts move to their typed sections and the rest goes, subject to the contested rule. "Covered elsewhere" holds once each fact's distinctive phrase greps in the section said to hold it. Measured 2026-10-01: five blocks were deleted on that claim, and four non-derivable gotchas they held were in no other doc. |
| `## Next Steps` | Completed items go and each remaining one is just the action. A flat or date-grouped list is regrouped by KIND of work on sight (`../../task-summary/references/templates.md` "Next Steps"). Removing done items is the whole shrink: open items stay listed in the index, outside the line budget (SKILL.md step 8, which also covers a backlog past the 40 KB mark). |
| `## Investigation <date>` sections | A finished condense has none: fold the content into Bugs Fixed rows and delete the section. |
| `## Files` | A living map: ~10-15 key files, **bare filenames in one list per repo/layer**. Grouping by feature, ADR or bug number, or annotating what each file does, turns it into a changelog wearing a Files header, and the file→decision mapping already lives in the ADR file and Bugs Fixed. |
| `## Task Status` | A table whose every status duplicates a Bugs Fixed row or an ADR routing-table entry ("see Bugs Fixed", "see ADR-19") has failed the keep-test, so it becomes a short paragraph: what's merged-live vs branch-pending, plus any deploy blockers. A row keeps its own line only when it states a fact found NOWHERE else (a specific verification gap, a blocking dependency). |

## Inbound links after a split

A sweep for `§ <moved heading>` pointers misses links citing moved content as "rows 55 to 60 table", "Q66 in <file>" or "later ones in <file>", which still resolve to the router while the fact sits elsewhere (📖 `../../task-summary/references/decision-splits.md` § When a single `decisions/<theme>.md` itself outgrows budget). So the sweep's finish line is every mention of the split file's path judged against what moved. (2026-11-12: a heading-only sweep missed five of eleven.)

## Decisions file over 40 KB

Judge each file alone: condense what is superseded or repeated, split the rest by topic into sibling `decisions/*.md` files routed from `current.md`, or both. A source capture follows SKILL.md step 8 instead. Moved text goes word for word, so count headings and table rows before and after to see that it all arrived. Pointers still aim at the old file until re-aimed, so grep every mention of its path (`grep -rn "<file>.md" tasks/ docs/`; see Inbound links after a split above).

## Non-task-doc living docs

For a CLAUDE.local.md, a runbook or any target with no MADR structure and no `decisions/*.md` sibling, still large after condensing relative to "loads every session": the MADR split doesn't apply, but the file can still split along a companion axis, by `condense-claude-md`'s Lever #2 test (📖 `../../condense-claude-md/references/split-decision-tree.md`, which generalizes beyond CLAUDE.md). A **routine choice** stays inline. A **symptom-indexed** section (a gotcha table, a debug recipe, infra internals consulted only during an incident) that a companion directory the file already cites could hold is a split candidate. The burden is on not splitting, so a symptom-indexed section that stays resident comes with the reason.

## MADR split

For SKILL.md step 8's split of Key Technical Decisions into `decisions/<theme>.md` (📖 `../../task-summary/references/templates.md#theme-file` for each theme file's shape): a split MOVES a `### D-` block, its text byte-for-byte, because retyping it is a rewrite (a script keyed on the `### D-<slug>` heading through the next `###`/`##` heading is the safe instrument). A sourced research section moves the same way. The move is proven when every `### D-` heading greps once in the set and distinctive phrases from the new files grep in the source. A split also breaks routes into the moved content, so finish with 📖 `../../_shared/references/verifying-a-relocation.md`, its reader-task walk included (§ Every pointer resolves and no reader's question reaches the rule).

## Worked incidents (moved from SKILL.md)

The incidents and reasoning behind SKILL.md's rules; read when a rule is in doubt.

### Derivable facts: companions and the 2026-09-25 flake rate

Measured 2026-09-25: condense passes on global-CLAUDE.md companions deleted the "1 in 3" flake rate the hot file cites by name, and stripped `⚠️` from a reference file as a "skill requirement".

### Spec siblings and the file-grain filter

A whole file (`stories.md`, acceptance scenarios, business rules) judged derivable is the filter misfiring. Measured 2026-09-04: a pass replaced a 285-line stories file with a 16-line note saying the scenarios lived in the tests, naming two test targets that did not exist, while the removed file held a validation rule the code had never enforced: a correction to record, not redundancy.

### Renumbered citations

Measured 2026-09-15, reordering a hook payload so its most-failed rule led: one citation was deleted as dead (it named a live pairing between two rules), and a second, in a section the diff never touched, silently came to point at the wrong one. Grepping the retired number returns zero and reads as clearance; the live breakage is a number that still exists and now means something else.

### Unordered bullet logs

An append-only precedent or memory file cited by position has no stale label to search for, and a change in bullet length alone can move the target. Measured 2026-09-18 condensing a flat bullet list: a prose trim shortened an earlier bullet, and "same tradeoff as row 8 above" silently came to point at the frontmatter line instead of the case it meant, caught only by a later pass.

### Cut evidence

"This is the most-failed step" is load-bearing only because of the numbers under it; stripped, it is an appeal to authority that the next pass cuts too. A figure that lets a reader judge whether the rule still applies to them favours keeping both.

### Marked gaps

`setup-project-docs` writes these, most often in `PRD.md` or `ARCHITECTURE.md`, as deliberate reports: nobody has decided yet, or a claim was derived rather than transcribed. Deleting one hides the gap from the person who could close it in a sentence.

### Already-split index with a long client question list

A self-contained section cited from outside the doc (a client question list with its answered tables) moves verbatim to a `decisions/<theme>.md`, with a one-line-per-item summary table left behind. That table keeps whatever a reader uses to find an item from outside (a second numbering another party quotes back, an ID in a sent message), the working assumption each open item carries until answered, the conflict keeping it open, and "pending confirmation" on anything acted on before confirmation. Once a second numbering exists a bare "question N" is ambiguous, so say it is this doc's numbering.

Measured 2026-10-10: a 17-question summary dropped the numbering a sent message had used, read a still-unconfirmed item as settled, and lost each item's conflict; only a product review caught it. Rewording its cells to hit a byte target loses the evidence under each answer, and the index drops by the section's whole size instead of a few percent.

### Non-task-doc living docs and companion splits

Measured 2026-09-16: a condense pass on `CLAUDE.local.md` cut 291→282 lines, 83,875→68,120 bytes purely by sentence tightening, and both the condense and the following unhobble pass separately declined to extract a ~130-line Podman/nginx incident-response block into the `.claude-companions/local/references/` directory the file already pointed at three times, because this branch didn't exist to require it.

### MADR blocks: paraphrase invents detail

A block may be tightened sentence by sentence against its own text (the user's call, 26/12/2026), never rewritten from a summary, and each tightened block is read against the original. A pass that "condenses" a decision paraphrases it, and a paraphrase written from a summary invents the details the summary lacked: measured 2026-09-08, ten blocks came back at half length carrying a field the code never had and "deployed" on decisions two waves out, under a report saying no facts were lost. A sourced research section (statute citations, graded `[PRIMARY]`/`[CORROB]`/`[UNVERIFIED]` findings) stays verbatim. A condense pass once trimmed passages out of decision records that had to be put back (2026-10-10).

### Source captures

The capture rules are in SKILL.md step 8; this is the reasoning and the outline wiring.

A verbatim copy's wording is the deliverable, and it stays whole at any size because the next revision is regenerated over the one file and diffed (`doc-to-md`). Measured 2026-10-02: a condense pass told that every client figure must survive still cut a 265-line client-sources capture by 43 lines, dropping supplier names, line-level workbook errors and verbatim WhatsApp wording, and had to be reverted whole.

The outline script (step 8's command) writes `<file>-outline.md` beside the file: one row per section with its line range and size. It reads `#` and underlined headings and whole-line bold sections. `--check` exits 1 once the outline no longer matches.

The wiring is complete when:
- the outline is committed with each new version;
- a copy of the script lives in the repo (for example `scripts/doc_outline.py`) and whatever gate already runs on that file calls `--check` through it, since the plugin's own path is a versioned cache folder that gets pruned and that teammates may not have;
- `current.md` points at the outline and quotes the exact command with the repo path.

The gate's `--check` carries the same `--group`/`--label` flags as generation, since it rebuilds the outline from the flags it is given and reports a correct outline STALE without them. A copy converted from Word often has its sections as bold lines rather than `#` headings, which `--group` (each prefix that starts a top-level part) and `--label` (a sub-label prefix that is not a section) sort out, for example `--group "Stage 1:" --group "Stage 2:" --group "Appendix 1" --label "Included" --label "Screens"`. (14/11/2026: a 160 KB quotation copy read at a fixed path by two scripts was nearly split by an automatic size prompt.)

### Rewording a merged line drops its figure

Measured 03/12/2026: a merge rewrote "J&T; Ninja Van's bands from RM13" as "J&T and Ninja Van's bands". The RM13 figure is absent from the reworded line. Compare a merge or rewording with its source claim by claim (figure, quote, hedge) while the old wording still exists to compare against.
