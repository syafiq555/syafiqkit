---
name: docx-red-edits
description: >
  Edit someone else's Word file with your changes in red, formatting untouched, saved as a new version beside
  theirs. Use whenever a reviewer marks changes in red, even if they never say redline. Phrases: "mark our
  changes in red", "show changes in red text", "redline it in red". Word's Track Changes is the docx skill.
disable-model-invocation: true
---

# Red edits in someone else's Word file

Some people mark revisions in red ink rather than with Track Changes: they read red as "what changed", accept or drop each red line themselves, and edit the same file in Word or Google Docs. Editing their file has one rule above the rest: **change only the bytes your edit needs.** Opening the file in a word processor or converter and saving rewrites every part of it (styles, settings, images) even when the text survives, so the edit is made in `word/document.xml` directly, by a script that clones the owner's own runs and paragraphs and recolours them.

`scripts/redline.py` holds that machinery. Copy it beside your per-revision script, so the repo runs for teammates who don't have this plugin, then import it, name each change by a sentence it can find, and save a new file. Needs `lxml`: `python3 -m venv /tmp/redline-venv && /tmp/redline-venv/bin/pip install lxml`.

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

## What decides whether the result is right

**Their file is never overwritten**, because an overwritten original cannot be recovered. Each revision is a new version beside theirs; `save` refuses to write over the file it opened.

**Their red stays as it is.** Red runs already in the file are usually the owner's working notes. Run `d.red_runs()` before marking anything: if it lists real text, ask whether those notes stay, since your red would mix with theirs. Recolouring their red to black turns private notes into text the next reader takes as final.

**Build from their file every time.** Start each revision from the owner's latest original, not your previous output, so a rerun produces the same file and a fix is one edit to the script. When their next version arrives, copy the script, drop the edits their file already contains, and point it at the new file.

**Every anchor unique, or nothing is written.** `one`, `all_` and `replace` assert their match counts, and `save` runs last, so a sentence that appears twice stops the script before the output exists. Choose anchors long enough to be unique and stable; a lookup only sees paragraphs present when the file was opened, so text the script inserts cannot be an anchor later in the same run.

**A new paragraph clones a sibling from the same list.** Bullets that look identical can belong to different list instances (`w:numId`); a bullet cloned from another module's list renders the same today but drops out when the owner renumbers or re-indents that list in Word. Clone the paragraph directly above or below the insertion point, from the owner's own text: `clone` drops strikethrough and section breaks from what it copies, but not other one-off formatting.

**Read the result as text, then as pages.** Diff a text copy of the original against the output (`doc-to-md`'s converter, or `pandoc -t gfm --wrap=none`): only the intended lines should change. Then look at the pages, in Word itself where you can. Local renderers vary by machine and many hang or misdraw a real-world file, so find out which one works before trusting it (the user's tooling notes usually say). Uploading a copy as a Google Doc (gsheets `drive_file_upload` `convertTo: "doc"`, then `drive_file_export` pdf, then `pdftoppm`) shows the red faithfully but paginates differently from Word, so an owner who pads sections onto new pages still needs their own look in Word. Say which check was not run.

**Wording follows the reader.** The text goes to whoever the owner sends it to, usually a client: use their terms, no em dashes, and only red the owner would forward.

## Worked example

Illustrative only, from one project: a 33-page Word quotation revised after a client meeting, 31 red changes built on the commercial owner's own file and saved as `-v20b` beside his `-v20a`, checked by a text-copy diff and a Google Doc review copy. Rebuilt on this module, it produced the same file byte for byte as the inline helpers it replaced.
