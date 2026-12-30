---
name: docx-red-edits
description: >
  Edit someone else's Word file (quotation, contract, proposal) so they see each change: tracked changes or red
  text, with margin notes. Use whenever changes go into a file another person owns, even if they never say
  redline. Phrases: "use red line", "update the quotation directly", "mark our changes in red". A new Word file is
  not this.
---

# Red line in someone else's Word file

The goal is a file its owner can decide on line by line, in their own document, with nothing changed that they cannot see. A separate list of changes makes them do the edit themselves; the red line leaves only yes or no. It is finished when undoing every change gives back their exact file, the pages have been looked at, and the user has it (or its owner does, once the user says send). Sending it on to the owner's client is the owner's step. A document with no owner's file behind it is `/scope-doc` or a plain Word build, not this.

**Change only the bytes your edit needs.** Opening the file in a word processor or converter and saving rewrites every part of it (styles, settings, images) even when the text survives, so the edit is made in `word/document.xml` directly, by a script that copies the look of the owner's own paragraphs.

## Tracked changes or red ink

| The owner | Use |
|---|---|
| Accepts or rejects in Word, or has no known habit | **Tracked changes**, `scripts/tracked.py`: one click settles each edit and accepting all leaves a clean file |
| Marks revisions by colouring text red themselves, or works where tracking gets lost (some Google Docs and phone editors) | **Red ink**, `scripts/redline.py`: they recolour or remove each red line by hand. A Google Doc comes down with File, Download, Word |

Their last marked-up file shows which, and so may the project's own instructions. "Red line" from a user means either, so with no sign of a habit take tracked changes and say so in one line.

## Tracked changes

`scripts/tracked.py` needs only Python. Copy it beside your per-revision script, so the repo runs for teammates without this plugin.

```python
from tracked import Doc, check

d = Doc('theirs.docx', author='The User')                 # the name the owner sees on each change
d.swap(d.one('Reports are sent weekly.'), 'weekly', 'daily')
new = d.insert_after(d.one('The bullet above the new one'), 'A new bullet.')
d.add_row(d.one('A cell in the row above'), ['cell 1', 'cell 2'])
d.delete(d.one('A line that goes'))                       # delete_row(...) for a table row
d.comment(new, 'A note for the owner.')                   # notes go on after a paragraph's text is final
d.save('theirs-v2.docx')
d.reading_copy('to-read.docx')
print(check('theirs.docx', 'theirs-v2.docx') or 'OK')
```

- **What is theirs to decide gets a note, not an edit.** Prices, dates, payment terms and anything the user does not own stay as written, with a margin note saying what your change does to them, because an edit there reads as settled. When the user asks for such an edit anyway, make it tracked and say so in the note.
- **`check` is the proof.** It rejects every change and compares the whole file with the original (wording, formatting, tables, headers), so an edit that slipped in untracked shows up; the accepted view hides exactly that. `tracked.py text <file>` prints how it reads once accepted: read that whole, since a promise added in one section often contradicts an old line in another.
- **Notes hold what the next reader must not see** (hours, margins, doubts), and tracked changes carry names. `tracked.py notes <file>` lists what is still inside. Tell the owner to settle each change, then on a copy remove the notes (Word: File, Info, Check for Issues, Inspect Document, which also strips revision marks) before it goes to their client.
- **A PDF to read is made from `reading_copy`**, which draws the edits as red text and the notes in blue. Many converters export the accepted view, so a PDF of the tracked file can look clean; open the PDF and find the red before sending it.
- **When the owner's newest version exists only as a PDF**, ask for the Word file first. If it cannot be had, set `d.tracking = False`, bring the older Word file up to the PDF's wording, save that as the base, compare its words with the PDF's text both ways, then set `d.tracking = True`. Say in the hand-over which file it rests on, since edits they made since are missing.
- The script stops rather than lose something: a paragraph holding a tab, link, picture, field or text box, the last line of a section, a row holding a table, a file with tracked changes already in it. Make that one edit in Word with Track Changes on, after the script's own run, and tell the user which one; for tracked changes already there, ask the owner to accept or reject them first.

## Red ink

`scripts/redline.py` holds this machinery. Copy it beside your per-revision script, so the repo runs for teammates who don't have this plugin, then import it, name each change by a sentence it can find, and save a new file. Needs `lxml`: `python3 -m venv /tmp/redline-venv && /tmp/redline-venv/bin/pip install lxml`.

```python
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # redline.py copied here
from redline import Doc, ptext, runs

d = Doc(sys.argv[1])                                   # the owner's untouched file
p = d.one('Spelling mistakes are not corrected.')      # a paragraph found by unique text
d.replace(p, 'are not corrected', 'are corrected')     # old words out, new words in red
bullet = d.one('A neighbouring bullet in the same list')
d.insert_after(bullet, d.clone(bullet, [('A new bullet in red.', 0)]))
d.delete(d.one('A line to strike'))                    # red strikethrough, text kept
print('\n'.join(d.save(sys.argv[2])))                  # the next version, beside theirs
```

`clone(template, parts)` builds a paragraph with the template's paragraph and list formatting; each part is `(text, i)`, taking the look of the template's run `i` (so a bold label and plain body come from a paragraph that has both). `all_(text, n)` returns exactly `n` matches, for a sentence that legitimately appears twice. `red_runs()` lists text coloured pure red (`FF0000`); other reds such as `C00000` or a theme colour are not detected, so glance at the file too. `replace` drops the old words outright; where the reader must see what went, `delete` the old line and insert the new one.

## What decides whether the result is right (both ways)

**Their file is never overwritten**, because an overwritten original cannot be recovered. Each revision is a new version beside theirs; `save` refuses to write over the file it opened.

**Their red stays as it is (red ink).** Red runs already in the file are usually the owner's working notes. Run `d.red_runs()` before marking anything: if it lists real text, ask whether those notes stay, since your red would mix with theirs. Recolouring their red to black turns private notes into text the next reader takes as final.

**Build from their file every time.** Start each revision from the owner's latest original, not your previous output, so a rerun produces the same file and a fix is one edit to the script. When their next version arrives, copy the script, drop the edits their file already contains, and point it at the new file.

**Every anchor unique, or nothing is written.** The lookups stop on a sentence that appears twice, and `save` runs last, so a wrong match leaves no output. Choose anchors long enough to be unique and stable. In `redline.py` a lookup only sees paragraphs present when the file was opened; in `tracked.py`, `one(text, after=paragraph)` takes the first match below a heading, for text that repeats by section.

**A new paragraph clones a sibling from the same list.** Bullets that look identical can belong to different list instances (`w:numId`); a bullet cloned from another module's list renders the same today but drops out when the owner renumbers or re-indents that list in Word. Take the look of the paragraph directly above or below the insertion point, from the owner's own text (`tracked.py` does this unless given `like=`). `redline.py`'s `clone` works on paragraphs, not table rows, and drops strikethrough and section breaks from what it copies, but not other one-off formatting.

**Read the result as text, then as pages.** For red ink, diff a text copy of the original against the output (`doc-to-md`'s converter, or `pandoc -t gfm --wrap=none`): only the intended lines should change. For tracked changes, run `check`. Then look at the pages, in Word itself where you can. Local renderers vary by machine and many hang or misdraw a real-world file, so find out which one works before trusting it (the user's tooling notes usually say). Uploading a copy as a Google Doc (gsheets `drive_file_upload` `convertTo: "doc"`, then `drive_file_export` pdf, then `pdftoppm`) shows the red faithfully but paginates differently from Word, so an owner who pads sections onto new pages still needs their own look in Word. Say which check was not run.

**Wording follows the reader.** The text goes to whoever the owner sends it to, usually a client: use their terms, no em dashes, and only red the owner would forward. A change to what is promised gets one read by a fresh agent acting as the receiving side, with the accepted text and the source it came from: it finds the old line that now contradicts the new one.

## Worked examples

Illustrative only. **Tracked:** an 18-page quotation updated for a client's revised requirement, about 100 changes and eight notes on prices and dates left to the commercial owner; that fresh read found six contradictions, one of them a new item that could have held back the final payment. **Red ink:** a 33-page Word quotation revised after a client meeting, 31 red changes built on the commercial owner's own file and saved as `-v20b` beside his `-v20a`, checked by a text-copy diff and a Google Doc review copy. Rebuilt on this module, it produced the same file byte for byte as the inline helpers it replaced.
