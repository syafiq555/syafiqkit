#!/usr/bin/env python3
"""screen-timeline: which app or page was on screen through a recording, for how long, and how often the person switched.

  python3 -I screen-timeline.py VIDEO --probe 60 --crop X,Y,W,H [--frame-out FILE.jpg]
  python3 -I screen-timeline.py VIDEO --crop X,Y,W,H --page "Calendar=app.example.com/calendar" [--page ...] [--step 10] [--json FILE]

--crop is the address bar as fractions of the picture (left, top, width, height). --probe prints what is read at one
second, so the crop is right before the full run. --page is "Name=part of the address"; the closest and longest
match wins. With no address bar (a desktop or phone app), crop the window title or screen heading and name pages by
the words there: "Cart=My Cart". A misread letter in six is allowed over the whole address and one in eight within each part after a "/",
so /staff is not taken for /stock. "Name=re:PATTERN" takes a regular expression instead.
Needs ffmpeg, ffprobe and tesseract. Reads the video only; writes just the files you name.
"""
import argparse, json, os, re, shutil, subprocess, sys
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

UNREAD = 'unreadable'


def squash(text):
    return re.sub(r'[^a-z0-9/]', '', text.lower())


def misses(needle, text):
    """For each place in text, the fewest wrong, missing or extra letters in a copy of needle that ends there."""
    row = [0] * (len(text) + 1)
    for i, a in enumerate(needle, 1):
        previous, row[0] = row[0], i
        for j, b in enumerate(text, 1):
            previous, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, previous + (a != b))
    return row


def address_score(want, text):
    """Letters matched, less three for each wrong one; None when the site or any part after it is not there."""
    site, *parts = [part for part in want.split('/') if part]
    wrong = min(misses(want, text))
    if wrong > len(want) // 6:
        return None
    for end, missed in enumerate(misses(site, text)):
        rest = text[end:]
        if missed <= len(site) // 6 and all(min(misses(part, rest)) <= len(part) // 8 for part in parts):
            return len(want) - 3 * wrong
    return None


def name_of(text, pages):
    flat = squash(text)
    best, winner = None, UNREAD
    for name, kind, want in pages:
        if kind == 're':
            found = want.search(re.sub(r'\s', '', text))
            score = len(found.group()) if found and found.group() else None
        else:
            score = address_score(want, flat)
        if score is not None and (best is None or score > best):
            best, winner = score, name
    return winner


def page_rule(rule):
    name, _, want = rule.partition('=')
    want = re.sub(r'^(https?://)?(www\.)?', '', want.strip(), flags=re.I)
    if name and want.startswith('re:'):
        if not want[3:]:
            sys.exit(f'--page {name}: the pattern after re: is empty')
        try:
            return name, 're', re.compile(want[3:], re.I)
        except re.error as problem:
            sys.exit(f'--page {name}: not a valid pattern ({problem})')
    if not name or not squash(want).strip('/'):
        sys.exit(f'--page takes "Name=part of the address", got: {rule}')
    return name, 'text', squash(want)


def length_of(video):
    def ask(*what):
        return subprocess.run(['ffprobe', '-v', 'error', *what, '-of', 'csv=p=0', video], capture_output=True, text=True).stdout.split()
    stored = ask('-show_entries', 'format=duration')
    if stored and stored[0] != 'N/A':
        return float(stored[0])
    frames = ask('-select_streams', 'v:0', '-show_entries', 'packet=pts_time')
    times = [float(t.strip(',')) for t in frames if re.fullmatch(r'-?[\d.]+,?', t)]
    if not times:
        sys.exit(f'Could not read a length from {video}: is it a complete video file?')
    return max(times) - min(times)


def clock(seconds):
    return f'{seconds // 60}:{seconds % 60:02d}'


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('video')
    ap.add_argument('--crop', default='0,0,1,0.16')
    ap.add_argument('--page', action='append', default=[])
    ap.add_argument('--step', type=int, default=10)
    ap.add_argument('--probe', type=int)
    ap.add_argument('--frame-out')
    ap.add_argument('--json')
    a = ap.parse_args()

    missing = [t for t in ('ffmpeg', 'ffprobe', 'tesseract') if not shutil.which(t)]
    if missing:
        sys.exit(f"Not installed: {', '.join(missing)}. On a Mac: brew install ffmpeg tesseract")
    if not os.path.isfile(a.video):
        sys.exit(f'No such file: {a.video} (macOS puts a special space before AM or PM in recording names; use a glob)')
    try:
        x, y, w, h = (float(v) for v in a.crop.split(','))
    except ValueError:
        sys.exit('--crop takes four fractions: left,top,width,height')
    if not (0 <= x < 1 and 0 <= y < 1 and 0 < w <= 1 - x + 1e-9 and 0 < h <= 1 - y + 1e-9) or a.step < 1:
        sys.exit('--crop must stay inside the picture, and --step must be 1 or more')

    os.environ['OMP_THREAD_LIMIT'] = '1'
    speed_up = ['-hwaccel', 'videotoolbox'] if sys.platform == 'darwin' else []

    def read(second):
        base = ['ffmpeg', '-nostdin', '-v', 'error', *speed_up, '-ss', str(second), '-i', a.video, '-frames:v', '1']
        best = ''
        for flip in (',negate', ''):
            vf = f'crop=iw*{w}:ih*{h}:iw*{x}:ih*{y},scale=1900:-2,format=gray{flip}'
            png = subprocess.run([*base, '-vf', vf, '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True).stdout
            if not png:
                return ''
            text = subprocess.run(['tesseract', '-', '-', '--psm', '11'], input=png, capture_output=True).stdout.decode(errors='replace')
            text = ' '.join(text.split())
            if a.probe is None and name_of(text, pages) != UNREAD:
                return text
            best = max(best, text, key=len)
        return best

    pages = [page_rule(rule) for rule in a.page]
    length = length_of(a.video)

    if a.probe is not None:
        if a.probe > length:
            sys.exit(f'--probe {a.probe} is past the end: the recording is {clock(int(length))} long')
        if a.frame_out:
            subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', str(a.probe), '-i', a.video, '-frames:v', '1', a.frame_out])
        text = read(a.probe)
        print(f'read at {clock(a.probe)}: {text or "(nothing)"}')
        if pages:
            print('page:', name_of(text, pages))
        return
    if not pages:
        sys.exit('Name at least one page: --page "Calendar=app.example.com/calendar"')

    seconds = list(range(0, max(1, int(length)), a.step))
    with ThreadPoolExecutor(min(8, os.cpu_count() or 4)) as pool:
        seen = list(zip(seconds, pool.map(lambda s: name_of(read(s), pages), seconds)))

    known = [(s, n) for s, n in seen if n != UNREAD]
    runs = [r for i, r in enumerate(known) if i == 0 or known[i - 1][1] != r[1]]
    minutes = {n: round(c * a.step / 60, 1) for n, c in Counter(n for _, n in seen).most_common()}
    for name, count in minutes.items():
        print(f'{count:6.1f} min  {name}')
    print(f'switches: at least {max(0, len(runs) - 1)} (one look every {a.step} s, shorter visits are missed)')
    print(' | '.join(f'{clock(s)} {n}' for s, n in runs))
    if a.json:
        with open(a.json, 'w', encoding='utf-8') as f:
            json.dump({'step': a.step, 'minutes': minutes, 'seen': seen}, f, indent=1)


if __name__ == '__main__':
    main()
