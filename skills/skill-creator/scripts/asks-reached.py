#!/usr/bin/env python3
"""Count, from your own session logs, whether asks worded a certain way reached the skill meant for them.

Usage:
  python3 -I asks-reached.py --ask 'design skills' --skill uiux,impeccable,taste [--since 2026-12-01] [--show 8]

--ask is a case-insensitive regular expression matched against what you typed (slash-command
arguments included). --skill takes bare skill names, comma separated. A turn reaches a skill when a
Skill call for it happens before your next message. Skills run inside subagents are not counted,
and a turn where you typed the skill's own slash command is left out, since that tests no trigger.
Headless runs (claude -p, mostly tests) are left out too.
Reads ~/.claude, ~/.claude-2 and $CLAUDE_CONFIG_DIR. Nothing leaves this computer; the lines
printed are your own prompts, so read them before sharing the output.
"""
import argparse
import datetime
import glob
import json
import os
import re
import sys

NOISE = ('<task-notification', '<local-command', '<agent-message', 'This session is being continued')


def typed_text(content):
    if isinstance(content, str):
        return content
    if not isinstance(content, list):
        return ''
    if any(isinstance(part, dict) and part.get('type') == 'tool_result' for part in content):
        return ''
    return ' '.join(part.get('text', '') for part in content if isinstance(part, dict))


def local_day(stamp):
    try:
        return datetime.datetime.fromisoformat(stamp.replace('Z', '+00:00')).astimezone().date().isoformat()
    except ValueError:
        return stamp[:10]


def turns(path):
    current = None
    with open(path, errors='replace') as handle:
        for line in handle:
            if '"user"' not in line and '"Skill"' not in line:
                continue
            try:
                entry = json.loads(line)
            except ValueError:
                continue
            if not isinstance(entry, dict) or entry.get('isSidechain') or entry.get('entrypoint') == 'sdk-cli':
                continue
            message = entry.get('message')
            if not isinstance(message, dict):
                continue
            if entry.get('type') == 'user' and not entry.get('isMeta') and not entry.get('isCompactSummary'):
                text = typed_text(message.get('content')).strip()
                if not text or text.startswith(NOISE):
                    continue
                if current:
                    yield current
                stamp = str(entry.get('timestamp', ''))
                current = {'id': entry.get('uuid') or (stamp, text), 'text': text, 'date': local_day(stamp), 'skills': set()}
            elif entry.get('type') == 'assistant' and current:
                for part in message.get('content') or []:
                    if isinstance(part, dict) and part.get('type') == 'tool_use' and part.get('name') == 'Skill':
                        name = str((part.get('input') or {}).get('skill', ''))
                        current['skills'].add(name.split(':')[-1])
    if current:
        yield current


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--ask', required=True)
    parser.add_argument('--skill', required=True)
    parser.add_argument('--since', default='')
    parser.add_argument('--show', type=int, default=8)
    args = parser.parse_args()

    ask = re.compile(args.ask, re.IGNORECASE)
    wanted = {name.strip().split(':')[-1] for name in args.skill.split(',') if name.strip()}
    typed_command = re.compile(r'<command-name>/(?:[\w-]+:)?(?:%s)</command-name>' % '|'.join(map(re.escape, wanted)))

    homes = [os.path.expanduser('~/.claude'), os.path.expanduser('~/.claude-2'), os.environ.get('CLAUDE_CONFIG_DIR', '')]
    files = {os.path.realpath(path) for home in homes if home for path in glob.glob(os.path.join(home, 'projects', '*', '*.jsonl'))}
    if not files:
        sys.exit('No session logs found under ~/.claude/projects.')

    found = {}
    unreadable = 0
    for path in files:
        try:
            for turn in turns(path):
                if turn['date'] < args.since or typed_command.search(turn['text']):
                    continue
                said = re.sub(r'<command-(?:name|message)>.*?</command-(?:name|message)>', ' ', turn['text'], flags=re.S)
                said = ' '.join(re.sub(r'</?command-args>', ' ', said).split())
                if not ask.search(said):
                    continue
                hit = found.get(turn['id'], (None, None, set()))[2]
                found[turn['id']] = (turn['date'], said, hit | (turn['skills'] & wanted))
        except OSError:
            unreadable += 1

    reached = sum(1 for _, _, hit in found.values() if hit)
    every = sum(1 for _, _, hit in found.values() if hit == wanted)
    summary = f'{len(found)} asks, {reached} reached a wanted skill'
    if len(wanted) > 1:
        summary += f', {every} reached all {len(wanted)}'
    print(summary + f' ({len(files)} logs read' + (f', {unreadable} unreadable' if unreadable else '') + ')')
    latest = sorted(found.values(), key=lambda row: row[:2])
    for date, said, hit in latest[-args.show:] if args.show > 0 else []:
        print(f'{date}  {",".join(sorted(hit)) or "none":30}  {said[:90]}')


if __name__ == '__main__':
    main()
