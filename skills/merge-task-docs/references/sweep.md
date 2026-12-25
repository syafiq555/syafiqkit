# Scan every domain for overlaps

Parallel scan of every `tasks/<domain>/*/current.md` for subsystem overlaps across domain boundaries, when nobody yet knows which docs overlap. **The scan is read-only: nothing is edited, merged or deleted until its table is presented**, because a user who asked whether docs overlap has not agreed to lose any. This is unenforced, so holding it is on you.

## Step 1: Inventory

The authority for which domains exist is your own `ls -d tasks/*/` (one call). Hand the file listing under them to `Explore`, as raw paths per `../../_shared/references/explore-delegation.md`, grouped by domain: every `tasks/<domain>/<feature>/current.md`, plus `_archive/`, flat `tasks/<domain>/<feature>.md`, `decisions/*.md` siblings, and the files a `.claude/syafiqkit.json` `taskDocs` pattern names (📖 `../../_shared/references/task-doc-setting.md`).

Every batch is assigned from this inventory, so a domain it omits is never reported on and no later step but Step 4's control catches it.

## Step 2: Fan out verification + candidate-finding

Split the domains into batches of up to 6 so each agent's context stays light, with one `Explore` agent per batch, all dispatched in one message (parallelism rule: `../../_shared/references/explore-delegation.md`). A read-only sweep is safe to fan out widely. Wait for each batch's completion notification, since reading its domains inline meanwhile pays for the same facts twice.

Batches follow domains, not hypotheses. A cross-domain overlap (e.g. `statement/agency-leaderboard` belonging in `report/pm-reports`) surfaces only if the agent holding one domain also reads the other, so each prompt names the sibling domains to cross-check (from shared nouns in domain names or shared tables in CLAUDE.md).

Each agent's prompt covers:
1. Its assigned domain dirs, confirmed against the Step 1 inventory by `ls`, which shows what exists where a `find`/`grep` result only describes its query. Ask it to flag any drift.
2. Depth: each `current.md`'s LLM-CONTEXT block (Status/Domain/Related) and Overview, going further only where a hypothesis needs it.
3. A few docs from **other** domains where a hypothesis is plausible (e.g. does `communication/email-preferences` overlap `ui/email-templates` or `superadmin/email-management`?).
4. The merge test in the "Merge Fit" section of the skill's `SKILL.md`, given by full path (the agent cannot resolve a relative one) for it to read, not restated, so every agent judges by one definition.
5. The return table: candidate pair/group, one-line reason, verdict (merge / keep separate), and for each doc in the pair its LLM-CONTEXT `Last updated` date beside its last commit date (`git log -1 --format=%cs -- <path>`), since a stale doc can look like overlap that a current one already resolved.

Verdicts stay in the agent on purpose, departing from `explore-delegation.md`'s gather-only rule: judging overlap needs both docs' full content, and collecting it inline would read every doc twice. That leaves each verdict provisional, so one gets your own spot-check before it reaches the merge.

## Step 3: Compile and present

The candidates shown are those with a **merge** verdict. The keep-separate rows shrink to one line, "N pairs checked, correctly separated", since a long list of correctly separated docs buries the real ones. A keep-separate pair whose boundary neither doc states (its `Domain: ...; not here:` line, or `tasks/<domain>/CLAUDE.md`) is the exception: readers routed by the index land in the wrong folder of such a pair, so it goes under the table as a boundary to write down, with the agent's one-line reason as suggested wording. The scan still writes nothing. Note any batch's inventory drift above the table, so the user sees what the scan may have missed.

The surviving candidates make one table, the same format the merge plan (`../SKILL.md` Step 2) reads:

```
| Source | Merge Into | Reason |
|--------|-----------|--------|
| payment/stuck-payment, payment/consolidated-payment | payment/gateway → payment/module | Same 2C2P callback pipeline, same tables, explicit mutual Related refs |
| statement/agency-leaderboard | report/pm-reports | Planned Phase-2 SA view, explicitly reuses IncomeCalculationService + existing UI pattern |
```

## Step 4: Hand off

Where the user only asked what overlaps, the table is the answer. Where they asked to merge, each confirmed group enters `../SKILL.md` at Step 1.

**Zero confirmed groups counts once the sweep is shown able to have returned something.** A clean sweep and a silently failed one print the same Step 3 line, and delegated batches that mis-scoped their `ls`, read the wrong domain dirs or returned an empty table contribute zeros that add up to a confident N. Three things show it:

1. **N reconciles against the TREE, not the Step 1 inventory.** Diff a fresh `ls -d tasks/*/` against the union of domains the batches reported. Step 1 is a delegated call, so an inventory that drops a domain sends every batch the short list, and they reconcile perfectly against it. Measured 2026-09-17: an inventory returned 20 of 22 domains, omitting `ui/` (13 docs) and `ticket/` (1), four batches flagged no drift, and the one merge candidate in the sweep sat in the unassigned domain. A domain absent from the batches is a failed sweep, listed or not.
2. **At least one batch returned a non-trivial `keep separate` verdict with a stated reason.** A batch whose every row is bare "no overlap" never read the docs.
3. **Your own spot-check of one `keep separate` pair**, since with no candidate nothing else forces you to read a doc.

A failure sends the affected batch round again rather than the sweep being reported clean. With all three holding, the Step 3 summary is the terminal output. (`../SKILL.md` Step 5 carries the same control on its post-delete scan.)
