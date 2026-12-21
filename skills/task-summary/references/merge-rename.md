# Merging or Renaming a Task Doc

Cold-path for `task-summary` — read only when the user requests `merge A into B` or a doc-folder rename. The default create/update flow never touches this.

⚠️ **Redirect stubs are out: the source is deleted.** When a doc is merged into another or its folder is renamed, **delete the source outright**, in place of a `# Merged into:` stub. Stubs are clutter the user does not want; discoverability is preserved by reconciling every back-reference, which a breadcrumb file cannot replace. The gate is **0 stale references**, verified before you finish.

**Merging** (`merge A into B`): delegate to `syafiqkit:merge-task-docs` — it owns the full workflow (subsystem-boundary check, back-ref scan, canonical-path choice, validation). Run it there rather than reimplementing it here.

For merge-specific ❌/✅ rules (stub handling, reconcile-before-delete, `Related:` sweep scope, subsystem-vs-keyword, size budget), see `syafiqkit:merge-task-docs`'s Rules table, which is their single home.

**Renaming a doc folder** (better discoverability slug):

1. **`git mv`** the folder (and any `instructions.md`/`stories.md` siblings) — preserves history; a plain `mv`+add shows as delete+add.
2. **Update the doc's own `# Title` + LLM-CONTEXT `Domain`** to match the new slug.
3. **Reconcile all back-references** to the new path (see below).
4. **Remove empty leftover dirs** so `Glob tasks/**` doesn't surface stale paths.

Rename a folder with `git mv` rather than plain `mv`, which keeps the file's history attached — after a plain `mv` the doc's past reads as a deletion plus an unrelated new file, and the reasoning behind every prior decision becomes unfindable by `git log`.

**Back-reference reconciliation (both cases) — sweep these, not just `Related:`:**
- `Related:` fields and inline `tasks/**/current.md` mentions in other task docs
- Domain `CLAUDE.md` `> 📖` pointers (e.g. `app/Domain/Invoice/CLAUDE.md`) — code docs cite task docs too
- Roadmap/hub rows that mirror the doc by name
- The domain index row (`tasks/<domain>/CLAUDE.md`), and the project root `CLAUDE.md` doc table, grepped by folder path (`tasks/<domain>/<feature>/`) as well as by `current.md` path
- ⚠️ Search output can truncate or corrupt long paths in the terminal — write matches to a file and Read it rather than trusting what scrolled past

**Reorganizing** (a new axis for the whole doc set, e.g. platform folders to feature folders) is bigger than a rename or merge, and needs a content-mapping step neither covers.

1. **Map old → new before moving anything.** For each source doc, decide per section which new doc owns it. A platform doc's content usually serves several features plus shared infra, so most sections need a per-row decision. Write the mapping to a plan file before the first `git mv`.
2. **`git mv` what maps 1:1**, create new docs for what doesn't, using the Full Template per section 3 above.
3. ⚠️ **A `decisions/<theme>.md` file whose content is fully absorbed into a new doc becomes an orphan: delete it.** It's invisible from the moved doc's own Decisions Index (which you already updated to stop pointing at it), so nothing flags it as stale; it just sits in the old folder duplicating content that now lives elsewhere.
4. ⚠️ **A decision whose MADR block lived in an orphaned file needs a new home if it doesn't map to any of the new docs.** Deleting an orphaned theme file (step 3) is safe only for content that fully migrated — a file can hold 5 decisions where 3 moved and 2 didn't belong to any single new doc (e.g. they were about shared storage/deploy mechanics, not the feature the rest of the file was themed around). Audit every decision in a file before deleting it, the ones the plan already accounted for and the rest.
5. **Renumber per-domain** (existing rule, `templates.md` MADR section — run `grep -rn "^## D" tasks/<domain>/<feature>/decisions/` there for the exact command) — a decision moving into a fresh domain gets the next sequential ID there in place of its old number.
6. **Back-reference sweep is repo-wide, sibling task docs included** — grep old paths across `tasks/**/*.md` and the project's own `CLAUDE.md`/`CLAUDE.local.md`, which routinely hard-code a doc-routing sentence or a `📖` pointer into the old structure.
7. Delete the emptied source folders once their `current.md` and `decisions/*.md` are all accounted for — an empty directory left behind resurfaces in the next `Glob tasks/**`.
