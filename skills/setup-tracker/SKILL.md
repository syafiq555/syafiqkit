---
name: setup-tracker
description: >
  Set up or restructure a shared Google Sheets tracker for client asks, change requests, issues and
  what each side owes, plus a Gantt timeline tab. Use whenever a client cannot tell what is waiting on
  them. Phrases: "set up a tracker", "issue log", "put a gantt chart in the tracker".
  Not UAT scripts (uat-script).
---

# Set up a tracker

A shared tracker works when anyone who opens it can answer "what is waiting on me?" in one glance, without a guide. Readers are often non-technical (a client, an operations lead), so the sheet explains itself through its words, colours and layout.

## Read the context first

A rebuild with the script drops what is typed in a live sheet, so when the thing to improve is a Google Form's answer sheet, or one whose rows are marked by fill colour, add to it in place, reading 📖 `references/form-response-sheet.md` before touching it.

The shape comes from the project rather than a default, so find these out before designing:

- **Who reads it and who writes in it.** Internal things (build-card links, effort figures, internal names) stay out of a client's view and live in the team's master sheet, or in the team's chat, task board or a conversation when both sides type in one sheet.
- **The parties whose turn it can be.** Usually us, them and a third party (a bank, a host, a supplier), each named in its status ("With Studio", "With Acme"). "Your reply needed" and "With us" read right only on a sheet one side opens. Once both sides edit it, "you" and "we" point at different people depending on who is reading, and "the client" talks about the reader in the third person.
- **Whose Google account owns it.** A side-work or personal-client sheet may belong in a personal account, not the work one the sign-in uses, so ask before building. A wrong owner means a rebuild, since a spreadsheets-only token cannot move or share the file.
- **What actually arrives.** Take the Type list from what really comes in (bugs, change requests, questions, content the client owes), as the existing tracker, the client's messages or the project's task docs show it; a generic list misses it.
- **Milestones.** UAT, go-live and handover give "Needed by" its meaning. Without them the date column stays empty.
- **Where the build work lives.** Cards in ClickUp, Jira or Linear are linked from the tracker rather than copied, because re-typing one update in three places is the commonest reason trackers go stale.
- **Locale.** The date format, time zone and language of the people reading it.
- **Whether the owner will install `onEdit.gs`**, since the columns depend on it (Replies, History and `onEdit.gs` below).

With an existing tracker, look at it read-only before proposing anything, and list its problems with row evidence (a cell grown into a chat log, a status meaning two things, a column holding two meanings, values outside the dropdown, secrets pasted in). Those are what the new layout has to fix, and what makes the proposal convincing to its owner.

**When the people who will answer already work in another tracker with the same team, its layout outranks the defaults below**, as does a running-log shape the owner already runs: 📖 `references/shared-log-layout.md` has the column names, status words, colours and font to copy. A Needed by column stays even when that layout has none: a deadline written into a log cell sinks under later replies and nothing turns it red (two rows were already past due unseen in one rebuild).

## Moving a live tracker over

Restructuring a sheet a client is using mid-milestone is the owner's decision, so the owner's yes comes before any change to it. Build the new layout as a separate file, which leaves the client's sheet as it is meanwhile, and map the old statuses to the new ones, carrying each row's history across.

## The shape that works

Published issue-log and change-log templates (what they share, and sources, in `references/research.md`) leave one thing out: **none says whose turn it is**, and that is the column a shared tracker lives or dies on. This skill adds the following.

### Status: whose turn it is

- **Status is whose turn, in plain words**, e.g. With Studio · With Acme · Studio done, please check · Waiting on third party · Closed. With two parties, "Pending Studio · Pending Acme · Closed" is enough if the owner prefers it. "The other side must answer" stays apart from "done, please verify": merged, they make half the list look stuck on the client.
- **When the answerers open the sheet, it is how the asks reach them,** so seed each unsent ask as its answerer's turn and share the sheet with the message that carries it. Seeded as the owner's turn ("With Syafiq", "To raise with client"), the counts show the owner's to-do list and every row reads stuck on the person sending it. "To raise" suits only a sheet the answerers never open.
- **Closing:** a second closing status such as "Not proceeding" keeps a declined ask from reading as done. A duplicate closes with "Duplicate of #12" as its latest update; an ask that turns out to be two becomes two rows, each saying "Split from #12".

### Columns, dates and tabs

- **Raised by and Next action by are separate columns.** One "Owner" column ends up meaning both. For an internal team, a Next action by dropdown of people lets each filter to their rows. Where most rows sit with one person, a row of counts per person above the status counts shows it: a status strip reading "Waiting on client: 1" hid that 24 of 28 rows were one person's turn.
- **Dates: Raised, Needed by, Closed, plus Updated.** Updated drives the "waiting too long" colour.
- **A new tracker sets `"summary": true`** (asks counted by type and status): left off, the owner asks where the summary is.
- **Decisions get their own tab,** holding any answer that settles how something works, with a date and who decided it, so it isn't buried in History.
- **Change requests carry the scope answer:** whether it is in the quote, in the latest update (or a column, for an internal tracker), so extra work is visible when it is agreed.
- **New asks go in a new row at the bottom,** where the numbering, dates and starting status fill themselves in. A Google Form for intake is possible, but its answers land in their own tab and need folding in, so a form suits only when the people raising asks should not see the list.

### Replies, History and `onEdit.gs`

- **Replies: a one-line Latest update, plus a History cell with dated replies, newest first.** The current state sits at the top and the record stays in the row where people already type; a separate updates tab gets skipped by non-technical readers.
- **History and Updated need `onEdit.gs`**, so ask before building whether the owner will install it (or let you install it in their browser). The handover says History stays frozen until it is in: a sheet handed over with the script called optional drew "so how the history updated?".
- **An owner who won't install it** gets columns nobody keeps up ("abit hassle later need to keep updating"), so drop both, and the amber rule goes with Updated. No, Raised and Closed become typed by hand, since the script is what fills them. The record then lives in the Latest update cell, where rewriting erases the earlier replies, so each reply, the seeded first line included, is its own line starting with who and the date ("Syafiq 07/11: ..."), added under the earlier lines with an append call. Google's edit history is not a record a client reads, and an update written over the cell erased the earlier reply until the owner asked to "keep the trail".

### Words and looks

- **Words written for the other side.** A proposed default reads as a suggestion they can accept or change ("Suggested: Choice as one seller. Kindly confirm."), where "we assume" reads as decided. A question is spoken as courtesy, not as an order: "Will you be able to …?" for something they must do, a suggestion they can answer "ok" to for the rest, wording varied across rows (`../casual-message/references/client-messages.md#client-writing` has the reasoning). A third-person "Will Acme submit …?" reads as a command. Type values stay neutral ("Information needed", not "Info we need"), and a heading says what to do in its column ("Latest update / reply"). A seeded Latest update tells whoever answers where the question stands (what happens today, the suggestion, what it blocks); whose turn it is already sits in Status, so the owner's working note ("drafted, not yet sent") goes elsewhere. The tab and title carry the team's own name for the sheet (a decisions tracker is not "Asks"), since the example's defaults rarely match it. On one client tracker, rows worded from the agency's side drew "be respectful this world doesnt revolve around [the agency]".
- **The sheet carries its own explanation, in place of a tutorial tab.** Counts go across the top of the main tab (With Acme · With Studio · Waiting on third party · Overdue). Status chips are coloured by whose turn it is. Columns run in reading order, and the record columns (Updated, History, Raised by, Raised, Closed) sit at the right in dark grey. A column that needs explaining is a sign to rename or drop it.
- **Every column stays visible, the record columns included.** A reader looking for History doesn't find the "+" and asks where it went.
- **Red marks past Needed by, amber a "please check" left too long.** Closed rows fade to mid-grey, still readable.
- **Anyone with the link can read the sheet, so it holds no passwords, keys or tokens.** Unenforced: `build_tracker.py` does not scan for secrets.

## Build it

`scripts/build_tracker.py` builds the whole sheet from one JSON config: a minimal Table with a grey heading row, dropdowns that reject other values, coloured status chips, a counts strip, a saved filter view per count (so "With Acme: 6" is one click from those rows, soonest Needed by first), red and amber rules, frozen headings, warning-only protection and any extra tabs. With an `updated` or `history` column in the config it also writes `onEdit-<tab>.gs`; without either, none. It checks the config before touching Google, and on a failed request removes a half-built tab (with `--into`) or prints the half-built spreadsheet's link to delete. `examples/client-asks.json` is a worked config for an agency and its client: change its parties, statuses, types and columns. Column roles, config options, the summary tab and the pivot re-pointing on `--replace` are in 📖 `references/build-details.md`, for writing or changing a config.

The script needs Python 3.9 or later and nothing outside the standard library. Plugin updates replace the plugin folder, so copy the example config into the user's project and edit that copy, and run the script by its full path so it works from any folder:

```bash
python3 -I "${CLAUDE_SKILL_DIR}/scripts/build_tracker.py" my-tracker.json
python3 -I "${CLAUDE_SKILL_DIR}/scripts/build_tracker.py" my-tracker.json --into <spreadsheetId>   # add as a new tab
python3 -I "${CLAUDE_SKILL_DIR}/scripts/build_tracker.py" my-tracker.json --into <spreadsheetId> --replace   # rebuild that tab, same link
```

The build signs in with the plugin's `gsheets-mcp` sign-in, so the sheet lands in that sign-in's account: confirm which account with the user before building. 📖 `references/sign-in.md` covers the sign-in check, the fallbacks (`SHEETS_TOKEN`, `GSHEETS_CONFIG_DIR`), the Workspace `org_internal` refusal, where the file lands and who shares it. Open it before a first build, when no sign-in exists, or when the sheet belongs in another account.

`"table": false` builds a plain sheet instead of a Table, and `--into` has its own behaviour (📖 `references/build-details.md` for both). Changing the script or building by hand runs into traps that silently produce a wrong-looking sheet, including rows lost by converting to a Table and back: 📖 `references/sheets-api-gotchas.md` first.

### Rebuilding with `--replace`

`--replace` builds the new tab beside the old one, then deletes the old tab and gives the new one its name and table name, so the link stays the same. It rebuilds from the config, so anything typed in the sheet is dropped, along with formatting set by hand and hand fills. On a sheet others already use, say that and get the owner's go-ahead first (unenforced: the script does not ask). Typed content survives only through the config, so copy it back first (`pull_tracker.py my-tracker.json <spreadsheetId>`, after any session that edits the live sheet, so the config matches what the client reads). Deleting the old tab also breaks every other tab whose formulas read it, so rebuild a timeline tab right after (below). `extra_tabs` on an existing sheet keep their old rows, since only the main tab is rebuilt, so write those separately and read them back. The pull command, what it reads back and why formatting belongs in the config: 📖 `references/build-details.md`.

### Sample rows and the live record

Use made-up sample rows covering every status, so the colours and counts can be checked. A client who opens a sheet full of strangers' names and fake bugs stops trusting it, so build the real one with `--no-samples` (or delete the sample rows) before anyone else sees it. `--no-samples` drops every seeded row, so when the real tracker starts with genuine rows (questions the client already answered, kept closed for the record, plus the one open ask), put those in `sample_rows` and build without the flag. Once others type in it, the live sheet is the record and the config only seeded it: a rebuild drops their rows.

## A timeline (Gantt) tab

When the client asks for a Gantt chart or a schedule in the tracker, `scripts/build_timeline.py timeline.json --into <spreadsheetId>` adds one tab (`examples/timeline.json` is a worked config): project milestones on top, the open questions folded per owner below. All of it is formulas over the tracker tab, so it needs no upkeep apart from the rebuild after a tracker `--replace` (above). Milestone dates in the client's sheet commit you to them, so the tab is built hidden and stays hidden until whoever owns dates and commercial terms agrees them (unenforced after the build). A "Needed for" label commits you the same way, so each claims only what the signed scope does. Before building one or changing the script, 📖 `references/timeline-tab.md` gives why a summary beats a row-per-question Gantt for a client, the label rule, previewing a hidden tab and what breaks.

## Check it

Read the sheet back (the heading row, two data rows, the counts strip matching the sample rows, the date format), then look at it rendered, since truncated labels, faint text and overlapping chips only show there. Connected browsers may be signed in to different Google accounts, and the default may get "You need access", so open the sheet in each and, before acting there, read its signed-in account from the page (the `[aria-label*="Google Account"]` element). Request access only from the owner's account (unenforced). If none is the owner's, ask the user for a screenshot rather than calling it done.

## Share and hand over

Before reporting done, read the live rows from the first data row down and confirm only real ones remain, since someone else will open the sheet. Sharing is the owner's step: a sheet still set to Restricted gives its reader "You need access", so before the message goes the owner sets General access to "Anyone with the link: Editor" or adds the reader's Google address as an editor (the first suits a client reached on WhatsApp, who may not be signed in on their phone). A test from outside the owner's sign-in settles it: an anonymous `curl -s -o /dev/null -w '%{http_code} %{redirect_url}' '<sheet>/export?format=csv'` that redirects to `googleusercontent.com` means the link opens without signing in. Then hand the owner the message that goes out with the link: what is waiting on the reader, how to answer, and, without `onEdit.gs`, that History stays frozen (`casual-message` for a named person, `gchat-format` for a thread). Rows seeded as the answerer's turn read as asks nobody has sent until that message goes.

## Make it run itself

The `onEdit.gs` script and the alerts are the owner's add-ons: the build prints where it wrote `onEdit-<tab>.gs`, and they install it in Apps Script, or the agent does with the owner's browser and go-ahead. The install steps, the typed-edit test, what the script fills in and logs, and the email and Chat alerts are in 📖 `references/make-it-run-itself.md`, for installing or when the owner asks for an alert.

## Across projects, and the internal copy

Build every project tracker from the same config, so the statuses match and one roll-up can read them all. The master sheet's per-project IMPORTRANGE and QUERY block, the days-open column and the refresh limits: 📖 `references/master-rollup.md`, when building or changing the master sheet.

The client can unhide or clear hidden columns and filter views, so internal facts about an ask (the build-card link, effort, internal notes) stay off the client sheet. They live in a small table in the master, keyed by Project and No and looked up beside the imported rows.
