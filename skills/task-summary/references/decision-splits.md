# Decision-Log Splits

Shapes a task doc takes once it carries real decisions, and how it splits when one file stops holding them. Read when a `current.md` has grown past a few hundred lines with several ADRs, or when a merge would produce one.

📖 Templates: `templates.md` · Sizing policy and thresholds: `../../condense-task-doc/SKILL.md`

---

### Whole-doc MADR (decision-log) — the default once a doc has any real decisions

Once `## Key Technical Decisions` holds a real (non-escape-hatch) decision, it is a decision log: each architectural choice gets an ADR block, with gotchas and bugs folded into the Consequences of the block that owns them. No ask-gate is needed. A doc with zero real decisions (every choice hit the escape hatch) stays on flat Gotchas tables and Task Status.

Judge a whole-doc conversion by bytes ("no fact restated, no fact lost"), not by whether lines crossed 300; adding a block costs ~18-20 lines each, and a 13-decision/27-gotcha doc went 307→284 lines when the rewrite replaced its tables. A rewrite replaces the tables it folds in, while adding one block alongside them costs ~6-8 lines of overhead. Measured: a 13-decision/62-gotcha doc went 275→470 lines but 54.3KB→49.0KB (`wc -c`), since a 400-char table cell becomes short bullets. Report both deltas after a rewrite. A decision-heavy doc whose gotchas trace to specific decisions is a good candidate; a gotcha-heavy doc whose traps are environment or deploy noise with no owning ADR is not.

**Converting a whole doc**: keep Quick Start, give each ADR its own Consequences (route every gotcha/bug to its owning ADR; env-only traps go to one "Cross-Cutting Operational Notes" section), and reconcile back-refs — sibling docs citing old section names must be re-pointed to the ADR ids.

### Splitting a whole-doc MADR further: index + grouped decision files

A whole-doc MADR can outgrow one file (10+ ADRs, several hundred lines). Condensing removes words per fact; splitting handles too many correct facts for one cold-start read. Row-pruning has nothing to cut when every ADR earns its place, so the fix is structural.

Once a whole-doc MADR is still >300 lines after legitimate ADR growth (not restructure artifacts — see `condense-task-doc` Step 2), split into an index + `decisions/<theme>.md` files as part of the normal flow, on your own initiative. The one exception: if the doc's own Quick Start/Next Steps already deferred this exact split 2+ times as "disproportionate for this session's scope," treat that as a real scope signal and confirm with the user before proceeding — that history usually means several files need splitting at once, not the routine single-file case the default assumes.

**Structure**: keep `current.md` as a thin index — Quick Start, doc-wide operational tables, and a routing table grouping ADRs by theme, each row framed "read `decisions/<theme>.md` if you're asking: *[the question]*" rather than a bare title list. Move full ADR content into `decisions/<theme>.md`, 3-5 files typical (matches the "cluster don't fragment" convention). Each file is self-contained: own LLM-CONTEXT block, `Related:` pointing back to the index and sibling files.

"Operational tables stay in the index" holds only while they're small, because they're append-only — a bug/gotcha/ops table gains a row per session and loses none, so an index can end up mostly archive while every ADR sits correctly filed below it. Once those tables outgrow the ADR detail they front, route each row to the theme file that owns its mechanism (the entry's own "see ADR-N" column usually already names it), and leave a routing table plus the still-open items in the index. `## Next Steps` is exempt from that routing — open actionables stay in the index whatever its size (the Gap-Check grouping rule in `creating-and-updating.md`), so a large backlog is a legitimate reason for an index to sit over 300 lines rather than something to route away. Rows belonging to no theme (environment, fixtures, deploy mechanics) get their own sibling file named for what it holds; a generic `bugs.md`/`misc.md` catch-all, a filename that names a grab-bag, is a second index waiting to bloat the same way.

Group by theme (the question a reader is asking), not chronology or ADR number — an LLM cold-starting optimizes for fewest file-opens, favoring clustered related decisions over one-file-per-decision. If a decision doesn't cleanly fit an existing theme, check whether it belongs to one already present before creating a 4th file for one ADR.

Every split needs two follow-through checks, and nothing fails visibly if you skip them: **duplication**: grep the finished files for the 2-3 most load-bearing phrases; one surviving in both the index and its owning file beyond a one-line teaser means it was re-explained, not pointed to (the LLM-CONTEXT `Gotchas:` teaser is the usual place). **Stale pointers**: a split invalidates every pointer *into* the file, and nothing 404s, since the emptied file still resolves as a router. Run `grep -rn "<split-file>.md" tasks/`, repoint each hit at the leaf that owns the fact (`Gotchas:` teasers and `Next Steps` items first, since their contract is "one-line fact + the file with detail"), and label the emptied file a router in its own Sub-Files table and the parent index. If the split file was itself a leaf of another index, check that grandparent too: routers nest.

`ls` the parent directory before finalizing any split — task folders often hold sibling files predating it (design/plan docs, hand-off sheets, audit trails) that aren't decision records but still need a routing-table row or they become invisible dead weight once `current.md` stops being the one file anyone opens. Account for every remaining file: give it a row, or fold stale content into a theme file if it's been superseded.

### When a single `decisions/<theme>.md` itself outgrows budget

A theme file earns its size the same way a whole-doc MADR does — one epic/ADR per non-duplicated chunk, nothing left to prune. A row-existence pass over the doc set deletes real facts on a file like this, since it has nothing to cut; the fix is another structural split, not denser prose, which is what `condense-task-doc` does when handed this one file as its whole scope (its per-file rule for a decisions file over ~40 KB). Signal: the file is over ~40 KB or >500-600 lines (wide table rows hide the size from a line count). Size alone is enough; where some of it is superseded or repeated, condense that part first and split what remains. The exception is a verbatim copy that a script, build or version diff reads as one file at its path: size never justifies breaking that, so it stays whole with a generated outline (`../../condense-task-doc/SKILL.md`, the source-capture rule under step 8).

Split it into sibling files in the same `decisions/` folder (`decisions/<theme>.md` keeps the current core, `decisions/<theme>-<part>.md` takes each cluster), and give each a row in `current.md`'s routing table, so the index stays the one router a reader starts from and tools that list `decisions/*.md` (the task-doc browser) see every part. Group by natural chronological/thematic clusters (e.g. `epics-1-9`, `epics-10-19`), not one file per item. Watch for live rules inside a section labelled superseded: a split by heading strands them in the old-plan file, so move them to the current file. The same re-aiming duty from the first-level split applies — grep every mention of the theme file's path (`tasks/` and `docs/`), not just the `§ Heading` pointers, and read each hit against what moved: a pointer citing "rows 55 to 60 table" or "later ones in <file>" names no heading and still lands on the router while the fact sits in the new sibling. Repoint each hit at the file that now owns it.

### Multi-domain fan-out: no surviving parent index

The pattern in § Splitting a whole-doc MADR further assumes `current.md` survives as the router. A different shape: a whole-doc MADR whose ADRs cluster into genuinely separate *features* (not themes within one feature), each promoted to its own sibling folder (`tasks/<domain>/<feature-a>/current.md`, `tasks/<domain>/<feature-b>/current.md`, …), with no single file left to be the parent index. This happened splitting `tasks/plugin-maintenance/current.md` into `agent-architecture/`, `doc-condensation/` and `madr-structure/`. 
With no router left to hold the pointers, before deleting the source doc account for content that belonged to the whole domain:

- **Doc-wide operational tables** (a skills registry, a decisions index spanning all themes) fold into the sibling they are genuinely feature-scoped to, despite living in the shared doc; otherwise they are flagged to the user as domain-level content with no folder to land in. Never let them drop because no sibling "owns" them: fold or flag each one.
- Cross-link every sibling via `Related:` to its former siblings.
- Grep the deleted path (`grep -rn "<domain>/current.md" tasks/` and the plugin's own skill/CLAUDE.md files) and repoint each hit at the sibling that owns the fact. A missed pointer 404s silently here.
- Make the fold-or-flag call during the split itself, rather than leaving it to `/done`'s referential-integrity pass.

