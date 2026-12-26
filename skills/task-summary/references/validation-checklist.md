# Validation Checklist

Re-read the whole doc end-to-end. Staleness lives outside the diff (a sibling paragraph still naming a renamed thing), and with the file open for editing this is the cheapest moment to catch it. It gathers in the fields written once and read least (`Quick Start`, `Status:`, `Immediate next actions`, the opening prose) and, in a split doc set, in the `decisions/*.md` headers, since the index gets attention while siblings inherit drift. Sweep those fields, and in a split set the `decisions/*.md` headers. What you can verify gets fixed. Where the doc contradicts what you observed, check before flipping it, since a doc claim is as often right as it is stale, and an unverified "correction" discredits a source that was right.

## Fact Checks — Structure and Integrity

1. **LLM-CONTEXT.** Has Status, Domain, Related, Last updated, with today's date. Every section matches the template — correct table columns, correct field names, a table wherever the template specifies one.

2. **No accidental row loss.** Deliberate pruning is expected, and telling it from loss needs a baseline of table rows, warning markers and bytes taken ahead of the rewrite; one taken afterwards compares nothing. A restructured-only doc that drops more than roughly a tenth of its bytes lost content, since restructuring moves text rather than removing it. A doc set each shedding a third of its bytes is deletion wearing a rewrite's face.

3. **Derivable state.** Git state and environment status leak into Task Status and Last Session in ways section-by-section editing misses, so a write that touched them gets two doc-wide greps: `committed`/`uncommitted`/`pushed` (an MADR `**Status**: committed` lifecycle field stays, other hits go) and `deployed`/`staging`/`prod` (several sections collapse into Quick Start's state line).

4. **One session under `## Last Session`.** `grep -c '^## Last Session'` is 1 (a second means a rotation collided), and the dated blocks beneath it number one. A block appended above the previous one passes every other check here.

5. **Reader contract.** `python3 -I ../scripts/doc_contract.py tasks/<domain>` (path from this folder) prints 0 errors and no warning for the docs you wrote: Quick Start at most 15 non-blank lines and about 4 KB, `{#quick-start}` and `{#next-steps}` on those headings, a `Domain: ...; not here:` line whose targets exist, and one index row per folder. Readers stop at these two sections, so a long Quick Start costs every reader and an unanchored one cannot be jumped to.

6. **No wrapper artifacts.** `tail -c 40 <file>` shows real content as the last line (a `</content>` tag from a Read result is an artifact).

## Judgment Checks — Logical Completeness

- **Cross-section duplication.** Section-by-section reading misses duplicates, so 2–3 critical phrases are grepped doc-wide after all edits land. A phrase in more than two sections, or the same fact across two bullets, collapses to one.
- **Rows that restate or trip.** A doc can pass structure while its rows restate each other or read as trip-wire lists: a numbered pair of bans and orders becomes one reason-bearing sentence.
- **Back-references reconciled (SKILL.md "After Writing").** No roadmap/index/`Related:` doc still mirrors an outdated status for the feature you updated.
- **MADR compliance.** Every row in `## Key Technical Decisions` is either an MADR block or legitimately escaped it (no real alternative existed). A whole-doc MADR past 300 lines splits into index + `decisions/<theme>.md` (📖 `decision-splits.md` § Splitting a whole-doc MADR further, for how lines are counted and when to ask first).
- **Doc-stated counts.** If the doc names a count ("N decisions", "5 critical gotchas"), the command that produces it is what to re-derive it with, since a hand adjustment drifts silently on every increment, even in a doc that carries the command beside the count.
