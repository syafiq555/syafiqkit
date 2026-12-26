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
or a row or mix-up line naming a folder that is gone. Passing one feature folder or doc whose domain has three or more
folders and no index is also an error: the session writing there builds the index in the same pass.
Quick Start lines inside code fences are not counted as lines, but do count toward its size.
Warnings (exit 0): a Quick Start over 4 KB, which is a second body however few lines it has; a current.md or
decisions file of 8 KB or more averaging over 150 bytes a line (dense rows a line count hides); a Last Session of
more than two lines, or of two lines carrying more than one dd/mm or ISO date (a diary git log already keeps); a
Next Steps with four or more "Detail"/"Full text" lines pointing at decisions files that hold more open `- [ ]`
items than Next Steps itself lists (open items kept out of the section readers stop at); and a domain of three
or more folders with no index yet, when the whole domain is passed.

After the counts it lists the lines in the project's PRD, architecture docs and agent files that call one of the
domain's features unbuilt or undecided (derived_docs.py --features). They never change the exit code.

Companion mode, for a CLAUDE.md that routes to companion files through backticked pointers:
  python3 -I doc_contract.py --companions ~/.claude/CLAUDE.md [companion-dir ...]
Companion dirs default to .claude-companions/shared and references beside the root file. A pointer is a
backticked `path.md`, `path.md#anchor`, or `path.md` followed by `#a`, `#b`. It resolves from the citing file's
folder first, then (for a companion-folder path) from the root's folder, then (for a bare name such as an index
row `CLAUDE-x.md`) from each companion dir. A bare `CLAUDE.md` cited from a companion means the root file.
Pointers are read from the root, the companions, and every nested CLAUDE.md in the same repo (git's tracked
files when the root's folder is a repo, else a walk that skips folders holding their own .git). A nested
CLAUDE.md's bare names count only when they start with `CLAUDE-`, so a mention of another repo's `traps.md`
cannot rescue an orphan. Errors are reported for the root and companions only.
Errors: a ~/, absolute or companion-folder pointer whose file is missing; an anchor with no {#anchor} in its
target; a companion no chain of pointers from any of the repo's CLAUDE.md files reaches (a self-pointer or two
companions citing only each other do not count); an anchor id used twice in one companion; a malformed anchor
such as {#a b}; a [text](#id) link whose id is not in its own file.
Warnings: a `#id` naming no file, whose id lives only in another file of the set; a companion heading (## to ####) without {#anchor}, since nothing can point at it; a file that is not
valid UTF-8; two companions whose headings share three or more topic words found in no other companion while
neither names the other (they want `Not here:` lines); and, only for the personal ~/.claude/CLAUDE.md, a relative companion path, which a session in
another project resolves against its own folder (a project's shared CLAUDE.md keeps relative paths, since a ~/
path would point teammates at a folder they lack).
Not checked: a bare name or other relative path that resolves nowhere (it may name another repo's file), `*`
globs, `§ Heading` text pointers, and companions in subfolders of the companion dirs (they count only as targets).
"""
import os
import re
import subprocess
import sys
from pathlib import Path

QS_LINES = 15
QS_WARN_BYTES = 4000
DOC_BYTES = 40 * 1024
DENSE_BYTES_PER_LINE = 150
DENSE_MIN_BYTES = 8 * 1024
LAST_SESSION_LINES = 2
ROUTE_ONLY_LINES = 4
ROUTE_ONLY = re.compile(r'\b(?:Detail|Details|Full text)\b[^\n]*\bdecisions/')
OPEN_ITEM = re.compile(r'^\s*[-*]\s*\[[ xX]\]')
OPEN_ITEM_OPEN = re.compile(r'^\s*[-*]\s*\[ \]')
ROUTED_FILE = re.compile(r'(decisions/[A-Za-z0-9_.-]+\.md)')
DAY_MONTH = re.compile(r'(?<![\w/.])(\d{1,2})/(\d{1,2})(?:/(?:\d{4}|\d{2}))?(?![\w/])')
ISO_DATE = re.compile(r'(?<![\w/])\d{4}-(\d{2})-(\d{2})(?![\d/-])')
FENCE_OPEN = re.compile(r'^[ \t>]*(`{3,}|~{3,})(.*)$')
H2 = re.compile(r'^## ')
REL_LINK = re.compile(r'(?<![\w./])((?:\.\./)+)([A-Za-z0-9_-](?:[A-Za-z0-9_.-]*[A-Za-z0-9_-])?)(?=/|[)\s`\'",;:#?.]|$)')
FILE_LINK = re.compile(r'`(?:\./)?((?:\.\./)*decisions/[A-Za-z0-9_./-]+\.md|(?:\.\./)+[A-Za-z0-9_-][A-Za-z0-9_.-]*/[A-Za-z0-9_./-]+\.md)(?:#[A-Za-z0-9_-]+|:[0-9]+)?`')
FOLDER_NAME = re.compile(r'[A-Za-z0-9_-][A-Za-z0-9_.-]{0,99}')
ROW_DIR = re.compile(r'^\|\s*`([A-Za-z0-9_.-]+)/`\s*\|')
TICK_DIR = re.compile(r'`([A-Za-z0-9_.-]+)/`')
POINTER = re.compile(r'`((?:~/|/|\.{1,2}/)?[A-Za-z0-9_.*-][A-Za-z0-9_./*-]*\.md)(?:#\{?([A-Za-z0-9_-][A-Za-z0-9_.-]*)\}?)?`')
TICK_ANCHOR = re.compile(r'(?:\s*,\s*|\s+)`#\{?([A-Za-z0-9_-][A-Za-z0-9_.-]*)\}?`')
ANY_HEADING = re.compile(r'^#{2,4} ')
ANCHOR_ID = re.compile(r'\{#([A-Za-z0-9_-][A-Za-z0-9_.-]*)\}')
MALFORMED_ANCHOR = re.compile(r'\{#(?![A-Za-z0-9_-][A-Za-z0-9_.-]*\})[^}]*\}')
HTML_ID = re.compile(r'<a\s+(?:id|name)="([^"]+)"')
HEADING_TEXT = re.compile(r'^#{1,6}\s+(.+?)\s*$')
CODE_SPAN = re.compile(r'(`+).*?\1')
SAME_LINK = re.compile(r'\]\(#([\w.-]+)\)')
BRACKETED = re.compile(r'\.md(?:#[\w.-]+)?`\s*\(([^)]*)\)')
BARE_ANCHOR = re.compile(r'(?<![\w/{\]&.#-])#\{?([A-Za-z][\w.-]*)')
COMPANION_DIRS = ('.claude-companions/shared', 'references')
SKIP_DIRS = {'.git', 'node_modules', 'vendor', 'worktrees', '.next', 'dist', 'build'}
HEADING_WORD = re.compile(r'[a-z][a-z-]{4,}')
GENERIC_WORDS = set('''about after against agent access before between browser check claude client command could
doesn every environment file files first fixed from have hidden incidents into isn layout nothing notes only other
output phone project read reading rule rules runtime search section syntax system their there these thing those
through under using when where which while with without would your'''.split())
OVERLAP_WORDS = 3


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


def find_heading(body, prefix):
    return next((h for h in body if h.startswith(prefix)), None)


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


def read_doc(path):
    return path.read_text(encoding='utf-8', errors='replace')


def is_utf8(path):
    try:
        path.read_bytes().decode('utf-8')
    except UnicodeDecodeError:
        return False
    return True


def unfenced_lines(path):
    lines = read_doc(path).split('\n')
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
        errors.append(f'{path}: {size:,} bytes, over the 40 KB ({DOC_BYTES:,}-byte) budget; run condense')
    body = sections(lines, inside)
    heading = find_heading(body, '## Quick Start')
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
    check_density(path, raw, warnings)
    check_last_session(path, body, warnings)
    check_next_steps_routing(path, body, warnings)
    for decision in sorted(path.parent.glob('decisions/*.md')):
        decision_raw = decision.read_text(encoding='utf-8')
        decision_lines = decision_raw.split('\n')
        check_links(decision, decision_lines, fenced_lines(decision_lines), errors)
        check_density(decision, decision_raw, warnings)


def check_density(path, raw, warnings):
    size = len(raw.encode('utf-8'))
    lines = raw.count('\n') + 1
    if size >= DENSE_MIN_BYTES and size / lines > DENSE_BYTES_PER_LINE:
        warnings.append(f'{path}: dense, {size // lines} bytes a line ({size:,} bytes in {lines} lines, over ~{DENSE_BYTES_PER_LINE}); run condense unless it is a verbatim copy')


def check_last_session(path, body, warnings):
    heading = find_heading(body, '## Last Session')
    if heading is None:
        return
    kept, _ = quick_start_size(body[heading])
    dates = {day_month for line in kept for day_month in dates_in(line)}
    if len(kept) > LAST_SESSION_LINES or (len(kept) > 1 and len(dates) > 1):
        warnings.append(f'{path}: Last Session has {len(kept)} lines and {len(dates)} dates; keep one line of the current state, move lasting facts to their sections, and leave history to git log')


def dates_in(line):
    found = [(int(d), int(m)) for d, m in DAY_MONTH.findall(line)]
    found += [(int(d), int(m)) for m, d in ISO_DATE.findall(line)]
    return {(d, m) for d, m in found if 1 <= d <= 31 and 1 <= m <= 12}


def check_next_steps_routing(path, body, warnings):
    heading = find_heading(body, '## Next Steps')
    if heading is None:
        return
    kept, _ = quick_start_size(body[heading])
    routing = [line for line in kept if ROUTE_ONLY.search(line) and not OPEN_ITEM.match(line)]
    if len(routing) < ROUTE_ONLY_LINES:
        return
    listed = sum(1 for line in kept if OPEN_ITEM_OPEN.match(line))
    targets = {path.parent / name for line in routing for name in ROUTED_FILE.findall(line)}
    elsewhere = sum(sum(1 for line in read_doc(target).split('\n') if OPEN_ITEM_OPEN.match(line)) for target in targets if target.is_file())
    if elsewhere > listed:
        warnings.append(f'{path}: Next Steps lists {listed} open items while the {len(targets)} decisions files its {len(routing)} "Detail" lines point at hold {elsewhere}; list each open item as its own line here')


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
            warnings.append(f'{domain_dir}: {len(folders)} task folders and no CLAUDE.md index; task-summary builds one when it next writes here (recipe: task-summary references/templates.md, Building a missing index)')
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


def instruction_roots(root):
    found = [root]
    tracked = subprocess.run(['git', '-C', str(root.parent), 'ls-files', '-z', '--', '*CLAUDE.md'], capture_output=True, text=True)
    if tracked.returncode == 0:
        for name in filter(None, tracked.stdout.split('\0')):
            nested = (root.parent / name).resolve()
            if nested.name == 'CLAUDE.md' and nested != root and nested.is_file():
                found.append(nested)
        return found
    for folder, subdirs, files in os.walk(root.parent):
        subdirs[:] = [d for d in subdirs if d not in SKIP_DIRS and not (Path(folder) / d / '.git').exists()]
        if 'CLAUDE.md' in files:
            nested = (Path(folder) / 'CLAUDE.md').resolve()
            if nested != root:
                found.append(nested)
    return found


def locate(raw, source, root, dirs, checked):
    if raw.startswith(('~/', '/')):
        return resolve_pointer(raw, source.parent)[0], False
    if raw == 'CLAUDE.md' and source != root and source.parent != root.parent and checked:
        return root, True
    candidates = [source.parent / raw]
    if raw.startswith(COMPANION_DIRS):
        candidates.append(root.parent / raw)
    if '/' not in raw and (checked or raw.startswith('CLAUDE-')):
        candidates += [d / raw for d in dirs]
    return next((c for c in candidates if c.exists()), candidates[-1]), True


def reachable(roots, edges):
    seen, queue = set(roots), list(roots)
    while queue:
        for target in edges.get(queue.pop(), ()):
            if target not in seen:
                seen.add(target)
                queue.append(target)
    return seen


def heading_topics(text):
    found = set()
    for heading in re.findall(r'^#{2,4} (.+)$', text, re.M):
        heading = re.sub(r'\{#[^}]*\}|`[^`]*`', ' ', heading).lower()
        found |= {w for w in HEADING_WORD.findall(heading) if w not in GENERIC_WORDS}
    return found


def check_overlaps(companions, warnings):
    texts = {path: read_doc(path) for path in companions}
    topics = {path: heading_topics(text) for path, text in texts.items()}
    spread = {}
    for words in topics.values():
        for word in words:
            spread[word] = spread.get(word, 0) + 1
    for i, first in enumerate(companions):
        for second in companions[i + 1:]:
            shared = sorted(w for w in topics[first] & topics[second] if spread[w] == 2)
            linked = second.name in texts[first] or first.name in texts[second]
            if len(shared) >= OVERLAP_WORDS and not linked:
                warnings.append(f'{first.name} and {second.name} share heading topics ({", ".join(shared[:5])}) and neither names the other; if they overlap, give each a `Not here: <topic> → <file>` line')


def own_anchors(path):
    """Every target a same-file link can land on: {#id}, an HTML id or name, and heading slugs."""
    names = set()
    for _, line in unfenced_lines(path):
        names.update(ANCHOR_ID.findall(CODE_SPAN.sub('', line)))
        names.update(HTML_ID.findall(line))
        heading = HEADING_TEXT.match(line)
        if heading:
            names.add(re.sub(r'[^\w\- ]', '', heading.group(1).lower()).strip().replace(' ', '-'))
    return names


def check_same_file(source, number, line, own, anchored, errors, warnings):
    plain = CODE_SPAN.sub('', line)
    for name in SAME_LINK.findall(plain):
        if name not in own:
            errors.append(f'{source}:{number}: link (#{name}) has no {{#{name}}} in this file; point it at the file that holds it')
    covered = set(SAME_LINK.findall(plain))
    for found in POINTER.finditer(line):
        covered.update([found.group(2)] + pointer_anchors(line, found.end()))
    for group in BRACKETED.findall(line):
        covered.update(BARE_ANCHOR.findall(group))
    prose = CODE_SPAN.sub(lambda span: span.group(0) if span.group(0).lstrip('`').startswith('#') else '', SAME_LINK.sub('', line))
    for name in sorted({n.rstrip('.') for n in BARE_ANCHOR.findall(prose)}):
        if name in anchored and name not in own and name not in covered:
            warnings.append(f'{source}:{number}: #{name} names no file and this one has no {{#{name}}}')


def check_companions(root, dirs, errors, warnings):
    companions = sorted(p.resolve() for d in dirs for p in d.glob('*.md') if p.is_file())
    personal = root.parent == (Path.home() / '.claude').resolve()
    roots = instruction_roots(root)
    edges = {}
    anchored = {name for p in [root, *companions] for _, line in unfenced_lines(p) for name in ANCHOR_ID.findall(CODE_SPAN.sub('', line))}
    for source in roots + [p for p in companions if p not in roots]:
        checked = source == root or source in companions
        if checked and not is_utf8(source):
            warnings.append(f'{source}: not valid UTF-8; undecodable bytes were read as �')
        own = own_anchors(source) if checked else set()
        for number, line in unfenced_lines(source):
            if checked:
                check_same_file(source, number, line, own, anchored, errors, warnings)
            for found in POINTER.finditer(line):
                raw, anchor = found.group(1), found.group(2)
                if '*' in raw or is_possessive(owner_word(line, found.start())):
                    continue
                target, relative = locate(raw, source, root, dirs, checked)
                if not target.exists():
                    names_companion = raw.startswith(COMPANION_DIRS) and any((base / raw.split('/')[0]).is_dir() for base in (source.parent, root.parent))
                    if checked and (raw.startswith(('~/', '/')) or names_companion):
                        errors.append(f'{source}:{number}: points at `{raw}`, which does not exist')
                    continue
                if target.resolve() != source:
                    edges.setdefault(source, set()).add(target.resolve())
                if not checked:
                    continue
                if personal and relative and raw.startswith(COMPANION_DIRS):
                    warnings.append(f'{source}:{number}: `{raw}` is relative, so a session in another project resolves it against its own folder; write ~/.claude/...')
                text = read_doc(target) if target.is_file() else ''
                for name in ([anchor] if anchor else []) + pointer_anchors(line, found.end()):
                    if '{#' + name + '}' not in text:
                        errors.append(f'{source}:{number}: anchor #{name} not found as {{#{name}}} in {target}')
    reached = reachable(roots, edges)
    check_overlaps(companions, warnings)
    for path in companions:
        if path not in reached:
            errors.append(f'{path}: orphan, no chain of pointers from any CLAUDE.md in {root.parent.name}/ reaches it')
        ids = {}
        for number, line in unfenced_lines(path):
            if ANY_HEADING.match(line) and '{#' not in line:
                warnings.append(f'{path}:{number}: heading lacks an {{#anchor}}, so nothing can point at it: "{line.strip()}"')
            for bad in MALFORMED_ANCHOR.findall(line):
                errors.append(f'{path}:{number}: malformed anchor {bad}; ids are letters, digits, - and _')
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
        warnings.append(f'{root.parent}: no companion folder ({", ".join(COMPANION_DIRS)}), so only the CLAUDE.md files\' own pointers were checked; pass companion folders after the root if they live elsewhere')
    check_companions(root, dirs, errors, warnings)


def report(errors, warnings):
    for line in errors:
        print(f'ERROR {line}')
    for line in warnings:
        print(f'WARN  {line}')
    print(f'{len(errors)} error(s), {len(warnings)} warning(s)')
    return 1 if errors else 0


def main(argv):
    if not argv or argv[0] in ('-h', '--help'):
        print(__doc__)
        return 0 if argv else 2
    errors, warnings = [], []
    if argv[0] == '--companions':
        if len(argv) < 2:
            print(__doc__)
            return 2
        companions_mode(argv[1:], errors, warnings)
        return report(errors, warnings)
    written, domains = {}, set()
    for arg in argv:
        target = Path(arg)
        if target.is_dir() and (target / 'current.md').is_file():
            check_doc(target / 'current.md', errors, warnings)
            feature = target.resolve()
            written.setdefault(feature.parent, set()).add(feature.name)
        elif target.is_dir():
            docs = sorted(target.glob('*/current.md'))
            if not docs:
                errors.append(f'{target}: no current.md in it or one level down; pass tasks/<domain>, a feature folder or a current.md')
            for doc in docs:
                check_doc(doc, errors, warnings)
            if docs:
                check_index(target, [d.parent.name for d in docs], errors, warnings)
                domains.add(target.resolve())
        elif target.is_file():
            check_doc(target, errors, warnings)
            feature = target.resolve().parent
            if feature.name == 'decisions':
                feature = feature.parent
            written.setdefault(feature.parent, set()).add(feature.name)
        else:
            errors.append(f'{target}: not found')
    domains.update(written)
    for domain, features in sorted(written.items()):
        if domain.name == 'tasks':
            continue
        index = domain / 'CLAUDE.md'
        folders = sorted(d.parent.name for d in domain.glob('*/current.md'))
        if len(folders) >= 3 and not index.exists():
            errors.append(f'{domain}: {len(folders)} task folders and no CLAUDE.md index (a domain gap, not a fault in the doc checked); build the index now (task-summary references/templates.md, Building a missing index)')
        elif index.exists():
            rows = {m.group(1) for line in read_doc(index).split('\n') if (m := ROW_DIR.match(line))}
            for name in sorted(features - rows):
                errors.append(f'{index}: no row for folder {name}/, which this run checked; add it and re-read the mix-up lines against its topics')
    code = report(errors, warnings)
    for domain in sorted(domains):
        if 'tasks' in (domain.name, domain.parent.name):
            sys.stdout.flush()
            subprocess.run([sys.executable, '-I', str(Path(__file__).with_name('derived_docs.py')), '--features', str(domain)])
    return code


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
