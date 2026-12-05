import os
import shutil
import re
import subprocess
import sys

TOKEN_LIMIT = 5000
DESCRIPTION_LIMIT = 1536
LISTING_ENTRY_LIMIT = 350
LISTING_TOTAL_LIMIT = 22000
LISTED_PATTERNS = ("skills/*/SKILL.md", "commands/*.md")
NEAR_SHARE = 0.8
BYTES_PER_TOKEN = 4.27
DESCRIPTION_KEYS = ("description", "when_to_use")
SKILL_PATTERN = "skills/*/SKILL.md"
BASE_CANDIDATES = ("@{u}", "origin/HEAD", "origin/main", "origin/master", "main", "master")


def token_counter():
    try:
        import tiktoken

        encoding = tiktoken.get_encoding("cl100k_base")
        return lambda text: (len(encoding.encode(text, disallowed_special=())), True)
    except Exception:
        return lambda text: (round(len(text.encode("utf-8")) / BYTES_PER_TOKEN), False)


def unquote(value):
    if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
        inner = value[1:-1]
        return inner.replace("''", "'") if value[0] == "'" else re.sub(r"\\(.)", r"\1", inner)
    return value


def description_chars(text):
    values = frontmatter(text)
    return sum(len(values.get(name, "")) for name in DESCRIPTION_KEYS)


def is_hidden(text):
    return frontmatter(text).get("disable-model-invocation", "").strip().lower() == "true"


def listing_total(texts):
    listed = [text for text in texts if not is_hidden(text)]
    return sum(description_chars(text) for text in listed), len(listed)


def frontmatter(text):
    match = re.match(r"﻿?---[ \t]*\r?\n(.*?)\r?\n---[ \t]*(\r?\n|$)", text, re.S)
    if not match:
        return {}
    values = {}
    key = None
    for line in match.group(1).splitlines():
        field = re.match(r"^([A-Za-z_][\w-]*):(?:\s+(.*))?$", line)
        if field:
            key = field.group(1)
            value = (field.group(2) or "").strip()
            values[key] = "" if re.fullmatch(r"[>|][+-]?", value) else unquote(value)
        elif key and line.strip():
            values[key] = (values[key] + " " if values[key] else "") + line.strip()
    return values


def main(paths):
    count = token_counter()
    flagged = 0
    uncertain = 0
    unread = 0
    for path in paths:
        try:
            with open(path, encoding="utf-8", newline="") as handle:
                text = handle.read()
        except (OSError, ValueError) as error:
            print(f"{path}: not read ({getattr(error, 'strerror', None) or error})")
            unread += 1
            continue
        line, over, unsure = report(path, text, count)
        flagged += over
        uncertain += unsure
        print(line)
    print(summary(len(paths), flagged, uncertain, count("")[1], unread))


def report(path, text, count):
    tokens, exact = count(text)
    chars = description_chars(text)
    notes = []
    unsure = False
    if exact and tokens > TOKEN_LIMIT:
        notes.append(f"OVER: the last {tokens - TOKEN_LIMIT} tokens are dropped after compaction")
    elif tokens >= TOKEN_LIMIT * NEAR_SHARE:
        unsure = not exact
        notes.append("near the token limit" if exact else "may be over: the estimate can be 15% off either way")
    if chars > DESCRIPTION_LIMIT:
        notes.append(f"OVER: description is cut at {DESCRIPTION_LIMIT} characters")
    elif chars > LISTING_ENTRY_LIMIT and not is_hidden(text):
        notes.append(f"long: description past {LISTING_ENTRY_LIMIT} characters crowds the shared skill listing")
    over = any(note.startswith("OVER") for note in notes)
    figure = f"{'' if exact else '~'}{tokens}/{TOKEN_LIMIT} tokens, description {chars}/{DESCRIPTION_LIMIT}"
    return f"{path}: {figure}" + (f" ({'; '.join(notes)})" if notes else ""), over, unsure


def summary(checked, flagged, uncertain, exact, unread=0):
    if not checked:
        return "No SKILL.md changed in this release."
    parts = []
    if not exact:
        parts.append("Install tiktoken for exact counts (pip3 install tiktoken): no python3 here has it, so token counts are estimates (~).")
    if flagged:
        parts.append(f"{flagged} skill(s) over a limit.")
    elif unread:
        parts.append(f"No skill read was over a limit, but {unread} could not be read and were not checked.")
    else:
        parts.append("No skill over a limit.")
    if not exact and uncertain:
        parts.append(f"{uncertain} skill(s) may be over and need an exact count before release.")
    return " ".join(parts)


def git(arguments, cwd):
    return subprocess.run(["git", *arguments], capture_output=True, text=True, check=True, cwd=cwd).stdout


def release_base(cwd):
    for candidate in BASE_CANDIDATES:
        try:
            base = git(["merge-base", "HEAD", candidate], cwd).strip()
        except (OSError, subprocess.CalledProcessError):
            continue
        if base:
            return base, candidate
    return "HEAD", "HEAD (no upstream or main branch found, so only uncommitted skills were checked)"


def changed_skills(cwd=None):
    try:
        root = git(["rev-parse", "--show-toplevel"], cwd).strip()
        base, label = release_base(root)
        tracked = git(["diff", "--name-only", "-z", base, "--", SKILL_PATTERN], root)
        untracked = git(["ls-files", "-z", "--others", "--exclude-standard", "--", SKILL_PATTERN], root)
    except (OSError, subprocess.CalledProcessError) as error:
        return None, f"Could not list changed skills (git: {(getattr(error, 'stderr', '') or str(error)).strip()}). Pass the SKILL.md paths instead."
    paths = sorted({os.path.join(root, path) for path in (tracked + untracked).split("\0") if path})
    return [path for path in paths if os.path.exists(path)], f"since {label}"


def listed_texts(staged, cwd=None):
    root = git(["rev-parse", "--show-toplevel"], cwd).strip()
    listing = ["ls-files", "-z", "--", *LISTED_PATTERNS] if staged else ["ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", *LISTED_PATTERNS]
    paths = sorted({path for path in git(listing, root).split("\0") if path})
    texts = []
    if staged:
        for path in paths:
            try:
                texts.append(git(["show", f":{path}"], root))
            except subprocess.CalledProcessError:
                continue
        return texts
    for path in paths:
        full = os.path.join(root, path)
        if os.path.exists(full):
            with open(full, encoding="utf-8", newline="") as handle:
                texts.append(handle.read())
    return texts


def total_line(total, entries):
    line = f"Skill listing: {total} description characters across {entries} listed entries (limit {LISTING_TOTAL_LIMIT}; hidden entries skipped)."
    if total > LISTING_TOTAL_LIMIT:
        line += " OVER: Claude Code keeps about 1% of the context window for this list and drops the least-used skills' descriptions first; shorten descriptions."
    return line


def run_total(arguments):
    try:
        total, entries = listing_total(listed_texts("--staged" in arguments))
    except (OSError, subprocess.CalledProcessError) as error:
        print(f"Could not total the skill listing (git: {(getattr(error, 'stderr', '') or str(error)).strip()}).")
        return 0
    print(total_line(total, entries))
    return 1 if "--strict" in arguments and total > LISTING_TOTAL_LIMIT else 0


def run(arguments):
    if arguments and arguments[0] == "--total":
        return run_total(arguments)
    if arguments == ["--changed"]:
        paths, note = changed_skills()
        if paths is None:
            print(note)
            return 0
        if paths:
            main(paths)
        else:
            print(f"No SKILL.md changed {note}.")
        run_total(["--total"])
        return 0
    if not arguments:
        print("No paths given: pass SKILL.md paths, --changed for the skills this release changes, or --total [--staged] [--strict] for the whole listing.")
        return 0
    main(arguments)
    return 0


PYTHON_CANDIDATES = ("python3", "/usr/bin/python3", "/opt/homebrew/bin/python3", "/usr/local/bin/python3", "python")
REEXEC_FLAG = "SKILL_LIMITS_REEXEC"


def has_tiktoken():
    try:
        import tiktoken

        return True
    except Exception:
        return False


def python_with_tiktoken():
    probed = set()
    for candidate in PYTHON_CANDIDATES:
        path = shutil.which(candidate) or (candidate if os.path.isabs(candidate) and os.path.exists(candidate) else None)
        if not path or os.path.realpath(path) in probed:
            continue
        probed.add(os.path.realpath(path))
        try:
            if subprocess.run([path, "-c", "import tiktoken"], capture_output=True, timeout=10).returncode == 0:
                return path
        except (OSError, subprocess.TimeoutExpired):
            continue
    return None


def run_under(other, arguments):
    try:
        return subprocess.run([other, os.path.abspath(__file__), *arguments], env={**os.environ, REEXEC_FLAG: "1"}).returncode
    except OSError:
        return None


if __name__ == "__main__":
    if not has_tiktoken() and not os.environ.get(REEXEC_FLAG):
        other = python_with_tiktoken()
        code = run_under(other, sys.argv[1:]) if other else None
        if code is not None:
            sys.exit(code)
    sys.exit(run(sys.argv[1:]))
