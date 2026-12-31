#!/usr/bin/env python3
"""Compare a built UAT workbook with its shared Google Sheet. Reads only.

Usage: GOOGLE_SHEETS_TOKEN=... python3 check_published.py <workbook.xlsx> <spreadsheet-id>

Compares the text of the check tabs (first header cell "ID"). Every other tab
(Read me, Logins, Modules, Test records) is only tested for columns added by
hand on the sheet and for rows of the workbook whose first cell is not on it. Summary, Defects and Sign-off are not looked at.

Prints check IDs, tab names, row numbers, column letters and header names, never
any other cell: a Logins tab can hold passwords. Exit 0 no findings, 1 findings,
2 could not run.
"""
from __future__ import annotations

import json
import os
import sys
import urllib.parse
import urllib.request

from openpyxl import load_workbook
from openpyxl.utils import get_column_letter

TESTER_COLUMNS = {'Status', 'Tester', 'Date', 'Remarks', 'Revised'}
SKIPPED_TABS = {'Summary', 'Defects', 'Sign-off'}
CHECK_KEY = 'ID'


def read_token() -> str:
    token = os.environ.get('GOOGLE_SHEETS_TOKEN', '').strip()
    return '' if any(c.isspace() for c in token) else token


def sheets_call(token: str, sheet_id: str, path: str, body: dict | None = None) -> dict:
    request = urllib.request.Request(
        f'https://sheets.googleapis.com/v4/spreadsheets/{sheet_id}{path}',
        data=None if body is None else json.dumps(body).encode(),
        headers={'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'},
    )
    with urllib.request.urlopen(request) as response:
        return json.load(response)


def tab_values(token: str, sheet_id: str, tab: str) -> list[list[str]]:
    quoted = "'" + tab.replace("'", "''") + "'"
    return sheets_call(token, sheet_id, f'/values/{urllib.parse.quote(quoted)}').get('values', [])


def built_rows(book, tab: str) -> list[list]:
    return [list(row) for row in book[tab].iter_rows(values_only=True)]


def cell(row: list, index: int) -> str:
    return '' if index >= len(row) or row[index] is None else ' '.join(str(row[index]).split())


def header(rows: list[list]) -> list[str]:
    return [cell(rows[0], i) for i in range(len(rows[0]))] if rows else []


def width(rows: list[list]) -> int:
    return max((len(row) for row in rows), default=0)


def id_prefixes(built: list[list]) -> set[str]:
    return {cell(row, 0).rstrip('0123456789') for row in built[1:] if cell(row, 0)}


def check_rows(rows: list[list], prefixes: set[str]) -> tuple[dict[str, int], list[str], list[int]]:
    """Check ID to sheet row number, IDs listed twice, and rows with content but no check ID."""
    numbers: dict[str, int] = {}
    twice, stray = [], []
    for number, row in enumerate(rows[1:], start=2):
        value = cell(row, 0)
        if value[-1:].isdigit() and value.rstrip('0123456789') in prefixes:
            if value in numbers:
                twice.append(value)
            numbers[value] = number
        elif any(cell(row, i) for i in range(len(row))):
            stray.append(number)
    return numbers, twice, stray


def compare_checks(tab: str, built: list[list], shared: list[list], found: list[str]) -> int:
    built_header, shared_header = header(built), header(shared)
    if shared_header[:1] != [CHECK_KEY]:
        found.append(f'{tab}: the sheet\'s first row is not the header row, tab not compared')
        return 0
    for name in built_header:
        if name and name not in TESTER_COLUMNS and name not in shared_header:
            found.append(f'{tab}: column missing on the sheet: {name}')
    prefixes = id_prefixes(built)
    ours, ours_twice, unread = check_rows(built, prefixes)
    found += [f'{tab} workbook row {number}: check ID does not end in a number, not compared' for number in unread]
    theirs, theirs_twice, stray = check_rows(shared, prefixes)
    found += [f'{tab} {check}: listed twice in the workbook' for check in ours_twice]
    found += [f'{tab} {check}: listed twice on the sheet' for check in theirs_twice]
    found += [f'{tab} row {number}: has content but no check ID' for number in stray]
    found += [f'{tab} {check}: not on the sheet' for check in ours if check not in theirs]
    found += [f'{tab} {check}: on the sheet only' for check in theirs if check not in ours]
    status = shared_header.index('Status') if 'Status' in shared_header else None
    for check, number in ours.items():
        if check not in theirs:
            continue
        row, other = built[number - 1], shared[theirs[check] - 1]
        tested = status is not None and cell(other, status) in ('Pass', 'Fail')
        differing = [
            name for i, name in enumerate(built_header)
            if name and name not in TESTER_COLUMNS and name in shared_header
            and not (name == 'Waiting on' and tested)
            and cell(row, i) != cell(other, shared_header.index(name))
        ]
        if differing:
            found.append(f'{tab} {check}: differs in {", ".join(differing)}')
    return len(ours)


def added_columns(tab: str, built: list[list], shared: list[list]) -> list[str]:
    built_header, shared_header = header(built), header(shared)
    if built_header[:1] != shared_header[:1]:
        return [f'{tab}: the sheet\'s first row differs from the build\'s, check this tab by eye before publishing']
    labelled = sum(1 for name in built_header if name) > 1
    extra = []
    for i in range(width(shared)):
        name = cell(shared[0], i)
        if name and (name in built_header or name in TESTER_COLUMNS):
            continue
        if not name and any(cell(row, i) for row in built):
            continue
        if name or any(cell(row, i) for row in shared[1:]):
            letter = get_column_letter(i + 1)
            extra.append(f'{letter} ({name})' if name and labelled else letter)
    if not extra:
        return []
    return [f'{tab}: column(s) only on the sheet: {", ".join(extra)} (a publish that rebuilds this tab would erase them)']


def missing_rows(tab: str, built: list[list], shared: list[list]) -> list[str]:
    known = {cell(row, 0) for row in shared}
    missing = [
        number for number, row in enumerate(built, start=1)
        if cell(row, 0) and not cell(row, 0).startswith('=') and cell(row, 0) not in known
    ]
    if not missing:
        return []
    return [f'{tab}: workbook row(s) not on the sheet, or their first cell reads differently: '
            f'{", ".join(map(str, missing))} (publish_sheet.py does not write this tab)']


def compare(token: str, workbook: str, sheet_id: str) -> tuple[int, list[str]]:
    book = load_workbook(workbook, read_only=True)
    shared_tabs = [s['properties']['title'] for s in sheets_call(token, sheet_id, '?fields=sheets.properties.title')['sheets']]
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
        built = built_rows(book, tab)
        if header(built)[:1] == [CHECK_KEY]:
            checks += compare_checks(tab, built, shared, found)
        else:
            found += missing_rows(tab, built, shared)
        found += added_columns(tab, built, shared)
    return checks, found


def main() -> int:
    token = read_token()
    if len(sys.argv) != 3 or not token:
        print(__doc__.strip(), file=sys.stderr)
        return 2
    try:
        checks, found = compare(token, sys.argv[1], sys.argv[2])
    except Exception as error:
        print(f'Could not compare: {type(error).__name__} {getattr(error, "code", "")}'.strip(), file=sys.stderr)
        return 2
    if not checks:
        found.append('no checks were compared')
    print(f'{checks} checks compared, {len(found)} finding(s)')
    for line in found:
        print(f'  {line}')
    return 1 if found else 0


if __name__ == '__main__':
    sys.exit(main())
