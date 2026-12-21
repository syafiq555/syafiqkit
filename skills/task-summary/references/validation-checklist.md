# Validation Checklist

Re-read the whole doc end-to-end. Does every section still say something true, complete, and stated exactly once?

A write's validation scope usually ends at the diff, and staleness lives outside it. Renaming a thing updates the doc about the rename, while a sibling paragraph naming the old thing is never in the diff. You hold the file open with edit intent, so this is the cheapest moment to catch it. Sweep the fields written once and read least (`Quick Start`, `Status:`, `Immediate next actions`, the opening prose), and in a split doc set read the `decisions/*.md` headers too, since the index gets attention while siblings inherit drift. Fix what you can verify. Where the doc contradicts what you observed, check before flipping: a doc claim is as often right as it is stale, and an unverified "correction" discredits a source that was right.

## Fact Checks — Structure and Integrity

1. **LLM-CONTEXT.** Has Status, Domain, Related, Last updated, with today's date. Every section matches the template — correct table columns, correct field names, a table wherever the template specifies one.

2. **No accidental row loss.** Deliberate pruning is expected. Count the table rows, the warning markers and the bytes before rewriting, so you have something to compare against afterwards — the comparison is worthless if you take it after the fact. A restructured-only doc that drops more than roughly a tenth of its bytes lost content, since restructuring moves text rather than removing it. A doc set each shedding a third of its bytes is deletion wearing a rewrite's face.

3. **Derivable state.** If your write touched git state or environment status, run these doc-wide greps: `committed`/`uncommitted`/`pushed` (delete any outside an MADR `**Status**: committed` lifecycle field) and `deployed`/`staging`/`prod` (collapse multiple sections into Quick Start's state line). Both leak into Task Status and Last Session in ways section-by-section editing misses.

4. **One session under `## Last Session`.** `grep -c '^## Last Session'` is 1 (a second means a rotation collided), and the dated blocks beneath it number one. Appending a block above the previous one satisfies every other check here — unique heading, accurate content, no duplicated facts — so this is the only step that sees a section turning into a changelog.

5. **Reader contract.** `python3 -I ../scripts/doc_contract.py tasks/<domain>` (path from this folder) prints 0 errors and no warning for the docs you wrote: Quick Start at most 15 non-blank lines and about 4 KB, `{#quick-start}` and `{#next-steps}` on those headings, a `Domain: ...; not here:` line whose targets exist, and one index row per folder. Readers stop at these two sections, so a long Quick Start costs every reader and an unanchored one cannot be jumped to.

6. **No wrapper artifacts.** Last line is real content (a `</content>` tag from a Read result is an artifact). Run `tail -c 40 <file>` to check.

## Judgment Checks — Logical Completeness

- **Cross-section duplication.** Grep the doc for 2–3 critical phrases. A phrase in more than two sections or the same fact across two bullets means collapsing to one. A doc-wide grep after all edits lands; section-by-section reading misses duplicates introduced within one section.
- **Back-references reconciled (SKILL.md "After Writing").** No roadmap/index/`Related:` doc still mirrors an outdated status for the feature you updated.
- **MADR compliance.** Every row in `## Key Technical Decisions` is either an MADR block or legitimately escaped it (no real alternative existed). If whole-doc MADR exceeds 300 lines, split into index + `decisions/<theme>.md`.
- **Doc-stated counts.** If the doc names a count ("N decisions", "5 critical gotchas"), re-derive it by running the command that produces it, in place of adjusting by hand. A doc carrying both the count and the command drifts silently on every increment.
