# Timeline (Gantt) tab {#timeline-tab}

Read when a client asks for a Gantt chart, a timeline or a schedule inside the tracker, or before changing `scripts/build_timeline.py`.

## Why this shape {#shape}

A client gets a summary roadmap; the row-by-row Gantt is the team's internal view (Smartsheet's Gantt vs roadmap comparison: a Gantt is "Task-level" for "Internal teams", a roadmap "Summary-level; focuses on phases, themes, or major deliverables" for stakeholders). So the tab puts the project milestones on top and folds the open questions into one collapsed row per owner, each showing how many answers fall due each week. Opening a group shows its questions with a diamond in the due week.

It stays a formula grid inside the tracker because:
- the client already works in that sheet;
- Google Sheets' own Timeline view (Insert > Timeline) needs a paid Workspace edition to create, and its help page states neither a live refresh nor a one-day marker;
- a task board's public Gantt link shows the agency's internal cards;
- no tool can put a live chart inside a cell (`IMAGE()` shows only a static picture).

## Building it {#build}

`scripts/build_timeline.py timeline.json --into <spreadsheetId> [--replace]` adds the tab to an existing tracker. `examples/timeline.json` is a worked config. The config holds:
- the tracker tab and its column letters (No, question, owner, status, needed-by);
- the closed statuses, and the statuses that mean "our turn" (shown blue);
- the parties and their colours, the typed milestones, and the start Monday and number of weeks;
- the owners, each with a capacity (its spare rows);
- the "Needed for" labels.

Choosing the config values:
- **`owner`** can be any tracker column whose values come from a fixed list: "Next action by" groups by person, as `examples/timeline.json` does over `examples/client-asks.json`. To group by department, add a Department dropdown column to the tracker config and rebuild the tracker first, then point `owner` at it. The `owners` list must name every value used, spelt the same.
- **`capacity`** is the spare rows per group. Use the most open rows that owner has ever had, plus about half again.
- **`needed_for.rows`** maps a tracker row No to the milestone its answer feeds. Read each row against the signed scope's stage list. `default` covers the rest.
- **`first_row`** is the tracker's first data row (4 for a sheet `build_tracker.py` made).

The tab is built **hidden** by default, at position 1 beside the tracker. Milestone dates in a sheet the client reads commit the sender to them, so the person who owns dates and commercial terms agrees them before it is unhidden. Hiding is not privacy, though: anyone with edit rights can unhide a tab.

## Words on the tab {#words}

**A "Needed for" label claims no more than the contract.** Take each label from the signed quotation or scope's stage split, and check every label that names a deadline against the line it rests on. A question labelled as holding up go-live is wrong when the contract names a manual fallback that covers launch. A late answer only moves a date the contract ties to it, so name the stage it feeds ("Stage 1") rather than a build week it does not block. A later-stage question can still be due early, and the subtitle says why (answers come early so each stage can be planned).

## What breaks {#traps}

| Symptom | Cause | Fix |
|---|---|---|
| Every formula on the tab shows `#REF!` | `build_tracker.py --replace` deleted the tracker tab it pointed at (Sheets never re-binds a deleted tab, even one recreated under the same name) | Run `build_timeline.py --replace` after every tracker rebuild |
| `#REF` in a group | Its owner outgrew the block's capacity | Insert rows inside the block, or rebuild with a larger `capacity`. Do not wrap the formula in `IFERROR`, which hides the overflow |
| A tracker row appears in no group | Its owner cell is empty, or holds a value missing from `owners` | An empty owner is left out of every count. A value missing from `owners` is still counted in the totals, so totals above the groups' sum mean an owner to add to the config |
| A run fails part-way | A bad request after the build started | The script builds under "<tab> (new)" and swaps only at the end. On failure it removes the half-built tab, and the old one is untouched |
| "Needed for" shows the default on a new row | Its No is not in `needed_for.rows` | Add it to the config and `--replace`, or type it into the hidden lookup |
| Labels vanish after deleting spare rows | A helper table shared the deleted rows | The script puts the lookup below every block; keep it there |
| A PDF export of the tab is blank | Google exports a hidden tab blank | Copy the tracker tab into a private scratch spreadsheet under the same name, run the script there with `"hidden": false`, and export that |
| The skill says never hide columns, yet the lookup columns are hidden | The lookup holds only milestone labels, nothing internal; hiding just keeps it out of the way | Fine for labels. Never put anything there the client must not read |
| `batch_update` 400 on a colour rule | Conditional formatting allows only bold, italic, strikethrough, text and background colour | No borders in a rule |
| The "+" sits under each group | Row-group controls default to after the group | The script sets `rowGroupControlAfter: false` |
