# A Form response sheet whose state is painted on the rows

For a Google Form's answer tab that someone already runs as a tracker by colouring rows. `build_tracker.py` does not fit: it builds a new tab, and the form keeps writing to this one. Build by hand.

## Order

1. **Build on a copy** (`sheet_copy_to` into a new spreadsheet) and let the owner check it, and apply to the live tab only after their yes. They may go on painting the original meanwhile, so compare colours again before applying.
2. **Read the fills from an xlsx export** (`drive_file_export`), since formulas cannot see colour. A theme colour has no rgb (read its theme index), and two near shades can mean different things. **Ask the owner what each colour means** rather than inferring it from a call transcript or from which rows share it, since a colour may mark an attribute (a vehicle type) rather than a stage.
3. **Back up the live tab** (another `sheet_copy_to`, plus an xlsx outside the repo if asked), then insert Status, Next action by and Latest note beside the name. The form's own columns shift along with the insert.
4. **Prove the form with one test submission, after telling the owner** that the form's Responses tab keeps the test answer and a form limited to one response per account refuses that account a second: check each answer sits under its heading, then delete the row.
5. **Drive row colour from Status** with conditional formats. From then on hand paint no longer shows, so tell the owner to change the dropdown instead. Keep the rule's range to columns whose paint means status, so a column whose paint means something else keeps it.

A response sheet often holds identity numbers and phones: share a copy by name only, and delete local exports when done.

## A follow-up tab

A formula-only tab listing the rows still waiting, grouped by status, with `https://wa.me/<digits>` chat links, spares a reader the finished rows. Rows with no timestamp are not form answers, so filter them out.

| Trap | Fix |
|---|---|
| `HYPERLINK` passed through `HSTACK` shows the label with no link | Give each link column its own formula with `HYPERLINK` outermost, then read `hyperlink` back with `spreadsheet_get` |
| A name column wide enough for full names fills a phone screen | Narrow it and wrap, so name, status and the links fit without scrolling |
| `repeatCell` with `textFormat` on a Sheets Table header can leave white text on white | Set the background and text colour together, and render every tab you touched, not only the new one |
