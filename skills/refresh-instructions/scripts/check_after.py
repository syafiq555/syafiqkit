#!/usr/bin/env python3
"""Usage: check_after.py [--loosened] [--joined] <before.md> <after.md>. --joined is for a joined working file that will be split later: its token count is shown, not capped. --loosened is for a result the unhobble pass rewrote: lost numbered items and headings, and a diagram whose labels changed, print CHECK for a read by eye instead of failing. Prints a gate table and exits 1 when a hard gate fails: tokens (CAP env, default 5000 for a SKILL.md), frontmatter, backtick spans, quoted strings, pointers, headings and anchors, numbered items, table rows, mermaid diagrams, added em dashes. A quoted-string FAIL can come from quotes paired across paragraphs: check it by eye."""
import re, sys
loosened = "--loosened" in sys.argv
joined = "--joined" in sys.argv
sys.argv = [arg for arg in sys.argv if arg not in ("--loosened", "--joined")]
try:
    import tiktoken
except ImportError:
    tiktoken = None

MARKER = re.compile(r"^<!-- SOURCE: .* -->\n?", re.M)
before = MARKER.sub("", open(sys.argv[1]).read())
after = MARKER.sub("", open(sys.argv[2]).read())

def fm(t):
    m = re.match(r"---\n(.*?)\n---", t, re.S)
    return m.group(1) if m else None

def spans(t):
    return re.findall(r"`[^`\n]*`", t)

def quoted(t):
    return set(re.findall(r'"[^"\n]{6,}"', t))

def pointers(t):
    return set(re.findall(r"`?((?:\.\./)*(?:_shared/|references/)[\w./#§ -]*\.md(?:#[\w-]+)?)", t))

def headings(t):
    return set(re.findall(r"^#+ .*$", t, re.M))

def anchors(t):
    return set(re.findall(r"\{#[\w-]+\}", t))

hard = []
rows = []
if tiktoken:
    enc = tiktoken.get_encoding("cl100k_base")
    tb, ta = len(enc.encode(before)), len(enc.encode(after))
    rows.append(("tokens", f"{tb} -> {ta}", joined or ta <= int(__import__("os").environ.get("CAP","5000"))))
else:
    rows.append(("tokens", f"about {len(after) // 4} by length, NOT COUNTED: pip install tiktoken; the other gates ran", None))
if joined:
    block = re.search(r"^---\n(?:.*\n)*?---$", before, re.M)
    same_fm = block is None or block.group(0) in after
else:
    same_fm = fm(before) == fm(after)
rows.append(("frontmatter identical", str(same_fm), same_fm))
sb, sa = spans(before), spans(after)
lost_spans = sorted({x for x in set(sb) if sb.count(x) > sa.count(x)})
rows.append(("code spans lost", f"{len(lost_spans)} {lost_spans}", not lost_spans))
qlost = sorted(quoted(before) - quoted(after))
rows.append(("quoted strings lost", f"{len(qlost)} {qlost}", len(qlost) == 0))
plost = sorted(pointers(before) - pointers(after))
rows.append(("pointer targets lost", f"{len(plost)} {plost}", len(plost) == 0))
hlost = sorted(headings(before) - headings(after))
rows.append(("headings removed/renamed", f"{len(hlost)} {hlost}", len(hlost) == 0))
alost = sorted(anchors(before) - anchors(after))
rows.append(("{#anchors} lost", f"{len(alost)} {alost}", len(alost) == 0))
def diagrams(t):
    return [m.group(2) for m in re.finditer(r"^[ \t]*(`{3,}|~{3,})[ \t]*mermaid[^\n]*\n(.*?)^[ \t]*\1[ \t]*$", t, re.S | re.M)]

SYNTAX = set("graph flowchart sequenceDiagram stateDiagram stateDiagram-v2 classDiagram erDiagram gantt pie subgraph end TD TB LR RL BT participant actor as note over of style classDef class direction v2".split())

def labels(d):
    d = re.sub(r"^\s*%%.*$", "", d, flags=re.M)
    return {w for w in re.findall(r"\w{2,}", d) if w not in SYNTAX} or {" ".join(d.split())}

def covers(d, k):
    return 3 * len(labels(d) & labels(k)) >= len(labels(d))

db, left = diagrams(before), diagrams(after)
na_d = len(left)
unmatched = []
for d in sorted(db, key=lambda d: -max([len(labels(d) & labels(k)) / max(1, len(labels(d) | labels(k))) for k in left] or [0])):
    best = max([k for k in left if covers(d, k)], key=lambda k: len(labels(d) & labels(k)) / max(1, len(labels(d) | labels(k))), default=None)
    if best is None:
        unmatched.append(" / ".join(x.strip() for x in d.strip().splitlines()[:2])[:90])
    else:
        left.remove(best)
rows.append(("mermaid diagrams", f"{len(db)} -> {na_d} not found: {unmatched}" + (" (find each in the result: put a dropped one back from the snapshot, keep one that was only reworded)" if unmatched else ""), not unmatched))
emd = after.count("\u2014") - before.count("\u2014")
rows.append(("em dashes added", str(emd), emd <= 0))
rows.append(("Tell: lines", f"{before.count('Tell:')} -> {after.count('Tell:')}", True))
def numbered(t):
    return len(re.findall(r"^\s*\d+\.\s", t, re.M))

def table_rows(t):
    return len(re.findall(r"^\|.*\|\s*$", t, re.M))

nb, na = numbered(before), numbered(after)
rows.append(("numbered items (order-bearing steps and checklists)", f"{nb} -> {na}", na >= nb))
tb2, ta2 = table_rows(before), table_rows(after)
rows.append(("table rows", f"{tb2} -> {ta2}", ta2 >= tb2))
ABS = re.compile(r"\b(never|always|must|do not|don.t|cannot)\b", re.I)
rows.append(("absolutes", "%d -> %d" % (len(ABS.findall(before)), len(ABS.findall(after))), True))
ok = True
for name, val, passed in rows:
    soft = passed is None or (loosened and not passed and (name.startswith(("headings", "numbered")) or (name.startswith("mermaid") and na_d >= len(db))))
    print(f"{'CHECK' if soft else 'OK  ' if passed else 'FAIL'} {name}: {val}")
    ok &= bool(passed) or soft
sys.exit(0 if ok else 1)
