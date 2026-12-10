#!/usr/bin/env python3
"""Compare a built UAT workbook with its shared Google Sheet. Reads only.

Usage: GOOGLE_SHEETS_TOKEN=... python3 check_published.py <workbook.xlsx> <spreadsheet-id>

Compares the text of the check tabs (first header cell "ID"). Every other tab
(Read me, Logins, Modules) gets one test only: columns added by hand on the
sheet. Summary and Defects are not looked at.

Prints check IDs, tab names and column headers, never any other cell: a Logins
tab can hold passwords. Exit 0 no findings, 1 findings, 2 could not run.
"""
from __future__ import annotations

import json
import os
import sys
import urllib.parse
import urllib.request

from openpyxl import load_workbook

TESTER_COLUMNS = {'Status', 'Tester', 'Date', 'Remarks', 'Revised'}
SKIPPED_TABS = {'Summary', 'Defects'}
CHECK_KEY = 'ID'


def sheets_get(token: str, sheet_id: str, path: str) -> dict:
    url = f'https://sheets.googleapis.com/v4/spreadsheets/{sheet_id}{path}'
    request = urllib.request.Request(url, headers={'Authorization': f'Bearer {token}'})
    with urllib.request.urlopen(request) as response:
        return json.load(response)


def tab_values(token: str, sheet_id: str, tab: str) -> list[list[str]]:
    quoted = "'" + tab.replace("'", "''") + "'"
    return sheets_get(token, sheet_id, f'/values/{urllib.parse.quote(quoted)}').get('values', [])


def cell(row: list, index: int) -> str:
    return '' if index >= len(row) or row[index] is None else ' '.join(str(row[index]).split())


def header(rows: list[list]) -> list[str]:
    return [cell(rows[0], i) for i in range(len(rows[0]))] if rows else []


def by_id(tab: str, rows: list[list], side: str, found: list[str]) -> dict[str, list]:
    checks: dict[str, list] = {}
    for row in rows[1:]:
        check = cell(row, 0)
        if not check:
            continue
        if check in checks:
            found.append(f'{tab} {check}: listed twice {side}')
        checks[check] = row
    return checks


def compare_checks(tab: str, built: list[list], shared: list[list], found: list[str]) -> int:
    built_header, shared_header = header(built), header(shared)
    if not shared_header or shared_header[0] != CHECK_KEY:
        found.append(f'{tab}: the sheet\'s first row is not the header row, tab not compared')
        return 0
    for name in built_header:
        if name and name not in TESTER_COLUMNS and name not in shared_header:
            found.append(f'{tab}: column missing on the sheet: {name}')
    built_rows = by_id(tab, built, 'in the workbook', found)
    shared_rows = by_id(tab, shared, 'on the sheet', found)
    found += [f'{tab} {check}: not on the sheet' for check in built_rows if check not in shared_rows]
    found += [f'{tab} {check}: on the sheet only' for check in shared_rows if check not in built_rows]
    status = shared_header.index('Status') if 'Status' in shared_header else None
    for check, row in built_rows.items():
        other = shared_rows.get(check)
        if other is None:
            continue
        tested = status is not None and cell(other, status) in ('Pass', 'Fail')
        differing = [
            name for i, name in enumerate(built_header)
            if name and name not in TESTER_COLUMNS and name in shared_header
            and not (name == 'Waiting on' and tested)
            and cell(row, i) != cell(other, shared_header.index(name))
        ]
        if differing:
            found.append(f'{tab} {check}: differs in {", ".join(differing)}')
    return len(built_rows)


def added_columns(tab: str, built: list[list], shared: list[list]) -> list[str]:
    built_header, shared_header = header(built), header(shared)
    if not built_header or not shared_header or built_header[0] != shared_header[0]:
        return [f'{tab}: the sheet\'s first row differs from the build\'s, check this tab by eye before publishing']
    extra = [name for name in shared_header if name and name not in built_header and name not in TESTER_COLUMNS]
    if not extra:
        return []
    return [f'{tab}: column(s) only on the sheet: {", ".join(extra)} (a publish that rebuilds this tab would erase them)']


def compare(token: str, workbook: str, sheet_id: str) -> tuple[int, list[str]]:
    book = load_workbook(workbook, read_only=True)
    shared_tabs = [s['properties']['title'] for s in sheets_get(token, sheet_id, '?fields=sheets.properties.title')['sheets']]
    found = [f'{tab}: tab not on the sheet' for tab in book.sheetnames if tab not in shared_tabs]
    checks = 0
    for tab in shared_tabs:
        if tab in SKIPPED_TABS:
            continue
        shared = tab_values(token, sheet_id, tab)
        if tab not in book.sheetnames:
            if header(shared)[:1] == [CHECK_KEY]:
                found.append(f'{tab}: check tab on the sheet only')
            continue
        built = [list(row) for row in book[tab].iter_rows(values_only=True)]
        if header(built)[:1] == [CHECK_KEY]:
            checks += compare_checks(tab, built, shared, found)
        found += added_columns(tab, built, shared)
    return checks, found


def main() -> int:
    token = os.environ.get('GOOGLE_SHEETS_TOKEN', '').strip()
    if len(sys.argv) != 3 or not token or any(c.isspace() for c in token):
        print(__doc__.strip(), file=sys.stderr)
        return 2
    try:
        checks, found = compare(token, sys.argv[1], sys.argv[2])
    except Exception as error:
        code = getattr(error, 'code', '')
        print(f'Could not compare: {type(error).__name__} {code}'.strip(), file=sys.stderr)
        return 2
    if not checks:
        found.append('no checks were compared')
    print(f'{checks} checks compared, {len(found)} finding(s)')
    for line in found:
        print(f'  {line}')
    return 1 if found else 0


if __name__ == '__main__':
    sys.exit(main())
