#!/usr/bin/env python3
"""Measure how one person builds: minutes per 400 lines with everything included, and past features to compare with.

pace.py REPO [REPO ...]            measure these repos
pace.py REPO ... --sessions        also count working hours from Claude Code session files
pace.py REPO ... --sessions --save keep the result as this person's profile
pace.py --profile                  print the saved profile (for a repo with no history)

The pace covers the last 30 days, or the whole period when those hold little code. The feature list looks back 3 months,
then a year when that holds fewer than 5 similar features, unless --since is given.

Options: --since "6 months ago"  --author REGEX  --min 200  --max 900  --like LINES  --show 8
"""
import argparse
import json
import os
import re
import statistics
import subprocess
import sys
from datetime import datetime
from pathlib import Path

HOME = Path.home() / ".claude"
PROFILE = HOME / "sizing" / "profile.json"
SKIP = re.compile(
    r"(\.lock$|package-lock|pnpm-lock|(^|/)(build|dist|vendor|node_modules)/|\.(md|json|sql|svg|csv|snap|map)$|\.min\.|\.generated\.)"
)
FEATURE = re.compile(r"(feat\w*|add\w*|introduce\w*|build\b(?![:(]))", re.I)
FIX = re.compile(r"(hot|bug)?fix\w*", re.I)
STAMP = re.compile(rb'"timestamp":"(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)')
IDLE = 10 * 60
ENOUGH = 5
SHORTEST, LONGEST = 5, 240
UNIT, SITTING, BULK, ENOUGH_LINES = 400, 90, 5000, 3000
RECENT = 30 * 86400
LOG = HOME / "sizing" / "estimates.md"
METHOD_SINCE = "20261231"


def git(repo, *args, tolerate_failure=False):
    done = subprocess.run(["git", "-C", repo, *args], capture_output=True, text=True, errors="ignore")
    if done.returncode and not tolerate_failure:
        sys.exit(f"{repo}: {done.stderr.strip()}")
    return done.stdout


def commits(repo, since, author):
    git(repo, "rev-parse", "--git-dir")
    log = git(
        repo, "log", "--no-merges", f"--since={since}", f"--author={author}", "--format=@@%h|%at|%s", "--numstat", tolerate_failure=True
    )
    rows = []
    for line in log.splitlines():
        if line.startswith("@@"):
            sha, when, subject = line[2:].split("|", 2)
            rows.append({"sha": sha, "at": int(when), "subject": subject, "lines": 0})
        elif rows and line.count("\t") >= 2:
            added, _, path = line.split("\t", 2)
            if added != "-" and not SKIP.search(path):
                rows[-1]["lines"] += int(added)
    return sorted(rows, key=lambda row: row["at"])


def features_in(rows, low, high):
    return [
        {**row, "minutes": (row["at"] - previous["at"]) / 60}
        for previous, row in zip(rows, rows[1:])
        if FEATURE.match(row["subject"]) and low <= row["lines"] <= high
    ]


def all_in(rows, start):
    minutes = lines = counted = 0
    for previous, row in zip(rows, rows[1:]):
        gap = (row["at"] - previous["at"]) / 60
        if row["at"] < start or row["lines"] > BULK or gap > SITTING:
            continue
        lines += row["lines"]
        minutes += gap
        counted += 1
    return minutes, lines, counted


def pace(histories):
    together = sorted((row for rows in histories for row in rows), key=lambda row: row["at"])
    for start, window in ((datetime.now().timestamp() - RECENT, "the last 30 days"), (0, "the whole period above")):
        minutes, lines, counted = all_in(together, start)
        if minutes and lines >= ENOUGH_LINES:
            return {"minutes_per_400": round(UNIT * minutes / lines), "pace_lines": lines, "pace_commits": counted, "pace_window": window}
    return {}


def past_estimates():
    if not LOG.exists():
        return None
    rows = [[cell.strip() for cell in line.strip().strip("|").split("|")] for line in LOG.read_text().splitlines() if re.match(r"\| *\d{1,2}/\d{1,2}/\d{4} *\|", line)]
    number = re.compile(r"(\d+(?:\.\d+)?)(?:\s*h(?:ours?)?)?(?=\s|$)(?!\s*(?:day|week|min))")
    done = {"this method": [], "the older, slower method (no correction for a new one)": []}
    methods = list(done)
    for row in rows:
        if len(row) > 5 and number.match(row[3]) and number.match(row[5]):
            recent = "".join(part.zfill(2) for part in reversed(row[0].split("/"))) >= METHOD_SINCE
            done[methods[0 if recent else 1]].append((float(number.match(row[3])[1]), float(number.match(row[5])[1])))
    parts = [
        f"{len(pairs)} by {method} said {sum(said for said, _ in pairs):g} h and took {sum(took for _, took in pairs):g} h"
        for method, pairs in done.items()
        if pairs
    ]
    blank = len(rows) - sum(map(len, done.values()))
    return "past estimates: " + "; ".join([*parts, f"{blank} of {len(rows)} have no actual hours"])


def session_roots():
    found = [folder / "projects" for folder in Path.home().glob(".claude*")]
    if os.environ.get("CLAUDE_CONFIG_DIR"):
        found.append(Path(os.environ["CLAUDE_CONFIG_DIR"]).expanduser() / "projects")
    return sorted({root.resolve() for root in found if root.is_dir()})


def session_files(repo):
    root = Path(git(repo, "rev-parse", "--show-toplevel").strip()).resolve()
    name = re.sub(r"[^A-Za-z0-9]", "-", str(root))
    folders = [folder for home in session_roots() for folder in (home / name, *home.glob(f"{name}--claude-worktrees-*"))]
    return [path for folder in folders for path in folder.glob("*.jsonl")]


def working_hours(repo, start):
    stamps = set()
    for path in session_files(repo):
        try:
            if path.stat().st_mtime < start:
                continue
            with path.open("rb") as handle:
                stamps.update(match.group(1) for match in map(STAMP.search, handle) if match)
        except OSError:
            continue
    moments = sorted(datetime.fromisoformat(stamp.decode() + "+00:00").timestamp() for stamp in stamps)
    moments = [moment for moment in moments if moment >= start]
    active = sum(after - before for before, after in zip(moments, moments[1:]) if after - before <= IDLE)
    return active / 3600, (moments[0] if moments else None)


def summary(result):
    out = [f"measured {result['measured']} over {result['repos']} since {result.get('since', '3 months ago')}"]
    if "minutes_per_400" in result:
        out.append(
            f"pace: {result['minutes_per_400']} min per {UNIT} added lines, tests, fixes and docs included "
            f"({result['pace_lines']} lines in {result['pace_commits']} commits of every kind, {result['pace_window']}). Size from this one"
        )
    else:
        out.append("pace: not in this record (too little code, or saved by an older version): measure more repos, with --sessions --save to keep it")
    if result["features"]:
        out.append(
            f"slower features: {result['typical_minutes']} min per feature of {result['size'][0]} to {result['size'][1]} added lines "
            f"(middle half {result['middle'][0]} to {result['middle'][1]}, {result['features']} features)"
        )
        if result["left_out"]:
            out.append(f"left out: {result['left_out']} committed within {SHORTEST} minutes of another commit or after more than {LONGEST // 60} hours")
        if result["features"] < ENOUGH:
            out.append(f"fewer than {ENOUGH} features: too few to size from alone")
    if result["feature_lines"]:
        out.append(
            f"quality: {result['fix_commits']} fix commits against {result['feature_commits']} feature commits; "
            f"fixes are {result['fix_share']}% of the lines added by both"
        )
    if "hours_per_feature" in result:
        out.append(
            f"efficiency: {result['hours_per_feature']} working hours per feature of that size, all other work in those sessions included "
            f"({result['working_hours']} h, {result['features_in_sessions']} features, only as far back as session files are kept)"
        )
    return "\n".join(out)


def measure(options, since):
    found, feature_lines, fix_lines, hours, shipped, histories = [], [], [], 0.0, 0, []
    for repo in options.repos:
        author = options.author or git(repo, "config", "user.email", tolerate_failure=True).strip()
        if not author:
            sys.exit(f"{repo}: no git user.email, so pass --author")
        rows = commits(repo, since, author)
        histories.append(rows)
        sized = features_in(rows, options.min, options.max)
        found += sized
        feature_lines += [row["lines"] for row in rows if FEATURE.match(row["subject"])]
        fix_lines += [row["lines"] for row in rows if FIX.match(row["subject"])]
        if options.sessions and rows:
            worked, first = working_hours(repo, rows[0]["at"])
            if first:
                hours += worked
                shipped += sum(1 for row in sized if row["at"] >= first)
    timed = [item for item in found if SHORTEST <= item["minutes"] <= LONGEST]
    return timed, len(found) - len(timed), feature_lines, fix_lines, hours, shipped, histories


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("repos", nargs="*")
    parser.add_argument("--since")
    parser.add_argument("--author", help="defaults to each repo's git user.email")
    parser.add_argument("--min", type=int, default=200)
    parser.add_argument("--max", type=int, default=900)
    parser.add_argument("--like", type=int, help="list the features closest to this many added lines")
    parser.add_argument("--show", type=int, default=8)
    parser.add_argument("--sessions", action="store_true")
    parser.add_argument("--save", action="store_true")
    parser.add_argument("--mine", action="store_true", help="the --author given is you, under another email")
    parser.add_argument("--profile", action="store_true")
    options = parser.parse_args()
    options.repos = options.repos or ["."]

    if options.profile:
        if not PROFILE.exists():
            sys.exit("No saved profile. Measure the person's other repos with --sessions --save.")
        print(summary(json.loads(PROFILE.read_text())))
        return

    since = options.since or "3 months ago"
    timed, left_out, feature_lines, fix_lines, hours, shipped, histories = measure(options, since)
    if not options.since and len(timed) < ENOUGH:
        since = "12 months ago"
        timed, left_out, feature_lines, fix_lines, hours, shipped, histories = measure(options, since)
    speed = pace(histories)
    if not timed and not speed:
        print("Too little history here. Use --profile, or measure the person's other repos.")
        return
    spans = sorted(item["minutes"] for item in timed) or [0]
    result = {
        "measured": datetime.now().strftime("%d/%m/%Y"),
        "repos": f"{len(options.repos)} repo{'s' if len(options.repos) > 1 else ''}",
        "since": since,
        "size": [options.min, options.max],
        "features": len(timed),
        "left_out": left_out,
        "typical_minutes": round(statistics.median(spans)),
        "middle": [round(spans[len(spans) // 4]), round(spans[3 * len(spans) // 4])],
        "feature_commits": len(feature_lines),
        "fix_commits": len(fix_lines),
        "feature_lines": sum(feature_lines),
        "fix_share": round(100 * sum(fix_lines) / max(1, sum(feature_lines) + sum(fix_lines))),
    }
    result.update(speed)
    if shipped and hours:
        result.update(working_hours=round(hours, 1), features_in_sessions=shipped, hours_per_feature=round(hours / shipped, 2))
    print(summary(result))
    if options.like and speed:
        print(f"{options.like} lines at that pace: {options.like * speed['minutes_per_400'] / UNIT / 60:.1f} h")
    if not options.author or options.mine:
        print(past_estimates() or "past estimates: no log yet")
    if options.save:
        kept = json.loads(PROFILE.read_text()) if PROFILE.exists() else {}
        if options.author and not options.mine:
            sys.exit("not saved: the profile holds your own pace, so add --mine when --author is you")
        if len(timed) < max(ENOUGH, kept.get("features", 0) // 2):
            sys.exit("not saved: far fewer features than the saved profile, so measure more repos")
        PROFILE.parent.mkdir(parents=True, exist_ok=True)
        PROFILE.write_text(json.dumps(result, indent=2) + "\n")
        print(f"saved to {PROFILE}")
    if not timed:
        return
    print("closest past features, the fast ones left out:")
    target = options.like or statistics.median(item["lines"] for item in timed)
    for item in sorted(timed, key=lambda row: abs(row["lines"] - target))[: options.show]:
        day = datetime.fromtimestamp(item["at"]).strftime("%d/%m/%Y")
        print(f"{item['minutes']:4.0f} min  {item['lines']:4} lines  {day}  {item['sha']}  {item['subject'][:70]}")


main()
