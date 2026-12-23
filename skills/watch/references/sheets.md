# Watching shared sheets

Not here: scheduling, one job, stopping, unattended rules and how to alert → `../SKILL.md`; the scheduled prompt's exact text → `worked-example.md`.

## Setup {#setup}

Each sheet's id and layout are often already in CLAUDE.md, CLAUDE.local.md, a tracker config JSON or the tracker's own task doc (which records teammates who joined after the config was written), so look there before putting a question to the user. The session needs these written down:

- **Tracker:** id, reply column (e.g. `Tracker!F2:F200`), status column, ask column, `myNames` (every name your side signs with, teammates included), the colours your side writes in and the client's colours, and which statuses mean our turn.
  - **Colours:** `mine` defaults to black and uncoloured text, so where a tracker colours your side's lines (a `setup-tracker` config's `person_colours`), add those colours to `mine`, or every row with a seeded line of yours lists as awaiting a reply.
  - **Whose turn:** a status that names who acts next settles it. A tracker with no status column has no handoff to read, so there every client line after ours is our turn.
- **Test workbooks:** id, the summary tab with its counts, the defects tab, and the tester columns on each role tab (tester, date, remarks).
- **Chat space** (when the user names one beside the sheets, or the project's instructions say a check of these sheets covers one, such as its team space): its `spaces/...` name from the project's instructions or `spaces_list`. A space has no `modifiedTime`, so its gate is the newest message seen, held in the baseline by time and `message:` name.

## Each check {#checks}

Steps 1 to 5 are the sheet reads. The peer check and the second look before alerting are `../SKILL.md` § Each check: on sheets, "our turn" there covers what the tracker, a workbook or a space showed, the item is usually a row, and a row that gains a line after a peer claimed it goes back to that peer to ask again.

1. **Did anything change?** `drive_file_get` on each sheet returns `modifiedTime`, and a status-only cell edit does move `modifiedTime` (measured). When no sheet has moved since the last check and no watched Chat space has a newer message (step 5 reads it), report one quiet line giving each sheet's `modifiedTime` and each space's newest message time, and stop there. The gate saves reads on quiet checks and does not prove correctness, so the first check of a session reads in full.
2. **Tracker.** Run `cells_awaiting_reply` with `statusColumn`, `askColumn` and `myNames`; it lists rows with a client line after ours. The aim is the rows that need the user: those whose status is our turn, or whose last line asks us something. Many other listed lines just pass the item to someone on the client's own side ("pls review", "noted").
   - **Unlisted shades:** a teammate can write in a shade no config lists (`#37751c` beside `#38761d`). A listed line signed by someone on your side shows that, so add the name to `myNames` and the colour to `mine` and report from a rerun.
   - **Our-turn rows with nothing new** still get read, since our own last line may promise something that later work has kept or overtaken. One read of the whole status column finds them, Closed rows included (which `cells_awaiting_reply` leaves out), and step 3 diffs the same read. `alsoRead` doesn't cover this, as it numbers the rows the reply check lists.
   - **Naming rows:** that read comes back unnumbered (an empty row is `[]`, trailing ones are dropped), so each row goes by its cell: the range's first row plus the entry's index, computed rather than counted by hand, since a miscount names another row. Where the tracker numbers its own rows, report both ("No 47, Tracker!F48"), as that number need not match the sheet row.
   - **Closed rows:** a client who writes on a Closed row ("still not working") without changing its status is invisible to the reply check, since `statusColumn` drops Closed rows before looking. A second `cells_awaiting_reply` run with `skipStatuses` set to every open status lists the Closed rows with a client line after ours. Most are sign-offs ("verified", "done reviewed", "closed as duplicate"), so record each one's last line in the baseline, and raise a Closed row only when its line is new since the last check and asks something.
   - **Lines already replied to** are invisible to both runs above, so a first check, or a moved tracker `modifiedTime`, also takes a reverse `cells_awaiting_reply` run: `mine` is every client colour (hex or `default`, from the tracker config, setup or `theirColours`, leaving out `signed:` entries), with no `myNames` or `statusColumn`, and `alsoRead` the number column over the same rows. Split the range into blocks if the result overflows. The second look before alerting and the unattended run skip this read.
      - A result with a `yourLast` is a row where another colour wrote after the client: `yourLast` is the client's last line, `theirs` what followed.
      - A new client line (dated since the last check and not named before) is an "answered, already replied" line. Where `theirs` alone is new and all its `theirColours` are your side's, our side added a line, often the edit nothing else explained. Any other colour there on a new line is a client's, so add it to `mine` and run again.
      - No `yourLast` means no line in the colours you gave, so an unfamiliar colour on a new line is also one to add and rerun.
      - A line typed in your side's colour, left undated, or dated only above its last line can slip past. When nothing turns up, the run shows that the edit was not identified, so report that rather than "nothing changed".
3. **Status-only moves.** A row that closed or changed hands adds no text, so the reply check never shows it, and a count such as `skippedByStatus` holds steady when one row closes as another reopens. Comparing each row's status from step 2's read with the last check's catches these; report each moved row with its old and new status.
4. **Test workbooks.** Compare the summary counts with the last check's, and read the defects tab and each role tab's tester columns. Ask for the compared columns (check ID, status, tester, date, remarks) as separate ranges per tab, since whole rows overflow the tool's output limit (eight role tabs came back at 145,000 characters). A tester can move a status without writing a name or remark, so the first check records check ID and status on every role tab, which counts alone would miss. A new Fail, a new defect, or a tester line after our last reply needs the user.
5. **Chat space**, when one is watched. Read the messages since the newest one held (on a first check, today's). Raise only a message that tags the user (or everyone), asks them something, or needs their answer, with nothing from them after it in that thread. A teammate's thread they can carry is one report line rather than an alert, and a message the user posted counts as seen. Teammates keep posting and a reply drafted against an older read repeats them, so read that thread again before any reply goes out.

## What to hold between checks {#baseline}

Hold in the baseline each sheet's `modifiedTime`, each Chat space's newest message, each tracker row's status, each Closed row's last client line, the summary counts, the last tester line per check, and each row the user said to leave with its last line at the time.

**Unattended run** (`../SKILL.md` § Unattended run): the state is saved to a file on the user's Mac, so it carries no cell text or people's names. What tells new from seen is enough: sheet ids with `modifiedTime`, row numbers with status, summary counts, check ids with status, each watched space's newest message time and its `message:` name (an id, not a person's name), and for each Closed row and each check's tester remark the last line's date stamp and length. The alert names the row, and a row already raised stays quiet until its last line or status moves.

## The scheduled job {#scheduled-job}

The prompt runs the change gate itself and loads this skill only when a sheet or a watched space has moved, because loading it on every firing drives the compaction that wipes the baseline. Take its exact text from 📖 `worked-example.md` § The scheduled prompt.

## Reporting on sheets {#reporting}

- The user reads "nothing else" as "they answered nothing", so the report names every row with a client line since the last check (today's, on a first check), whether or not it is our turn and even when our reply already follows it. Step 2's reverse run finds those, one line each: "answered, already replied". A row whose question a meeting or a signed document has since settled (the project's task doc shows which) belongs in the report too.

## Replying in the sheet {#replying}

Replying is a separate step that follows the project's tracker rules.

- **Drafting:** a line written in the session's own words carries the check's vocabulary to a client who never saw it, so draft each sheet line through `casual-message`, with those rules as its register.
- **Facts first:** the client plans on what they read, and a corrected line still leaves them having read the wrong one. So before the write, confirm each line that says what the system does, what a setting allows or what was agreed where that fact lives (the code or the live setting, the signed document, the meeting record). This check is unenforced.
  - A go-ahead to post covers the wording, not the facts: a line that fails the check, or that nothing can confirm, stays unwritten while you show the user what the source says and ask again.
  - A batch too long to check closely by hand is split into single claims for `haiku` checkers, each answer quoting the file and line it rests on. Open the source yourself for every claim they flag and every claim about what someone can change or see.
  - Fifteen replies posted on a partial check (24/12/2026) had five to correct, one telling staff they could change something they could not.
- **Writing:** write with `cell_append_line`, which keeps each person's colours and writes black unless given the writer's own colour.
- **Go-ahead:** a pick that already says what to tell them ("just ask them to do it", "tell her it's fixed") is the go-ahead, and one answer from the user is enough: draft the line, write it, and show what was written in the report. A line that says something the user did not choose (a fact you had to work out, a new commitment) reaches the client in their name, so ask again before writing it.
- **Fix requests:** a row the user asked to have fixed counts as picked for a plain "fixed, live on X" line, which `ship` writes once the deploy is verified. Anything more (a partial fix, a new commitment) still goes back to the user before it is written.
