# Merge Task Docs — Checklist & Reference

A memory jog for repeated runs. Read SKILL.md first, since the reasoning and the gates live there.

## Implementation Checklist

| Tempting move | What serves better, and why |
|---------|---------|
| Leaving a `# Merged into:` redirect stub | The source gone whole: Step 6 replaces discoverability |
| Merging on shared keywords | A shared subsystem (same tables, services, journey) is what makes docs need each other |
| Deleting a source before its back-refs are reconciled | Step 6 first, then Step 5's delete and re-scan |
| Fitting a flat merged doc under 300 lines by deleting real facts | Condensing or splitting keeps them (Step 4 item 7) |
| `rm -rf` after reading only a folder's `current.md` | The delete takes every sibling too, so each is listed and accounted for first (Step 3) |
| Keeping both docs' Last Session entries | One entry noting the merge; a contested source differs (Step 4 item 6) |
| Writing unconfirmed, or one "does this look right?" for scope, structure and naming | Up to three `AskUserQuestion` forks, each where it arises, so none is buried (Step 2) |
| Plain `mv` on a renamed folder | `git mv` keeps file history (renames only; a deleted source's content lives on in the target) |

## Rare Cleanup: Dead Redirect Stubs

A redirect stub from a prior merge (SKILL.md Step 1) holds no content to carry over, so what remains is its referrers and its folder. Repoint those references at its target. The folder's delete is as final as any other, so take it through Step 5's gates first (ownership check, every sibling file accounted for). The finish line is Step 5's final scan showing zero stale references to the stub's own path.

## Rare Branch: Structural Split

This is the shape for a structural split from Step 4 item 7, following `task-summary/references/decision-splits.md`. The index keeps Quick Start, doc-wide operational tables and the routing table, plus `Task Status`, `Bugs Fixed`, `Critical Gotchas` and `Next Steps` scoped to cross-cutting items. Its `Next Steps` carries one-line entries pointing to theme files, so readers don't open four files for status. Beside it sit 3–5 `decisions/<theme>.md` files, each self-contained with its own LLM-CONTEXT and a `Related:` pointer back to the index.

## Absence Gate Procedure

Step 7's absence gate compares section types: the headings of the merged doc against the headings of each source doc. Step 5 has taken the sources out of the tree, so their headings come from the committed version (`git show HEAD:<source path>`), or from the Step 3 copy for a source that had uncommitted edits.
