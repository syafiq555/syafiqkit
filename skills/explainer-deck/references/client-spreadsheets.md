# Showing a client's own spreadsheet {#client-spreadsheets}

Read this before a slide shows rows from a spreadsheet the audience owns (their financial model, a rate card, a tracker). 18/12/2026: a deck that compared a client's model with a system first showed made-up numbers beside it, and the owner said "this one seems like after processed"; the same deck then used their real tabs and scored 19 of 20 on a fresh judge.

## What goes on the slide

- **Their tab, in place of a simplified example of ours.** Show their rows with a red box on the one row the point rests on, and say so on the slide: "excerpt, red box added" in the `sub`. A reader who opens their file must find every number.
- **A full-width `image` mechanism slide, in place of a `screen` slide.** A `screen` slide beside bullets caps the picture and leaves the lower half empty. A mechanism slide with no `rule`, `waits_on` or `example` gives the picture the full 1184 by 470 area; put the open question in the picture or on the drawn slide before it.
- **Cut rows and columns that carry nothing for the point** (empty seller columns, a total column that repeats another): the excerpt then reads larger. Keep the row labels and the description column.
- **Cite their rows in `src`** (a `their-sheet.md` copy of the inputs you read, with the tab and cell values). Every figure on the slide must trace to it.

## Getting the picture

A headless spreadsheet MCP cannot screenshot. The route that worked:

1. `drive_file_download` the workbook into its own new folder (open it only from there, away from the project folder).
2. `drive_file_upload` with `convertTo: "sheet"` to a private scratch copy, then `drive_file_export` as `pdf`. Google lays out one tab over several pages, each page starting with the tab's title row.
3. Write a spec and run `python3 -I scripts/crop-sheet-rows.py spec.json` (it needs `pdftotext`, `pdftoppm` and `magick` on PATH). It finds each row by its label with `pdftotext -bbox`, crops it at the chosen width, boxes one row and stacks the rows into one PNG per image.
4. `drive_file_trash` the scratch copy and delete the downloaded workbook: a client's file does not stay on the machine or in the Drive.

```json
{"pdf": "/tmp/model/model.pdf", "out_dir": "decks/model-check",
 "images": [{"out": "model-s07.png", "columns": [[47, 208], [357, 561]],
   "groups": [[["S07", "S07 |"], ["S07", "Unit selling price"],
               ["S07", "Commission base", {"box": true}],
               ["S07", "INITIAL SELLER SETTLEMENT", {"height": 14.5, "dy": -1.0}]]]}]}
```

A row is `[tab, label, options]`; `tab` is the start of the tab's title row (the script matches `"<tab> |"`; set `title_separator` for another style), `label` is the start of the row's left-column text, options are `height` (points, default 16), `dy` (shift in points) and `box`. `columns` are x ranges in PDF points (default 47 to 561, the printable width); two or three ranges drop the columns between them. A group is a run of rows; groups are stacked with a gap, so two tabs fit one picture. A two-line row (a long description) needs `height` of about 23 and a negative `dy`, or its neighbour bleeds in: open every PNG before building.

## Measuring the drawn pictures

`node scripts/measure-figures.js pictures.html` (with the skill's `NODE_PATH`) prints, per `<figure>`, the smallest text in px, the lowest text contrast and how much of the figure the content fills. Use it as the judge's instrument for a text-size, contrast or fill check, since eyeballed figures disagreed between judges.
