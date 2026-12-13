#!/usr/bin/env python3
"""Rebuild ~/.claude/knowledge/INDEX.md from the notes' frontmatter.

Keeps everything above the '## Notes' heading (the header, with its Subjects line)
and rewrites the lines under it, newest as_of first. Writes a default header
(its Subjects line to be filled in) when INDEX.md is missing; a "|" inside a
field becomes "/" and a missing field is reported on stderr.
Usage: python3 -I build-index.py [knowledge_dir]
"""
import glob
import os
import re
import sys

root = os.path.expanduser(sys.argv[1] if len(sys.argv) > 1 else "~/.claude/knowledge")
index_path = os.path.join(root, "INDEX.md")
marker = "## Notes"

DEFAULT_HEADER = """# Knowledge index

Private store (third-party material: commit only to a private repo, never a public one).

Subjects: (add the subject of each feed you file, comma-separated)

## How a session uses this
1. Gate by subject: use the store only when the question's subject is on the Subjects line; never for how a project's own code, deploys or screens work now, or where it stands.
2. `grep -iw` the question's nouns against this file (never read it whole); open at most 5 notes, the ones matching the most nouns, newest first on ties.
3. Figures are the creator's claims: quote "per <creator>, as of <date>". A decision re-checks the primary source first. The `Checked` list is an agent's snippet-level lead, not proof.
4. A note whose `as_of` is over 90 days old is a lead; over 12 months, say so (not a `-technique` note, which records what was seen in a film). A figure found wrong at its primary source sets that note's `status: needs-recheck`, then rerun this script so the index line shows it.

Line format: `as_of | creator/id | status | type | title | use_when | [topics]`; the note is `sources/<creator>/<id>.md`. Rebuilt by `learn-feed`'s `scripts/build-index.py`, never by hand.

"""

existing = open(index_path).read() if os.path.exists(index_path) else ""
if "Subjects:" in existing:
    header = existing.split(marker)[0]
else:
    os.makedirs(root, exist_ok=True)
    header = DEFAULT_HEADER
    print("INDEX.md had no header: wrote the default one; fill in its Subjects line", file=sys.stderr)

def field(frontmatter, key):
    found = re.search(rf"^{key}: (.*)$", frontmatter, re.M)
    return found.group(1).replace("|", "/").strip() if found else ""

rows = []
for path in glob.glob(os.path.join(root, "sources", "*", "*.md")):
    text = open(path).read()
    match = re.match(r"---\n(.*?)\n---", text, re.S)
    if not match:
        print("skipped (no frontmatter):", path, file=sys.stderr)
        continue
    fm = match.group(1)
    creator = os.path.basename(os.path.dirname(path))
    note_id = os.path.basename(path)[:-3]
    row = (field(fm, "as_of"), f"{creator}/{note_id}", field(fm, "status"),
           field(fm, "type"), field(fm, "title"), field(fm, "use_when"), field(fm, "topics"))
    for name, value in zip(("as_of", "id", "status", "type", "title", "use_when", "topics"), row):
        if not value:
            print(f"warning: {creator}/{note_id} has no {name}", file=sys.stderr)
    rows.append(row)

rows.sort(reverse=True)
lines = [" | ".join(row) for row in rows]
open(index_path, "w").write(header + marker + "\n\n" + "\n".join(lines) + "\n")
print(f"{len(rows)} notes indexed")
