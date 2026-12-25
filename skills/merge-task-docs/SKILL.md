---
name: merge-task-docs
description: >
  Merge related current.md task docs into one, fix back-references, delete the sources; with no
  domain named, scan all of tasks/ for overlaps first. Use whenever docs may repeat each other.
  Phrases: "merge these docs", "these docs overlap", "is anything duplicated across domains",
  "sweep all task docs for merges".
---

# Merge Task Docs

Combines related `current.md` task docs into fewer, more complete documents. Source docs are deleted (Step 5), back-references point to the new path, and the merged doc reads as one current-state document.

**No domain, keyword or pair named** ("is anything duplicated across domains", "sweep all task docs"): the candidates are still unknown, so the work starts with the scan in 📖 `references/sweep.md`. It is read-only, and a question about overlap ends at its table.

## Merge Fit — Subsystem Test

Two docs belong together when they share the **same subsystem** (same DB tables, service classes, user journey or deploy lifecycle), so that a session editing one would almost certainly need the other.

**Subsystem coupling beats keyword overlap.** `bank-warning` and `payout` belong together because both touch the `agencies.bank_warning_sent_at` → `payouts` lifecycle; a shared keyword alone links unrelated docs.

Docs that are only **topically adjacent** stay separate: different subsystems or deploy cadences, or a merge that would top 300 lines of already-dense sources (Step 2's structure fork).

Signals of a real merge: both name the same model, table or service as primary concern; or one is a UI layer on (payout PM visibility + payout disbursement, same `payouts` table), a sub-concern of (gateway channel config + gateway integration, same 2C2P system), a debugging tool for (analytics instrumentation + stuck payment, same triage loop), or the customer-facing framing of (fee FAQ + fee passthrough engineering, same canonical fact) the other.

## Workflow

The file order, 1, 2, 3, 4, 6, 5, 7, is the running order: referrers are reconciled while the sources still exist.

### Step 1 — Read all candidates

For a domain or keyword (e.g. "all payment docs"), the candidates are every `tasks/<domain>/*/current.md` plus flat/archive docs, and the files a `.claude/syafiqkit.json` `taskDocs` pattern names (those merge into one such file, outside any `tasks/` tree or `decisions/` split: 📖 `../_shared/references/task-doc-setting.md`). A wide set is cheaper listed by the `Explore` agent, whose output stays out of your context; one domain folder you can list yourself. Titles mislead, so the judgement rests on your own reading of each candidate.

**Dead redirect stubs from a PRIOR merge** (a body reading "# Merged into: ..." or "content now lives at X") are cleanup even outside this session's scope. They pass the same gates as any source: references reconciled (Step 6), then ownership checked and every sibling file accounted for before the delete (Step 5). Procedure: 📖 `references/checklist.md` § Rare Cleanup: Dead Redirect Stubs.

### Step 2 — Build a merge plan and confirm decisions

The plan goes to the user as a table while nothing is written yet:

```
| Source | Merge Into | Reason |
|--------|-----------|--------|
| gateway-config | gateway | Channel config is a sub-concern of the 2C2P gateway system |
| payout-visibility | payout | PM listing/export is a UI layer on the same payouts table |
```

Beside it goes what stays standalone and why. The decisions are three separate `AskUserQuestion` forks, each raised where the plan reveals it, since one flat "does this look right?" hides them from the user:

1. **Scope**: does the grouping match the user's intent? A grouping the user wants but the subsystem test rejects needs its tradeoffs confirmed first.
2. **Structure**, when the merged docs would exceed 300 lines OR ~15KB (both count, since a MADR-heavy pair can pass the line budget while running dense): condense where there is bloat, or split into index + `decisions/<theme>.md` where the facts are dense and neither source is verbose. It shapes the writing, so it is settled first.
3. **Naming**, when the merge changes canonical paths: the merged doc's name.

Each carries a recommended option so the user can accept by default. The plan ends in deleted folders, so writing starts once the user has confirmed it.

### Step 3 — Scan back-references BEFORE writing

Take the "needs updating" set while every source path is still intact: one sweep for every source doc's path, returned as raw `file path + line + matched line` (hand a repo-wide one to the `Explore` agent, to keep that output out of your context).

**Step 5's `rm -rf` takes the whole folder unreviewed**, and a task folder holds sibling files (`stories.md`, `script.sql`, screenshots) that a plain scan never reads. So list every file in each source folder, siblings of `current.md` included, read each one, then fold it into the merged doc or a theme file, or satisfy yourself it is safe to delete. Git restores only what was committed, so copy a source folder with uncommitted edits (`git status --short <folder>` not empty) whole to a temp folder now, in case Step 5 has to restore it.

### Step 4 — Write the merged docs

For each merge group:

1. **Read the sources in full**, since whatever goes unread is lost with the delete.
2. **Take the house shape**: read `task-summary/references/templates.md` for structure (section headings, table columns, MADR layout, one fact per home) and `task-summary/references/quick-start-rules.md` for the Quick Start (≤15 non-blank lines, `{#quick-start}`). Two Quick Starts merged rarely fit 15 lines, so re-measure the survivor's with that file's command and condense it before Step 6. The aim is the authoritative rules themselves, copied as written.
3. **The canonical path** is Step 2's naming decision, or the richer doc's path if no renaming was confirmed.
4. **The merged doc** follows `templates.md`: LLM-CONTEXT (`Status`, `Domain`, `Related`, `Last updated`), Quick Start, Overview, Architecture, Files, Task Status, Key Technical Decisions, Critical Gotchas, Next Steps, Last Session. Next Steps from several docs read best regrouped by kind of work. `<content>` tags from `Read` results are wrapper, not doc text, and stay out.
5. **One home per fact** (one Gotchas table, one Files map), with the rows of both sources absorbed, since a second copy goes stale on the next edit.
6. **Last Session** notes the merge, naming the sources by folder name, which keeps Step 5's stale-reference grep from matching the survivor's own note. One entry survives, not both docs'. A contested source (a peer's uncommitted work) is the exception: its contested sections are folded into typed sections instead of collapsed.
7. **Size**, measured before writing as source line AND byte counts (`wc -lc`). Past 300 for the line sum + 10% padding, or past ~15KB of bytes even under that, the choice is:
   - **Condense** (bloat exists): collapse completed Task Status rows, trim Files to a living map, cut Gotchas to rule + symptom. Structure stays flat.
   - **Structural split** (facts dense, neither verbose): 📖 `references/checklist.md` § Rare Branch: Structural Split has the shape both docs are written to, so it comes before either one.

### Step 6 — Reconcile ALL back-references (before Step 5's delete)

When this step ends, nothing outside the source folders points at a path being merged away. Referrers hide in:

- `Related:` fields in other task docs
- Inline path mentions (`tasks/payment/analytics-instrumentation/current.md`)
- Domain `CLAUDE.md` pointers and the domain index (`tasks/<domain>/CLAUDE.md`): the survivor's row and its `Domain: ...; not here:` line take the source's boundary wording, and any mix-up line naming the source is repointed (the source's own row goes with Step 5's delete)
- Roadmap/hub tables and the project root `CLAUDE.md` doc table (search it by folder path too)
- Scripts, builds and CI reading a file at a fixed path (grep the whole repo, beyond `tasks/`). A verbatim copy such as a quotation or contract is often one, and a moved copy breaks its script silently, so it is better left in place. A move that has to happen takes the script's path with it in the same change, proven by running the script, and a generated `<name>-outline.md` beside the copy moves too and is regenerated.

**Referrer check, while the sources still exist.** It covers each source's path and its relative form, with the name's end anchored (a bare `storefront` also matches `storefront-asks`) and hits inside the merge group's own source folders dropped. Zero is what clears Step 5:

```bash
grep -rnE "(tasks/<domain>/|\.\./)<source-feature>([^A-Za-z0-9_-]|$)" /path/to/tasks/ /path/to/app/ /path/to/CLAUDE.md /path/to/CLAUDE.local.md /path/to/.claude-companions/ \
  | grep -vE "^/path/to/tasks/<domain>/(<source-a>|<source-b>)/"
```

### Step 5 — Delete source docs

Deleting a peer's uncommitted work is unrecoverable, while merging without deleting is recoverable. A source folder can be contested by work that never touched Last Session, so each one gets the diff-ownership check again at delete-time (📖 `../_shared/references/diff-ownership.md`). A contested folder is not deleted: the merged doc sits alongside it and the delete is recorded as owed in Next Steps. Nothing enforces this check but you. Hold the delete for Step 6's referrer check to come back clean, so nothing points at a deleted folder, and for every folder file to be accounted for in Step 3 (carried forward or absorbed).

A cleared folder goes whole: Step 6 already replaces discoverability, and a redirect stub left behind is clutter.

```bash
rm -rf tasks/<domain>/<source-feature>/
```

A source named by the `taskDocs` setting is one file, so only that file goes, plus its own screenshots folder only if the target now holds what it pointed at. A workspace grep for its file name then stands in for the index row and `doc_contract.py`.

The source's row leaves the domain index in the same change. Two checks work only once the folder is gone: `python3 -I ${CLAUDE_SKILL_DIR}/../task-summary/scripts/doc_contract.py tasks/<domain>` (it resolves every relative `../<deleted-feature>` link in the domain's `current.md`, `decisions/*.md` and index, which a path grep misses, and fails on an index row with no folder) and the zero-stale grep:

```bash
grep -rnE "(tasks/<domain>/|\.\./)<deleted-feature>([^A-Za-z0-9_-]|$)" /path/to/tasks/ /path/to/app/ /path/to/CLAUDE.md /path/to/CLAUDE.local.md /path/to/.claude-companions/
grep -rn "current.md" /path/to/tasks/ | head -1   # control: sanity check the search works
```

The zero counts once the control has hit, since after a delete a broken search looks the same as a clean tree. A grep hit, or a `doc_contract.py` error naming the deleted folder (a dead link, an index row with no folder), means Step 6 missed a referrer: restore the folder (from git, or from Step 3's copy when it had uncommitted edits), finish Step 6, then delete again. Other `doc_contract.py` errors are legacy docs the merge never touched, so list them in the Output and let the delete stand.

### Step 7 — Validate

A finished merged doc reads as current: LLM-CONTEXT filled (Status, Domain, Related, Last updated = today), a Quick Start that answers next action, current state, gotchas and success criteria, one home for each section's content, every source row absorbed, the merge noted in Last Session, and no stray `</content>` wrapper tag at the end.

**Absence gate**: those checks find excess, not missing sections, and a merge that drops a whole section type passes them because the content exists elsewhere. Run the additive check (📖 `references/checklist.md` § Absence Gate Procedure), which catches it. Step 5 has taken the sources out of the tree, so the comparison is with them as committed (`git show HEAD:<source path>`), or with the Step 3 copy for a source that had uncommitted edits. It passes when every section TYPE in any source survives somewhere, and `Task Status` / `Bugs Fixed` / `Critical Gotchas` / `Next Steps` sit in the index as well as any `decisions/*.md` theme files.

## Output

The run is finished when the user has heard from you what was merged into what (the table from Step 2), how many docs went from N → M, and that zero stale back-references were confirmed.

📖 `references/checklist.md`: the rules as a quick reference for repeated runs, once the workflow is learned.
