# Structural Splits: Subdir, Task Doc, Companion

Cold path for `condense-claude-md` Restructuring #6/#7. Reached only when a file is **over** its budget (`../../_shared/references/declared-budget.md`) and compression alone has not closed the gap. An under-budget file splits *in place*: `### ` subsections with `{#anchor}`s, every row inline, no new file.

> **Size budget: ~10KB, not the ~6KB prose-reference default (owner decision).** A reader reaching this file already holds an over-budget file, and a reader who must open a second file to find the lever they need is worse off than one reading a long table, so the whole decision tree stays in one file. Splitting this file was evaluated and **declined**; do not reopen either question. Measure against 10KB and report any real overage: a declared budget suppresses the decision, never the measurement.

## Choosing a lever

| Lever | Fires when | Result |
|-------|-----------|--------|
| In-place subsections | File under budget, section reads as a wall | `### ` headers, zero new files |
| #6 Subdir `CLAUDE.md` | Section is subdir-local (passes seam-test) | Auto-loads additively; parent keeps a `> 📖` pointer |
| Task doc | Section is feature-scoped, no subdir owns it | Routes via `../../update-claude-docs/references/structure.md` §6 |
| #7 Companion file | Cross-cutting: no subdir AND no feature owner | Manual pointer; does NOT auto-load |

Run these in order. A failed seam-test is the *trigger* for the next lever, not a dead end.

## #6: Split to a subdir CLAUDE.md

A subdir `CLAUDE.md` auto-loads additively on top of its parents, so a section can move down a level, leaving a one-line `> 📖` pointer. That is a real condensing lever, not just compression.

**Seam-test**: move a section only if its rules are both needed in that subdir and useless elsewhere. Grep the section's 3-5 core symbols against every plausible sibling directory (`grep -rl "<symbol>" <dir> | wc -l`), not just the one its name suggests: usage counts decide, and a section can fail the obvious guess yet pass against a directory nobody thought to check.

- Cross-cutting rules (token/money/table) stay at the layer level.
- Vertical-slice trees (`app/Domain/*`) usually pass; horizontal-layer trees (`components/`, `hooks/`) usually fail.
- `.claude/rules/*.md` `paths:`/`globs:` frontmatter is NOT a substitute: those always load in full. Only a real subdirectory `CLAUDE.md` scopes load-by-path.
- When you split, the parent's `> 📖` pointer carries the single highest-cost fact inline.

⚠️ **Run the seam-test yourself before offering any split.** Handing "subdir vs. companion" to the user as a menu choice, or waiting for pushback, presents both options and outsources work this skill exists to do: the grep is cheap and decisive. Ask only what the grep cannot decide (e.g. the frequency cutoff for what stays inline).

⚠️ **Verify every factual claim inside an option's label, description or preview before presenting it.** A named row's removability or a quoted byte saving is a measurement the user picks on. Check each named item (`which <tool>`, `ls <path>`, `grep -c <ref> <config>`) and quote only what survives. A tool still installed is a live guardrail, whatever its own "abandoned" note says.

## #7: Manually-referenced companion file(s)

The split for a section with no auto-loading target: the **global `~/.claude/CLAUDE.md`** (no subdirectory, so #6 is unavailable), or a **layer or project file** whose oversized section is genuinely cross-cutting. Move the lowest-frequency, most heterogeneous rows out, keep the highest-frequency rows inline, and replace the moved block with a `> 📖` pointer. Only rows a reader reaches by searching a symptom are eligible: a routine-choice rule stays inline at any frequency (see the warning below).

⚠️ **Some rows can't be evicted at any frequency, because a companion is reached by searching a symptom and they have none.** Low reference frequency is the right criterion for a lookup row (an exact error string, a command, an id), where the reader arrives already holding the failure. It misjudges a routine-choice rule (which tool to reach for, how to shape a command, what to check before a common action): that rule is consulted rarely because it is meant to be absorbed, and nobody consults a symptom index before doing something that has not broken yet. Evicting it gives a smaller file and a rule that never fires again. Ask what the reader is doing when they need the row: holding a failure (evict) or about to act (keep inline, however seldom referenced).

⚠️ **One heterogeneous block → multiple topic-scoped files, not one grab-bag file, even when a companion already exists for the layer.** A block spanning unrelated topics rebuilds the dense wall one file over. Cluster moved rows by topic first (grep each row's subject noun or class name, group the matches), then write one `.claude-companions/<shared|local>/CLAUDE-<narrow-topic>-gotchas.md` per cluster. A cluster with an existing home goes there, even mid-split: a domain subdir CLAUDE.md (per #6), or a companion already scoped to that same narrow topic. An existing companion is not automatically the home just because it covers the layer: check what it actually covers before appending. Appending to a broader companion "because one exists" is the same grab-bag mistake under an old filename. A reader should tell from the pointer index alone which single file answers their symptom; a dropping byte count is not the done signal.

**Location**: ask *which repo owns the content* before asking where in a repo it goes. "Nearest git-repo root" assumes one exists, and content describing something installed per MACHINE (a user-scope MCP server, a CLI on `PATH`, a shared credential store, anything reached from every checkout) belongs to none of them. Filed in the repo you sit in, it becomes a correct-looking file the sibling repo cannot reach; that repo's session then writes its own copy, and two files drift with nothing to reconcile them. **Tell: you can name a second repo whose sessions would need this file.** Such content goes beside the global `CLAUDE.md` instead (`~/.claude/references/` or `~/.claude/.claude-companions/`, matching whichever that file already cites), cited by absolute path from each repo's `CLAUDE.local.md`. Only content genuinely scoped to one project takes the ladder below.

For project-scoped content: one `.claude-companions/` folder at the nearest git-repo root, not a same-directory file (each repo of a multi-repo checkout gets its own, not the monorepo root). For the global `~/.claude/CLAUDE.md`, check whether `~/.claude` is a git repo (`git -C ~/.claude rev-parse --show-toplevel`) rather than assuming. When it is tracked (a dotfiles or settings repo is common), the companion goes **nested** at `~/.claude/.claude-companions/`, the only path that repo's remote backs up. The sibling `~/.claude-companions/` applies only when `~/.claude` is not a repo. Either way, `shared/` must not be gitignored where it lands. Two subfolders, split by trackability:

- `shared/`: tracked in git, for a companion supporting a checked-in file (project CLAUDE.md, subdir CLAUDE.md, task doc).
- `local/`: gitignored, for a companion supporting a local-only file (`CLAUDE.local.md`, `.env`-adjacent notes). Never commit these, whatever the parent's tracking state.
- First write to `.claude-companions/local/` in a repo: check `.gitignore` for it and add it if missing; do not assume a prior split did.

⚠️ **Moving content into `shared/` strips machine-specific paths, even if the source had them.** A tracked CLAUDE.md can carry a hardcoded `~/<user>/<checkout>/...` path that every teammate then receives. Grep the moved block for `~/`, `/Users/` or any absolute path and reword to a portable reference first.

### The pointer is the whole ballgame

A companion does NOT auto-load, so it helps ONLY if the pointer makes a reader open it. A bare "see `CLAUDE-<topic>.md`" is the silently unfollowed failure. Requirements:

- Name **concrete trigger symptoms or tools**, never a generic category label alone.
- Several sub-categories in the moved section → the pointer is a **per-category symptom index**: one line per category listing distinctive symptoms, so a reader matches their bug without opening the file. A single trigger phrase is insufficient. Once a split yields several companions, the index becomes its own file (📖 `split-decision-tree.md` Lever #2) and the parent points at it. Keep the symptom rows there, not duplicated in both places: the copy nobody edits goes stale.
- Tell the user explicitly that it does NOT auto-load, unlike a subdir CLAUDE.md.
- Existing cross-references to a moved anchor need no repointing if the parent's redirect line names that anchor: the reader lands on the parent and follows it in one hop. Repoint only when the anchor is not named in the index (renamed or merged during the move), and point the caller at the parent or its index, never at the leaf's anchor (`split-decision-tree.md` Lever #2): `grep -rn "<oldfile>.md#<subanchor>"` across `tasks/**` and sibling CLAUDE.md.
- Hand the user the maintenance rule: a later companion row also adds its symptom to the matching index row (the index file where one exists, otherwise the parent's pointer bullet). A new companion is unreachable until something cites it, and writing it announces nothing.

Once the split has landed, read 📖 `../../_shared/references/verifying-a-relocation.md` and run every check it lists. A split moves its own defects outside the files it wrote: links whose `../` depth no longer resolves now that both halves changed level; a documented glob or `grep` keyed to the old filenames, which keeps returning matches after it stops covering and so reads as working while finding a fraction; a destination file nothing cites, which no before/after comparison surfaces, since the route was never created rather than broken; and a pointer that resolves but is worded for a different moment, which only a walk of real reader tasks finds.
