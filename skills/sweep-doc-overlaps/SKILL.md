---
name: sweep-doc-overlaps
description: >
  List task docs that overlap across tasks/ domains as merge candidates for
  merge-task-docs. Discovery only, never edits or deletes. Use whenever task docs may
  repeat each other, even if unnamed. Phrases: "check for similar docs across domains", "is anything
  duplicated across domains", "sweep all task docs for merges".
---

# Sweep Doc Overlaps

Parallel scan of every `tasks/<domain>/*/current.md` for subsystem overlaps across domain boundaries, when nobody yet knows which docs overlap. **Discovery only: this skill never edits, merges or deletes a doc.** `merge-task-docs` alone reads in full, writes, deletes the sources and reconciles, and it owns its `AskUserQuestion` forks (scope, structure, naming) and the back-reference sweep; doing that here would duplicate it and drift out of sync. Unenforced beyond this rule, so check yourself before any write.

## When to use this vs `merge-task-docs` directly

| Situation | Skill |
|---|---|
| User names a domain/keyword ("merge the payment docs") | `merge-task-docs` directly, no fleet scan needed |
| User wants the whole `tasks/` tree checked for overlap, no domain named | This skill first, then `merge-task-docs` per confirmed group |
| A `task-summary` update reveals two docs already say the same thing | `merge-task-docs` directly (already scoped) |

## Workflow

### Step 1: Inventory

Take the domain list yourself first: `ls -d tasks/*/` (one call) is the only authority for what exists. Then delegate to `Explore`: list every `tasks/<domain>/<feature>/current.md`, plus `_archive/`, flat `tasks/<domain>/<feature>.md`, `decisions/*.md` siblings, and the files a `.claude/syafiqkit.json` `taskDocs` pattern names (📖 `../_shared/references/task-doc-setting.md`), grouped by domain. Raw paths only, per `../_shared/references/explore-delegation.md`.

Every batch is assigned from this inventory, so a domain it omits is never reported on and no later step but Step 4's control catches it.

### Step 2: Fan out verification + candidate-finding

Split the domains into batches of up to 6 so each agent's context stays light, with one `Explore` agent per batch, all dispatched in one message (parallelism rule: `../_shared/references/explore-delegation.md`). The sweep is read-only, so fan out freely. Wait for each batch's completion notification rather than re-reading its domains inline, which pays for the same facts twice.

Batch by domain, not by hypothesis, and tell each agent which sibling domains to cross-check (from shared nouns in domain names or shared tables in CLAUDE.md): a cross-domain overlap (e.g. `statement/agency-leaderboard` belonging in `report/pm-reports`) surfaces only if the agent holding one domain also reads the other.

Each agent's prompt asks it to:
1. `ls` (never `find`/`grep` for existence) its assigned domain dirs to confirm the Step 1 inventory, and flag any drift.
2. Skim each `current.md`'s LLM-CONTEXT block (Status/Domain/Related) and Overview; read deeper only where a hypothesis needs it.
3. Read a few docs from **other** domains where a hypothesis is plausible (e.g. does `communication/email-preferences` overlap `ui/email-templates` or `superadmin/email-management`?).
4. Apply the merge test in `merge-task-docs/SKILL.md`'s "Merge Fit" section (read it first rather than restating it from memory, so every agent judges by one definition).
5. Return a table: candidate pair/group, one-line reason, verdict (merge / keep separate), and for each doc in the pair its LLM-CONTEXT `Last updated` date beside its last commit date (`git log -1 --format=%cs -- <path>`), since a stale doc can look like overlap that a current one already resolved.

Verdicts stay in the agent on purpose, departing from `explore-delegation.md`'s gather-only rule: judging overlap needs both docs' full content, and collecting it inline would read every doc twice. Each verdict is therefore provisional, so spot-check one before it reaches `merge-task-docs`.

### Step 3: Compile and present

Keep only candidates whose verdict is **merge**. Reduce keep-separate rows to one line, "N pairs checked, correctly separated", since a long list of correctly separated docs buries the real ones. Exception: a keep-separate pair whose boundary neither doc states (its `Domain: ...; not here:` line, or `tasks/<domain>/CLAUDE.md`) is listed under the table as a boundary to write down, with the agent's one-line reason as suggested wording, because readers routed by the index land in the wrong folder of such a pair. This skill still writes nothing. Note any batch's inventory drift above the table.

Present the surviving candidates as one table, the same format `merge-task-docs` Step 2 reads:

```
| Source | Merge Into | Reason |
|--------|-----------|--------|
| payment/stuck-payment, payment/consolidated-payment | payment/gateway → payment/module | Same 2C2P callback pipeline, same tables, explicit mutual Related refs |
| statement/agency-leaderboard | report/pm-reports | Planned Phase-2 SA view, explicitly reuses IncomeCalculationService + existing UI pattern |
```

### Step 4: Hand off

For each confirmed group, invoke `merge-task-docs` (Skill tool) with that source/target pair; never merge inline.

**Zero confirmed groups: prove the sweep could have returned something before accepting it**, because a clean sweep and a silently failed one print the same Step 3 line, and delegated batches that mis-scoped their `ls`, read the wrong domain dirs or returned an empty table contribute zeros that add up to a confident N. Confirm all three:

1. **N reconciles against the TREE, not the Step 1 inventory.** Re-list `ls -d tasks/*/` and diff it against the union of domains the batches reported. Step 1 is a delegated call, so an inventory that drops a domain sends every batch the short list, and they reconcile perfectly against it. Measured 2026-09-17: an inventory returned 20 of 22 domains, omitting `ui/` (13 docs) and `ticket/` (1), four batches flagged no drift, and the one merge candidate in the sweep sat in the unassigned domain. A domain absent from the batches is a failed sweep, listed or not.
2. **At least one batch returned a non-trivial `keep separate` verdict with a stated reason.** A batch whose every row is bare "no overlap" never read the docs.
3. **Spot-check one `keep separate` pair yourself.** It is the only path where no candidate forces you to read a doc.

Any failure means re-running the affected batch, not reporting the sweep clean. Only when all three hold is the Step 3 summary the terminal output. (`merge-task-docs` Step 5 carries the same control on its post-delete scan.)
