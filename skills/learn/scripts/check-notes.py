"""usage: python3 -I check-notes.py <notes-dir> [<links-file>]

Checks the shape of the notes agents wrote, before filing (references/notes.md).
With the links file of the posts they were given, also lists posts with no note.
Exits 1 when a note is malformed. Shape only: it cannot see meaning.
"""
import glob
import os
import re
import sys

if len(sys.argv) not in (2, 3) or not os.path.isdir(sys.argv[1]):
    sys.exit('usage: python3 -I check-notes.py <notes-dir> [<links-file>]')

FIELDS = ['id', 'title', 'source_url', 'creator', 'published_at', 'media_access', 'type', 'topics', 'use_when', 'as_of']
files = sorted(glob.glob(os.path.join(glob.escape(sys.argv[1]), '*.md')))
bad = 0
for path in files:
    text = open(path, encoding='utf-8').read()
    errors = [f'no {f}' for f in FIELDS if not re.search(rf'^{f}: \S', text, re.M)]
    errors += [f'no {h}' for h in ('## Principle', '## Example', '## Check later') if h not in text]
    example = text.split('## Example', 1)[-1].split('\n## ', 1)[0].strip()
    as_of = re.search(r'^as_of: (\S+)', text, re.M)
    tag = re.search(r'\((?:creator\'s claim|seen in frames), as of ([0-9-]+)\)\.?$', example)
    if '\n' in example:
        errors.append('Example is more than one line')
    if not (tag and as_of and tag.group(1) == as_of.group(1)):
        errors.append('Example does not end in its claim tag with the as_of date')
    check = text.split('## Check later', 1)[-1].split('\n## ', 1)[0].strip()
    if len(check.splitlines()) > 1:
        errors.append('Check later is more than one line')
    if re.search('[\u2013\u2014]', text):
        errors.append('has a long dash')
    if errors:
        bad += 1
        print(os.path.basename(path), '; '.join(errors))
print(f'notes {len(files)}, malformed {bad}')

if len(sys.argv) == 3:
    codes = [re.split(r'[?#]', line.split()[0])[0].rstrip('/').rsplit('/', 1)[-1]
             for line in open(sys.argv[2], encoding='utf-8') if line.strip()]
    have = {os.path.basename(p)[:-3] for p in files}
    print('posts with no note:', ' '.join(c for c in codes if c not in have) or 'none')
sys.exit(1 if bad else 0)
