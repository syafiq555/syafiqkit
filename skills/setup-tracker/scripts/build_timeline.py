#!/usr/bin/env python3
"""Add a Timeline (Gantt) tab to an existing tracker spreadsheet.

Usage: python3 -I build_timeline.py timeline.json --into <spreadsheetId> [--replace]
Top: project milestones as weekly bars coloured by who acts. Below: one collapsed row group per owner
(department), each a summary row with a per-week count strip over the open tracker rows, a diamond in each
row's due week and a "Needed for" milestone. Everything below the milestones is formulas over the tracker tab,
so new rows, closures and date changes flow in. Token: SHEETS_TOKEN, else the gsheets-mcp sign-in.
"""
import datetime, json, os, re, sys, urllib.parse, urllib.request, urllib.error
from pathlib import Path

API = 'https://sheets.googleapis.com/v4/spreadsheets'
WEEK0 = 7
DUE, US, LATE = 'FABC73', '6B9EDB', 'EB5C54'
GREY, LIGHT, WHITE = 'CCCCCC', 'F0F0F0', 'FFFFFF'


def fail(message):
    sys.exit(f'build_timeline: {message}')


def token_from_gsheets_signin():
    folder = Path(os.environ.get('GSHEETS_CONFIG_DIR') or Path.home() / '.config' / 'syafiqkit' / 'google')
    try:
        client = json.loads((folder / 'client.json').read_text())
        client = client.get('installed') or client.get('web') or client
        refresh = json.loads((folder / 'refresh.json').read_text())['refresh_token']
        body = urllib.parse.urlencode({'client_id': client['client_id'], 'client_secret': client['client_secret'],
                                       'refresh_token': refresh, 'grant_type': 'refresh_token'}).encode()
    except (OSError, ValueError, KeyError, TypeError, AttributeError):
        return ''
    try:
        with urllib.request.urlopen('https://oauth2.googleapis.com/token', body, timeout=30) as r:
            return json.load(r).get('access_token', '')
    except urllib.error.HTTPError as e:
        fail(f'the gsheets-mcp sign-in in {folder} was refused ({e}); run "gsheets-mcp auth" again, or set SHEETS_TOKEN')
    except (urllib.error.URLError, TimeoutError) as e:
        fail(f'could not reach Google to refresh the sign-in ({e}); check the network and run again')


def call(method, url, body=None):
    req = urllib.request.Request(url, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={'Authorization': f'Bearer {TOKEN}', 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req) as r:
            return json.loads(r.read() or b'{}')
    except urllib.error.HTTPError as e:
        raise RuntimeError(f'{method} {url} -> {e.code}: {e.read().decode()[:1200]}')
    except (urllib.error.URLError, TimeoutError) as e:
        raise RuntimeError(f'{method} {url} -> could not reach Google ({e})')


def rgb(h):
    h = h.lstrip('#')
    return {'red': int(h[0:2], 16) / 255, 'green': int(h[2:4], 16) / 255, 'blue': int(h[4:6], 16) / 255}


def letter(i):
    s, i = '', i + 1
    while i:
        i, r = divmod(i - 1, 26)
        s = chr(65 + r) + s
    return s


def text(value):
    return '"' + str(value).replace('"', '""') + '"'


def sheet_ref(title):
    return "'" + title.replace("'", "''") + "'!"


def iso_date(value, where):
    try:
        return datetime.date.fromisoformat(value)
    except (TypeError, ValueError):
        fail(f'{where} must be a date written YYYY-MM-DD, got {value!r}')


def date_formula(iso):
    d = datetime.date.fromisoformat(iso)
    return f'=DATE({d.year},{d.month},{d.day})'


def validate(cfg):
    for key in ('tracker_tab', 'columns', 'milestones', 'owners', 'parties', 'weeks'):
        if key not in cfg:
            fail(f'config needs "{key}"; see examples/timeline.json')
    for key in ('no', 'question', 'owner', 'status', 'needed'):
        if not str(cfg['columns'].get(key, '')).isalpha():
            fail(f'"columns" needs "{key}" as a column letter in the tracker tab')
    if not 1 <= len(cfg['parties']) <= 4 or any('name' not in p or not re.fullmatch(r'#?[0-9A-Fa-f]{6}', str(p.get('colour', '')))
                                                 for p in cfg['parties']):
        fail('"parties" needs one to four entries, each with "name" and a six-digit hex "colour"')
    if not cfg['milestones']:
        fail('"milestones" needs at least one entry')
    if cfg.get('tab', 'Timeline') == cfg['tracker_tab']:
        fail('"tab" must differ from "tracker_tab", or --replace would delete the tracker')
    names = {p['name'] for p in cfg['parties']}
    for i, m in enumerate(cfg['milestones']):
        if not {'item', 'who', 'start'} <= m.keys():
            fail(f'milestone {i + 1} needs "item", "who" and "start"')
        if m['who'] not in names:
            fail(f'milestone "{m["item"]}" names who "{m["who"]}", which is not in "parties"')
        if iso_date(m.get('end', m['start']), f'milestone "{m["item"]}" end') < iso_date(m['start'], f'milestone "{m["item"]}" start'):
            fail(f'milestone "{m["item"]}" ends before it starts')
    if not cfg['owners'] or any('name' not in o or not str(o.get('capacity', 20)).isdigit() or int(o.get('capacity', 20)) < 1
                                for o in cfg['owners']):
        fail('"owners" needs at least one entry, each with "name" and a "capacity" of 1 or more')
    start = iso_date(cfg['weeks'].get('start'), '"weeks.start"')
    if start.weekday() != 0:
        fail(f'"weeks.start" must be a Monday; {start} is a {start:%A}')
    if not str(cfg['weeks'].get('count', '')).isdigit() or not 1 <= int(cfg['weeks']['count']) <= 52:
        fail('"weeks.count" must be between 1 and 52')
    for k in cfg.get('needed_for', {}).get('rows', {}):
        if not str(k).isdigit():
            fail(f'"needed_for.rows" keys are tracker row numbers; {k!r} is not one')
    if '"' in cfg.get('tab', 'Timeline'):
        fail('"tab" cannot contain a double quote')


args = sys.argv[1:]
if not args or args[0].startswith('--') or '--into' not in args or args.index('--into') + 1 >= len(args):
    fail('usage: build_timeline.py timeline.json --into <spreadsheetId> [--replace]')
cfg = json.loads(Path(args[0]).read_text())
sid = args[args.index('--into') + 1]
validate(cfg)
cols = cfg['columns']
TOKEN = os.environ.get('SHEETS_TOKEN', '').strip() or token_from_gsheets_signin() or fail(
    'no token: set SHEETS_TOKEN or sign in once with "gsheets-mcp auth"')

T = sheet_ref(cfg['tracker_tab'])
first = int(cfg.get('first_row', 4))
R = {k: f'{T}{v}{first}:{v}' for k, v in cols.items()}
closed = cfg.get('closed_statuses', ['Closed'])
us = cfg.get('us_statuses', [])
open_crit = ','.join(f'{R["status"]},"<>"&{text(s)}' for s in closed)
open_mask = '*'.join(f'({R["status"]}<>{text(s)})' for s in closed)
weeks = int(cfg['weeks']['count'])
WL = WEEK0 + weeks - 1
WA, WZ = letter(WEEK0), letter(WL)
tab = cfg.get('tab', 'Timeline')
labels = cfg.get('labels', {})
need_default = cfg.get('needed_for', {}).get('default', '-')
need_rows = cfg.get('needed_for', {}).get('rows', {})

M0 = 8
M1 = M0 + len(cfg['milestones']) - 1
SECTION, COUNT_ROW = M1 + 2, M1 + 3
blocks, r = [], COUNT_ROW + 1
for o in cfg['owners']:
    cap = int(o.get('capacity', 20))
    blocks.append((o['name'], r, r + 1, r + cap))
    r += cap + 1
LOOK0 = r + 3
LC = WL + 3
LA, LB = letter(LC), letter(LC + 1)
look_rows = sorted(((int(k), v) for k, v in need_rows.items()), key=lambda x: x[0])
LOOK1 = LOOK0 + max(len(look_rows), 1)
n_rows, n_cols = LOOK1 + 5, LC + 2
lookup = f'${LA}${LOOK0 + 1}:${LB}${LOOK1 + 200}'

meta = call('GET', f'{API}/{sid}?fields=sheets.properties(sheetId,title)')
existing = {s['properties']['title']: s['properties']['sheetId'] for s in meta['sheets']}
if cfg['tracker_tab'] not in existing:
    fail(f'no tab "{cfg["tracker_tab"]}" in {sid}')
if tab in existing and '--replace' not in args:
    fail(f'tab "{tab}" exists; add --replace to rebuild it (anything typed on it is lost)')
building = f'{tab} (new)'
if building in existing:
    fail(f'a leftover tab "{building}" is in the way; delete it first')
try:
    SH = call('POST', f'{API}/{sid}:batchUpdate', {'requests': [{'addSheet': {'properties': {
        'title': building, 'index': 1, 'hidden': bool(cfg.get('hidden', True)), 'gridProperties': {
            'rowCount': n_rows, 'columnCount': n_cols, 'frozenRowCount': 6, 'frozenColumnCount': 2, 'hideGridlines': True,
            'rowGroupControlAfter': False}}}}]})['replies'][0]['addSheet']['properties']['sheetId']
except RuntimeError as e:
    fail(str(e))

monday = '(TODAY()-WEEKDAY(TODAY(),3))'
v = {}
v['A1'] = cfg.get('title', 'Timeline')
v['B2'] = cfg.get('subtitle', 'Questions update from the tracker tab.')
key = [(p['name'], p['colour']) for p in cfg['parties']]
for i, (name, _) in enumerate(key):
    v[f'{letter(2 + i)}3'] = name
v['B3'] = 'Key'
v[f'{letter(2 + len(key))}3'] = labels.get('due', '◆ = due')
v[f'{WA}3'] = labels.get('overdue', 'Overdue (either side)')
v['B4'] = (f'=COUNTIFS({R["owner"]},"<>",{open_crit})&" open   ·   "&COUNTIFS({R["owner"]},"<>",{open_crit},{R["needed"]},">="&{monday},'
           f'{R["needed"]},"<="&({monday}+6))&" due this week   ·   "&COUNTIFS({R["owner"]},"<>",{open_crit},{R["needed"]},"<"&TODAY())&" overdue"')
for i, h in enumerate(['No', 'Item', 'Who', 'Status', labels.get('needed_for', 'Needed for'), 'Start', labels.get('needed_by', 'Needed by')]):
    v[f'{letter(i)}6'] = h
v[f'{WA}6'] = date_formula(cfg['weeks']['start'])
for c in range(WEEK0 + 1, WL + 1):
    v[f'{letter(c)}6'] = f'={letter(c - 1)}6+7'
v[f'{WA}5'] = f'=TEXT({WA}6,"MMM yy")'
for c in range(WEEK0 + 1, WL + 1):
    L, P = letter(c), letter(c - 1)
    v[f'{L}5'] = f'=IF(MONTH({L}6)<>MONTH({P}6),TEXT({L}6,"MMM yy"),"")'
v['B7'] = labels.get('milestones', 'Project milestones')
for i, m in enumerate(cfg['milestones']):
    row = M0 + i
    v[f'B{row}'], v[f'C{row}'] = m['item'], m['who']
    v[f'F{row}'], v[f'G{row}'] = date_formula(m['start']), date_formula(m.get('end', m['start']))
v[f'{WA}{M0}'] = (f'=ARRAYFORMULA(IF(($F{M0}:$F{M1}=$G{M0}:$G{M1})*ISNUMBER($G{M0}:$G{M1})*({WA}6:{WZ}6<=$G{M0}:$G{M1})'
                  f'*({WA}6:{WZ}6+6>=$G{M0}:$G{M1}),"◆",""))')
v[f'B{SECTION}'] = labels.get('section', 'Open questions by owner (click + on the left to open)')
v[f'B{COUNT_ROW}'] = labels.get('count_row', 'All owners: answers due each week')
v[f'{WA}{COUNT_ROW}'] = (f'=MAP({WA}6:{WZ}6,LAMBDA(d,LET(n,COUNTIFS({R["owner"]},"<>",{open_crit},{R["needed"]},">="&d,'
                         f'{R["needed"]},"<="&(d+6)),IF(n=0,"",n))))')
for name, s, a, b in blocks:
    own = f'{R["owner"]},$C{s}'
    v[f'C{s}'] = name
    v[f'B{s}'] = (f'=LET(o,COUNTIFS({own},{open_crit}),od,COUNTIFS({own},{open_crit},{R["needed"]},"<"&TODAY()),'
                  f'nx,MINIFS({R["needed"]},{own},{open_crit},{R["needed"]},">="&TODAY()),'
                  f'$C{s}&" · "&o&" open"&IF(od>0," · "&od&" overdue","")&IF(nx>0," · next due "&TEXT(nx,"dd/MM"),""))')
    v[f'{WA}{s}'] = (f'=MAP({WA}$6:{WZ}$6,LAMBDA(d,LET(n,COUNTIFS({own},{open_crit},{R["needed"]},">="&d,'
                     f'{R["needed"]},"<="&(d+6)),IF(n=0,"",n))))')
    v[f'A{a}'] = (f'=IFNA(ARRAYFORMULA(SORT(FILTER({{{R["no"]},{R["question"]},{R["owner"]},'
                  f'{R["status"]}&IF(ISNUMBER({R["needed"]})*({R["needed"]}<TODAY())," (overdue)",""),'
                  f'IFNA(VLOOKUP({R["no"]},{lookup},2,FALSE),{text(need_default)}),IF({R["no"]}<>"","",""),{R["needed"]}}},'
                  f'{R["owner"]}=$C{s},{open_mask},{R["no"]}<>""),7,TRUE,1,TRUE)),"")')
    v[f'{WA}{a}'] = (f'=ARRAYFORMULA(IF(ISNUMBER($G{a}:$G{b})*({WA}$6:{WZ}$6<=$G{a}:$G{b})*({WA}$6:{WZ}$6+6>=$G{a}:$G{b}),"◆",""))')
v[f'{LA}{LOOK0}'], v[f'{LB}{LOOK0}'] = 'No', labels.get('needed_for', 'Needed for')
for i, (n, label) in enumerate(look_rows):
    v[f'{LA}{LOOK0 + 1 + i}'], v[f'{LB}{LOOK0 + 1 + i}'] = n, label
data = [{'range': f'{sheet_ref(building)}{cell}', 'values': [[val]]} for cell, val in v.items()]


def rng(r0, r1, c0, c1):
    return {'sheetId': SH, 'startRowIndex': r0, 'endRowIndex': r1, 'startColumnIndex': c0, 'endColumnIndex': c1}


def fmt(range_, f, fields):
    return {'repeatCell': {'range': range_, 'cell': {'userEnteredFormat': f}, 'fields': f'userEnteredFormat({fields})'}}


def tf(**k):
    d = {'fontFamily': cfg.get('font', 'Arial')}
    d.update({x: (rgb(y) if x == 'foregroundColor' else y) for x, y in k.items()})
    return d


def width(c0, c1, px):
    return {'updateDimensionProperties': {'range': {'sheetId': SH, 'dimension': 'COLUMNS', 'startIndex': c0, 'endIndex': c1},
                                          'properties': {'pixelSize': px}, 'fields': 'pixelSize'}}


reqs = [fmt({'sheetId': SH}, {'textFormat': tf(fontSize=10), 'verticalAlignment': 'MIDDLE'}, 'textFormat,verticalAlignment'),
        fmt(rng(0, 1, 0, 8), {'textFormat': tf(fontSize=14, bold=True)}, 'textFormat'),
        fmt(rng(1, 2, 0, n_cols), {'textFormat': tf(fontSize=9, foregroundColor='666666')}, 'textFormat'),
        fmt(rng(2, 3, 1, WL + 1), {'textFormat': tf(fontSize=9, bold=True), 'horizontalAlignment': 'CENTER'}, 'textFormat,horizontalAlignment'),
        fmt(rng(3, 4, 1, 2), {'textFormat': tf(fontSize=10, bold=True)}, 'textFormat'),
        fmt(rng(4, 5, WEEK0, WL + 1), {'textFormat': tf(fontSize=9, bold=True)}, 'textFormat'),
        fmt(rng(5, 6, 0, WL + 1), {'backgroundColor': rgb(LIGHT), 'textFormat': tf(fontSize=9, bold=True), 'horizontalAlignment': 'CENTER',
                                   'borders': {'bottom': {'style': 'SOLID', 'color': rgb(GREY)}}}, 'backgroundColor,textFormat,horizontalAlignment,borders'),
        fmt(rng(5, 6, WEEK0, WL + 1), {'numberFormat': {'type': 'DATE', 'pattern': 'dd/MM'}}, 'numberFormat'),
        fmt(rng(6, n_rows, 5, 7), {'numberFormat': {'type': 'DATE', 'pattern': 'd mmm'}, 'horizontalAlignment': 'CENTER'}, 'numberFormat,horizontalAlignment'),
        fmt(rng(6, n_rows, WEEK0, WL + 1), {'horizontalAlignment': 'CENTER', 'borders': {'left': {'style': 'SOLID', 'color': rgb('E6E6E6')}}}, 'horizontalAlignment,borders'),
        fmt(rng(6, n_rows, 0, 1), {'horizontalAlignment': 'CENTER', 'textFormat': tf(fontSize=9, foregroundColor='737373')}, 'horizontalAlignment,textFormat'),
        fmt(rng(6, n_rows, 4, 5), {'textFormat': tf(fontSize=9)}, 'textFormat'),
        fmt(rng(6, 7, 1, 2), {'textFormat': tf(fontSize=11, bold=True)}, 'textFormat'),
        fmt(rng(SECTION - 1, SECTION, 1, 2), {'textFormat': tf(fontSize=11, bold=True)}, 'textFormat'),
        fmt(rng(COUNT_ROW - 1, COUNT_ROW, 1, WL + 1), {'textFormat': tf(fontSize=10, bold=True)}, 'textFormat'),
        fmt(rng(M0 - 1, M1, 1, 2), {'wrapStrategy': 'WRAP'}, 'wrapStrategy'),
        fmt(rng(2, 3, WEEK0, WEEK0 + 3), {'backgroundColor': rgb(LATE), 'textFormat': tf(fontSize=9, bold=True, foregroundColor=WHITE)}, 'backgroundColor,textFormat'),
        {'mergeCells': {'range': rng(2, 3, WEEK0, WEEK0 + 3), 'mergeType': 'MERGE_ALL'}},
        width(0, 1, 40), width(1, 2, 380), width(2, 3, 130), width(3, 4, 170), width(4, 5, 150), width(5, 7, 85), width(WEEK0, WL + 1, 46),
        {'updateDimensionProperties': {'range': {'sheetId': SH, 'dimension': 'COLUMNS', 'startIndex': LC, 'endIndex': LC + 2},
                                       'properties': {'hiddenByUser': True}, 'fields': 'hiddenByUser'}}]
for i, (_, colour) in enumerate(key):
    reqs.append(fmt(rng(2, 3, 2 + i, 3 + i), {'backgroundColor': rgb(colour)}, 'backgroundColor'))
for name, s, a, b in blocks:
    reqs.append(fmt(rng(s - 1, s, 0, WL + 1), {'backgroundColor': rgb(LIGHT), 'textFormat': tf(fontSize=10, bold=True),
                                               'borders': {'top': {'style': 'SOLID', 'color': rgb(GREY)}}}, 'backgroundColor,textFormat,borders'))
    reqs.append(fmt(rng(s - 1, s, 2, 3), {'textFormat': tf(foregroundColor=LIGHT)}, 'textFormat'))
    reqs.append(fmt(rng(a - 1, b, 1, 2), {'wrapStrategy': 'WRAP'}, 'wrapStrategy'))
    reqs.append({'addDimensionGroup': {'range': {'sheetId': SH, 'dimension': 'ROWS', 'startIndex': a - 1, 'endIndex': b}}})

rules = []


def cf(range_, formula, f):
    rules.append({'addConditionalFormatRule': {'index': len(rules), 'rule': {'ranges': [range_], 'booleanRule': {
        'condition': {'type': 'CUSTOM_FORMULA', 'values': [{'userEnteredValue': formula}]}, 'format': f}}}})


W = f'{WA}$6'
cf(rng(5, 6, WEEK0, WL + 1), f'=AND({W}<=TODAY(),{W}+6>=TODAY())', {'backgroundColor': rgb('454545'), 'textFormat': {'foregroundColor': rgb(WHITE)}})
for name, colour in key:
    cf(rng(M0 - 1, M1, WEEK0, WL + 1), f'=AND($C{M0}={text(name)},{W}<=$G{M0},{W}+6>=$F{M0})', {'backgroundColor': rgb(colour)})
for _, s, a, b in blocks:
    area = rng(a - 1, b, WEEK0, WL + 1)
    hit = f'ISNUMBER($G{a}),{W}<=$G{a},{W}+6>=$G{a}'
    cf(area, f'=AND({hit},$G{a}<TODAY())', {'backgroundColor': rgb(LATE), 'textFormat': {'foregroundColor': rgb(WHITE), 'bold': True}})
    if us:
        ours = 'OR(' + ','.join(f'LEFT($D{a},{len(st)})={text(st)}' for st in us) + ')'
        cf(area, f'=AND({hit},{ours})', {'backgroundColor': rgb(US)})
    cf(area, f'=AND({hit})', {'backgroundColor': rgb(DUE)})
    cf(rng(a - 1, b, 3, 4), f'=ISNUMBER(SEARCH("overdue",$D{a}))', {'textFormat': {'foregroundColor': rgb(LATE), 'bold': True}})
for row in [COUNT_ROW] + [s for _, s, _, _ in blocks]:
    strip = rng(row - 1, row, WEEK0, WL + 1)
    cf(strip, f'=AND({WA}{row}<>"",{W}+6<TODAY())', {'backgroundColor': rgb(LATE), 'textFormat': {'foregroundColor': rgb(WHITE)}})
    cf(strip, f'={WA}{row}<>""', {'backgroundColor': rgb(DUE)})
collapse = [{'updateDimensionGroup': {'dimensionGroup': {'range': {'sheetId': SH, 'dimension': 'ROWS', 'startIndex': a - 1, 'endIndex': b},
                                                         'depth': 1, 'collapsed': True}, 'fields': 'collapsed'}} for _, _, a, b in blocks]
swap = ([{'deleteSheet': {'sheetId': existing[tab]}}] if tab in existing else []) + [
    {'updateSheetProperties': {'properties': {'sheetId': SH, 'title': tab, 'index': 1, 'hidden': bool(cfg.get('hidden', True))},
                               'fields': 'title,index,hidden'}}]
try:
    call('POST', f'{API}/{sid}/values:batchUpdate', {'valueInputOption': 'USER_ENTERED', 'data': data})
    call('POST', f'{API}/{sid}:batchUpdate', {'requests': reqs + rules})
    call('POST', f'{API}/{sid}:batchUpdate', {'requests': collapse})
    call('POST', f'{API}/{sid}:batchUpdate', {'requests': swap})
except RuntimeError as e:
    try:
        call('POST', f'{API}/{sid}:batchUpdate', {'requests': [{'deleteSheet': {'sheetId': SH}}]})
        fail(f'{e}\nThe half-built "{building}" tab was removed; "{tab}" is unchanged.')
    except RuntimeError:
        fail(f'{e}\nDelete the half-built "{building}" tab by hand; "{tab}" is unchanged.')
print(f'Timeline tab "{tab}" (sheetId {SH}) built in https://docs.google.com/spreadsheets/d/{sid}/edit#gid={SH}'
      + (' (hidden; unhide once its dates are agreed)' if cfg.get('hidden', True) else ''))
for name, s, a, b in blocks:
    print(f'  {name}: summary row {s}, questions {a} to {b}')
print(f'  Needed for lookup: {LA}{LOOK0}:{LB}{LOOK1} (hidden columns, below every block)')
