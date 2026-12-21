# Merge Task Docs — Checklist & Reference

Quick reference for repeated runs. Read SKILL.md first.

## Implementation Checklist

| Tempting move | Do this instead |
|---------|---------|
| Leave a `# Merged into:` redirect stub | Delete the source; Step 6 replaces discoverability |
| Decide to merge based on shared keywords | Merge on shared subsystem (same tables, services, journey) |
| Delete source before reconciling back-refs | Reconcile to the new path first; Step 6's referrer check gates the delete, Step 5's post-delete scan confirms it |
| Force a flat merged doc past 300 lines by deleting real facts | Condense first; if sources are dense, not bloated, split into index + `decisions/<theme>.md` (Step 4 item 7) |
| `rm -rf` a source folder after reading only its `current.md` | `ls` the folder; carry forward or absorb every sibling file (SQL, stories, screenshots), or verify it can be deleted cleanly |
| Preserve both docs' Last Session entries | One merged Last Session noting the merge, unless a source is contested (Step 4 item 6) |
| Merge without confirmation, or bundle scope/structure/naming into one "does this look right?" | Three separate `AskUserQuestion` forks at the point each arises (Step 2) |
| Plain `mv` a renamed folder | `git mv` (preserves file history) for renames only; a deleted source has no history to keep, its content lives on in the target |

## Rare Cleanup: Dead Redirect Stubs

Prior-merge redirect stubs found at Step 1 (a body of `# Merged into: <path>` or a one-line `content now lives at X` table) are cleanup, not merge candidates:

1. Repoint any reference to the stub at its target (nothing valid points at a redirect, so no content to carry over)
2. Delete the stub folder after Step 5's gates (ownership check, every sibling file accounted for)
3. Run the final scan for zero stale references to the stub's own path

## Rare Branch: Structural Split

Open this when Step 4 item 7 says the line sum + 10% padding clears 300, or the bytes clear ~15KB, and the sources are dense rather than bloated. Follow the `task-summary/references/decision-splits.md` pattern: the index keeps Quick Start, doc-wide operational tables and the routing table, plus `Task Status`, `Bugs Fixed`, `Critical Gotchas` and `Next Steps` scoped to cross-cutting items. `Next Steps` carries one-line entries pointing to theme files, so readers don't open four files for status. Add 3–5 `decisions/<theme>.md` files, each self-contained with its own LLM-CONTEXT and a `Related:` pointer back to the index.

## Absence Gate Procedure

Open this at Step 7's absence gate. Extract section headings from the merged doc, then from each source doc, and compare the two lists by section type.
