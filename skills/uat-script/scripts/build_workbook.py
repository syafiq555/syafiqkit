from __future__ import annotations

import argparse
import csv
import json
import re
import sys
import zipfile
from pathlib import Path

from openpyxl import Workbook
from openpyxl.drawing.image import Image
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.worksheet.hyperlink import Hyperlink

STATUSES = ['Not run', 'Pass', 'Fail', 'Waiting']
STATUS_FILL = {'Pass': 'C6EFCE', 'Fail': 'FFC7CE', 'Waiting': 'FFEB9C'}
SEVERITIES = ['Critical', 'High', 'Medium', 'Low']
SIGN_OFFS = ['Accepted', 'Accepted with open defects', 'Not accepted']
DEFECT_STATUSES = ['Open', 'Fixed (please retest)', 'Retest passed', 'Closed']
SEVERITY_MEANINGS = [
    ('Critical', 'A role cannot finish a main job, or money, data or privacy is at risk.'),
    ('High', 'A main job works only with a workaround, or a figure or rule is wrong in some cases.'),
    ('Medium', 'Something is wrong but the job can still be done the normal way.'),
    ('Low', 'Wording, layout or appearance.'),
]
STATUS_MEANINGS = [
    ('Not run', 'Not tried yet.'),
    ('Pass', 'What you saw matches the expected result.'),
    ('Fail', 'It did not match. Add a Defects row.'),
    ('Waiting', 'Cannot be tried yet; "Waiting on" says what it needs. It is not a failure.'),
]

HEADER_FILL = PatternFill('solid', fgColor='1F4E78')
HEADER_FONT = Font(bold=True, color='FFFFFF')
TITLE_FONT = Font(bold=True, size=14)
BOLD = Font(bold=True)
LINK_FONT = Font(color='1F4E78', underline='single')
WRAP = Alignment(wrap_text=True, vertical='top')
THIN = Side(style='thin', color='BFBFBF')
BOX = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)

REQUIRED = ['id', 'tab', 'journey', 'login', 'before', 'steps', 'expected', 'manual', 'waiting']


def load_config(path: Path) -> dict:
    config = json.loads(path.read_text(encoding='utf-8'))
    base = path.parent
    for key in ('cases_dir', 'output'):
        config[key] = (base / config[key]).resolve()
    for key in ('logo', 'records'):
        if config.get(key):
            config[key] = (base / config[key]).resolve()
    for section in ('requirements', 'quotation'):
        if config.get(section):
            config[section]['file'] = (base / config[section]['file']).resolve()
    return config


def columns(config: dict, with_manual: bool) -> list[tuple[str, str, int]]:
    cols = [('id', 'ID', 11)]
    if config.get('modules'):
        cols.append(('module', 'Module', 18))
    cols += [
        ('journey', 'What is checked', 28),
        ('login', 'Log in as', 16),
        ('before', 'Before you start', 30),
        ('steps', 'Steps', 50),
        ('expected', 'Expected result', 50),
        *([('manual', 'Manual section', 22)] if with_manual else []),
        ('status', 'Status', 11),
        ('waiting', 'Waiting on', 24),
        ('tester', 'Tester', 14),
        ('date', 'Date', 12),
        ('remarks', 'Remarks', 30),
    ]
    if config.get('requirements'):
        label = config['requirements'].get('label', 'Requirement')
        cols += [('req', label, 12), ('scenario', f'{label} scenario', 36)]
    if config.get('quotation'):
        cols.append(('quotation', config['quotation'].get('label', 'Quotation says'), 40))
    cols.append(('revised', 'Revised', 12))
    return cols


def requirement_scenarios(spec: dict) -> dict[str, str]:
    row = re.compile(spec.get('row_pattern', r'^\| \*\*((?:M\d+\.\d+)|(?:C\d{2}))[ *]'))
    marker = spec.get('scenario_marker', '**Scenario:**')
    found: dict[str, str] = {}
    for line in spec['file'].read_text(encoding='utf-8').splitlines():
        match = row.match(line)
        if not match or marker not in line:
            continue
        scenario = line.split(marker, 1)[1].split(' |', 1)[0]
        found.setdefault(match.group(1), scenario.replace('<br>', ' ').strip())
    return found


def read_cases(config: dict) -> list[dict]:
    required = list(REQUIRED)
    if config.get('modules'):
        required.append('module')
    if config.get('requirements'):
        required.append(config['requirements'].get('column', 'req'))
    if config.get('quotation'):
        required.append('quotation')
    cases: list[dict] = []
    for path in sorted(config['cases_dir'].glob('*.csv')):
        with path.open(newline='', encoding='utf-8') as handle:
            reader = csv.DictReader(handle)
            missing = [name for name in required if name not in (reader.fieldnames or [])]
            if missing:
                sys.exit(f'{path.name}: missing columns {missing}')
            for case in reader:
                if None in case.values() or None in case:
                    sys.exit(f'{path.name} line {reader.line_num}: the row has fewer or more cells than the header')
                cases.append(case)
    ids = [case['id'] for case in cases]
    duplicates = sorted({case_id for case_id in ids if ids.count(case_id) > 1})
    if duplicates:
        sys.exit(f'duplicate check IDs: {duplicates}')
    if config.get('modules'):
        if wild := [name for name in config['modules'] if re.search(r'[*?~]', name)]:
            sys.exit(f'module names cannot hold * ? or ~, which a count formula reads as wildcards: {wild}')
        unknown = sorted({case['module'] for case in cases} - set(config['modules']))
        if unknown:
            sys.exit(f'unknown modules: {unknown}')
    if config.get('quotation'):
        text = config['quotation']['file'].read_text(encoding='utf-8').replace('**', '')
        paraphrased = [c['id'] for c in cases if not c['quotation'].strip() or c['quotation'].replace('**', '') not in text]
        if paraphrased:
            sys.exit(f'"quotation" empty or not word for word from {config["quotation"]["file"].name}: {paraphrased}')
    return cases


def scenario_text(refs: str, scenarios: dict[str, str]) -> str:
    ids = [ref.strip() for ref in refs.split(',') if ref.strip()]
    unresolved = [ref for ref in ids if ref not in scenarios]
    if unresolved:
        sys.exit(f'requirement IDs with no scenario row: {unresolved}')
    return '\n'.join(f'{ref}: {scenarios[ref]}' for ref in ids)


def numbered_lines(steps: str) -> str:
    return re.sub(r'\s+(?=\d+\) )', '\n', steps.strip())


def set_widths(ws, widths: list[int]) -> None:
    for col, width in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(col)].width = width


def dropdown(values: list[str], allow_blank: bool) -> DataValidation:
    return DataValidation(type='list', formula1='"' + ','.join(values) + '"', allow_blank=allow_blank, showErrorMessage=True)


def header_row(ws, row: int, titles: list[str]) -> None:
    for col, title in enumerate(titles, start=1):
        cell = ws.cell(row=row, column=col, value=title)
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.alignment = WRAP
        cell.border = BOX


def boxed_cell(ws, row: int, col: int, value=None):
    cell = ws.cell(row=row, column=col, value=value)
    cell.alignment = WRAP
    cell.border = BOX
    return cell


def text_block(ws, row: int, label: str, value: str = '') -> int:
    ws.cell(row=row, column=1, value=label).font = BOLD
    ws.cell(row=row, column=1).alignment = WRAP
    ws.cell(row=row, column=2, value=value).alignment = WRAP
    return row + 1


def sheet_name(tab: str) -> str:
    return "'" + tab.replace("'", "''") + "'"


def link_to_tab(cell, tab: str) -> None:
    cell.hyperlink = Hyperlink(ref=cell.coordinate, location=f'{sheet_name(tab)}!A1')
    cell.font = LINK_FONT


def build_read_me(wb: Workbook, config: dict) -> None:
    ws = wb.active
    ws.title = 'Read me'
    set_widths(ws, [26, 110])
    title_row = 1
    if config.get('logo'):
        try:
            logo = Image(config['logo'])
        except OSError:
            sys.exit(f'logo is missing or not a picture: {config["logo"]}')
        logo.width, logo.height = round(36 * logo.width / logo.height), 36
        ws.add_image(logo, 'A1')
        ws.row_dimensions[1].height = 36
        title_row = 2
    ws.cell(row=title_row, column=1, value=config['title']).font = TITLE_FONT
    row = title_row + 2
    for label, value in config.get('read_me', []):
        row = text_block(ws, row, label, value)
    row = text_block(ws, row + 1, 'Status')
    for status, meaning in STATUS_MEANINGS:
        row = text_block(ws, row, status, meaning)
    row = text_block(ws, row + 1, 'Defect severity')
    for severity, meaning in SEVERITY_MEANINGS:
        row = text_block(ws, row, severity, meaning)
    if config.get('connections'):
        row = text_block(ws, row + 1, 'Connections on the test site')
        for name, state in config['connections']:
            row = text_block(ws, row, name, state)


def set_up_print(wb: Workbook, title: str) -> None:
    for ws in wb:
        ws.page_setup.orientation = 'landscape'
        ws.page_setup.paperSize = ws.PAPERSIZE_A3 if ws.max_column > 8 else ws.PAPERSIZE_A4
        ws.page_setup.fitToWidth = 1
        ws.page_setup.fitToHeight = 0
        ws.sheet_properties.pageSetUpPr.fitToPage = True
        ws.oddFooter.left.text = title.replace('&', '&&')
        ws.oddFooter.center.text = '&A'
        ws.oddFooter.right.text = 'Page &P of &N'
        if ws.title != 'Read me':
            ws.print_title_rows = '1:1'


def store_totals(path: Path, totals: dict[str, dict[str, int]]) -> None:
    with zipfile.ZipFile(path) as source:
        parts = [(info, source.read(info)) for info in source.infolist()]
    for index, (info, data) in enumerate(parts):
        if info.filename not in totals:
            continue
        text = data.decode('utf-8')
        for cell, value in totals[info.filename].items():
            text, found = re.subn(rf'(<c r="{cell}"[^>]*><f>[^<]*</f>)<v\s*(?:/>|></v>)', rf'\g<1><v>{value}</v>', text)
            if not found:
                sys.exit(f'{info.filename} {cell}: no formula to store a total in')
        parts[index] = (info, text.encode('utf-8'))
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED) as target:
        for info, data in parts:
            target.writestr(info, data)


def count_values(cases: list[dict], key: str, labels: list[str]) -> dict[str, int]:
    values: dict[str, int] = {}
    totals = dict.fromkeys('BCDEF', 0)
    for row, label in enumerate(labels, start=2):
        mine = [case for case in cases if case[key] == label]
        waiting = sum(1 for case in mine if case['waiting'])
        for letter, value in zip('BCDEF', (len(mine), len(mine) - waiting, 0, 0, waiting)):
            values[f'{letter}{row}'] = value
            totals[letter] += value
    return values | {f'{letter}{len(labels) + 2}': value for letter, value in totals.items()}


def build_sign_off(wb: Workbook, tabs: list[str]) -> None:
    ws = wb.create_sheet('Sign-off')
    set_widths(ws, [24, 34, 26, 26, 14, 50])
    header_row(ws, 1, ['Tab', 'Result', 'Name', 'Position', 'Date', 'Open defects accepted, and remarks'])
    ws.freeze_panes = 'A2'
    for row, tab in enumerate([*tabs, 'Whole system'], start=2):
        ws.row_dimensions[row].height = 32
        for col, value in enumerate([tab, '', '', '', '', ''], start=1):
            boxed_cell(ws, row, col, value)
    ws.cell(row=len(tabs) + 2, column=1).font = BOLD
    result = dropdown(SIGN_OFFS, allow_blank=True)
    ws.add_data_validation(result)
    result.add(f'B2:B{len(tabs) + 2}')


def build_records(wb: Workbook, path: Path) -> None:
    ws = wb.create_sheet('Test records')
    with path.open(newline='', encoding='utf-8') as handle:
        titles, *rows = list(csv.reader(handle)) or [[]]
    if not titles or any(len(row) > len(titles) for row in rows):
        sys.exit(f'{path.name}: needs a header row, and no row longer than it')
    longest = [max(len(row[col]) if col < len(row) else 0 for row in [titles, *rows]) for col in range(len(titles))]
    set_widths(ws, [min(max(size + 2, 12), 70) for size in longest])
    header_row(ws, 1, titles)
    ws.freeze_panes = 'A2'
    for row, values in enumerate(rows, start=2):
        for col, value in enumerate(values, start=1):
            boxed_cell(ws, row, col, value)


def build_logins(wb: Workbook, config: dict, tabs: list[str]) -> None:
    ws = wb.create_sheet('Logins')
    linked = any(len(login) > 2 for login in config.get('logins', []))
    set_widths(ws, [26, 70, 24] if linked else [26, 70])
    header_row(ws, 1, ['Log in as', 'Who this is', 'Go to tab'] if linked else ['Log in as', 'Who this is'])
    for row, (login, notes, *tab) in enumerate(config.get('logins', []), start=2):
        boxed_cell(ws, row, 1, login)
        boxed_cell(ws, row, 2, notes)
        if tab and tab[0]:
            if tab[0] not in tabs:
                sys.exit(f'login {login} points to a tab with no checks: {tab[0]}')
            link_to_tab(boxed_cell(ws, row, 3, tab[0]), tab[0])
    ws.cell(row=len(config.get('logins', [])) + 3, column=1, value='Email addresses and passwords are sent separately.').font = BOLD


def build_case_tab(wb: Workbook, title: str, cases: list[dict], cols: list[tuple[str, str, int]], config: dict, scenarios: dict[str, str]) -> None:
    ws = wb.create_sheet(title)
    set_widths(ws, [width for _, _, width in cols])
    header_row(ws, 1, [label for _, label, _ in cols])
    ws.freeze_panes = 'C2'
    req_column = config.get('requirements', {}).get('column', 'req') if config.get('requirements') else None
    for row, case in enumerate(cases, start=2):
        values = {
            **case,
            'steps': numbered_lines(case['steps']),
            'status': 'Waiting' if case['waiting'] else 'Not run',
            'tester': '', 'date': '', 'remarks': '', 'revised': '',
        }
        if req_column:
            values['req'] = case[req_column]
            values['scenario'] = scenario_text(case[req_column], scenarios)
        for col, (key, _, _) in enumerate(cols, start=1):
            cell = ws.cell(row=row, column=col, value=values.get(key, ''))
            cell.alignment = WRAP
            cell.border = BOX
    last = len(cases) + 1
    status_col = get_column_letter([key for key, _, _ in cols].index('status') + 1)
    validation = dropdown(STATUSES, allow_blank=False)
    validation.error = 'Choose Not run, Pass, Fail or Waiting.'
    ws.add_data_validation(validation)
    validation.add(f'{status_col}2:{status_col}{last}')
    for status, colour in STATUS_FILL.items():
        ws.conditional_formatting.add(
            f'A2:{get_column_letter(len(cols))}{last}',
            FormulaRule(formula=[f'${status_col}2="{status}"'], fill=PatternFill('solid', fgColor=colour)),
        )
    ws.auto_filter.ref = f'A1:{get_column_letter(len(cols))}{last}'


def totals_row(ws, row: int, first: int, width: int) -> None:
    ws.cell(row=row, column=1, value='Total').font = BOLD
    for col in range(2, width + 1):
        letter = get_column_letter(col)
        ws.cell(row=row, column=col, value=f'=SUM({letter}{first}:{letter}{row - 1})').font = BOLD


def build_counts(wb: Workbook, title: str, index: int, labels: list[str], formula) -> None:
    ws = wb.create_sheet(title, index=index)
    titles = ['Module' if title == 'Modules' else 'Tab', 'Checks', *STATUSES]
    set_widths(ws, [40] + [11] * (len(titles) - 1))
    header_row(ws, 1, titles)
    ws.freeze_panes = 'A2'
    for row, label in enumerate(labels, start=2):
        cell = ws.cell(row=row, column=1, value=label)
        if title == 'Summary':
            link_to_tab(cell, label)
        ws.cell(row=row, column=2, value=formula(row, None))
        for col, status in enumerate(STATUSES, start=3):
            ws.cell(row=row, column=col, value=formula(row, status))
    totals_row(ws, len(labels) + 2, 2, len(titles))


def build_defects(wb: Workbook) -> None:
    ws = wb.create_sheet('Defects')
    cols = [('Defect', 9), ('Check ID', 11), ('Severity', 11), ('What happened', 50), ('Screenshot or file name', 24), ('Reported by', 16), ('Date', 12), ('Status', 18), ('Reply from the team', 40)]
    set_widths(ws, [width for _, width in cols])
    header_row(ws, 1, [name for name, _ in cols])
    ws.freeze_panes = 'A2'
    for row in range(2, 102):
        ws.cell(row=row, column=1, value=f'D{row - 1:03d}')
        for col in range(1, len(cols) + 1):
            ws.cell(row=row, column=col).alignment = WRAP
            ws.cell(row=row, column=col).border = BOX
    severity = dropdown(SEVERITIES, allow_blank=True)
    status = dropdown(DEFECT_STATUSES, allow_blank=True)
    ws.add_data_validation(severity)
    ws.add_data_validation(status)
    severity.add('C2:C101')
    status.add('H2:H101')


def build(config: dict) -> Path:
    cases = read_cases(config)
    cols = columns(config, any(case['manual'].strip() for case in cases))
    keys = [key for key, _, _ in cols]
    status_col = get_column_letter(keys.index('status') + 1)
    scenarios = requirement_scenarios(config['requirements']) if config.get('requirements') else {}
    order = config.get('tabs') or list(dict.fromkeys(case['tab'] for case in cases))
    present = {case['tab'] for case in cases}
    unknown = sorted(present - set(order))
    if unknown:
        sys.exit(f'unknown tabs: {unknown}')
    tabs = [tab for tab in order if tab in present]
    if long := [tab for tab in tabs if len(tab) > 31]:
        sys.exit(f'Excel allows 31 characters in a tab name: {long}')

    wb = Workbook()
    build_read_me(wb, config)
    build_logins(wb, config, tabs)

    def per_tab(row: int, status: str | None) -> str:
        ref = f'{sheet_name(tabs[row - 2])}!{status_col}:{status_col}'
        return f'=COUNTA({ref})-1' if status is None else f'=COUNTIF({ref},"{status}")'

    build_counts(wb, 'Summary', 2, tabs, per_tab)

    if config.get('modules'):
        module_col = get_column_letter(keys.index('module') + 1)

        def per_module(row: int, status: str | None) -> str:
            parts = []
            for tab in tabs:
                modules = f'{sheet_name(tab)}!{module_col}:{module_col}'
                if status is None:
                    parts.append(f'COUNTIF({modules},$A{row})')
                else:
                    parts.append(f'COUNTIFS({modules},$A{row},{sheet_name(tab)}!{status_col}:{status_col},"{status}")')
            return '=' + ('+'.join(parts) or '0')

        build_counts(wb, 'Modules', 3, config['modules'], per_module)

    for tab in tabs:
        build_case_tab(wb, tab, [case for case in cases if case['tab'] == tab], cols, config, scenarios)
    if config.get('records'):
        build_records(wb, config['records'])
    build_defects(wb)
    if config.get('sign_off'):
        build_sign_off(wb, tabs)
    set_up_print(wb, config['title'])
    config['output'].parent.mkdir(parents=True, exist_ok=True)
    wb.save(config['output'])
    totals = {'Summary': count_values(cases, 'tab', tabs)}
    if config.get('modules'):
        totals['Modules'] = count_values(cases, 'module', config['modules'])
    store_totals(config['output'], {f'xl/worksheets/sheet{wb.sheetnames.index(name) + 1}.xml': values for name, values in totals.items()})
    return config['output']


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Render a UAT workbook from CSV checks and a JSON config.')
    parser.add_argument('config', type=Path)
    print(build(load_config(parser.parse_args().config)))
