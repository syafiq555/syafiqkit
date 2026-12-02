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

The tab is built **hidden** by default. Milestone dates in a sheet the client reads commit the sender to them, so the person who owns dates and commercial terms agrees them before it is unhidden. Hiding is not privacy, though: anyone with edit rights can unhide a tab.

## Words on the tab {#words}

**A "Needed for" label claims no more than the contract.** Take each label from the signed quotation or scope's stage split, and check every label that names a deadline against the line it rests on. In the first build, a certificate question labelled as holding up go-live was wrong: the quotation said a manual portal route covers the first cycle. A late answer only moves a date the contract ties to it, so name the stage it feeds ("Stage 1"), never a build week it does not block. A later-stage question can still be due early, and the subtitle says why (answers come early so each stage can be planned).

## What breaks {#traps}

| Symptom | Cause | Fix |
|---|---|---|
| Every formula on the tab shows `#REF!` | `build_tracker.py --replace` deleted the tracker tab it pointed at (Sheets never re-binds a deleted tab, even one recreated under the same name) | Run `build_timeline.py --replace` after every tracker rebuild |
| `#REF` in a group | Its owner outgrew the block's capacity | Insert rows inside the block, or rebuild with a larger `capacity`. Do not wrap the formula in `IFERROR`, which hides the overflow |
| A tracker row appears in no group | Its owner cell is empty or not in `owners` | Give it an owner; the count line skips it too, so the totals still agree |
| "Needed for" shows the default on a new row | Its No is not in `needed_for.rows` | Add it to the config and `--replace`, or type it into the hidden lookup |
| Labels vanish after deleting spare rows | A helper table shared the deleted rows | The script puts the lookup below every block; keep it there |
| A PDF export of the tab is blank | Google exports a hidden tab blank | Copy the tracker and timeline tabs into a private scratch spreadsheet under the same names, unhide there, export |
| `batch_update` 400 on a colour rule | Conditional formatting allows only bold, italic, strikethrough, text and background colour | No borders in a rule |
| The "+" sits under each group | Row-group controls default to after the group | The script sets `rowGroupControlAfter: false` |
