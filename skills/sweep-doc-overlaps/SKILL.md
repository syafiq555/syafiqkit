---
name: sweep-doc-overlaps
description: >
  List task docs that overlap across tasks/ domains as merge candidates for
  merge-task-docs. Discovery only, never edits or deletes. Use whenever task docs may
  repeat each other, even if unnamed. Phrases: "check for similar docs across domains", "is anything
  duplicated across domains", "sweep all task docs for merges".
---

# Sweep Doc Overlaps

Parallel scan of every `tasks/<domain>/*/current.md` for subsystem overlaps across domain boundaries, when nobody yet knows which docs overlap. Discovery only: it never edits or deletes. Once a domain or keyword is named, `merge-task-docs` handles the pair directly.

## When to use this vs `merge-task-docs` directly

| Situation | Skill |
|---|---|
| User names a domain/keyword ("merge the payment docs") | `merge-task-docs` directly, no fleet scan needed |
| User wants the whole `tasks/` tree checked for overlap, no domain named | This skill first, then `merge-task-docs` per confirmed group |
| A `task-summary` update reveals two docs already say the same thing | `merge-task-docs` directly (already scoped) |

## Workflow

### Step 1: Inventory

Take the domain list yourself first: `ls -d tasks/*/` (one call) is the only authority for what exists. Then delegate to `Explore`: list every `tasks/<domain>/<feature>/current.md`, plus `_archive/`, flat `tasks/<domain>/<feature>.md`, `decisions/*.md` siblings, and the files a `.claude/syafiqkit.json` `taskDocs` pattern names (📖 `../_shared/references/task-doc-setting.md`), grouped by domain. Raw paths only, per `../_shared/references/explore-delegation.md`.

The inventory is what every batch is assigned from, so a domain it omits is never assigned, never reported on and never checked by any later step. Step 4's control catches that by diffing against a fresh listing.

### Step 2: Fan out verification + candidate-finding

Split the domains into batches of up to 6 so each agent's context stays light, with one `Explore` agent per batch, all dispatched in one message (parallelism rule: `../_shared/references/explore-delegation.md`). The sweep is read-only, so fan out freely.

**Batch by domain, not by hypothesis.** Tell each agent which sibling domains to cross-check, from shared nouns in domain names or shared tables in CLAUDE.md. A cross-domain overlap (e.g. `statement/agency-leaderboard` belonging in `report/pm-reports`) surfaces only if the agent holding one domain also reads the other.

Don't re-read or re-grep a batch's domains inline while its agent runs (it pays for the same facts twice); wait for its completion notification.

Each agent's prompt must:
1. `ls` (never `find`/`grep` for existence) its assigned domain dirs to confirm the Step 1 inventory, and flag any drift.
2. Skim each `current.md`'s LLM-CONTEXT block (Status/Domain/Related) and Overview; don't deep-read every line.
3. Read a few docs from **other** domains where a hypothesis is plausible (e.g. does `communication/email-preferences` overlap `ui/email-templates` or `superadmin/email-management`?).
4. Apply the merge test in `merge-task-docs/SKILL.md`'s "Merge Fit" section (read it first; don't restate it from memory, since one canonical definition keeps the criteria consistent across agents).
5. Return a table: candidate pair/group, one-line reason, verdict (merge / keep separate), and for each doc in the pair its LLM-CONTEXT `Last updated` date beside its last commit date (`git log -1 --format=%cs -- <path>`), since a stale doc can look like overlap that a current one already resolved.

**Verdicts stay in the agent, on purpose.** This departs from `explore-delegation.md`'s gather-only rule: judging overlap needs both docs' full content, and collecting it inline would read every doc twice. Each verdict is therefore provisional, and judgment has moved further from the calling session than usual, so spot-check one before it reaches `merge-task-docs`.

### Step 3: Compile and present

Keep only candidates whose verdict is **merge**. Keep-separate rows are noise once compiled, so reduce them to one line, "N pairs checked, correctly separated", and don't list the non-candidates: a long list of correctly separated docs buries the real ones.

Exception: a keep-separate pair whose boundary neither doc states (its `Domain: ...; not here:` line, or `tasks/<domain>/CLAUDE.md`) is listed under the table as a boundary to write down, with the agent's one-line reason as suggested wording. Readers routed by the index land in the wrong folder of such a pair. This skill still writes nothing. Note any batch's inventory drift above the table.

Present the surviving candidates as one table, same format as `merge-task-docs` Step 2:

```
| Source | Merge Into | Reason |
|--------|-----------|--------|
| payment/stuck-payment, payment/consolidated-payment | payment/gateway → payment/module | Same 2C2P callback pipeline, same tables, explicit mutual Related refs |
| statement/agency-leaderboard | report/pm-reports | Planned Phase-2 SA view, explicitly reuses IncomeCalculationService + existing UI pattern |
```

### Step 4: Hand off

Don't merge inline. For each confirmed group, invoke `merge-task-docs` (Skill tool) with that source/target pair. It alone reads in full, writes, deletes the sources and reconciles; this skill never merges or deletes. It owns its `AskUserQuestion` forks (scope, structure, naming) and the back-reference sweep; running that logic here would duplicate it and drift out of sync.

**Zero confirmed groups: prove the sweep could have returned something before accepting it.** Confirm all three:

1. **N reconciles against the TREE, not the Step 1 inventory.** Re-list `ls -d tasks/*/` and diff it against the union of domains the batches reported. Step 1 is a delegated call, so an inventory that drops a domain sends every batch the short list, and they reconcile perfectly against it. Measured 2026-09-17: an inventory returned 20 of 22 domains, omitting `ui/` (13 docs) and `ticket/` (1), four batches flagged no drift, and the one merge candidate in the sweep sat in the unassigned domain. A domain absent from the batches is a failed sweep, listed or not.
2. **At least one batch returned a non-trivial `keep separate` verdict with a stated reason.** A batch whose every row is bare "no overlap" never read the docs.
3. **Spot-check one `keep separate` pair yourself.** It is the only path where no candidate forces you to read a doc, and it makes the zero exit trustworthy.

A clean sweep and a silently failed one print the same Step 3 line, which reads as a verified all-clear either way; that is why all three run. The batches are delegated, so an agent that mis-scoped its `ls`, read the wrong domain dirs or returned an empty table contributes zeros that add up to a confident N.

Any failure means re-running the affected batch, not reporting the sweep clean. Only when all three hold is the Step 3 summary the terminal output. (`merge-task-docs` Step 5 carries the same control on its post-delete scan.)
