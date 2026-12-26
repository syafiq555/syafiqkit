---
name: condense-task-doc
description: >
  Condense a task doc (current.md or decisions/*.md) into a shorter doc, cutting repeats, stale commit
  hashes and verification numbers. Use whenever a task doc grows long or repeats itself, even if they never
  say "condense". Phrases: "condense this", "shrink this doc", "trim the task doc". CLAUDE.md: condense-claude-md.
---

# Condense Task Doc

Fewest tokens that keep the same or better meaning (📖 `../_shared/references/writing-style.md`). The test of a condensed doc is a cold-start agent who reads it in under 2 minutes and acts correctly.

**Every run is the full pass (the user, 19/12/2026: "every time i run that's what i expect").** The finish line is that step 4's row-existence pass has reached every Gotchas, Decisions and Next Steps row, and the set's `decisions/` files, in a doc under its size budget too. Stopping at the over-limit section and offering the rest leaves rows unchecked; a report saying "nothing else needs it" is the sign sections were read by size, not row by row.

**This skill is the single source of truth for task-doc size and cut/keep policy**: thresholds, budgets a doc declares for itself, the split into `decisions/<theme>.md`, and every cut/keep rule. `claude-md-pruner` (it prunes task docs too) delegates sizing verdicts here and owns staleness checked against the live codebase, which falls outside this skill. CLAUDE.md files go to `condense-claude-md`.

## The Underlying Principle

One test: **is this fact derivable by a competent engineer reading the code, or would losing it cause a future session to act incorrectly?** Investigation narratives, evidence and verification logs are cut (git history carries them).

## What Gets Cut vs. What Stays

The test applies to whole rows, sentences and sections. The long form of these rules, with their measured incidents, is in 📖 `references/section-rules.md` § Worked incidents.

### Goes

**Derivable facts:** investigation narratives, how something was found, verification logs, commit SHAs outside Last Session (bar the deploy SHA a Bugs Fixed row keeps), one fact repeated across sections, historical metrics and stale lists, git-tracked state ("committed"/"pushed"), sections that are only dated incident logs, and implementation detail obvious from the code. Dated evidence inside a row shrinks to its verdict ("confirmed X=Y on prod" → "verified"). Root-cause narration earns its place only as far as a future session needs it to *recognize* a recurrence.

This list describes task docs. A reference companion that another file points readers to *for* its incidents holds them as content, so the wording around them tightens while the incidents and existing markers stay (📖 `references/section-rules.md` § Worked incidents).

**"Derivable from the code" describes a fact, and a sibling file is not one.** A stories or acceptance-scenarios file records intent, which code confirms but does not derive, and where the two disagree the disagreement is the most valuable line in the set. So condense a spec sibling row by row, and before a deletion justified by "lives in tests/code", name the survivor and find it there (📖 `references/section-rules.md` § Worked incidents).

**A loaded `CLAUDE.md` counts as a copy.** A session already holds the project's `CLAUDE.md`, its local file and the user's global one, so a task doc (index or `decisions/`) repeating a rule, table or incident from them costs two reads and goes stale in one place. Once a grep of that file confirms it says it, cut the repeat, leaving at most a one-line pointer naming the moment; a detail `CLAUDE.md` lacks (a commit, a figure, a rejected option) stays in the doc.

**Duplicates within the set:** a gotcha in Critical Gotchas, Quick Start and LLM-CONTEXT lives once, with the others pointing to it. Grep the target for the fact before trusting any pointer, since a pointer to missing content is worse than duplication.

**Warning emoji:** a task-doc callout leads with the bolded claim, so a `⚠️` already there comes out and the prose around it remains. Markers in a companion or other doc stay.

### Stays

**Essential facts:** counter-intuitive project behaviors (e.g. "successful_syncs:1 = dispatch, NOT API success"), gotchas that look safe but fail silently (e.g. "combo `available_qty` is always 0 in DB, use getComboStock()"), non-obvious ordering constraints, and current-state facts needed to pick up work (e.g. "B14 deployed as cherry-pick, not feature branch SHA").

**The rule guarding a step that can't be undone** (a production write, a send, a delete) keeps its full wording at that step (unenforced), since a pointer left after a move loses it.

**Decision blocks (`### D-…`) and sourced research** hold the only copy of why a choice was made and where a fact came from, so they sit outside the cut/keep test. A decision block's sentences may be tightened while the choice, the rejected options, the reasons, quotes, figures, dates and names stay as written; a sourced research section stays whole. Either one moves to a sibling file byte for byte, because a paraphrase invents detail (📖 `references/section-rules.md` § MADR blocks: paraphrase invents detail).

**A marked gap and a provenance tag are content, not staleness.** A heading whose body is only `[TBD — no target recorded]`, and an inline `[SOURCED]`/`[INFERRED]`/`[TBD]` tag, stay as written: deleting one erases the only record that the gap exists (📖 `references/section-rules.md` § Marked gaps).

**Required sections:** Task Status, Bugs Fixed, Critical Gotchas and Next Steps keep their heading even with every row gone, since a missing heading is invisible to later checks. A pointer row (`| — | see decisions/<theme>.md |`) stands in for the deleted rows.

### Survives a cut or a move

**Long multi-sentence rows** shrink to a fix description and a one-line summary rather than disappearing. An oversized Quick Start or Last Session hands its facts to the sections that own them (the row for each in 📖 `references/section-rules.md`). Readers jump to `{#quick-start}` and `{#next-steps}`, so those headings carry their anchors. A moved fact carries every path character for character: shortening `../delivery/decisions/x.md` to `decisions/x.md` on the way points at a file that isn't there, and `doc_contract.py` reports it.

**Each claim keeps its source, hedge and evidence.** A merge, a rewording or even a punctuation change can leave all the tokens in place while the claim moves, so whose figure or quote each was, and every "likely", "not proven" or "untested", travels with it. A figure or dated incident stays with its claim or both go, since a measurement asserted without its percentage, count, date or incident is unsupported (📖 `references/section-rules.md` § Worked incidents, § Cut evidence). Two open items merged into one take the higher priority marker, because the lower one silently downgrades work someone ranked urgent.

**Citations by number or position** are stranded when a list is reordered, and when bullet lengths change in an unordered log cited by position, so a plain prose trim there counts too: `Step N` / `rule N` and "row 8 above" keep their wording while their target moves. Sweep this doc and sibling docs or skills for the citation pattern (`Step [0-9]`, `rule [0-9]+`, `row [0-9]`, `above`, `below`), since the old label no longer matches, then check each hit's target by content and repoint it. A stale number is a reason to repoint the cross-reference and keep it (📖 `references/section-rules.md` § Renumbered citations, § Unordered bullet logs).

---

## Process

**Prerequisites:** this skill rewrites whole files in place, so settle who owns each file before the first write. Ownership shows in diff *content* (📖 `../_shared/references/diff-ownership.md`): a dirty doc is a baseline, and "another session committed this" is git history, which leaves the work open to you. A live peer can be known before bytes reach disk (📖 `../_shared/references/cross-session-messaging.md`).

Read `../task-summary/references/templates.md` for the canonical section headings, table column names and field order the condensed doc follows.

**What holds through every step:**
- **The pass works from what the doc already holds.** Where a fact is ambiguous, compressing keeps its meaning and rewriting risks changing it.
- **Condensing text and splitting an over-limit file need no permission**, since neither loses anything, so report the split afterwards. Deleting a section belongs with the user, so surface that choice and let the caller decide.
- **Open actionables are content.** An open Next Steps item stays, even at the cost of lines, while one marked ✅ or written in past tense can move or merge. One superseded by a decision (blocker resolved, platform moved, dependency deleted) is retired in place as `[x]` with the evidence that ended it, so a reader who remembers the blocker can see it is gone. Resolve the value first, as `read-summary` requires before honouring a blocker.
- **The LLM-CONTEXT block ends up matching the condensed content, with all its fields.** `Last updated` holds the date and a one-line summary of what changed; environment status lives in Quick Start alone.
- **Content is conserved; form is free.** Columns or a whole table may become prose where that reads better, and nothing was lost if the result still carries any Cause cell's greppable specifics (exception class, exact expression, `See <Class>` pointer). Columns that survive keep their names, since renaming breaks positional checks and changes nothing a reader sees.

**Execution flow:**

1. **Read the full doc SET.** The unit is the feature's documentation, wider than the path you were handed: `ls` the directory, because a `decisions/` subdir is in scope and a split doc's `decisions/*.md` can be 2–3× the named file. So measure and report the SET's total. Two cases narrow it:
   - A request naming one decisions file makes that file the whole scope, and the rest stays as it is.
   - A doc that a `.claude/syafiqkit.json` `taskDocs` pattern names is its own whole set (📖 `../_shared/references/task-doc-setting.md`), condensed in place with its own sections. Step 8's size marks reach it; the Required sections, the LLM-CONTEXT rules, step 2's split fork and step 8's `decisions/` split do not.

2. **Bytes decide the approach**, because line count lies (a MADR restructure grows lines while shrinking bytes). `git show HEAD:<path> | wc -c` against `wc -c <path>` is a valid comparison if the doc was CLEAN at session start; for a dirty one, capture `wc -c` before your first write, or use `git show :<path>` (staged) (📖 `../_shared/references/two-tier-condense.md`). Then match what you see:
   - **Bytes flat or lower:** this was a restructure rather than a size trim, so report both deltas. Step 4 and step 8's tightening still apply.
   - **Bytes grew from accumulated cruft:** condense.
   - **Bytes grew from new ADRs, >300 lines:** split instead of condensing, with Quick Start, cross-cutting operational tables and routing staying in the index and theme detail moving to `decisions/*.md` (📖 `../task-summary/references/decision-splits.md`, "Splitting a whole-doc MADR further", before the first move).
   - **Already split, INDEX still oversized:** one `## ` section usually drives the whole overage, so measure each and start with the longest. Leave fenced code out of the count: a `##` line inside a fence reads as a heading, and a doc of shell examples looks longer than it is. Each row goes to its owning theme file (its own "see ADR-N" column usually names it). Rows belonging to no theme (env, fixtures) get a sibling named for its content, which `bugs.md`/`misc.md` would not be. A self-contained section cited from outside the doc moves verbatim behind a summary table (📖 `references/section-rules.md` § Already-split index with a long client question list).
   - **A decisions file over ~40 KB, whatever the index's size:** condense it or split it by topic (📖 `references/section-rules.md` § Decisions file over 40 KB), with step 8's source-capture rules taking precedence. Moved text goes word for word (count headings and table rows before and after), then re-aim every mention of the old file's path.
   - **A non-task-doc living doc** (CLAUDE.local.md, a runbook: no MADR structure, no `decisions/*.md` sibling) still large after condensing gets the companion split test in 📖 `references/section-rules.md` § Non-task-doc living docs, where the burden is on not splitting.

3. **Find what to delete.** `## Investigation` and narrative-only sections are the primary bloat. Duplication crosses files, which a per-file pass cannot see, so `grep -rl` the whole set on 2–3 critical phrases. Within a file, look for phrases in >2 sections and Bugs Fixed rows whose bug ID also appears in Critical Gotchas. Across files, a Bugs Fixed row explained fully in the index *and* in its owning `decisions/*.md` collapses to a pointer on the index side.

4. **Row-existence pass**, ahead of and separate from sentence compression: each row in Critical Gotchas and Key Technical Decisions faces the keep-test ("would losing this cause incorrect action?"), and a row that fails is deleted whole. A doc with many rows usually loses some here, so a pass that deletes none has probably skipped the test. Age makes no difference, with one heavier bar: a row this session added goes once you can say why the reason for adding it no longer holds, which "looks derivable" does not show. A row redundant with another row, or with something else from the same session, is a fair cut.

5. **Execute and measure.** Most condensing is an `Edit` job (section rewrites, row deletions). Report lines and bytes before and after (`wc -lc`) for every file in the SET, per-file deltas and the set total, plus the gotcha/decision row counts: before, after and deliberately deleted. A pass that skipped step 4 shows the same tidy byte delta as one that ran it, so row counts that don't reconcile with the byte delta give it away (📖 `../_shared/references/two-tier-condense.md` for write-mode choice and diff baselines).

6. **Once all writes land, repeat step 3's set-wide `grep -rl`**, since section-by-section editing can reintroduce a fact across files and no per-file diff shows that. Check with `tail -c 40 <file>` that each file ends in real content, since a full-file write can carry in the `<content>` wrapper a `Read` result arrives in, as a literal trailing line.

7. **Account for where the bytes went**, since the caller sees only the report. A restructure or split moves text between files, so the set total should be roughly flat or rise; a drop means bytes left without a destination. For a pure condense, name the facts judged non-essential and why. A dedup collapse leaves a survivor, so open it to see it still carries the fact. Where bytes left with no destination or justification, say so, since tidy deltas would hide it.

8. **Target: ≤300 lines for the index (`current.md`), measured without Next Steps**, because open actionables stay in the index outside the budget. A doc over the line mark by live backlog alone has passed; report it with the backlog size.
   - **Long lines hide size from a line count** (a 43 KB index sat at 294 lines), so an index over about 40 KB is over budget too. That mark (40,960 bytes, `task-summary`'s `doc_contract.py`) counts the whole file, Next Steps included: a backlog that large moves its detail to `decisions/` and leaves one line per item.
   - **The budget is the index's alone.** A set of several files normally totals well over 300 without being over. A `decisions/*.md` file is judged on its own: does it hold one topic, is it dense, does it repeat another file?
   - **A section hard to read on a cold start** (stacked parentheticals, paragraphs a reader has to reread) is tightened even under budget. It shows in long lines (past about 120–150 bytes on average), paragraphs past about 500 characters and sections past about 4 KB. Decision blocks are tightened only as Stays describes.
   - **Still >300 lines after condensing, with the excess in MADR blocks:** Key Technical Decisions splits into `decisions/<theme>.md`, each `### D-` block moving byte-for-byte. The move is proven when every `### D-` heading greps once in the set and distinctive phrases from the new files grep in the source; a split also breaks routes into the moved content, so then run 📖 `../_shared/references/verifying-a-relocation.md`, its reader-task walk included (📖 `references/section-rules.md` § MADR split). Report both the condensed delta and the split.

   **A source capture is exempt from condensing for size, not from splitting** (📖 `references/section-rules.md` § Source captures, for the reasons and the outline wiring).
   - **A verbatim copy** (terms, a policy, a contract, a quotation, a signed spec the team maps against; often its header says so) is the wording itself, so an edit, a split or a dedupe changes the record the team maps against. It stays one untouched file at any size, with a generated outline. If you find one split by hand, report it with what reads its parts, and ask before converting it back to one file.
   - **A non-verbatim capture** (a `decisions/` file holding the only copy of external material whose original is gone: client PDFs, chat messages, meeting notes) gets deduped, with every figure, name and quoted line intact. Past ~40 KB it splits along the source's own sections, with `current.md` routing to the parts.
   - **A split breaks whatever reads that capture by path, while every heading count still matches.** So before splitting a non-verbatim one, search scripts, builds and CI for its file name (`grep -rln "<file>.md" --exclude-dir=node_modules --exclude-dir=vendor --exclude-dir=.git . | grep -v '\.md$'`) and the owning doc for "one file" or "one commit per version". A file read at that path stays whole, with the outline for readers.
   - **The outline** belongs to a verbatim copy whether or not anything reads it. A generator the owning doc already names for this file is the one to run; without one, `python3 -I ${CLAUDE_SKILL_DIR}/scripts/doc_outline.py <file>`. Since the outline is generated, regenerating fixes a stale one, and a later condense, merge or refresh pass regenerates it rather than editing it.

---

## Section-by-Section Rules

📖 **`references/section-rules.md`** — per-section cut/keep rules (LLM-CONTEXT, Quick Start, Bugs Fixed, Critical Gotchas, Key Technical Decisions, Last Session, Next Steps, Investigation sections, Files, Task Status). Open the row for the section you are editing.
