# Decision-Log Splits

Shapes a task doc takes once it carries real decisions, and how it splits when one file stops holding them. Read when a `current.md` has grown past a few hundred lines with several ADRs, or when a merge would produce one.

📖 Templates: `templates.md` · Sizing policy and thresholds: `../../condense/references/task-doc.md`

---

### Whole-doc MADR (decision-log) — the default once a doc has any real decisions

Once `## Key Technical Decisions` holds a real (non-escape-hatch) decision, it is a decision log: each architectural choice gets an ADR block, with gotchas and bugs folded into the Consequences of the block that owns them. No ask-gate is needed. A doc with zero real decisions (every choice hit the escape hatch) stays on flat Gotchas tables and Task Status.

A whole-doc conversion is judged by bytes ("no fact restated, no fact lost") rather than by whether lines crossed 300; adding a block costs ~18-20 lines each, and a 13-decision/27-gotcha doc went 307→284 lines when the rewrite replaced its tables. A rewrite replaces the tables it folds in, while adding one block alongside them costs ~6-8 lines of overhead. Measured: a 13-decision/62-gotcha doc went 275→470 lines but 54.3KB→49.0KB (`wc -c`), since a 400-char table cell becomes short bullets. So the report on a rewrite gives both deltas. A decision-heavy doc whose gotchas trace to specific decisions is a good candidate; a gotcha-heavy doc whose traps are environment or deploy noise with no owning ADR is not.

**Converting a whole doc** ends with Quick Start and `## Key Technical Decisions` as the header, each ADR holding its own Consequences (every gotcha and bug under its owning ADR, env-only traps together in one "Cross-Cutting Operational Notes" section), and sibling docs that cited old section names pointing at the ADR ids.

### Splitting a whole-doc MADR further: index + grouped decision files

A whole-doc MADR can outgrow one file (10+ ADRs, several hundred lines). When every ADR earns its place, row-pruning has nothing to cut, so the fix is structural.

Once a whole-doc MADR is still >300 lines after legitimate ADR growth (not restructure artifacts — see `condense`'s `task-doc.md` Step 2), split into an index + `decisions/<theme>.md` files as part of the normal flow, on your own initiative. The one exception: if the doc's own Quick Start/Next Steps already deferred this exact split 2+ times as "disproportionate for this session's scope," treat that as a real scope signal and confirm with the user before proceeding — that history usually means several files need splitting at once, not the routine single-file case the default assumes.

**Structure**: `current.md` becomes a thin index of Quick Start, doc-wide operational tables, and a routing table grouping ADRs by theme, each row framed "read `decisions/<theme>.md` if you're asking: *[the question]*" since a bare title list doesn't route. Full ADR content lives in `decisions/<theme>.md`, 3-5 files typical (the "cluster don't fragment" convention), each self-contained with its own LLM-CONTEXT block and `Related:` pointing back to the index and sibling files.

Operational tables stay in the index while they're small. They are append-only, gaining a row per session and losing none, so an index can end up mostly archive while every ADR sits correctly filed below it. Once those tables outgrow the ADR detail they front, each row belongs in the theme file that owns its mechanism (the entry's own "see ADR-N" column usually names it), which leaves the index a routing table plus the still-open items. `## Next Steps` is exempt: open actionables stay in the index whatever its size (the Gap-Check grouping rule in `creating-and-updating.md`), so a large backlog can legitimately keep an index over 300 lines. Rows belonging to no theme (environment, fixtures, deploy mechanics) get a sibling file named for what it holds, since a `bugs.md`/`misc.md` catch-all, a filename that names a grab-bag, is a second index waiting to bloat the same way.

A cold-starting LLM wants the fewest file-opens, so files group by theme (the question a reader is asking) rather than chronology or ADR number, with related decisions clustered. A decision that fits no theme cleanly may belong to one already there, so rule that out before creating a 4th file for one ADR.

Nothing fails visibly when a split leaves copies or dead routes behind, so finishing one means checking for both. **Duplication**: of the 2-3 most load-bearing phrases, grepped in the finished files, one surviving in both the index and its owning file beyond a one-line teaser was re-explained rather than pointed to (the LLM-CONTEXT `Gotchas:` teaser is the usual place). **Stale pointers**: a split invalidates every pointer *into* the file, and nothing 404s, since the emptied file still resolves as a router. `grep -rn "<split-file>.md" tasks/` finds them; each hit goes to the leaf that owns the fact (`Gotchas:` teasers and `Next Steps` items first, since their contract is "one-line fact + the file with detail"), and the emptied file is labelled a router in its own Sub-Files table and the parent index. Routers nest, so a split file that was a leaf of another index brings that grandparent into the check.

Task folders often hold sibling files predating the split (design/plan docs, hand-off sheets, audit trails) that aren't decision records, and once `current.md` stops being the one file anyone opens they become invisible dead weight. An `ls` of the parent directory before finalizing shows them, and the split accounts for each: a routing-table row, or its content folded into a theme file where superseded.

### When a single `decisions/<theme>.md` itself outgrows budget

Where a theme file has nothing left to prune, a row-existence pass over the doc set deletes real facts; the fix is another structural split, not denser prose, which is what `condense` does when handed this one file as its whole scope (its per-file rule for a decisions file over ~40 KB). Signal: the file is over ~40 KB or >500-600 lines (wide table rows hide the size from a line count). Size alone is enough; superseded or repeated parts are condensed first and what remains is split. A verbatim copy that a script, build or version diff reads as one file at its path is the exception, because a split breaks that reader whatever the size, so it stays whole with a generated outline (`../../condense/references/task-doc.md`, the source-capture rule under step 8).

The parts are sibling files in the same `decisions/` folder (`decisions/<theme>.md` keeps the current core, `decisions/<theme>-<part>.md` takes each cluster), each with a row in `current.md`'s routing table, so the index stays the one router a reader starts from and tools that list `decisions/*.md` (the task-doc browser) see every part. Clusters follow natural chronological or thematic lines (e.g. `epics-1-9`, `epics-10-19`) rather than one file per item. A section labelled superseded can still hold live rules, which a split by heading strands in the old-plan file; they belong in the current one. Pointers need re-aiming as in the first-level split, and every mention of the theme file's path (`tasks/` and `docs/`) counts, not the `§ Heading` pointers alone: a pointer citing "rows 55 to 60 table" or "later ones in <file>" names no heading and still lands on the router while the fact sits in the new sibling. Each hit, read against what moved, goes to the file that now owns it.

### Multi-domain fan-out: no surviving parent index

A different shape from the index split above: the ADRs cluster into genuinely separate *features* (not themes within one feature), each promoted to its own sibling folder (`tasks/<domain>/<feature>/current.md`), leaving no parent index. This happened splitting `tasks/plugin-maintenance/current.md` into `agent-architecture/`, `doc-condensation/` and `madr-structure/`. 
Deleting the source doc cannot be undone for content that belonged to the whole domain and no one sibling, so that content is accounted for first. **Doc-wide operational tables** (a skills registry, a decisions index spanning all themes) each fold into the sibling they are genuinely feature-scoped to, or else are flagged to the user as domain-level content with no folder to land in; having no sibling "owner" is no reason for one to drop. That call is made during the split itself, not left to `/done`'s referential-integrity pass.

The split is finished when every sibling links its former siblings via `Related:`, and each hit for the deleted path (`grep -rn "<domain>/current.md" tasks/` and the plugin's own skill/CLAUDE.md files) points at the sibling that owns the fact, since a missed pointer 404s silently here.

