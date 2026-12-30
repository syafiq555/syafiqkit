"""Edit someone else's .docx as Word tracked changes, with margin notes. Standard library only.

Copy this file beside the per-revision script and import it from there:

    d = Doc('theirs.docx', author='Your Name')
    d.swap(d.one('a unique sentence'), 'old words', 'new words')
    last = d.insert_after(d.one('the bullet above'), 'A new bullet.')
    d.delete(d.one('a paragraph to remove'))
    d.add_row(d.one('a cell in the row above'), ['cell 1', 'cell 2'])
    d.comment(last, 'A note for the owner.')
    d.save('theirs-v2.docx')
    d.reading_copy('to-read.docx')

Command line:
    tracked.py check <before.docx> <after.docx>   rejecting every change must give back <before>
    tracked.py text <file.docx>                   the text with every change accepted
    tracked.py notes <file.docx>                  margin notes and tracked authors still inside
"""
import difflib
import os
import re
import sys
import zipfile
from datetime import datetime, timezone
from html import unescape
from xml.dom import minidom
from xml.sax.saxutils import escape

MAIN = 'word/document.xml'
COMMENTS = 'word/comments.xml'
RELS = 'word/_rels/document.xml.rels'
TYPES = '[Content_Types].xml'
NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
NOTES_REL = b'<Relationship Id="rIdTrackedNotes" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="comments.xml"/>'
NOTES_TYPE = b'<Override PartName="/word/comments.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml"/>'
PARA = re.compile(r'<w:p(?: [^>]*)?/>|<w:p[ >].*?</w:p>', re.S)
RUN = re.compile(r'<w:r[ >].*?</w:r>', re.S)
RPR = re.compile(r'<w:rPr>.*?</w:rPr>', re.S)
PPR = re.compile(r'<w:pPr>.*?</w:pPr>', re.S)
TEXT = re.compile(r'<w:t(?: [^>]*)?>(.*?)</w:t>', re.S)
ROW = re.compile(r'<w:tr(?: [^>]*)?>')
NOTE = re.compile(r'<w:commentRange(?:Start|End) [^>]*/>|<w:r(?: [^>]*)?>(?:<w:rPr>(?:(?!</w:rPr>).)*</w:rPr>)?<w:commentReference [^>]*/></w:r>', re.S)
EMPTY = re.compile(r'<w:(pPr|rPr|trPr)(?:/>|></w:\1>)')
RPR_ORDER = ('rStyle rFonts b bCs i iCs caps smallCaps strike dstrike outline shadow emboss imprint noProof snapToGrid vanish '
             'webHidden color spacing w kern position sz szCs highlight u effect bdr shd fitText vertAlign rtl cs em lang '
             'eastAsianLayout specVanish oMath').split()
REBUILDS = {'p', 'pPr', 'r', 'rPr', 't', 'bookmarkStart', 'bookmarkEnd', 'proofErr', 'lastRenderedPageBreak'}


def text_of(xml):
    return unescape(''.join(TEXT.findall(xml)))


def runs_of(xml):
    found = []
    for run in RUN.findall(xml):
        rpr = RPR.search(run)
        found.append((rpr.group() if rpr else '', text_of(run)))
    return found


def merged(runs):
    out = []
    for rpr, text in runs:
        if out and out[-1][0] == rpr:
            out[-1] = (rpr, out[-1][1] + text)
        elif text:
            out.append((rpr, text))
    return out


def quoted(text):
    return '"' + escape(text, {'"': '&quot;'}) + '"'


def unmarked(xml):
    """Copied paragraph or row settings without the tracking marks of the one they came from."""
    xml = re.sub(r'<w:(?:ins|del) [^>]*/>', '', xml)
    while EMPTY.search(xml):
        xml = EMPTY.sub('', xml)
    return xml


class Para:
    """One paragraph, and the raw file text between it and the next one."""

    def __init__(self, xml, tail):
        self.xml, self.tail = xml, tail

    @property
    def text(self):
        return text_of(self.xml)


class Doc:
    def __init__(self, path, author, date=None):
        self.path = path
        with zipfile.ZipFile(path) as z:
            self.files = {name: z.read(name) for name in z.namelist()}
        raw = self.files[MAIN].decode('utf-8')
        if re.search(r'<w:(?:ins|del|moveFrom|moveTo|rPrChange|pPrChange) ', raw):
            raise ValueError('the file already holds tracked changes: ask the owner which to keep, and start from a settled copy')
        raw = unmarked(raw)
        self.paras, end = [Para('', '')], 0
        for match in PARA.finditer(raw):
            self.paras[-1].tail = raw[end:match.start()]
            self.paras.append(Para(match.group(), ''))
            end = match.end()
        self.paras[-1].tail = raw[end:]
        date = date or datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
        self.stamp = f'w:author={quoted(author)} w:date="{date}"'
        self.initials = ''.join(word[0] for word in author.split())[:3]
        used = [int(n) for n in re.findall(r'w:id="(\d+)"', raw)]
        self.next_id = max(used, default=0) + 1000
        self.notes = []
        self.tracking = True

    # finding

    def all_(self, text, after=None):
        start = self.paras.index(after) + 1 if after else 0
        return [p for p in self.paras[start:] if text in p.text]

    def one(self, text, after=None):
        """The only paragraph holding this text; with `after`, the first one below that paragraph."""
        hits = self.all_(text, after)
        if not hits or (len(hits) > 1 and after is None):
            raise LookupError(f'{len(hits)} paragraphs hold {text[:70]!r}, want 1')
        return hits[0]

    # building blocks

    def mark(self, tag, empty=False):
        self.next_id += 1
        return f'<w:{tag} w:id="{self.next_id}" {self.stamp}{"/" if empty else ""}>'

    @staticmethod
    def run(rpr, text, tag='t'):
        return f'<w:r>{rpr}<w:{tag} xml:space="preserve">{escape(text)}</w:{tag}></w:r>' if text else ''

    def removed(self, pieces):
        body = ''.join(self.run(rpr, text, 'delText') for rpr, text in pieces)
        return f'{self.mark("del")}{body}</w:del>' if body and self.tracking else ''

    def added(self, pieces):
        body = ''.join(self.run(rpr, text) for rpr, text in pieces)
        return f'{self.mark("ins")}{body}</w:ins>' if body and self.tracking else body

    def paragraph_mark(self, ppr, tag):
        """Track the paragraph itself, so rejecting an insert leaves no empty line behind."""
        if not self.tracking:
            return ppr
        flag, ppr = self.mark(tag, empty=True), ppr or '<w:pPr></w:pPr>'
        if '<w:rPr>' in ppr:
            return ppr.replace('<w:rPr>', f'<w:rPr>{flag}', 1)
        return re.sub(r'(?=<w:sectPr|</w:pPr>)', lambda _: f'<w:rPr>{flag}</w:rPr>', ppr, count=1)

    @staticmethod
    def ppr(para):
        found = PPR.search(para.xml)
        return found.group() if found else ''

    def rebuildable(self, para):
        """Rebuilding keeps plain text runs only, so anything else in the paragraph would vanish unseen."""
        body = PPR.sub('', RPR.sub('', para.xml))
        other = {tag for tag in re.findall(r'<(?:\w+:)?(\w+)', body)} - REBUILDS
        if other & {'ins', 'del', 'commentReference'}:
            raise ValueError(f'{para.text[:60]!r} was already changed or noted: change a paragraph once, then add its note')
        if other:
            raise ValueError(f'{para.text[:60]!r} also holds {sorted(other)}: edit that paragraph in Word')
        return para

    @staticmethod
    def whole(para):
        if len(re.findall(r'<w:p[ >]', para.xml)) > 1:
            raise ValueError(f'{para.text[:60]!r} holds a text box: edit around it in Word')
        return para

    def rebuild(self, para, ppr, body):
        marks = [''.join(re.findall(rf'<w:bookmark{end} [^>]*/>', para.xml)) for end in ('Start', 'End')]
        para.xml = f'<w:p>{ppr}{marks[0]}{body}{marks[1]}</w:p>'

    # edits

    def change(self, para, new):
        """Give the paragraph new text, tracking whole phrases rather than scattered words."""
        runs = runs_of(self.rebuildable(para).xml)
        old, look = ''.join(text for _, text in runs), [rpr for rpr, text in runs for _ in text]
        if not old:
            raise ValueError('an empty paragraph has no look to copy: use insert_after')
        a, b = re.findall(r'\s+|\S+', old), re.findall(r'\s+|\S+', new)
        out, at = [], 0
        for step, a1, a2, b1, b2 in self.phrases(a, b, look):
            gone, came = ''.join(a[a1:a2]), ''.join(b[b1:b2])
            pieces = merged(zip(look[at:at + len(gone)], gone))
            if step == 'equal':
                out += [self.run(rpr, text) for rpr, text in pieces]
            else:
                out += [self.removed(pieces), self.added([(look[min(at, len(look) - 1)], came)])]
            at += len(gone)
        self.rebuild(para, self.ppr(para), ''.join(out))
        return para

    @staticmethod
    def phrases(a, b, look):
        starts = [0]
        for token in a:
            starts.append(starts[-1] + len(token))
        matcher = difflib.SequenceMatcher(None, a, b, autojunk=False)
        steps = matcher.get_opcodes()
        same = next((k for k, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
        if matcher.ratio() < 0.6 and len(set(look[starts[same]:])) <= 1:
            steps = [('equal', 0, same, 0, same), ('replace', same, len(a), same, len(b))]
        joined = []
        for k, (step, a1, a2, b1, b2) in enumerate(steps):
            short = step == 'equal' and 0 < k < len(steps) - 1 and sum(1 for t in a[a1:a2] if t.strip()) <= 4
            if short and len(set(look[max(starts[a1] - 1, 0):starts[a2] + 1])) == 1:
                step = 'replace'
            if joined and step != 'equal' and joined[-1][0] != 'equal':
                joined[-1] = ('replace', joined[-1][1], a2, joined[-1][3], b2)
            else:
                joined.append((step, a1, a2, b1, b2))
        return joined

    def swap(self, para, old, new):
        if para.text.count(old) != 1:
            raise LookupError(f'{old[:60]!r} is in that paragraph {para.text.count(old)} times, want 1')
        return self.change(para, para.text.replace(old, new))

    def insert_after(self, para, parts, like=None, level=None):
        """A new paragraph shaped like `like` (default: the one above). parts: a string, or
        [(text, n)] taking the look of that paragraph's n-th text run, for a bold label and plain body."""
        self.whole(para)
        like = self.whole(like or para)
        source = like.xml if like.text.strip() else like.xml.replace('w:delText', 'w:t')
        looks = [rpr for rpr, text in runs_of(source) if text.strip()] or ['']
        parts = [(parts, 0)] if isinstance(parts, str) else parts
        ppr = unmarked(re.sub(r'<w:sectPr.*?</w:sectPr>', '', self.ppr(like), flags=re.S))
        if level is not None:
            ppr = re.sub(r'<w:ilvl w:val="\d+"/>', f'<w:ilvl w:val="{level}"/>', ppr)
        body = self.added([(looks[n], text) for text, n in parts])
        new = Para(f'<w:p>{self.paragraph_mark(ppr, "ins")}{body}</w:p>', para.tail)
        para.tail = ''
        self.paras.insert(self.paras.index(para) + 1, new)
        return new

    def delete(self, para):
        if '<w:sectPr' in para.xml:
            raise ValueError(f'{para.text[:60]!r} ends a section: delete it in Word')
        if not self.tracking:
            above = self.paras[self.paras.index(para) - 1]
            if para.tail.startswith('</w:tc>') and re.search(r'(?:<w:tc(?: [^>]*)?>|<w:tcPr/>|</w:tcPr>)$', above.tail):
                raise ValueError(f'{para.text[:60]!r} is the only line in its cell: change its text instead')
            above.tail += para.tail
            self.paras.remove(para)
            return
        body = self.removed(runs_of(self.rebuildable(para).xml))
        self.rebuild(para, self.paragraph_mark(self.ppr(para), 'del'), body)

    # table rows

    def row(self, para):
        first = last = self.paras.index(para)
        while not ROW.search(self.paras[first - 1].tail):
            first -= 1
            if first == 0:
                raise ValueError(f'{para.text[:60]!r} is not in a table')
        while '</w:tr>' not in self.paras[last].tail:
            last += 1
        if any('w:tbl>' in p.tail for p in self.paras[first:last]):
            raise ValueError('that row holds another table: edit it in Word')
        opening = [m.start() for m in ROW.finditer(self.paras[first - 1].tail)][-1]
        return first, last, opening

    def row_mark(self, xml, tag):
        if not self.tracking:
            return xml
        flag = self.mark(tag, empty=True)
        if '<w:trPr>' in xml:
            return xml.replace('</w:trPr>', f'{flag}</w:trPr>', 1)
        return re.sub(r'<w:tr(?: [^>]*)?>(?:<w:tblPrEx>.*?</w:tblPrEx>)?', lambda m: f'{m.group()}<w:trPr>{flag}</w:trPr>', xml, count=1, flags=re.S)

    def add_row(self, para, cells, like=None):
        """A new row below the one holding `para`, one text per cell that has text in the model row."""
        first, last, opening = self.row(like or para)
        model = self.paras[first:last + 1]
        filled = [p for p in model if p.text.strip()]
        if len(filled) != len(cells):
            raise ValueError(f'the model row has {len(filled)} filled paragraphs, got {len(cells)} texts')
        start = unmarked(re.sub(r' w14:(?:paraId|textId)="[^"]*"', '', self.paras[first - 1].tail[opening:]))
        texts, fresh = iter(cells), []
        for p in model:
            body = self.added([(next(rpr for rpr, t in runs_of(p.xml) if t.strip()), next(texts))]) if p.text.strip() else ''
            fresh.append(Para(f'<w:p>{self.paragraph_mark(unmarked(self.ppr(p)), "ins")}{body}</w:p>', p.tail))
        below = self.row(para)[1]
        end = self.paras[below]
        cut = end.tail.index('</w:tr>') + len('</w:tr>')
        fresh[-1].tail = fresh[-1].tail[:fresh[-1].tail.index('</w:tr>') + len('</w:tr>')] + end.tail[cut:]
        end.tail = end.tail[:cut] + self.row_mark(start, 'ins')
        self.paras[below + 1:below + 1] = fresh
        return fresh[0]

    def delete_row(self, para):
        first, last, opening = self.row(para)
        above, end = self.paras[first - 1], self.paras[last]
        if not self.tracking:
            above.tail = above.tail[:opening] + end.tail[end.tail.index('</w:tr>') + len('</w:tr>'):]
            del self.paras[first:last + 1]
            return
        above.tail = above.tail[:opening] + self.row_mark(above.tail[opening:], 'del')
        for p in self.paras[first:last + 1]:
            self.delete(p)

    # notes and saving

    def comment(self, para, text):
        self.whole(para)
        taken = [int(n) for n in re.findall(r'<w:comment [^>]*w:id="(\d+)"', self.files.get(COMMENTS, b'').decode())]
        number = max(taken, default=-1) + 1 + len(self.notes)
        self.notes.append((number, text))
        head = re.match(r'<w:p(?: [^>]*)?>(?:<w:pPr>.*?</w:pPr>)?', para.xml, re.S).group()
        body = para.xml[len(head):-len('</w:p>')]
        para.xml = (f'{head}<w:commentRangeStart w:id="{number}"/>{body}<w:commentRangeEnd w:id="{number}"/>'
                    f'<w:r><w:commentReference w:id="{number}"/></w:r></w:p>')

    def raw(self):
        return ''.join(p.xml + p.tail for p in self.paras)

    def write(self, out, files):
        if os.path.realpath(out) == os.path.realpath(self.path):
            raise ValueError('that is the owner\'s file: save the next version beside it')
        for name in (MAIN, COMMENTS, RELS, TYPES):
            if name in files:
                minidom.parseString(files[name])
        with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
            for name, data in files.items():
                z.writestr(name, data)

    def save(self, out):
        files = dict(self.files)
        files[MAIN] = self.raw().encode('utf-8')
        if self.notes:
            body = ''.join(
                f'<w:comment w:id="{number}" {self.stamp} w:initials={quoted(self.initials)}><w:p><w:r>'
                f'<w:t xml:space="preserve">{escape(text)}</w:t></w:r></w:p></w:comment>' for number, text in self.notes)
            if COMMENTS in files:
                files[COMMENTS] = re.sub(rb'<w:comments([^>]*)/>', rb'<w:comments\1></w:comments>', files[COMMENTS])
                files[COMMENTS] = files[COMMENTS].replace(b'</w:comments>', body.encode('utf-8') + b'</w:comments>')
            else:
                files[COMMENTS] = f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:comments xmlns:w="{NS}">{body}</w:comments>'.encode('utf-8')
                files[RELS] = files[RELS].replace(b'</Relationships>', NOTES_REL + b'</Relationships>')
                files[TYPES] = files[TYPES].replace(b'</Types>', NOTES_TYPE + b'</Types>')
        self.write(out, files)

    def reading_copy(self, out, red='D00000', blue='0050C0'):
        """The same edits as plain red text and the notes in blue, since many PDF exports hide tracking."""
        def paint(strike):
            look = ('<w:strike/>' if strike else '') + f'<w:color w:val="{red}"/>'
            return lambda block: RUN.sub(lambda run: coloured(run.group(), look), block[1])

        raw = re.sub(r'<w:(?:ins|del) [^>]*/>', '', self.raw())
        raw = re.sub(r'<w:ins [^>]*>(.*?)</w:ins>', paint(False), raw, flags=re.S)
        raw = re.sub(r'<w:del [^>]*>(.*?)</w:del>', paint(True), raw, flags=re.S)
        for k, (number, text) in enumerate(self.notes, 1):
            note = self.run(f'<w:rPr><w:b/><w:color w:val="{blue}"/></w:rPr>', f'  [Note {k}: {text}]')
            raw = raw.replace(f'<w:commentRangeStart w:id="{number}"/>', '')
            raw = raw.replace(f'<w:commentRangeEnd w:id="{number}"/><w:r><w:commentReference w:id="{number}"/></w:r>', note)
        self.write(out, {**self.files, MAIN: raw.encode('utf-8')})


def coloured(run, look):
    """The run with `look` added to its formatting, in the order Word requires."""
    rpr = RPR.search(run)
    tags = [m for m in re.finditer(r'<(\w+:\w+)(?: [^>]*)?(?:/>|>.*?</\1>)', (rpr.group()[7:-8] if rpr else '') + look, re.S)]
    last = {m[1]: m.group() for m in tags}
    order = {f'w:{name}': k for k, name in enumerate(RPR_ORDER)}
    body = ''.join(last[tag] for tag in sorted(last, key=lambda tag: order.get(tag, len(order))))
    run = RPR.sub('', run, count=1)
    return re.sub(r'(<w:r(?: [^>]*)?>)', lambda m: f'{m[1]}<w:rPr>{body}</w:rPr>', run, count=1).replace('w:delText', 'w:t')


def settle(raw, keep, drop):
    """The document with every change accepted (keep='ins') or rejected (keep='del'), notes left out."""
    raw = NOTE.sub('', raw)
    raw = re.sub(rf'<w:tr(?: [^>]*)?>(?:<w:tblPrEx>.*?</w:tblPrEx>)?<w:trPr>(?:(?!</w:trPr>).)*<w:{drop} [^>]*/>.*?</w:tr>', '', raw, flags=re.S)
    raw = re.sub(rf'<w:{drop} [^>]*[^/]>.*?</w:{drop}>', '', raw, flags=re.S)
    raw = PARA.sub(lambda m: '' if re.search(rf'<w:pPr>(?:(?!</w:pPr>).)*<w:{drop} [^>]*/>', m.group(), re.S) and not RUN.search(m.group()) else m.group(), raw)
    raw = re.sub(rf'<w:{keep} [^>]*/>|<w:{keep} [^>]*>|</w:{keep}>', '', raw)
    return raw.replace('w:delText', 'w:t')


def pieces(raw):
    """The file as alternating raw text and paragraphs, with what rebuilding legitimately drops left out."""
    raw = unmarked(re.sub(r'<w:proofErr [^>]*/>|<w:lastRenderedPageBreak/>| w:rsid\w*="[^"]*"| w14:(?:paraId|textId)="[^"]*"', '', NOTE.sub('', raw)))
    out, end = [], 0
    for match in PARA.finditer(raw):
        out += [raw[end:match.start()], plain_form(match.group())]
        end = match.end()
    return out + [raw[end:]]


def plain_form(para):
    if {tag for tag in re.findall(r'<(?:\w+:)?(\w+)', PPR.sub('', RPR.sub('', para)))} - REBUILDS:
        return para
    ppr = PPR.search(para)
    marks = [''.join(re.findall(rf'<w:bookmark{end} [^>]*/>', para)) for end in ('Start', 'End')]
    return (ppr.group() if ppr else '') + marks[0] + ''.join(f'{rpr}<t>{escape(text)}</t>' for rpr, text in merged(runs_of(para))) + marks[1]


def read(path, part=MAIN):
    with zipfile.ZipFile(path) as z:
        return z.read(part).decode('utf-8') if part in z.namelist() else ''


def check(before, after):
    """Differences left once every change in `after` is rejected; an empty list means it is the first file again."""
    old, new = pieces(read(before)), pieces(settle(read(after), 'del', 'ins'))
    problems = []
    for k, (x, y) in enumerate(zip(old, new)):
        if x != y:
            a, b = (''.join(unescape(t) for t in re.findall(r'<(?:w:)?t(?: [^>]*)?>(.*?)</', z, re.S))[:80] for z in (x, y))
            what = f'{a!r} became {b!r}' if a != b else f'formatting or layout changed at {a!r}'
            problems.append(f'paragraph {k // 2}: {what}' if k % 2 else f'after paragraph {k // 2}: table, section or layout settings changed')
    if len(old) != len(new):
        problems.append(f'{len(old) // 2} paragraphs became {len(new) // 2}')
    ours, theirs = (read(path, COMMENTS) for path in (after, before))
    for comment in re.findall(r'<w:comment .*?</w:comment>', theirs, re.S):
        number = re.search(r'w:id="(\d+)"', comment)[1]
        anchors = [sorted(re.findall(rf'<w:comment(?:RangeStart|RangeEnd|Reference) [^>]*w:id="{number}"[^>]*/>', read(path))) for path in (before, after)]
        if comment not in ours or anchors[0] != anchors[1]:
            problems.append(f'the owner\'s note {text_of(comment)[:60]!r} was changed, moved or removed')
    with zipfile.ZipFile(before) as a, zipfile.ZipFile(after) as b:
        for name in sorted(set(a.namelist()) | set(b.namelist())):
            if name in (MAIN, COMMENTS):
                continue
            x, y = (z.read(name) if name in z.namelist() else b'' for z in (a, b))
            if x != y.replace(NOTES_REL, b'').replace(NOTES_TYPE, b''):
                problems.append(f'{name} changed')
    return problems


def main(args):
    if len(args) == 3 and args[0] == 'check':
        problems = check(args[1], args[2])
        print('\n'.join(problems[:20]) or 'OK: rejecting every change gives back the first file')
        return 1 if problems else 0
    if len(args) == 2 and args[0] == 'text':
        print('\n'.join(t for t in (text_of(p) for p in PARA.findall(settle(read(args[1]), 'ins', 'del'))) if t.strip()))
        return 0
    if len(args) == 2 and args[0] == 'notes':
        notes = [text_of(c) for c in re.findall(r'<w:comment .*?</w:comment>', read(args[1], COMMENTS), re.S)]
        authors = sorted(set(re.findall(r'<w:(?:ins|del) [^>]*w:author="([^"]*)"', read(args[1]))))
        print('\n'.join(f'note: {n}' for n in notes) or 'no notes')
        print('tracked changes by: ' + ', '.join(map(unescape, authors)) if authors else 'no tracked changes')
        return 1 if notes or authors else 0
    print(__doc__)
    return 2


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
