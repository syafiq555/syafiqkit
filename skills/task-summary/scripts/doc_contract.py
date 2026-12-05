"""Check the reader contract task docs keep, so readers can stop at the Quick Start and Next Steps.

Usage:
  python3 -I doc_contract.py tasks/<domain>            # every <folder>/current.md plus the domain index
  python3 -I doc_contract.py path/to/current.md [...]  # single docs

Errors (exit 1): Quick Start over 15 non-blank lines, a missing {#quick-start} or {#next-steps} heading,
a Domain line without '; not here:', a '../<folder>/' target that does not exist, a current.md over 40 KB,
any other '../<folder>/' link outside code fences that does not resolve (what a merge or rename leaves behind),
and for a domain with an index: a folder with no row, or a row or mix-up line naming a folder that is gone.
Quick Start lines inside code fences are not counted as lines, but do count toward its size.
Warnings (exit 0): a Quick Start over 4 KB, which is a second body however few lines it has, and a domain of three
or more folders with no index yet.
"""
import re
import sys
from pathlib import Path

QS_LINES = 15
QS_WARN_BYTES = 4000
DOC_BYTES = 40000
FENCE = re.compile(r'^\s*(```|~~~)')
H2 = re.compile(r'^## ')
REL_DIR = re.compile(r'(?<![./\w])\.\./([A-Za-z0-9_-][A-Za-z0-9_.-]*)/')
ROW_DIR = re.compile(r'^\|\s*`([A-Za-z0-9_.-]+)/`\s*\|')
TICK_DIR = re.compile(r'`([A-Za-z0-9_.-]+)/`')


def sections(lines):
    fenced = False
    current = None
    body = {}
    for line in lines:
        if FENCE.match(line):
            fenced = not fenced
        if not fenced and H2.match(line):
            current = line
            body[current] = []
            continue
        if current is not None:
            body[current].append(line)
    return body


def quick_start_body(body):
    for heading, text in body.items():
        if heading.startswith('## Quick Start'):
            return heading, text
    return None, None


def check_doc(path, errors, warnings):
    raw = path.read_text(encoding='utf-8')
    lines = raw.split('\n')
    size = len(raw.encode('utf-8'))
    if size > DOC_BYTES:
        errors.append(f'{path}: {size:,} bytes, over the {DOC_BYTES:,}-byte budget; run condense-task-doc')
    body = sections(lines)
    heading, text = quick_start_body(body)
    if heading is None:
        errors.append(f'{path}: no "## Quick Start" heading')
    else:
        if '{#quick-start}' not in heading:
            errors.append(f'{path}: Quick Start heading lacks {{#quick-start}}: "{heading.strip()}"')
        fenced = False
        kept = []
        qs_bytes = 0
        for line in text:
            if line.strip():
                qs_bytes += len(line.encode('utf-8')) + 1
            if FENCE.match(line):
                fenced = not fenced
                continue
            if not fenced and line.strip() and line.strip() != '---':
                kept.append(line)
        if len(kept) > QS_LINES:
            errors.append(f'{path}: Quick Start has {len(kept)} non-blank lines outside code fences, cap {QS_LINES}; move detail to its owning section')
        if qs_bytes > QS_WARN_BYTES:
            warnings.append(f'{path}: Quick Start is {qs_bytes:,} bytes in {len(kept)} lines, over ~{QS_WARN_BYTES:,}; shorten lines to pointers')
    if not any(h.startswith('## Next Steps') and '{#next-steps}' in h for h in body):
        found = [h.strip() for h in body if h.startswith('## Next Steps')]
        errors.append(f'{path}: no "## Next Steps {{#next-steps}}" heading' + (f' (found "{found[0]}")' if found else ''))
    head = lines[:next((i for i, l in enumerate(lines) if l.startswith('## ')), len(lines))]
    domain = next((l for l in head if l.startswith('Domain:')), None)
    if domain is None:
        errors.append(f'{path}: no "Domain:" line before the first "## " heading')
    elif '; not here:' not in domain:
        errors.append(f'{path}: Domain line lacks "; not here: <topic> → <folder>"')
    else:
        for name in REL_DIR.findall(domain.split('; not here:', 1)[1]):
            if not (path.parent.parent / name).is_dir():
                errors.append(f'{path}: Domain "not here" points at ../{name}/, which does not exist')
    fenced = False
    for number, line in enumerate(lines, 1):
        if FENCE.match(line):
            fenced = not fenced
            continue
        if fenced or line.startswith('Domain:'):
            continue
        for name in REL_DIR.findall(line):
            if name not in ('.', '..') and not (path.parent.parent / name).is_dir():
                errors.append(f'{path}:{number}: links ../{name}/, which does not exist')


def check_index(domain_dir, folders, errors, warnings):
    index = domain_dir / 'CLAUDE.md'
    if not index.exists():
        if len(folders) >= 3:
            warnings.append(f'{domain_dir}: {len(folders)} task folders and no CLAUDE.md index; task-summary proposes one')
        return
    text = index.read_text(encoding='utf-8')
    rows = [m.group(1) for line in text.split('\n') if (m := ROW_DIR.match(line))]
    for name in sorted(set(folders) - set(rows)):
        errors.append(f'{index}: no row for folder {name}/')
    for name in sorted(set(rows) - set(folders)):
        errors.append(f'{index}: row for {name}/, which has no current.md')
    for name, count in {r: rows.count(r) for r in rows}.items():
        if count > 1:
            errors.append(f'{index}: {count} rows for {name}/; keep one')
    for name in sorted(set(TICK_DIR.findall(text)) | set(REL_DIR.findall(text))):
        generic = any((domain_dir / f / name).is_dir() for f in folders)
        if not generic and not (domain_dir / name).is_dir() and not (domain_dir.parent.parent / name).is_dir():
            errors.append(f'{index}: names {name}/, which does not exist')


def main(argv):
    if not argv:
        print(__doc__)
        return 2
    errors, warnings = [], []
    for arg in argv:
        target = Path(arg)
        if target.is_dir():
            docs = sorted(target.glob('*/current.md'))
            for doc in docs:
                check_doc(doc, errors, warnings)
            check_index(target, [d.parent.name for d in docs], errors, warnings)
        elif target.is_file():
            check_doc(target, errors, warnings)
        else:
            errors.append(f'{target}: not found')
    for line in errors:
        print(f'ERROR {line}')
    for line in warnings:
        print(f'WARN  {line}')
    print(f'{len(errors)} error(s), {len(warnings)} warning(s)')
    return 1 if errors else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
