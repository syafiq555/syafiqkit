# Scan every domain for overlaps

A parallel scan of every `tasks/<domain>/*/current.md` for subsystem overlaps across domain boundaries, when nobody yet knows which docs overlap. A user who asked whether docs overlap has not agreed to lose any, so keep the scan read-only: edit, merge and delete nothing until its table is in front of them. This is unenforced, so holding it is on you.

## Step 1: Inventory

Your own `ls -d tasks/*/` (one call) is the authority for which domains exist. Hand the file listing under them to `Explore`, returned as raw paths per `../../_shared/references/explore-delegation.md` and grouped by domain: every `tasks/<domain>/<feature>/current.md`, plus `_archive/`, flat `tasks/<domain>/<feature>.md`, `decisions/*.md` siblings, and the files a `.claude/syafiqkit.json` `taskDocs` pattern names (📖 `../../_shared/references/task-doc-setting.md`).

Every batch is assigned from this inventory, so a domain it omits goes unreported, and only Step 4's control would catch it.

## Step 2: Fan out verification + candidate-finding

Batches of up to 6 domains keep each agent's context light, one `Explore` agent per batch, all dispatched in one message, since a read-only sweep is safe to fan out widely (parallelism rule: `../../_shared/references/explore-delegation.md`). Wait for each batch's completion notification, since reading its domains inline meanwhile pays for the same facts twice.

Batches follow domains rather than hypotheses. A cross-domain overlap (e.g. `statement/agency-leaderboard` belonging in `report/pm-reports`) surfaces only if the agent holding one domain also reads the other, so each prompt names the sibling domains to cross-check, picked from shared nouns in domain names or shared tables in CLAUDE.md.

An agent starts from its prompt alone, so the prompt carries:
1. Its assigned domain dirs, to be confirmed against the Step 1 inventory by `ls`, which shows what exists where a `find`/`grep` result only describes its query, with any drift flagged.
2. How deep to go: each `current.md`'s LLM-CONTEXT block (Status/Domain/Related) and Overview, further where a hypothesis needs it.
3. A few docs from **other** domains where a hypothesis is plausible (e.g. does `communication/email-preferences` overlap `ui/email-templates` or `superadmin/email-management`?).
4. The full path of the skill's `SKILL.md` (the agent cannot resolve a relative one), for it to read the "Merge Fit" merge test there. Pointing beats restating, so every agent judges by one definition.
5. The return table: candidate pair/group, one-line reason, verdict (merge / keep separate), and for each doc in the pair its LLM-CONTEXT `Last updated` date beside its last commit date (`git log -1 --format=%cs -- <path>`), since a stale doc can look like overlap that a current one already resolved.

Verdicts stay in the agent on purpose, departing from `explore-delegation.md`'s gather-only rule: judging overlap needs both docs' full content, and collecting it inline would read every doc twice. That leaves each verdict provisional, so spot-check one yourself before it reaches the merge.

## Step 3: Compile and present

The user is looking for what to merge, and a long list of correctly separated docs buries it: show **merge** verdicts as candidates and shrink the rest to one line, "N pairs checked, correctly separated". The exception is a keep-separate pair whose boundary neither doc states (its `Domain: ...; not here:` line, or `tasks/<domain>/CLAUDE.md`), because readers routed by the index land in the wrong folder of such a pair. It goes under the table as a boundary to write down, with the agent's one-line reason as suggested wording. The scan still writes nothing. Any batch's inventory drift goes above the table, so the user sees what the scan may have missed.

Candidates make one table, in the merge plan's format (`../SKILL.md` Step 2):

```
| Source | Merge Into | Reason |
|--------|-----------|--------|
| payment/stuck-payment, payment/consolidated-payment | payment/gateway → payment/module | Same 2C2P callback pipeline, same tables, explicit mutual Related refs |
| statement/agency-leaderboard | report/pm-reports | Planned Phase-2 SA view, explicitly reuses IncomeCalculationService + existing UI pattern |
```

## Step 4: Hand off

A question about what overlaps is answered by the table. A request to merge takes each confirmed group into `../SKILL.md` at Step 1.

A silently failed sweep prints the same Step 3 line as a clean one, because batches that mis-scoped their `ls`, read the wrong domain dirs or returned an empty table still add up to a confident N. So zero confirmed groups is an answer once the sweep is shown able to have returned something:

1. **N reconciles against the TREE**, meaning a fresh `ls -d tasks/*/` diffed against the union of domains the batches reported. Step 1's listing is delegated, so an inventory that drops a domain sends every batch the short list, and they reconcile perfectly against it. Measured 2026-09-17: an inventory returned 20 of 22 domains, omitting `ui/` (13 docs) and `ticket/` (1), four batches flagged no drift, and the one merge candidate in the sweep sat in the unassigned domain. A domain absent from the batches is a failed sweep, listed or not.
2. **At least one batch returned a non-trivial `keep separate` verdict with a stated reason.** A batch whose every row is bare "no overlap" never read the docs.
3. **You have spot-checked one `keep separate` pair yourself**, since with no candidate nothing else puts a doc in front of you.

On a miss, send the affected batch round again before calling anything clean. With all three holding, the Step 3 summary is the final output. (`../SKILL.md` Step 5 carries the same kind of control on its post-delete scan.)
