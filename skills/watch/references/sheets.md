# Watching shared sheets

Not here: scheduling, one job, stopping, unattended rules and how to alert → `../SKILL.md`; the scheduled prompt's exact text → `worked-example.md`.

## Setup {#setup}

Before asking, look for each sheet's id and layout in CLAUDE.md, CLAUDE.local.md, a tracker config JSON and the tracker's own task doc (which records teammates who joined after the config was written). Write down, for this session:

- **Tracker:** id, reply column (e.g. `Tracker!F2:F200`), status column, ask column, `myNames` (every name your side signs with, teammates included), the colours your side writes in and the client's colours, and which statuses mean our turn.
  - **Colours:** `mine` defaults to black and uncoloured text, so a tracker that colours your side's lines (a `setup-tracker` config's `person_colours`) needs those colours added to `mine`, or every row with a seeded line of yours lists as awaiting a reply.
  - **Unlisted shades:** a teammate can write in a shade no config lists (`#37751c` beside `#38761d`), so when a listed line is signed by someone on your side, add that name to `myNames` and its colour to `mine` and run the check again before reporting.
  - **Whose turn:** when the status names who acts next, only that status is our turn. A tracker with no status column has no handoff to read, so every client line after ours is our turn.
- **Test workbooks:** id, the summary tab with its counts, the defects tab, and the tester columns on each role tab (tester, date, remarks).
- **Chat space** (when the user names one beside the sheets, or the project's instructions say a check of these sheets covers one, such as its team space): its `spaces/...` name from the project's instructions or `spaces_list`. A space has no `modifiedTime`, so its gate is the newest message seen, held in the baseline by time and `message:` name.

## Each check {#checks}

Steps 1 to 5 are the sheet reads. The peer check and the second look before alerting are `../SKILL.md` § Each check: on sheets, "our turn" there covers what the tracker, a workbook or a space showed, the item is usually a row, and a peer's claim is asked again when the row gains a line.

1. **Did anything change?** `drive_file_get` on each sheet returns `modifiedTime`. If no sheet moved since the last check and no watched Chat space has a newer message (step 5 reads it), report one quiet line giving each sheet's `modifiedTime` and each space's newest message time, and stop. A status-only cell edit does move `modifiedTime` (measured). The gate only saves reads on quiet checks and does not prove correctness; the first check of a session reads in full.
2. **Tracker.** `cells_awaiting_reply` with `statusColumn`, `askColumn` and `myNames`.
   - **What needs the user:** a listed row is a client line after ours, but many of those lines just pass the item to someone on their own side ("pls review", "noted"). Only a row whose status is our turn, or whose last line asks us something, needs the user.
   - **Our-turn rows with nothing new:** read the rows whose status is our turn even when nothing new arrived: our own last line may promise something that later work has kept or overtaken. Find them by reading the whole status column once (Closed rows included, which `cells_awaiting_reply` leaves out); step 3 diffs the same read. `alsoRead` numbers only the rows the reply check lists, so these rows still need this read.
   - **Naming rows:** that read comes back unnumbered (an empty row is `[]`, trailing ones are dropped), so name each row by its cell: the range's first row plus the entry's index, computed rather than counted by hand. Where the tracker numbers its own rows, report both ("No 47, Tracker!F48"), since that number need not match the sheet row.
   - **Closed rows:** a client who writes on a Closed row ("still not working") without changing its status is invisible to the reply check, since `statusColumn` drops Closed rows before looking. So run `cells_awaiting_reply` once more with `skipStatuses` set to every open status, which lists only Closed rows with a client line after ours. Most will be sign-offs ("verified", "done reviewed", "closed as duplicate"), so record each one's last line in the baseline, and raise a Closed row only when its line is new since the last check and asks something.
   - **Lines already replied to** are invisible to both runs above. On a first check, and when the tracker's `modifiedTime` moved, run `cells_awaiting_reply` in reverse: `mine` is every client colour (hex or `default`, from the tracker config, setup or `theirColours`, leaving out `signed:` entries), with no `myNames` or `statusColumn`, and `alsoRead` the number column over the same rows. Split the range into blocks if the result overflows. A result with a `yourLast` is a row where another colour wrote after the client: `yourLast` is the client's last line, `theirs` what followed. A client line that is new (dated since the last check and not named before) is an "answered, already replied" line; where only `theirs` is new and all its `theirColours` are your side's, say our side added a line, often the edit nothing else explained; any other colour there on a new line is a client's, so add it to `mine` and run again. No `yourLast` only means no line in the colours you gave, so an unfamiliar colour on a new line means add it and run again. A line typed in your side's colour, left undated, or dated only above its last line can slip past: so when nothing turns up, the report is that the edit was not identified, which is all the run shows, not that nothing changed. The second look before alerting and the unattended run skip this read.
3. **Status-only moves.** Compare each row's status with the last check's, using the status read from step 2: a row that closed or changed hands adds no text, so the reply check never shows it, and a count such as `skippedByStatus` holds steady when one row closes as another reopens. Name each row that moved, with its old and new status.
4. **Test workbooks.** Diff the summary counts against the last check, read the defects tab, and read the tester columns on each role tab. Request only the compared columns (check ID, status, tester, date, remarks) as separate ranges per tab: whole rows overflow the tool's output limit (eight role tabs came back at 145,000 characters). A tester can move a status without writing a name or remark, so the first check records check ID and status on every role tab, not counts alone. A new Fail, a new defect, or a tester line after our last reply needs the user.
5. **Chat space**, when one is watched. Read the messages since the newest one held (on a first check, today's). Raise only a message that tags the user (or everyone), asks them something, or needs their answer and nothing after it in that thread is from them; a teammate's thread they can carry is one report line, not an alert. A message the user posted counts as seen. Before any reply goes out, read that thread again, since teammates keep posting and a reply drafted against an older read repeats them.

## What to hold between checks {#baseline}

Hold in the baseline each sheet's `modifiedTime`, each Chat space's newest message, each tracker row's status, each Closed row's last client line, the summary counts, the last tester line per check, and each row the user said to leave with its last line at the time.

**Unattended run** (`../SKILL.md` § Unattended run): the state holds only sheet ids with `modifiedTime`, row numbers with status, summary counts, check ids with status, each watched space's newest message time and its `message:` name (an id, not a person's name), and for each Closed row and each check's tester remark the last line's date stamp and length. The alert names the row, and a row already raised stays quiet until its last line or status moves.

## The scheduled job {#scheduled-job}

The prompt runs the change gate itself and loads this skill only when a sheet or a watched space moved, because loading it on every firing drives the compaction that wipes the baseline. Read 📖 `worked-example.md` § The scheduled prompt for its exact text.

## Reporting on sheets {#reporting}

- Whether or not something is our turn, the report names every row with a client line since the last check (today's, on a first check), even when our reply already follows it, or the user reads "nothing else" as "they answered nothing". Step 2's reverse run finds them. One line each: "answered, already replied". Also name a row whose question a meeting or a signed document has since settled, read from the project's task doc.

## Replying in the sheet {#replying}

Replying is a separate step that follows the project's tracker rules.

- **Drafting:** every line drafted for the sheet goes through `casual-message`, with those rules as its register: a line written in the session's own words carries the check's vocabulary to a client who never saw it.
- **Facts first:** before the write, each line that says what the system does, what a setting allows or what was agreed is confirmed where that fact lives (the code or the live setting, the signed document, the meeting record), since the client plans on it and a corrected line still leaves them having read the wrong one. A go-ahead to post covers the wording, not the facts. A batch too long to check closely by hand is split into single claims for `haiku` checkers, and you open the source yourself for each claim they flag. Fifteen replies posted on a partial check (24/12/2026) had five to correct, one telling staff they could change something they could not.
- **Writing:** use `cell_append_line`, which keeps each person's colours and writes black unless given the writer's own colour.
- **Go-ahead:** a pick that already says what to tell them ("just ask them to do it", "tell her it's fixed") is the go-ahead: draft the line, write it, and show what was written in the report, so the user is asked once. Ask again only when the text says something the user did not choose (a fact you had to work out, a new commitment).
- **Fix requests:** a row the user asked to have fixed counts as picked for a plain "fixed, live on X" line, which `ship` writes once the deploy is verified; anything more (a partial fix, a new commitment) still asks.
