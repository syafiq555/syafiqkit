# Creating and Updating Task Docs

A `Read` result wraps file content in `<content>` tags, and a rewrite that echoes it (directly or via a drafting agent) can carry the wrapper into `Write` as a trailing line, so a fresh or whole-doc write goes out with tool-output wrappers stripped.

## When Creating

Every LLM-CONTEXT block carries `Status`, `Domain`, `Related` and `Last updated`.

Reordering a field, or putting bullets where the template specifies a table, breaks its structure as much as renaming a column does.

## When Updating

A fact that changed gets edited into its existing row rather than added beside it; a finished work stream collapses to one summary row ("Phase 2 built + reviewed + committed ✅") rather than staying itemized. Summarize as you go, before every row ticks ✅.

Quick Start and Last Session are rewritten wholly rather than edited row by row. When §1's ownership guard fires (contested doc), the peer's lines and its Last Session blocks stay theirs: rewrite your own Quick Start lines, leave Last Session as it stands, and put your facts in typed sections. See `../../_shared/references/contested-doc-sections.md`.

On a normal (uncontested) update the overwrite can take live facts with it, so **facts are routed ahead of it**. Each one describes either the session (a thing that happened this turn) or the system (a behaviour that shipped, a state a reader needs, an action pending). System facts belong in their owning typed sections (Next Steps, architecture table, Gotchas), session narration is dropped, and then the rewrite happens. A lost fact surfaces sessions later, so a grep afterwards confirms each landed; one already covered elsewhere needs no new home.

### Last Session

Each dated block stacked above the last stays accurate, so nothing looks wrong as the section becomes a changelog. If dated blocks already exist, facts from older ones belong in a typed section or nowhere. Renaming the old block `## Previous Session` is the same failure, since it duplicates a heading the moment a prior session did the same. In an inherited stack, blocks a peer wrote are their record (📖 `../../_shared/references/contested-doc-sections.md` governs), so what collapses is your own block and theirs stay. A long stack that is entirely yours goes to `condense-task-doc`'s row-existence pass rather than a hand-rolled cut.

### Gap-Check and Structure-Check

The finish line is a doc whose `## ` headers cover the template's required set and whose sections carry the template's internal structure (table columns, field names, order), fixed in place.

The template decides which sections a doc has, so a heading that is missing, renamed or borrowed from another doc is drift. A reader's situation decides what a section must hold, so a split axis that fits the domain or gotcha columns that fit the reader are already right; reshape them when the current shape loses something, and leave them otherwise. That is where this differs from the CLAUDE.md skills (`../../_shared/references/adopt-vs-impose.md`): a task doc's gotcha tables are exempt from conversion, because their columns answer to what a reader holds, while its headings are not exempt.

`## Next Steps` is grouped by kind of work rather than by when items were found, and touching the doc is the moment to regroup an ungrouped or date-grouped list. Splitting a doc moves explanation and leaves the work where readers look for it, so in a SPLIT set every open actionable sits in the index's `## Next Steps` as one line (what to do + pointer to detail), not scattered across `decisions/*.md` files, which point back. A checklist meant to be ticked while doing something is the exception: it stays beside the procedure, and the index carries a single line pointing to it.

### Composing New Rows

New rows in Bugs Fixed and Critical Gotchas get composed already-condensed: paraphrase root cause and fix directly, rather than transcribing session detail (timestamps, assertion counts) and trimming after. A Critical Gotchas row instructs a reader rather than recording a decision, so it applies the mechanism-not-trip-wire rule.

### Maintenance

Three sections clog unless pruned. `## Bugs Fixed` past 10 rows keeps the last 5 and summarizes the rest; `## Files` stays a living map of ~15 key files (per-phase subsections collapse into it); `## Next Steps` holds `[ ]` open work and nothing finished, so a done item is deleted rather than checked off. A `## Completed (date)` section holds content other sections own, so merge it into them and drop the section.

## MADR Blocks — Edit-in-Place vs Append

`references/templates.md` defines when a Decision becomes an MADR block instead of a table row. Did the underlying decision change, or did the record get more accurate?

| Signal | Action |
|--------|--------|
| Record of an already-recorded decision got more accurate (status `planned`→`shipped`, Consequence changed, implementation evolved) | Edit the existing block's fields in place — same principle as Quick Start and all other sections. Update Status/date. |
| The decision itself changed — genuinely new, or a Rejected option got reconsidered | Append a new block with `Supersedes D-[id]` in its Status line (slug ID like `D-gateway-fee-cap`). Keep the old block as written: that D-[id] was later reversed is itself worth keeping. |
