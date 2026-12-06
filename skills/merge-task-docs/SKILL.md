---
name: merge-task-docs
description: >
  Merge related current.md task docs (a domain, keyword or sweep-doc-overlaps pair) into one,
  fix back-references, then delete the sources. Use whenever docs repeat a subsystem or task-summary
  finds content elsewhere, even if only overlap is described. Phrases: "merge these
  docs", "consolidate task docs", "these docs overlap".
---

# Merge Task Docs

Combines related `current.md` task docs into fewer, more complete documents. The source doc is deleted with no redirect stub (Step 6's reconciliation replaces discoverability), back-references point to the new path, and the merged doc reads as one current-state document, not two stapled together.

## Merge Fit — Subsystem Test

Merge when two docs share the **same subsystem** (same DB tables, service classes, user journey or deploy lifecycle). The test: would a session editing one almost certainly need the other? If yes, merge.

**Subsystem coupling beats keyword overlap.** "Payment" appears in 10 docs, yet `bank-warning` and `payout` belong together because both touch the `agencies.bank_warning_sent_at` → `payouts` lifecycle, while a shared keyword alone links unrelated docs.

Keep docs separate when they are only **topically adjacent**: different subsystems or deploy cadences, or a merge would top 300 lines of already-dense sources (Step 2's structure fork).

Signals of a real merge: both name the same model, table or service as primary concern; or one is a UI layer on (payout PM visibility + payout disbursement, same `payouts` table), a sub-concern of (gateway channel config + gateway integration, same 2C2P system), a debugging tool for (analytics instrumentation + stuck payment, same triage loop), or the customer-facing framing of (fee FAQ + fee passthrough engineering, same canonical fact) the other.

## Workflow

### Step 1 — Read all candidates

Given a domain or keyword (e.g. "all payment docs"), list the candidates (every `tasks/<domain>/*/current.md` plus flat/archive docs, and the files a `.claude/syafiqkit.json` `taskDocs` pattern names, which merge into one such file and never into a `tasks/` tree or a `decisions/` split: 📖 `../_shared/references/task-doc-setting.md`). Use the `Explore` agent for a wide set, since its listing stays out of your context; one domain folder you can list yourself. Then read the candidates yourself: titles mislead, so don't merge on them alone.

**Dead redirect stubs from a PRIOR merge** (a body reading "# Merged into: ..." or "content now lives at X") get reconciled as in Step 6, then deleted as in Step 5 (ownership check and every sibling file accounted for first), even outside this session's scope; check actively rather than only avoiding new ones. Procedure: 📖 `references/checklist.md` § Rare Cleanup: Dead Redirect Stubs.

### Step 2 — Build a merge plan and confirm decisions

Present a table to the user before writing:

```
| Source | Merge Into | Reason |
|--------|-----------|--------|
| gateway-config | gateway | Channel config is a sub-concern of the 2C2P gateway system |
| payout-visibility | payout | PM listing/export is a UI layer on the same payouts table |
```

List what stays standalone and why. Confirm via `AskUserQuestion` as three separate forks, each raised where the plan reveals it, never one flat "does this look right?":

1. **Scope**: does the grouping match the user's intent? If the user asks for a grouping the subsystem test rejects, pause and confirm the tradeoffs rather than silently complying.
2. **Structure**: if the merged docs would exceed 300 lines OR ~15KB (check both; a MADR-heavy pair can pass the line budget while running dense), choose: condense (if bloat exists) or split into index + `decisions/<theme>.md` (if facts are dense and neither source is verbose). Decide before writing.
3. **Naming**: if the merge changes canonical paths, ask for the merged doc's name rather than assuming the richest source's path.

Each decision carries a recommended option so the user can accept by default. Don't proceed without confirmation.

### Step 3 — Scan back-references BEFORE writing

Before writing anything, build the "needs updating" set from one sweep for every source doc's path, as raw `file path + line + matched line`. A repo-wide sweep is what the `Explore` agent is for, since its raw output stays out of your context. Run one sweep, not two, so the set has one source.

**List every file in each source folder, not just `current.md`.** A task folder holds sibling files (`stories.md`, `script.sql`, screenshots) that a plain scan never reads, and Step 5's `rm -rf` deletes the whole folder unreviewed. For each non-`current.md` file: read it, then fold its content into the merged doc or a theme file, or verify it can be deleted cleanly. A source folder with uncommitted edits (`git status --short <folder>` not empty) gets copied whole to a temp folder now, since git can only restore what was committed and Step 5 may need to restore it.

### Step 4 — Write the merged docs

For each merge group:

1. **Read both docs in full** before writing.
2. **Read `task-summary/references/templates.md`** for structure (section headings, table columns, MADR layout, one fact per home) and `task-summary/references/quick-start-rules.md` for the Quick Start (≤15 non-blank lines, `{#quick-start}`). Two Quick Starts merged rarely fit 15 lines: re-measure the survivor's with that file's command and condense it before Step 6. Copy the authoritative rules; don't paraphrase.
3. **Choose the canonical path** from Step 2's naming decision, or keep the richer doc's path if no renaming was confirmed.
4. **Write the merged doc** to `templates.md`: LLM-CONTEXT (`Status`, `Domain`, `Related`, `Last updated`), Quick Start, Overview, Architecture, Files, Task Status, Key Technical Decisions, Critical Gotchas, Next Steps, Last Session. Regroup multi-doc Next Steps by kind of work, not by source doc. Strip `<content>` tags from `Read` results before writing.
5. **Merge without duplication**: each fact gets one home (one Gotchas table, one Files map, not a subsection per source doc), since a second copy goes stale on the next edit. Absorb rows from both sources.
6. **Last Session** notes the merge, naming the sources by folder name rather than path, so Step 5's stale-reference grep doesn't match the survivor's own note. If a source doc is contested (a peer's uncommitted work), fold its contested sections into typed sections instead of collapsing them. Don't keep both docs' Last Session entries where uncontested.
7. **Size check before writing**: measure source line AND byte counts (`wc -lc`). If the line sum + 10% padding exceeds 300, or the byte sum exceeds ~15KB even under that, decide:
   - **Condense** (bloat exists): collapse completed Task Status rows, trim Files to a living map, cut Gotchas to rule + symptom. Structure stays flat.
   - **Structural split** (facts dense, neither verbose): open 📖 `references/checklist.md` § Rare Branch: Structural Split before writing either doc.

### Step 5 — Delete source docs

Run Step 6 first and delete only once its referrer check is clean: a reconcile that stops half way then leaves nothing pointing at a deleted folder. Before deleting, confirm every folder file was accounted for in Step 3 (carried forward or absorbed). Re-check ownership at delete-time, since a source folder can be contested by work that never touched Last Session: run the diff-ownership check on each source folder; if contested, skip the delete, leave the merged doc alongside it, and record the delete as owed in Next Steps. Merging without deleting is recoverable; deleting a peer's uncommitted work is not.

```bash
rm -rf tasks/<domain>/<source-feature>/
```

A source named by the `taskDocs` setting is one file: delete that file (and its own screenshots folder only if the target now holds what it pointed at), skip the index row and `doc_contract.py`, and grep the workspace for its file name instead.

In the same change, drop the source's row from the domain index. Then run the checks that only work once the folder is gone: `python3 -I ${CLAUDE_SKILL_DIR}/../task-summary/scripts/doc_contract.py tasks/<domain>` (it resolves every relative `../<deleted-feature>` link in the domain's `current.md`, `decisions/*.md` and index, which a path grep misses, and fails on an index row with no folder) and the zero-stale grep:

```bash
grep -rnE "(tasks/<domain>/|\.\./)<deleted-feature>([^A-Za-z0-9_-]|$)" /path/to/tasks/ /path/to/app/ /path/to/CLAUDE.md /path/to/CLAUDE.local.md /path/to/.claude-companions/
grep -rn "current.md" /path/to/tasks/ | head -1   # control: sanity check the search works
```

Confirm the control returned a hit before trusting a zero: a broken search is indistinguishable from a clean tree once docs are deleted. A grep hit, or a `doc_contract.py` error naming the deleted folder (a dead link, an index row with no folder), means Step 6 missed a referrer: restore the folder (from git, or from Step 3's copy when it had uncommitted edits) and finish Step 6 before deleting again. Other `doc_contract.py` errors are legacy docs the merge never touched: list them in the Output; they don't block the delete.

**No redirect stubs.** Step 6's back-reference reconciliation replaces discoverability; stubs are clutter.

### Step 6 — Reconcile ALL back-references (before Step 5's delete)

For every source path being merged away, update every file that references it:

- `Related:` fields in other task docs
- Inline path mentions (`tasks/payment/analytics-instrumentation/current.md`)
- Domain `CLAUDE.md` pointers and the domain index (`tasks/<domain>/CLAUDE.md`): the survivor's row and its `Domain: ...; not here:` line take the source's boundary wording; repoint any mix-up line naming the source (the source's own row goes with Step 5's delete)
- Roadmap/hub tables and the project root `CLAUDE.md` doc table (grep it by folder path too)
- Scripts, builds and CI reading a file at a fixed path (grep the whole repo, not just `tasks/`). A verbatim copy such as a quotation or contract is often one, and a moved copy breaks its script silently. Prefer leaving it in place; if it must move, update the script's path in the same change and run it. A generated `<name>-outline.md` beside it moves with the copy and is regenerated, never merged or edited.

**Referrer check, while the sources still exist:** grep for each source's path and its relative form, with the name's end anchored (a bare `storefront` also matches `storefront-asks`), then drop hits inside the merge group's own source folders; expect zero before Step 5 deletes:

```bash
grep -rnE "(tasks/<domain>/|\.\./)<source-feature>([^A-Za-z0-9_-]|$)" /path/to/tasks/ /path/to/app/ /path/to/CLAUDE.md /path/to/CLAUDE.local.md /path/to/.claude-companions/ \
  | grep -vE "^/path/to/tasks/<domain>/(<source-a>|<source-b>)/"
```

### Step 7 — Validate

For each merged doc, verify:
- LLM-CONTEXT: Status, Domain, Related, Last updated = today
- Quick Start answers: next action, current state, gotchas, success criteria
- No section duplicates another's content
- No rows deleted from source docs
- Last Session notes the merge
- No `</content>` wrapper tag at file end

**Absence gate**: the checks above find excess, not missing sections, and a merge that drops a whole section type passes them because the content exists elsewhere. Run the additive check (📖 `references/checklist.md` § Absence Gate Procedure). Compare against the sources as committed (`git show HEAD:<source path>`), since Step 5 has deleted them from the tree; a source that had uncommitted edits is compared against its Step 3 copy instead. Every section TYPE in any source must survive somewhere, and `Task Status` / `Bugs Fixed` / `Critical Gotchas` / `Next Steps` must be in the index, not only in `decisions/*.md` theme files.

## Output

Tell the user:
- What was merged into what (the table from Step 2)
- How many docs went from N → M
- Zero stale back-references confirmed

📖 `references/checklist.md`: the rules as a quick reference for repeated runs, once the workflow is learned.

