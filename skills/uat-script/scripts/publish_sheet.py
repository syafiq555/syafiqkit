#!/usr/bin/env python3
"""Merge a built UAT workbook into its shared Google Sheet without losing testers' work.

Usage: GOOGLE_SHEETS_TOKEN=... python3 publish_sheet.py <workbook.xlsx> <spreadsheet-id> [--apply]

Without --apply nothing is written. Only check tabs (first header cell "ID") are
merged, matched row by row on the check ID:
- our text columns are updated where they differ;
- Status, "Waiting on", Tester, Date and Remarks of an existing check are never
  written; a Status or "Waiting on" that differs is listed to change by hand;
- new checks are added below the last check of their tab;
- a changed check gets today's date in "Revised" (the column is added if absent);
- checks that exist only on the sheet are kept and listed.
A tab is written in one all-or-nothing call, and skipped whole when its columns,
IDs or merged cells make the right place to write uncertain. Read me, Logins,
Modules, Test records, Summary, Defects and Sign-off are never written.

Exit 0 done (or nothing to do), 1 a tab was skipped, 2 could not run.
"""
from __future__ import annotations

import datetime
import sys

from openpyxl import load_workbook

from check_published import (CHECK_KEY, SKIPPED_TABS, TESTER_COLUMNS, built_rows, cell, check_rows,
                             header, id_prefixes, read_token, sheets_call, tab_values, width)

REVISED = 'Revised'
NEEDED = ('Status', 'Tester', 'Date', 'Remarks')
BY_HAND = ('Status', 'Waiting on')


def write_cell(gid: int, row: int, column: int, value: str) -> dict:
    return {'updateCells': {
        'start': {'sheetId': gid, 'rowIndex': row - 1, 'columnIndex': column},
        'rows': [{'values': [{'userEnteredValue': {'stringValue': value}} if value else {}]}],
        'fields': 'userEnteredValue',
    }}


def raw(row: list, index: int) -> str:
    return '' if index >= len(row) or row[index] is None else str(row[index])


def layout(rows: list[list]) -> tuple[list[str], list[str]]:
    return header(rows), [cell(row, 0) for row in rows]


def plan_tab(grid: dict, built: list[list], shared: list[list], today: str) -> dict:
    gid = grid['properties']['sheetId']
    built_header, shared_header = header(built), header(shared)
    if shared_header[:1] != [CHECK_KEY]:
        return {'skip': "the sheet's first row is not the header row"}
    text = [name for name in built_header if name and name not in TESTER_COLUMNS and name != 'Waiting on']
    missing = [name for name in [*text, *NEEDED] if name not in shared_header]
    if missing:
        return {'skip': f'column(s) missing on the sheet: {", ".join(missing)}'}
    if any(merge.get('endRowIndex', 0) > 1 for merge in grid.get('merges', [])):
        return {'skip': 'it has merged cells below the header'}
    prefixes = id_prefixes(built)
    ours, _, unread = check_rows(built, prefixes)
    if unread:
        return {'skip': f'check ID does not end in a number, workbook row(s): {", ".join(map(str, unread))}'}
    theirs, twice, _ = check_rows(shared, prefixes)
    if twice:
        return {'skip': f'listed twice on the sheet: {", ".join(twice)}'}
    revised = shared_header.index(REVISED) if REVISED in shared_header else width(shared)
    writes, changed, added, by_hand = [], [], [], []
    for check, number in ours.items():
        row = built[number - 1]
        if check not in theirs:
            added.append(check)
            continue
        at = theirs[check]
        other = shared[at - 1]
        tested = cell(other, shared_header.index('Status')) in ('Pass', 'Fail')
        if not tested and any(
            name in built_header and name in shared_header
            and cell(row, built_header.index(name)) != cell(other, shared_header.index(name))
            for name in BY_HAND
        ):
            by_hand.append(check)
        cells = [
            write_cell(gid, at, shared_header.index(name), raw(row, built_header.index(name)))
            for name in text
            if cell(row, built_header.index(name)) != cell(other, shared_header.index(name))
        ]
        if cells:
            changed.append(check)
            writes += cells + [write_cell(gid, at, revised, today)]
    requests = []
    if (changed or added) and REVISED not in shared_header:
        spare = revised - grid['properties']['gridProperties']['columnCount'] + 1
        if spare > 0:
            requests.append({'appendDimension': {'sheetId': gid, 'dimension': 'COLUMNS', 'length': spare}})
        requests.append(write_cell(gid, 1, revised, REVISED))
    requests += writes
    if added:
        last = max(theirs.values(), default=1)
        requests.append({'insertDimension': {
            'range': {'sheetId': gid, 'dimension': 'ROWS', 'startIndex': last, 'endIndex': last + len(added)},
            'inheritFromBefore': last > 1}})
        for at, check in enumerate(added, start=last + 1):
            row = built[ours[check] - 1]
            requests += [
                write_cell(gid, at, column, raw(row, built_header.index(name)))
                for column, name in enumerate(shared_header)
                if name and name in built_header and raw(row, built_header.index(name))
            ]
    return {
        'requests': requests,
        'changed': changed,
        'added': added,
        'by_hand': by_hand,
        'kept': [check for check in theirs if check not in ours],
        'layout': layout(shared),
    }


def main() -> int:
    args = [a for a in sys.argv[1:] if a != '--apply']
    apply = '--apply' in sys.argv[1:]
    token = read_token()
    if len(args) != 2 or not token:
        print(__doc__.strip(), file=sys.stderr)
        return 2
    workbook, sheet_id = args
    today = datetime.date.today().strftime('%d/%m/%Y')
    skipped, tab = 0, ''
    try:
        book = load_workbook(workbook, read_only=True)
        grids = {s['properties']['title']: s
                 for s in sheets_call(token, sheet_id, '?fields=sheets(properties,merges)')['sheets']}
        for tab in book.sheetnames:
            built = built_rows(book, tab)
            if tab in {*SKIPPED_TABS, 'Test records'} or header(built)[:1] != [CHECK_KEY]:
                continue
            if tab not in grids:
                plan = {'skip': 'tab not on the sheet'}
            else:
                plan = plan_tab(grids[tab], built, tab_values(token, sheet_id, tab), today)
            if apply and plan.get('requests'):
                if layout(tab_values(token, sheet_id, tab)) != plan['layout']:
                    plan = {'skip': 'rows or columns moved while publishing, run again'}
                else:
                    sheets_call(token, sheet_id, ':batchUpdate', {'requests': plan['requests']})
            if 'skip' in plan:
                print(f'{tab}: SKIPPED, {plan["skip"]}')
                skipped += 1
                continue
            lists = (('updated', plan['changed']), ('added', plan['added']), ('sheet only', plan['kept']),
                     ('Status or Waiting on differs, change by hand', plan['by_hand']))
            if any(ids for _, ids in lists):
                print(f'{tab}:')
                for label, ids in lists:
                    if ids:
                        print(f'  {label} ({len(ids)}): {", ".join(ids)}')
    except Exception as error:
        print(f'Stopped at {tab or "start"}: {type(error).__name__} {getattr(error, "code", "")}'.strip(), file=sys.stderr)
        return 2
    print('Written.' if apply else 'Dry run: nothing written. Add --apply to write.')
    return 1 if skipped else 0


if __name__ == '__main__':
    sys.exit(main())
