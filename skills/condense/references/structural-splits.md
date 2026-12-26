# Structural Splits: Subdir, Task Doc, Companion

Structural splits for a `CLAUDE.md` or companion, reached only when a file is **over** its budget (`../../_shared/references/declared-budget.md`) and compression alone has not closed the gap. An under-budget file splits *in place*: `### ` subsections with `{#anchor}`s, every row inline, no new file (layer-named files and sections with no shared reader split anyway: `claude-md.md` `#split-decision`).

> **Size budget: ~10KB, not the ~6KB prose-reference default (owner decision).** A reader reaching this file already holds an over-budget file, and a reader who must open a second file to find the lever they need is worse off than one reading a long table, so the whole decision tree stays in one file. Splitting this file was evaluated and **declined**; both questions stay settled. The measurement still runs against 10KB, with any real overage reported: a declared budget suppresses the decision, not the measurement.

## Choosing a lever

| Lever | Fires when | Result |
|-------|-----------|--------|
| In-place subsections | File under budget, section reads as a wall | `### ` headers, zero new files |
| #6 Subdir `CLAUDE.md` | Section is subdir-local (passes seam-test) | Auto-loads additively; parent keeps a `> 📖` pointer |
| Task doc | Section is feature-scoped, no subdir owns it | Routes via `../../update-claude-docs/references/structure.md` §6 |
| #7 Companion file | Cross-cutting: no subdir AND no feature owner | Manual pointer; does NOT auto-load |
| Prose-vs-value (`prose-vs-value-split.md`) | A frequent row mixes judgement with a literal value | Judgement stays inline, value moves to a companion |

Work down them in order, since a failed seam-test is the *trigger* for the next lever, not a dead end.

## #6: Split to a subdir CLAUDE.md

A subdir `CLAUDE.md` auto-loads additively on top of its parents, so a section can move down a level, leaving a one-line `> 📖` pointer.

**Seam-test**: a section moves when its rules are both needed in that subdir and useless elsewhere. Grep its 3-5 core symbols against every plausible sibling directory (`grep -rl "<symbol>" <dir> | wc -l`), beyond the one its name suggests: usage counts decide, and a section can fail the obvious guess yet pass against a directory nobody thought to check.

- Cross-cutting rules (token/money/table) stay at the layer level.
- Vertical-slice trees (`app/Domain/*`) usually pass; horizontal-layer trees (`components/`, `hooks/`) usually fail.
- `.claude/rules/*.md` `paths:`/`globs:` frontmatter is no substitute: those always load in full, and a real subdirectory `CLAUDE.md` is what scopes load-by-path.
- When you split, the parent's `> 📖` pointer carries the single highest-cost fact inline.

⚠️ **Run the seam-test ahead of offering any split,** since the grep is cheap and decisive, and a "subdir vs. companion" menu or waiting for pushback outsources this skill's own work. Ask only what the grep cannot decide (e.g. the frequency cutoff for what stays inline).

⚠️ **The user picks on the facts in an option's label, description or preview** (a row's removability, a byte saving), so quote what a check bears out (`which <tool>`, `ls <path>`, `grep -c <ref> <config>`). A tool still installed is a live guardrail, whatever its own "abandoned" note says.

## #7: Manually-referenced companion file(s)

The split for a section with no auto-loading target: the **global `~/.claude/CLAUDE.md`** (no subdirectory, so #6 is unavailable), or a **layer or project file** whose oversized section is genuinely cross-cutting. The lowest-frequency, most heterogeneous rows move out, the highest-frequency rows stay inline, and a `> 📖` pointer takes the moved block's place.

⚠️ **Some rows can't be evicted at any frequency, because a companion is reached by searching a symptom and they have none.** Low reference frequency rightly evicts a lookup row (an exact error string, a command, an id), where the reader arrives holding the failure. It misjudges a routine-choice rule (which tool to reach for, how to shape a command, what to check before a common action): that is consulted rarely because it is meant to be absorbed, and nobody searches a symptom index before something has broken, so an evicted one never fires again. The telling question is what the reader is doing when they need the row: holding a failure (evict) or about to act (keep inline, however seldom referenced).

⚠️ **One heterogeneous block → multiple topic-scoped files, not one grab-bag file, even when a companion already exists for the layer.** A mixed block rebuilds the dense wall one file over, so the moved rows are clustered by topic first (grep each row's subject noun or class name, group the matches), with one `.claude-companions/<shared|local>/CLAUDE-<narrow-topic>-gotchas.md` per cluster. A cluster with an existing home goes there, even mid-split: a domain subdir CLAUDE.md (per #6), or a companion already scoped to that same narrow topic. Check an existing companion's coverage before appending: a broader, layer-wide one is the same grab-bag under an old filename. Done means a reader can tell from the pointer index alone which single file answers their symptom, not that bytes dropped.

**Location**: the first question is *which repo owns the content*, ahead of where in a repo it goes. "Nearest git-repo root" assumes one exists, and content describing something installed per MACHINE (a user-scope MCP server, a CLI on `PATH`, a shared credential store, anything reached from every checkout) belongs to none of them. Filed in the repo you sit in, a sibling repo cannot reach it, writes its own copy, and the two drift unreconciled. A second repo whose sessions would need the file marks this case. Such content goes beside the global `CLAUDE.md` instead (`~/.claude/references/` or `~/.claude/.claude-companions/`, matching whichever that file already cites), cited by absolute path from each repo's `CLAUDE.local.md`. The ladder below is for content genuinely scoped to one project.

For project-scoped content: one `.claude-companions/` folder at the nearest git-repo root, not a same-directory file (each repo of a multi-repo checkout gets its own, not the monorepo root). For the global `~/.claude/CLAUDE.md`, check whether `~/.claude` is a git repo (`git -C ~/.claude rev-parse --show-toplevel`) rather than assuming. When it is tracked (a dotfiles or settings repo is common), the companion goes **nested** at `~/.claude/.claude-companions/`, the one path that repo's remote backs up; the sibling `~/.claude-companions/` is for a `~/.claude` that is not a repo. Either way, `shared/` stays un-ignored by git where it lands. Two subfolders, split by trackability:

- `shared/`: tracked in git, for a companion supporting a checked-in file (project CLAUDE.md, subdir CLAUDE.md, task doc); its discovery depends on parent pointers.
- `local/`: gitignored, for a companion supporting a local-only file (`CLAUDE.local.md`, `.env`-adjacent notes). Publishing private content cannot be undone, so never commit these, whatever the parent's tracking state.
- On a repo's first write to `.claude-companions/local/`, make sure `.gitignore` covers it, since a prior split may not have added the entry.

⚠️ **Content moving into `shared/` sheds its machine-specific paths, even ones the source had,** because a tracked CLAUDE.md with a hardcoded `~/<user>/<checkout>/...` path hands it to every teammate. Grep the block for `~/`, `/Users/` or any absolute path and make each portable before the move.

### The pointer is the whole ballgame

A companion does not auto-load, and a bare "see `CLAUDE-<topic>.md`" goes silently unfollowed. A pointer that gets opened has these:

- **Concrete trigger symptoms or tools**, since a generic category label alone leaves it unfollowed. Path format and validity: `split-decision-tree.md` § Reference.
- Several sub-categories in the moved section → the pointer is a **per-category symptom index**: one line per category listing distinctive symptoms, so a reader matches their bug without opening the file. A single trigger phrase is insufficient. Once a split yields several companions, the index becomes its own file (📖 `split-decision-tree.md` Lever #2) and the parent points at it. The symptom rows live in that one place, since a second copy nobody edits goes stale.
- The user hears, explicitly, that it does not auto-load, unlike a subdir CLAUDE.md.
- Existing cross-references to a moved anchor need no repointing if the parent's redirect line names that anchor: the reader lands on the parent and follows it in one hop. One whose anchor the index does not name (renamed or merged during the move) is repointed at the parent or its index rather than the leaf's anchor (`split-decision-tree.md` Lever #2), found by `grep -rn "<oldfile>.md#<subanchor>"` across `tasks/**` and sibling CLAUDE.md.
- The user gets the maintenance rule too: a later companion row adds its symptom to the matching index row (the index file, else the parent's pointer bullet), since a new companion is unreachable until something cites it, and writing it announces nothing.

A landed split owes every check in 📖 `../../_shared/references/verifying-a-relocation.md`, as its defects land outside the files it wrote: broken `../` depth; a documented glob or `grep` keyed to old filenames that still returns matches while finding only a fraction; a destination file nothing cites, invisible to before/after comparison; and a pointer worded for a different moment, which only a walk of real reader tasks finds.
