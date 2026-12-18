#!/usr/bin/env python3
import json, os, re, subprocess, sys

if len(sys.argv) != 2:
    sys.exit('usage: crop-sheet-rows.py spec.json')

cfg = json.load(open(sys.argv[1]))
PDF = cfg['pdf']
OUT = cfg['out_dir']
WORK = cfg.get('work_dir', '/tmp/crop-sheet-rows')
DPI = cfg.get('dpi', 220)
PX = DPI / 72.0
X0, X1 = cfg.get('x', [47, 561])
LABEL_COL = cfg.get('label_column_width', 190)
TITLE_SEP = cfg.get('title_separator', ' |')
BOX = cfg.get('box_colour', '#D93025')
os.makedirs(WORK, exist_ok=True)
os.makedirs(OUT, exist_ok=True)

_words, _first, _png = {}, {}, {}


def sh(*args, capture=False):
    r = subprocess.run(args, check=True, capture_output=capture, text=True)
    return r.stdout if capture else None


def page_count():
    return int(re.search(r'Pages:\s+(\d+)', sh('pdfinfo', PDF, capture=True)).group(1))


def first_line(p):
    if p not in _first:
        _first[p] = sh('pdftotext', '-f', str(p), '-l', str(p), PDF, '-', capture=True).split('\n')[0]
    return _first[p]


def words(p):
    if p not in _words:
        xml = sh('pdftotext', '-f', str(p), '-l', str(p), '-bbox', PDF, '-', capture=True)
        _words[p] = [(float(a), float(b), float(c), float(d), t) for a, b, c, d, t in
                     re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', xml)]
    return _words[p]


def label_lines(p):
    out = []
    for w in sorted((w for w in words(p) if w[0] < LABEL_COL), key=lambda w: (round(w[1]), w[0])):
        if out and abs(out[-1]['y0'] - w[1]) < 3:
            out[-1]['t'] += ' ' + w[4]
        else:
            out.append({'y0': w[1], 'y1': w[3], 't': w[4]})
    return out


def find(tab, label):
    for p in range(1, page_count() + 1):
        if not first_line(p).startswith(tab + TITLE_SEP):
            continue
        for ln in label_lines(p):
            if ln['t'].replace('&amp;', '&').startswith(label):
                return p, (ln['y0'] + ln['y1']) / 2
    sys.exit(f'not found: {tab} / {label}')


def render(p):
    base = f'{WORK}/page{DPI}-{p}'
    if p not in _png:
        sh('pdftoppm', '-r', str(DPI), '-png', '-f', str(p), '-l', str(p), '-singlefile', PDF, base)
        _png[p] = base + '.png'
    return _png[p]


def band(index, tab, label, opts, columns):
    height = opts.get('height', 16.0)
    page, cy = find(tab, label)
    top = int((cy + opts.get('dy', 0.0) - height / 2) * PX)
    h = int(height * PX)
    f = f'{WORK}/band-{index}.png'
    parts = []
    for k, (a, b) in enumerate(columns):
        part = f'{WORK}/band-{index}-{k}.png'
        sh('magick', render(page), '-crop', f'{int((b - a) * PX)}x{h}+{int((a - 0) * PX)}+{top}', '+repage', part)
        parts.append(part)
    sh('magick', *parts, '+append', f)
    if opts.get('box'):
        w = int(sh('magick', 'identify', '-format', '%w', f, capture=True))
        g = f'{WORK}/band-{index}-box.png'
        sh('magick', f, '-fill', 'none', '-stroke', BOX, '-strokewidth', '5', '-draw', f'rectangle 3,3 {w - 4},{h - 4}', g)
        f = g
    return f


for image in cfg['images']:
    columns = image.get('columns', [[X0, X1]])
    parts, n = [], 0
    for gi, group in enumerate(image['groups']):
        if gi:
            w = int(sum(b - a for a, b in columns) * PX)
            gap = f'{WORK}/gap-{w}.png'
            sh('magick', '-size', f'{w}x40', 'xc:white', gap)
            parts.append(gap)
        for row in group:
            n += 1
            parts.append(band(f'{image["out"]}-{n}', row[0], row[1], row[2] if len(row) > 2 else {}, columns))
    target = os.path.join(OUT, image['out'])
    sh('magick', *parts, '-append', target)
    print(image['out'], sh('magick', 'identify', '-format', '%wx%h', target, capture=True))
