# Merging or Renaming a Task Doc

Cold-path for `task-summary`, for a `merge A into B` request or a doc-folder rename; the default create/update flow has no use for it.

**Redirect stubs are out: the source is deleted.** The user does not want the clutter of a `# Merged into:` stub, so a merged or renamed source is deleted outright and reconciled back-references are what keep the doc findable. Deletion is irreversible, so **0 stale references** is verified first and is the gate for finishing.

**Merging** (`merge A into B`) belongs to `syafiqkit:merge-task-docs`, which owns the whole workflow and its merge-specific rules.

**Renaming a doc folder** (better discoverability slug) is done when the folder, with any `instructions.md`/`stories.md` siblings, moved by `git mv` (after a plain `mv` the doc's past reads as a deletion plus an unrelated new file, and `git log` no longer finds the reasoning behind prior decisions), its `# Title` and LLM-CONTEXT `Domain` match the new slug, every back-reference below points at the new path, and no empty leftover dir lets `Glob tasks/**` surface a stale one.

**Back-reference reconciliation (both cases)** reaches well past `Related:`:
- `Related:` fields and inline `tasks/**/current.md` mentions in other task docs
- Domain `CLAUDE.md` `> 📖` pointers (e.g. `app/Domain/Invoice/CLAUDE.md`) — code docs cite task docs too
- Roadmap/hub rows that mirror the doc by name
- The domain index row (`tasks/<domain>/CLAUDE.md`), and the project root `CLAUDE.md` doc table, grepped by folder path (`tasks/<domain>/<feature>/`) as well as by `current.md` path
- Search output can truncate or corrupt long paths in the terminal, so matches written to a file and read back are the ones to trust

**Reorganizing** (a new axis for the whole doc set, e.g. platform folders to feature folders) is bigger than a rename or merge, because content has to be mapped, which neither covers.

The mapping comes first: which new doc owns each section of each source doc, written to a plan file ahead of the first `git mv`. A platform doc's content usually serves several features plus shared infra, so most sections need a per-row decision. What maps 1:1 moves with `git mv`; the rest becomes new docs on the Full Template (`templates.md` § Full Template).

A `decisions/<theme>.md` file fully absorbed into a new doc is an orphan that nothing points at, so nothing will flag it as stale, and it gets deleted. Deletion cannot be taken back, and it is safe for content that fully migrated and for nothing else: a file can hold 5 decisions where 3 moved and 2 belonged to no single new doc (shared storage or deploy mechanics, say, rather than the file's theme). So audit every decision in a file before deleting it, beyond those the plan accounted for, and give each unmapped MADR block a new home.

A decision moving into a fresh domain takes the next sequential ID there in place of its old number (`grep -rnE '^#{2,4} D[-0-9]' tasks/<domain>/<feature>/`; ID forms are in `templates.md`, "ADR IDs use slug form"). The back-reference sweep here is repo-wide: `tasks/**/*.md`, sibling task docs included, and the project's own `CLAUDE.md`/`CLAUDE.local.md`, which routinely hard-code a doc-routing sentence or a `📖` pointer into the old structure. Source folders are deleted once their `current.md` and `decisions/*.md` are all accounted for, since an empty directory resurfaces in the next `Glob tasks/**`.
