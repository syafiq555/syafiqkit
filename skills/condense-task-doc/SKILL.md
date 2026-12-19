---
name: condense-task-doc
description: >
  Condense a task doc (current.md or decisions/*.md) into a shorter doc, cutting repeats, stale commit
  hashes and verification numbers. Use whenever a task doc grows long or repeats itself, even if they never
  say "condense". Phrases: "condense this", "shrink this doc", "trim the task doc". CLAUDE.md: condense-claude-md.
---

# Condense Task Doc

Fewest tokens for the same or better meaning, never fewer at the cost of meaning (📖 `../_shared/references/writing-style.md`). Maximum signal-to-noise: a cold-start agent should be able to read the doc in under 2 minutes and act correctly. A line earns its place only after checking that nothing load-bearing left with its bytes, never instead of that check.

**Every run is the full pass (the user, 19/12/2026: "every time i run that's what i expect").** A doc under its size budget still gets step 4's row-existence pass on every Gotchas, Decisions and Next Steps row, and the set's `decisions/` files; stopping at the one over-limit section, then offering the rest, is the failure. **Tell: your report says "nothing else needs it" and you read sections by size, not row by row.**

**This skill is the single source of truth for task-doc size and cut/keep policy**: thresholds, budgets a doc declares for itself, the split-into-`decisions/<theme>.md` decision, and every cut/keep rule. `claude-md-pruner` (legacy name; it prunes task docs too) delegates sizing verdicts here; its own lane is staleness checked against the live codebase, which this skill does not do. CLAUDE.md files use `condense-claude-md`.

## The Underlying Principle

Everything in this skill comes down to one test: **Is this fact derivable by a competent engineer reading the code, or would losing it cause a future session to act incorrectly?** 

Investigation narratives, evidence, and verification logs fail that test — git history already carries them. A counter-intuitive project-specific behavior, a silent-failure gotcha, or a non-obvious ordering constraint passes it. Hold this test through every decision rather than re-deriving its application per section.

## What Gets Cut vs. What Stays

The distinction is whether the material survives the underlying test. Apply the test to whole rows, sentences, and sections. The long form of each rule below, with its measured incident, is in 📖 `references/section-rules.md` § Worked incidents.

**Derivable facts (delete):** Investigation narratives, evidence of how something was found, verification logs, commit SHAs outside Last Session, duplicated facts living in multiple sections, historical metrics and stale lists, git-tracked state ("committed"/"pushed"), and sections that only exist as dated incident logs; git history holds all of these. Similarly, drop dated evidence from rows ("confirmed X=Y on prod" → "verified"). **This list is for task docs.** A reference companion another file points readers to *for* its incidents keeps them as content: condense the wording around them, and the no-emoji rule below covers task docs only, never a companion's existing markers. (📖 `references/section-rules.md` § Worked incidents)

**"Derivable from the code" is true of a fact, never of a sibling file.** A stories or acceptance-scenarios file records intent, which code confirms but does not derive, and where the two disagree the disagreement is the most valuable line in the set. Condense a spec sibling row by row. Any deletion justified by "lives in tests/code" names the survivor and checks it is there first. (📖 `references/section-rules.md` § Worked incidents)

**Inert explanation (delete):** Root cause narration beyond what a future session needs to *recognize* a recurrence.

**Reordering a list strands the citations that point into it.** A numbered list's `Step N` / `rule N` citations, and an unordered log cited by position ("row 8 above"), keep their wording while their target moves. Deleting a cross-reference as "dead" because its number stopped matching is the move that looks like tidying. Sweep for the citation pattern (`Step [0-9]`, `rule [0-9]+`, `row [0-9]`, `above`, `below`), never the old label, here and in sibling docs or skills, and re-check each hit's neighbour by content (📖 `references/section-rules.md` § Renumbered citations, § Unordered bullet logs). **Tell: you are deleting a cross-reference whose target number stopped matching, in a pass that changed the numbers.**

**Cutting a claim's evidence while keeping the claim leaves an assertion the doc cannot support.** Keep the figure, or cut the claim it supports, never the claim alone (📖 `references/section-rules.md` § Cut evidence, for why a bare claim gets cut next). **Tell: your diff removes a percentage, a count or a date from a row whose topic sentence still asserts a measurement.**

**No warning emoji in output.** Never write `⚠️` into a task doc. Lead the callout with the bolded claim itself; the "mechanism + measured incident + Tell:" shape carries the weight without it. Strip any `⚠️` already in the doc as part of a condense pass, without touching the surrounding prose.

**A rule guarding a step that can't be undone** (a production write, a send, a delete) keeps its full wording there; a pointer left after a move is a loss.

**Compressed (not deleted):** Long multi-sentence rows → fix description + one-line summary. Quick Start > 15 non-blank lines, or long lines that make it read as a second body → move each fact to the section that owns it and leave a pointer, dropping anything already restated in Bugs Fixed or Critical Gotchas; its heading keeps `{#quick-start}` and Next Steps keeps `{#next-steps}`, since readers jump to both. A moved fact keeps every path exactly as written: shortening `../delivery/decisions/x.md` to `decisions/x.md` on the way points at a file that isn't there, and `doc_contract.py` reports it. Last Session over one line → move what hasn't folded into a Decision, Gotcha or Next Steps row there, and keep one line of the current state (`doc_contract.py` warns past two lines).

**Preserved (essential facts):** Counter-intuitive project behaviors (e.g. "successful_syncs:1 = dispatch, NOT API success"), gotchas that look safe but fail silently (e.g. "combo `available_qty` is always 0 in DB, use getComboStock()"), non-obvious ordering constraints, and current-state facts needed to pick up work (e.g. "B14 deployed as cherry-pick, not feature branch SHA"). Do not preserve implementation detail obvious from the code. Decision blocks (`### D-…`) and sourced research are preserved whole: they may move to a sibling file, never be shortened in place. The cut/keep test above applies to narrative, not to the record of why something was chosen (📖 `references/section-rules.md` § MADR blocks: paraphrase invents detail, for a trim done near the byte target).

**A marked gap and a provenance tag are content, not staleness.** Leave alone a heading whose body is only `[TBD — no target recorded]` and inline `[SOURCED]`/`[INFERRED]`/`[TBD]` tags, both written by `setup-project-docs`. Deleting one erases the only record that the gap exists. Same reasoning as *Required sections* below (📖 `references/section-rules.md` § Marked gaps).

**Duplicated facts:** If a gotcha lives in Critical Gotchas AND Quick Start AND LLM-CONTEXT, keep it once and point to it from the others. Merging two open items into one keeps the higher priority marker of the two, because the lower one silently downgrades work someone ranked urgent. Before trusting any pointer, grep the target for the fact: a pointer to missing content is worse than duplication.

**A loaded `CLAUDE.md` counts as a copy.** A session already holds the project's `CLAUDE.md`, its local file and the user's global one, so a task doc (index or `decisions/`) repeating a rule, table or incident from them is read twice and goes stale in one place. Delete it, leaving at most a one-line pointer naming the moment, after grepping that file to confirm it says it; a detail `CLAUDE.md` lacks (a commit, a figure, a rejected option) stays in the doc.

**A merge or rewording keeps each claim's source and hedge.** Merging two items, rewording one, or changing the punctuation between them keeps whose figure or quote each was and every "likely", "not proven" or "untested": all the tokens survive while the claim moves (📖 `references/section-rules.md` § Worked incidents).

**Required sections:** Task Status, Bugs Fixed, Critical Gotchas, and Next Steps may lose every row and still keep their heading — use a pointer row (`| — | see decisions/<theme>.md |`) instead of deleting. A missing heading is invisible to later checks.

---

## Process

**Prerequisites:** Before starting, check ownership. This skill rewrites whole files in place. Judge by diff *content* (📖 `../_shared/references/diff-ownership.md`); a dirty doc is a baseline, not a measurement problem. A live peer can be known before bytes reach disk (📖 `../_shared/references/cross-session-messaging.md`). A mature doc was usually written by sessions long gone, so "another session committed this" describes git history, not a reason to defer.

**Read `../task-summary/references/templates.md`** for canonical section headings, table column names, and field order.

**Core facts first:**
- **Never invent content.** Only restructure what exists. Compress rather than rewrite if a fact is ambiguous.
- **Structural choices belong with the user.** Condensing the text needs no permission, but choosing between competing structures (split vs. condense, keep vs. delete a section) changes what the doc becomes. Surface competing options at the point the choice arises and let the caller decide which path the run takes.
- **Open actionables belong in the doc and don't count as bloat.** A Next Steps item still open stays, even at the cost of lines. An item marked ✅ or in past tense can move or merge. An item superseded by a decision (blocker resolved, platform moved, dependency deleted) is retired in place as `[x]` with the evidence that ended it, so a reader who remembers the blocker can see it is gone. Resolve the value first, as `read-summary` requires before honouring a blocker.
- **Preserve LLM-CONTEXT block.** Update it to match condensed content, keep all fields. The `Last updated` field states date + one-line summary of what changed — not environment status (that lives only in Quick Start).
- **Conserve content, not form.** A table's shape is a means. Collapse columns or a table into prose if it reads better. What must survive: any Cause cell carrying greppable specifics (exception class, exact expression, `See <Class>` pointer). Renaming columns you're keeping breaks positional checks and changes nothing a reader sees.

**Execution flow:**

1. **Read the full doc SET.** A doc a `.claude/syafiqkit.json` `taskDocs` pattern names is its own whole set (📖 `../_shared/references/task-doc-setting.md`): condense it in place, keeping its own sections. The Required sections, LLM-CONTEXT rules, step 2's split fork and step 8's `decisions/` split never apply to it; only step 8's size marks do. Otherwise the unit is the feature's documentation, not the path you were handed. `ls` the directory: a `decisions/` subdir is in scope and often bigger than the index — a split doc's `decisions/*.md` can be 2–3× the named file. Measure and report the SET's total, not just the index. The exception is a request that names one decisions file: that file is the whole scope, and the index and siblings stay untouched.

2. **Check bytes first to decide approach.** Line count lies (a MADR restructure grows lines while shrinking bytes). Run `git show HEAD:<path> | wc -c` vs `wc -c <path>` — valid only if the doc was CLEAN at session start. Dirty → capture `wc -c` before your first write, or use `git show :<path>` (staged). (📖 `../_shared/references/two-tier-condense.md`).
   - **Bytes flat or lower:** a restructure, not a size trim. Report both deltas, then still run step 4 and step 8's tightening.
   - **Bytes grew from new ADRs, >300 lines:** Split instead of condense. Index keeps Quick Start, cross-cutting operational tables, and routing. Theme detail moves to `decisions/*.md`. Before splitting, read 📖 `../task-summary/references/decision-splits.md`'s "Splitting a whole-doc MADR further".
   - **Already split, INDEX still oversized:** Work out how long each `## ` section is, leaving out fenced code (a `##` line inside a fence reads as a heading, so a doc of shell examples looks longer than it is), and start with the longest: one section usually drives the whole overage, and condensing the rest first wastes the pass. A self-contained section cited from outside the doc (a client question list with its answered tables) moves verbatim, with a one-line-per-item summary table left behind: 📖 `references/section-rules.md` § Already-split index with a long client question list.

     Route each row to its owning theme file (its own "see ADR-N" column usually names it). Rows belonging to no theme (env, fixtures) get a descriptively named sibling, not `bugs.md`/`misc.md`.
   - **A decisions file over ~40 KB, whatever the index's size:** condense or split it by topic, and re-aim every pointer to it by grepping every mention of the file's path (`grep -rn "<file>.md" tasks/ docs/`), not only `§ <moved heading>` pointers. A source capture is split, never cut, unless it is a verbatim copy or something reads it as one file; moved text goes word for word, headings and table rows counted before and after (📖 `references/section-rules.md` § Decisions file over 40 KB).
   - **Bytes grew from accumulated cruft:** Condense and continue.
   - **Non-task-doc living-doc (CLAUDE.local.md, a runbook: no MADR structure, no `decisions/*.md` sibling), still large after condensing:** apply `condense-claude-md`'s Lever #2 test: a routine choice stays inline, a symptom-indexed section a cited companion directory could hold is a split candidate, and the burden is on not splitting (📖 `references/section-rules.md` § Non-task-doc living docs). (an incident block once stayed inline beside its companion directory; 📖 `references/section-rules.md` § Worked incidents)

3. **Find what to delete:** Identify `## Investigation` or narrative-only sections (primary bloat sources). Scan for duplication across the whole set with `grep -rl` on 2–3 critical phrases — a per-file pass is blind to cross-file cases. Within a file: phrases in >2 sections, or Bugs Fixed rows whose bug ID also appears in Critical Gotchas. Across files: Bugs Fixed rows explained fully in the index *and* fully in their owning `decisions/*.md` — collapse the index side to a pointer.

4. **Row-existence pass:** For every row in Critical Gotchas and Key Technical Decisions, apply the keep-test ("would losing this cause incorrect action?") and **delete** (not shorten) rows that fail it. A doc with many rows usually loses some here. This is separate from sentence compression and must happen first. A pass that deletes none has probably skipped the test, and step 5's row arithmetic shows it.

   The test is indifferent to age, so a fact written minutes ago is weighed the same as one sitting for months. On rows this session added, deleting one means justifying why the reasoning for adding it no longer holds, rather than merely that it looks derivable — a heavier bar, but not a ban. A row redundant with something else in the same session is a fair cut; what the bar catches is erasing a fact somebody judged worth recording without explaining why.

5. **Execute and measure:** Most condensing is an `Edit` job (section rewrites, row deletions). Count BOTH lines and bytes before and after (`wc -lc`) for every file in the SET. Report per-file deltas plus the set total. Also report row count: gotcha/decision rows before, after, and how many were deliberately deleted. A pass skipping step 4 produces the same tidy byte delta as one that ran it, so row arithmetic is the signal; a set of deletions that doesn't reconcile against the byte delta indicates the row-existence pass got skipped. (📖 `../_shared/references/two-tier-condense.md` for write-mode choice and diff-baseline rules.)

6. **After all writes land, run the duplication check again** (`grep -rl` from step 3). Section-by-section editing can reintroduce the same fact across files. The per-file diff is blind by construction to that case; only a set-wide grep catches it. Confirm each file's last line is real content (`tail -c 40 <file>`): a full-file write can carry in the `<content>` wrapper that a `Read` result arrives in, as a literal trailing line.

7. **Account for where the bytes went, before reporting.** A pass that deleted content must name where it went or justify what was cut. A restructure moves text between files (index shrinks, `decisions/*.md` siblings grow or stay flat), so the set total should be roughly flat; a drop means bytes left without a destination. A pure condense (rows genuinely deleted by the keep-test) should name the facts judged non-essential and why. A split moves decision blocks to siblings (the set total holds flat or rises). A dedup collapse removes one copy of a duplicated fact, leaving the survivor unchanged — here the separation from real deletion is confirming the survivor still carries the fact.

   Where bytes leave a file without a destination and without justification for each cut, state that clearly rather than reporting tidy deltas and letting the caller notice the issue. The caller sees only what you report.

8. **Target: ≤300 lines for the index (`current.md`)**, measured without the Next Steps section: open actionables stay in the index and don't count against the budget. An index over about 40 KB is over budget too, whatever its line count: long lines hide size from a line count (a 43 KB index sat at 294 lines). The budget is the index's alone. A set of several files will normally total well over 300, and that's not an overage. Each `decisions/*.md` file is judged on its own: does it hold one topic, is it dense, does it repeat another file? A doc over the line mark by live backlog alone has passed; report it with the backlog size rather than cutting actionables to stay under the number. The 40 KB mark (40,960 bytes, `task-summary`'s `doc_contract.py`) counts the whole file, Next Steps included: a backlog that large moves its detail to `decisions/` and keeps one line per item. Being under budget doesn't mean skipping step 4. If a section is hard to read on a cold start (stacked parentheticals, paragraphs a reader has to reread), tighten it even under budget, since a tidy count disguises readability debt. Long lines (past about 120–150 bytes on average), paragraphs past about 500 characters and sections past about 4 KB are where this usually shows, not the test itself. Tightening never reaches a decision block (see Preserved).

   **A source capture is exempt from condensing for size, not from splitting** (📖 `references/section-rules.md` § Source captures). A verbatim copy (terms, a policy, a contract, a quotation, a signed spec the team maps against) is never edited and never split, at any size; it gets a generated outline. A hand-split one is reported, with what reads its parts, and converting it back to one file is asked first.

   **Before splitting a non-verbatim capture, grep the repo for its file name in scripts, builds and CI** (`grep -rln "<file>.md" --exclude-dir=node_modules --exclude-dir=vendor --exclude-dir=.git . | grep -v '\.md$'`) and read the owning doc for "one file" or "one commit per version". If anything reads it at that path, keep it whole and give readers the outline. A verbatim copy gets the outline whether or not anything reads it: `python3 -I ${CLAUDE_SKILL_DIR}/scripts/doc_outline.py <file>`, with `--check` (exits 1 once stale) and the repo wiring in 📖 `references/section-rules.md` § Source captures. Regenerate the outline, never edit it. **Tell: you are about to split a verbatim copy and have not grepped for what reads it.**
   - **Still >300 lines after condensing, excess is MADR blocks:** split Key Technical Decisions into `decisions/<theme>.md`, moving each `### D-` block byte-for-byte and never rewriting it (a paraphrase once gave half-length blocks a field the code never had; 📖 `references/section-rules.md` § Worked incidents). Prove the move: every `### D-` heading greps once in the set, and distinctive phrases from the rewrite grep in the source. Then run 📖 `../_shared/references/verifying-a-relocation.md`, its reader-task walk included, since a split breaks routes into the moved content, and report both the condensed delta and the split (📖 `references/section-rules.md` § MADR split).

---

## Section-by-Section Rules

📖 **`references/section-rules.md`** — per-section cut/keep rules (LLM-CONTEXT, Quick Start, Bugs Fixed, Critical Gotchas, Key Technical Decisions, Last Session, Next Steps, Investigation sections, Files, Task Status). Open the row for the section you are editing.
