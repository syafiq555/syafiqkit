---
name: merge-task-docs
description: >
  Merge related current.md task docs into one, fix back-references, delete the sources; with no
  domain named, scan all of tasks/ for overlaps first. Use whenever docs may repeat each other.
  Phrases: "merge these docs", "these docs overlap", "is anything duplicated across domains",
  "sweep all task docs for merges".
---

# Merge Task Docs

The goal is fewer, more complete `current.md` task docs: each merged doc reads as one current-state document, everything that pointed at a source now points at it, and the sources are gone.

A request that names no domain, keyword or pair ("is anything duplicated across domains", "sweep all task docs") starts at the read-only scan in 📖 `references/sweep.md`, since the candidates are still unknown. A question about overlap ends at that scan's table; a request to merge carries on from it.

## Merge Fit — Subsystem Test

The question behind a merge is whether a session editing one doc would almost certainly need the other. That is what sharing a subsystem means (same DB tables, service classes, user journey or deploy lifecycle), and a shared keyword alone links unrelated docs. `bank-warning` and `payout` belong together because both touch the `agencies.bank_warning_sent_at` → `payouts` lifecycle.

Keep docs that are only topically adjacent apart, since a reader of one would be carrying the other for nothing: different subsystems or deploy cadences, or a merge that would top 300 lines of already-dense sources (Step 2's structure fork).

A real merge usually shows as both docs naming the same model, table or service as primary concern, or as one being some side of the other:

| One doc is | Example | Shared |
|---|---|---|
| a UI layer on the other | payout PM visibility + payout disbursement | the `payouts` table |
| a sub-concern of it | gateway channel config + gateway integration | the 2C2P system |
| a debugging tool for it | analytics instrumentation + stuck payment | the triage loop |
| its customer-facing framing | fee FAQ + fee passthrough engineering | one canonical fact |

## Workflow

The steps run in file order, 1, 2, 3, 4, 6, 5, 7, so that referrers are reconciled and checked while the sources still exist.

### Step 1 — Read all candidates

A domain or keyword (e.g. "all payment docs") reaches every `tasks/<domain>/*/current.md`, flat and archive docs, and the files a `.claude/syafiqkit.json` `taskDocs` pattern names. Those last merge into one such file, outside any `tasks/` tree or `decisions/` split (📖 `../_shared/references/task-doc-setting.md`). Titles mislead, so the verdict on each candidate comes from your own reading of it; listing a wide set through the `Explore` agent keeps that output out of your context, while one domain folder is quick to list yourself.

A dead redirect stub left by a prior merge (a body reading "# Merged into: <path>", or a one-line `content now lives at X` table) is cleanup rather than a merge candidate, and worth clearing even outside this session's scope. Its delete is as final as any other, so it passes the same gates: a temp copy taken (Step 3), referrers reconciled (Step 6), then ownership checked and every sibling file accounted for (Step 5). 📖 `references/checklist.md` § Rare Cleanup: Dead Redirect Stubs has the procedure.

### Step 2 — Build a merge plan and confirm decisions

The merge ends in deleted folders, so show the user the whole plan and get their yes before writing anything:

```
| Source | Merge Into | Reason |
|--------|-----------|--------|
| gateway-config | gateway | Channel config is a sub-concern of the 2C2P gateway system |
| payout-visibility | payout | PM listing/export is a UI layer on the same payouts table |
```

The table comes with what stays standalone and why. Up to three decisions hide inside it, and one flat "does this look right?" buries them, so each is its own `AskUserQuestion`, raised where the plan reveals it and carrying a recommended option:

1. **Scope**: whether the grouping matches the user's intent. Where they want a grouping the subsystem test rejects, they agree to it knowing the tradeoffs.
2. **Structure**, for merged docs that would break the size budget in Step 4 item 7: condense or structural split, settled early because it shapes the writing.
3. **Naming**, for a merge that changes canonical paths: the merged doc's name.

### Step 3 — Scan back-references BEFORE writing

Every source path is still intact now, so this is the moment to learn who points at them: one sweep for each source doc's path gives the "needs updating" set as raw `file path + line + matched line` (repo-wide, that is a job for the `Explore` agent).

Step 5's `rm -rf` takes the whole folder unreviewed, and sibling files (`stories.md`, `script.sql`, screenshots) escape a plain scan. So list every file in each source folder, read each one, and either fold it into the merged doc or a theme file or satisfy yourself it is safe to delete. Git restores only what was committed, and a gitignored folder reads clean in `git status` while git holds none of it, so copy every source folder or file a delete will take, whole, to a temp folder now, as the way back if Step 5 has to restore it.

### Step 4 — Write the merged docs

Writing over a doc another session is editing loses its lines, so run the diff-ownership check on the target and each source before the first write (📖 `../_shared/references/diff-ownership.md`), and leave a contested target unwritten until its owner answers. A gitignored doc shows no diff, so there ask the live peers (`ListAgents`) instead.

Each merge group ends as one doc that loses nothing its sources knew:

1. **Sources**: read them in full, since whatever goes unread is lost with the delete.
2. **House shape**: `task-summary/references/templates.md` holds the structure (section headings, table columns, MADR layout, one fact per home) and `task-summary/references/quick-start-rules.md` the Quick Start (≤15 non-blank lines, `{#quick-start}`), both there to be copied as written. Two Quick Starts merged rarely fit 15 lines, so re-measure the survivor's with that file's command and condense it before Step 6.
3. **Canonical path**: Step 2's naming decision, or the richer doc's path where no renaming was confirmed.
4. **Sections**, per `templates.md`: LLM-CONTEXT (`Status`, `Domain`, `Related`, `Last updated`), Quick Start, Overview, Architecture, Files, Task Status, Key Technical Decisions, Critical Gotchas, Next Steps, Last Session. Next Steps from several docs read best regrouped by kind of work. A `<content>` tag in a `Read` result is the tool's wrapper, so it has no place in the doc.
5. **One home per fact**: one Gotchas table and one Files map holding both sources' rows, since a second copy goes stale on the next edit.
6. **Last Session**: a single entry noting the merge, with the sources named by folder name so that Step 5's stale-reference grep passes over the survivor's own note. A contested source (a peer's uncommitted work) is the exception: its contested sections move into the typed sections instead of collapsing into that entry.
7. **Size**, known before writing from the sources' line and byte counts (`wc -lc`). The budget is 300 for the line sum + 10% padding, and ~15KB of bytes even under that line figure, since a MADR-heavy pair can pass on lines while running dense. Over either, it is one of:
   - **Condense**, where there is bloat: collapse completed Task Status rows, trim Files to a living map and Gotchas to rule + symptom, keeping the structure flat.
   - **Structural split**, where the facts are dense and neither doc is verbose: 📖 `references/checklist.md` § Rare Branch: Structural Split gives the shape the index and theme files are written to, so it is worth opening before drafting either.

### Step 6 — Reconcile ALL back-references (before Step 5's delete)

The finish line is that nothing outside the source folders points at a path being merged away. Referrers hide in:

- `Related:` fields in other task docs
- Inline path mentions (`tasks/payment/analytics-instrumentation/current.md`)
- Domain `CLAUDE.md` pointers and the domain index (`tasks/<domain>/CLAUDE.md`): the survivor's row and its `Domain: ...; not here:` line take the source's boundary wording, and any mix-up line naming the source is repointed (the source's own row goes with Step 5's delete)
- Roadmap/hub tables and the project root `CLAUDE.md` doc table (search it by folder path too)
- Scripts, builds and CI reading a file at a fixed path, which a grep of the whole repo finds and one limited to `tasks/` misses. A verbatim copy such as a quotation or contract is often one, and moving it breaks its script silently, so it is better left in place. If it has to move, the script's path changes in the same change, a run of the script proves it, and a generated `<name>-outline.md` beside the copy moves too and is regenerated.

The referrer check runs while the sources still exist, and zero is what clears Step 5. It looks for each source's path and its relative form, anchors the name's end (a bare `storefront` also matches `storefront-asks`) and drops hits inside the merge group's own source folders:

```bash
grep -rnE "(tasks/<domain>/|\.\./)<source-feature>([^A-Za-z0-9_-]|$)" /path/to/tasks/ /path/to/app/ /path/to/CLAUDE.md /path/to/CLAUDE.local.md /path/to/.claude-companions/ \
  | grep -vE "^/path/to/tasks/<domain>/(<source-a>|<source-b>)/"
```

### Step 5 — Delete source docs

Deleting a peer's uncommitted work is unrecoverable, while merging without deleting is recoverable. A source folder can be contested by work that never touched Last Session, so run the diff-ownership check on each one again at delete-time (📖 `../_shared/references/diff-ownership.md`). Keep a contested folder: the merged doc sits alongside it, and Next Steps records the delete as owed. Hold every delete until Step 6's referrer check comes back clean and Step 3's account of the folder is complete (each file carried forward or confirmed safe). This is unenforced, so your check is the only guard.

A cleared folder goes whole, since Step 6 already replaces discoverability and a redirect stub is just clutter.

```bash
rm -rf tasks/<domain>/<source-feature>/
```

A source named by the `taskDocs` setting is one file, so delete that file alone. Its own screenshots folder goes too only if the target now holds what it pointed at. Such a file has no index row or `doc_contract.py` run, so a workspace grep for its file name stands in.

For a folder source, take its row out of the domain index in the same change. Two checks work only once the folder is gone: `python3 -I ${CLAUDE_SKILL_DIR}/../task-summary/scripts/doc_contract.py tasks/<domain>` (it resolves every relative `../<deleted-feature>` link in the domain's `current.md`, `decisions/*.md` and index, which a path grep misses, and fails on an index row with no folder) and the zero-stale grep:

```bash
grep -rnE "(tasks/<domain>/|\.\./)<deleted-feature>([^A-Za-z0-9_-]|$)" /path/to/tasks/ /path/to/app/ /path/to/CLAUDE.md /path/to/CLAUDE.local.md /path/to/.claude-companions/
grep -rn "current.md" /path/to/tasks/ | head -1   # control: sanity check the search works
```

After a delete, a broken search looks the same as a clean tree, so the zero means something only once the control has hit. A grep hit, or a `doc_contract.py` error naming the deleted folder (a dead link, an index row with no folder), is a referrer Step 6 missed, so restore the folder from Step 3's copy, finish Step 6 and delete again. Other `doc_contract.py` errors belong to legacy docs the merge never touched, so let the delete stand and list them in the Output.

### Step 7 — Validate

A finished merged doc reads as current. Its LLM-CONTEXT is filled (the Step 4 item 4 fields, Last updated = today), its Quick Start answers next action, current state, gotchas and success criteria, each section's content has one home, every source row is absorbed, Last Session notes the merge, and no stray `</content>` wrapper tag trails the end.

Those checks find excess, so a merge that dropped a whole section type would pass them all. Run the absence gate, the additive check for that (📖 `references/checklist.md` § Absence Gate Procedure). It passes when every section TYPE in any source survives somewhere, and `Task Status` / `Bugs Fixed` / `Critical Gotchas` / `Next Steps` sit in the index as well as any `decisions/*.md` theme files.

## Output

Close by telling the user what was merged into what (the table from Step 2), how many docs went from N → M, and that zero stale back-references were confirmed, so they can trust the deletes without rechecking.

📖 `references/checklist.md` condenses the rules for repeated runs, once the workflow is familiar.
