"""Check the reader contract task docs keep, so readers can stop at the Quick Start and Next Steps.

Usage:
  python3 -I doc_contract.py tasks/<domain>            # every <folder>/current.md plus the domain index
  python3 -I doc_contract.py tasks/<domain>/<folder>   # one feature folder
  python3 -I doc_contract.py path/to/current.md [...]  # single docs

Errors (exit 1): Quick Start over 15 non-blank lines, a missing {#quick-start} or {#next-steps} heading,
a Domain line without '; not here:', a current.md over 40 KB (40,960 bytes), any relative link outside code
fences ('../x', '../x/', '../../d/x/') in current.md or its decisions/*.md whose first target no longer exists
(what a merge, rename or move into decisions/ leaves behind), any backticked file path `decisions/x.md` or
`../x/y.md` that does not resolve from the file's folder (a decisions/ file may also resolve from its feature
folder; catches a pointer that lost its '../<folder>/' prefix when a line moved between docs), a folder argument with no current.md under it, and for a domain with an index: a folder with no row,
or a row or mix-up line naming a folder that is gone.
Quick Start lines inside code fences are not counted as lines, but do count toward its size.
Warnings (exit 0): a Quick Start over 4 KB, which is a second body however few lines it has, and a domain of three
or more folders with no index yet.

Companion mode, for a CLAUDE.md that routes to companion files through backticked pointers:
  python3 -I doc_contract.py --companions ~/.claude/CLAUDE.md [companion-dir ...]
Companion dirs default to .claude-companions/shared and references beside the root file. Errors: a pointer
(`path.md`, `path.md#anchor`, or `path.md` followed by `#a`, `#b`) whose file is missing (checked for ~/,
absolute and companion-folder paths; a bare name may be another repo's file, so it is not checked), an anchor
with no {#anchor} in its target, a companion no chain of pointers from the root reaches (a self-pointer or two
companions citing only each other do not count), a companion heading (## to ####) without {#anchor}, and an
anchor id used twice in one companion. Warning, only for the personal ~/.claude/CLAUDE.md: a relative
companion path, which a session in another project resolves against its own folder. A project's own shared
CLAUDE.md keeps relative paths, since a ~/ path would point teammates at a folder they lack.
"""
import re
import sys
from pathlib import Path

QS_LINES = 15
QS_WARN_BYTES = 4000
DOC_BYTES = 40 * 1024
FENCE_OPEN = re.compile(r'^[ \t>]*(`{3,}|~{3,})(.*)$')
H2 = re.compile(r'^## ')
REL_LINK = re.compile(r'(?<![\w./])((?:\.\./)+)([A-Za-z0-9_-](?:[A-Za-z0-9_.-]*[A-Za-z0-9_-])?)(?=/|[)\s`\'",;:#?.]|$)')
FILE_LINK = re.compile(r'`(?:\./)?((?:\.\./)*decisions/[A-Za-z0-9_./-]+\.md|(?:\.\./)+[A-Za-z0-9_-][A-Za-z0-9_.-]*/[A-Za-z0-9_./-]+\.md)(?:#[A-Za-z0-9_-]+|:[0-9]+)?`')
FOLDER_NAME = re.compile(r'[A-Za-z0-9_-][A-Za-z0-9_.-]{0,99}')
ROW_DIR = re.compile(r'^\|\s*`([A-Za-z0-9_.-]+)/`\s*\|')
TICK_DIR = re.compile(r'`([A-Za-z0-9_.-]+)/`')
POINTER = re.compile(r'`((?:~/|/|\.{1,2}/)?[A-Za-z0-9_.*-][A-Za-z0-9_./*-]*\.md)(?:#\{?([A-Za-z0-9_-]+)\}?)?`')
TICK_ANCHOR = re.compile(r'(?:\s*,\s*|\s+)`#\{?([A-Za-z0-9_-]+)\}?`')
ANY_HEADING = re.compile(r'^#{2,4} ')
ANCHOR_ID = re.compile(r'\{#([A-Za-z0-9_-]+)\}')
COMPANION_DIRS = ('.claude-companions/shared', 'references')


def fenced_lines(lines):
    inside = []
    marker = None
    for line in lines:
        if marker is None:
            opened = FENCE_OPEN.match(line)
            if opened and not (opened.group(1)[0] == '`' and '`' in opened.group(2)):
                marker = opened.group(1)
                inside.append(True)
                continue
            inside.append(False)
        else:
            closing = line.strip().lstrip('>').strip()
            if closing and set(closing) == {marker[0]} and len(closing) >= len(marker):
                marker = None
            inside.append(True)
    return inside


def sections(lines, inside):
    current = None
    body = {}
    for line, fenced in zip(lines, inside):
        if not fenced and H2.match(line):
            current = line
            body[current] = []
            continue
        if current is not None:
            body[current].append((line, fenced))
    return body


def quick_start_size(text):
    kept = [line for line, fenced in text if not fenced and line.strip() and line.strip() != '---']
    size = sum(len(line.encode('utf-8')) + 1 for line, _ in text if line.strip())
    return kept, size


def dead_links(base, line):
    for ups, name in REL_LINK.findall(line):
        if not (base / ups / name).exists():
            yield f'{ups}{name}'


def owner_word(line, end):
    before = line[:end].rstrip().split()
    return before[-1].strip('`*_()[]:,') if before else ''


def is_possessive(owner):
    return owner.endswith(("'s", '’s')) or owner == 'its'


def unfenced_lines(path):
    lines = path.read_text(encoding='utf-8').split('\n')
    for number, (line, fenced) in enumerate(zip(lines, fenced_lines(lines)), 1):
        if not fenced:
            yield number, line


def dead_file_links(path, line):
    bases = [path.parent]
    if path.parent.name == 'decisions':
        bases.append(path.parent.parent)
    domain = bases[-1].parent
    for found in FILE_LINK.finditer(line):
        target = found.group(1)
        if any((base / target).exists() for base in bases):
            continue
        if target.startswith('decisions/'):
            owner = owner_word(line, found.start())
            if is_possessive(owner):
                continue
            if FOLDER_NAME.fullmatch(owner) and owner not in ('.', '..') and (domain / owner).is_dir():
                continue
        yield target


def check_doc(path, errors, warnings):
    raw = path.read_text(encoding='utf-8')
    lines = raw.split('\n')
    inside = fenced_lines(lines)
    size = len(raw.encode('utf-8'))
    if size > DOC_BYTES:
        errors.append(f'{path}: {size:,} bytes, over the 40 KB ({DOC_BYTES:,}-byte) budget; run condense-task-doc')
    body = sections(lines, inside)
    heading = next((h for h in body if h.startswith('## Quick Start')), None)
    if heading is None:
        errors.append(f'{path}: no "## Quick Start" heading')
    else:
        if '{#quick-start}' not in heading:
            errors.append(f'{path}: Quick Start heading lacks {{#quick-start}}: "{heading.strip()}"')
        kept, qs_bytes = quick_start_size(body[heading])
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
    check_links(path, lines, inside, errors)
    for decision in sorted(path.parent.glob('decisions/*.md')):
        decision_lines = decision.read_text(encoding='utf-8').split('\n')
        check_links(decision, decision_lines, fenced_lines(decision_lines), errors)


def check_links(path, lines, inside, errors):
    for number, (line, fenced) in enumerate(zip(lines, inside), 1):
        if fenced:
            continue
        for link in dead_links(path.parent, line):
            where = 'Domain "not here" points at' if line.startswith('Domain:') else 'links'
            errors.append(f'{path}:{number}: {where} {link}, which does not exist')
        for link in dead_file_links(path, line):
            errors.append(f'{path}:{number}: points at `{link}`, which does not exist from this file\'s folder')


def check_index(domain_dir, folders, errors, warnings):
    index = domain_dir / 'CLAUDE.md'
    if not index.exists():
        if len(folders) >= 3:
            warnings.append(f'{domain_dir}: {len(folders)} task folders and no CLAUDE.md index; task-summary proposes one')
        return
    lines = index.read_text(encoding='utf-8').split('\n')
    inside = fenced_lines(lines)
    rows = [m.group(1) for line in lines if (m := ROW_DIR.match(line))]
    for name in sorted(set(folders) - set(rows)):
        errors.append(f'{index}: no row for folder {name}/')
    for name in sorted(set(rows) - set(folders)):
        errors.append(f'{index}: row for {name}/, which has no current.md')
    for name, count in {r: rows.count(r) for r in rows}.items():
        if count > 1:
            errors.append(f'{index}: {count} rows for {name}/; keep one')
    places = [domain_dir, domain_dir.parent, domain_dir.parent.parent] + [domain_dir / f for f in folders]
    for number, (line, fenced) in enumerate(zip(lines, inside), 1):
        if fenced:
            continue
        for link in dead_links(domain_dir, line):
            errors.append(f'{index}:{number}: links {link}, which does not exist')
        for name in TICK_DIR.findall(line):
            if not any((place / name).is_dir() for place in places):
                errors.append(f'{index}:{number}: names {name}/, which does not exist')


def resolve_pointer(raw, base):
    if raw.startswith('~/'):
        return Path.home() / raw[2:], False
    if raw.startswith('/'):
        return Path(raw), False
    return base / raw, True


def pointer_anchors(line, end):
    anchors = []
    rest = line[end:]
    while (more := TICK_ANCHOR.match(rest)):
        anchors.append(more.group(1))
        rest = rest[more.end():]
    return anchors


def reachable(root, edges):
    seen, queue = {root}, [root]
    while queue:
        for target in edges.get(queue.pop(), ()):
            if target not in seen:
                seen.add(target)
                queue.append(target)
    return seen


def check_companions(root, dirs, errors, warnings):
    companions = sorted(p.resolve() for d in dirs for p in d.glob('*.md') if p.is_file())
    personal = root.parent == (Path.home() / '.claude').resolve()
    edges = {}
    for source in [root] + companions:
        for number, line in unfenced_lines(source):
            for found in POINTER.finditer(line):
                raw, anchor = found.group(1), found.group(2)
                if '*' in raw or is_possessive(owner_word(line, found.start())):
                    continue
                base = root.parent if raw.startswith(COMPANION_DIRS) else source.parent
                target, relative = resolve_pointer(raw, base)
                if not target.exists():
                    if raw.startswith(('~/', '/') + COMPANION_DIRS):
                        errors.append(f'{source}:{number}: points at `{raw}`, which does not exist')
                    continue
                if target.resolve() != source:
                    edges.setdefault(source, set()).add(target.resolve())
                if personal and relative and raw.startswith(COMPANION_DIRS):
                    warnings.append(f'{source}:{number}: `{raw}` is relative, so a session in another project resolves it against its own folder; write ~/.claude/...')
                text = target.read_text(encoding='utf-8') if target.is_file() else ''
                for name in ([anchor] if anchor else []) + pointer_anchors(line, found.end()):
                    if '{#' + name + '}' not in text:
                        errors.append(f'{source}:{number}: anchor #{name} not found as {{#{name}}} in {target}')
    reached = reachable(root, edges)
    for path in companions:
        if path not in reached:
            errors.append(f'{path}: orphan, no chain of pointers from {root.name} reaches it')
        ids = {}
        for number, line in unfenced_lines(path):
            if ANY_HEADING.match(line) and '{#' not in line:
                errors.append(f'{path}:{number}: heading lacks an {{#anchor}}: "{line.strip()}"')
            for name in ANCHOR_ID.findall(line):
                if name in ids:
                    errors.append(f'{path}:{number}: anchor {{#{name}}} repeats line {ids[name]}, so a pointer to it is ambiguous')
                ids.setdefault(name, number)


def companions_mode(argv, errors, warnings):
    root = Path(argv[0]).expanduser().resolve()
    if not root.is_file():
        errors.append(f'{root}: not found')
        return
    dirs = [Path(d).expanduser() for d in argv[1:]] or [root.parent / d for d in COMPANION_DIRS]
    dirs = [d for d in dirs if d.is_dir()]
    if not dirs:
        errors.append(f'{root.parent}: no companion folder ({", ".join(COMPANION_DIRS)}); pass the folders after the root')
        return
    check_companions(root, dirs, errors, warnings)


def report(errors, warnings):
    for line in errors:
        print(f'ERROR {line}')
    for line in warnings:
        print(f'WARN  {line}')
    print(f'{len(errors)} error(s), {len(warnings)} warning(s)')
    return 1 if errors else 0


def main(argv):
    if not argv:
        print(__doc__)
        return 2
    errors, warnings = [], []
    if argv[0] == '--companions':
        if len(argv) < 2:
            print(__doc__)
            return 2
        companions_mode(argv[1:], errors, warnings)
        return report(errors, warnings)
    for arg in argv:
        target = Path(arg)
        if target.is_dir() and (target / 'current.md').is_file():
            check_doc(target / 'current.md', errors, warnings)
        elif target.is_dir():
            docs = sorted(target.glob('*/current.md'))
            if not docs:
                errors.append(f'{target}: no current.md in it or one level down; pass tasks/<domain>, a feature folder or a current.md')
            for doc in docs:
                check_doc(doc, errors, warnings)
            if docs:
                check_index(target, [d.parent.name for d in docs], errors, warnings)
        elif target.is_file():
            check_doc(target, errors, warnings)
        else:
            errors.append(f'{target}: not found')
    return report(errors, warnings)


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
