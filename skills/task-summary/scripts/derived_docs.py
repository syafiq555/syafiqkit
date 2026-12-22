"""List what a project's derived docs and agent files still say about what a session changed.

Usage:
  python3 -I derived_docs.py <repo> "<term>" ["<term>" ...] [--also <glob> ...]
  python3 -I derived_docs.py <repo>          # no terms: the files, and every line that says something is not built
  python3 -I derived_docs.py --features tasks/<domain>   # doc_contract.py runs this: NOT-BUILT lines beside a
                                                         # feature folder's name, no terms to choose

<repo> is any folder inside the repo; the whole repo is searched. Terms are plain text, matched in any letter case,
with a space and a hyphen treated alike. A phrase broken over two lines is not found. Give both kinds:
  the OLD value of whatever changed ("1 January", "unentitled"), and
  the NAME of each feature that shipped or whose rule changed ("Jodoo", "guest checkout"), since a line
  saying "planned" or "not built yet" holds no old value to search for.

A longer term also shows the NOT-BUILT lines around each of its words, and every line of its rarest word when the
whole phrase is nowhere, so "Jodoo nightly sync" finds "Jodoo ... Planned" and "not entitled" finds "unentitled".

Files read: every PRD*.md and ARCHITECTURE*.md, a sub-project's set (docs/<project>/) and any docs/**/architecture/
or prd/ folder included, and .claude/agents/*.md, whose inline rule tables are copies nothing refreshes.
Files git ignores count only under the top docs/ folder and .claude/agents/, so third-party docs stay out. --also adds paths the project's CLAUDE.md names as derived views. Task docs (tasks/), archives, templates, dependency folders and
nested repos are left out. A folder that is not in a git repo is searched as it is, child repos included.

Each hit prints file:line and the text around it; NOT-BUILT marks one whose nearby words say the thing does not
exist yet or is undecided. A hit is a line to read, not a defect. The last line is the summary a wrap-up quotes.
Exit 0, or 2 for a missing folder or a bad option.
"""
import fnmatch
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

SKIP = {"archive", "archives", "node_modules", "vendor", "templates", "template", "dist", "build"}
NOT_BUILT = re.compile(
    r"(?<!vs )(?<!versus )(?<!or )\bplanned\b(?! from)|\bunbuilt\b|\bcoming soon\b|\bstill to (?:be )?(?:build|built)\b"
    r"|(?<!what is )(?<!means )\b(?:not|isn't|aren't|hasn't been|haven't been) (?:yet )?(?:been )?"
    r"(?:built|live|wired|implemented|shipped|deployed|agreed|decided)\b"
    r"|\bto be (?:built|re-pointed|wired|decided|confirmed)\b|\b(?:undecided|unanswered|unresolved)\b"
    r"|\bdoes(?:n't| not) exist yet\b|\bno [\w`./-]+(?: [\w`./-]+)? yet\b|\bnot (?:started|yet available)\b|\bnothing writes\b|\[TBD\b",
    re.I,
)
NEAR = 160
SHOW = 90
MAX_PER_TERM = 40
COMMON = {"the", "and", "for", "new", "not", "all", "are", "was", "has", "with", "from", "this", "that", "every", "start", "starts"}


def fail(message):
    print(f"derived_docs: {message}", file=sys.stderr)
    raise SystemExit(2)


def root_of(folder):
    if not folder.is_dir():
        fail(f"no such folder: {folder}")
    if not shutil.which("git"):
        return folder, False
    run = subprocess.run(["git", "-C", str(folder), "rev-parse", "--show-toplevel"], capture_output=True, text=True)
    return (folder, False) if run.returncode else (Path(run.stdout.rstrip("\n")), True)


def markdown_files(root, in_repo):
    found = []
    for here, folders, names in os.walk(root):
        rel = Path(here).relative_to(root)
        folders[:] = sorted(
            d
            for d in folders
            if d.lower() not in SKIP
            and (d == ".claude" or not d.startswith("."))
            and not (in_repo and (Path(here) / d / ".git").exists())
        )
        found += [(rel / name).as_posix() for name in names if name.lower().endswith(".md")]
    return sorted(found)


def ignored(root):
    run = subprocess.run(
        ["git", "-C", str(root), "ls-files", "-z", "--others", "--ignored", "--exclude-standard", "--directory"],
        capture_output=True,
    )
    return tuple(p for p in run.stdout.decode("utf-8", "replace").split("\0") if p)


def own(path, skipped):
    return path.startswith("docs/") or ".claude/agents/" in path or not path.startswith(skipped)


def is_derived(path, also):
    if any(fnmatch.fnmatch(path, glob) for glob in also):
        return True
    parts = path.split("/")
    if parts[0] == "tasks":
        return False
    if parts[0] == "docs" and {"architecture", "prd"} & {p.lower() for p in parts[1:-1]}:
        return True
    if parts[-3:-1] == [".claude", "agents"]:
        return True
    return re.match(r"(prd|architecture)(?![a-z])", parts[-1], re.I) is not None


def excerpt(line, start, end):
    left, right = max(0, start - SHOW), min(len(line), end + SHOW)
    return ("..." if left else "") + line[left:right].strip() + ("..." if right < len(line) else "")


def search(text, words):
    wanted = re.compile(r"[\s-]+".join(re.escape(w) for w in words), re.I)
    hits = []
    for path, lines in text.items():
        for number, line in enumerate(lines, 1):
            spans = [m.span() for m in wanted.finditer(line)]
            if spans:
                near = next((s for s in spans if NOT_BUILT.search(line[max(0, s[0] - NEAR) : s[1] + NEAR])), None)
                hits.append((0 if near else 1, path, number, excerpt(line, *(near or spans[0]))))
    return sorted(hits)


def show(hits):
    for plain, path, number, around in hits[:MAX_PER_TERM]:
        print(f"  {'' if plain else 'NOT-BUILT '}{path}:{number}: {around}")
    rest = {}
    for _, path, number, _ in hits[MAX_PER_TERM:]:
        rest.setdefault(path, []).append(str(number))
    for path, numbers in rest.items():
        print(f"  also {path}: lines {', '.join(numbers)}")


def features(domain):
    repo, in_repo = root_of(domain)
    names = sorted(p.parent.name for p in domain.glob("*/current.md"))
    skipped = ignored(repo) if in_repo else ()
    files = [p for p in markdown_files(repo, in_repo) if is_derived(p, []) and own(p, skipped)]
    if not files or not names:
        return 0
    found = {}
    for path in files:
        for number, line in enumerate((repo / path).read_text("utf-8", "replace").splitlines(), 1):
            for name in names:
                wanted = r"\b" + r"[\s-]+".join(re.escape(w) for w in name.split("-")) + r"\b"
                for match in re.finditer(wanted, line, re.I):
                    start, end = match.span()
                    if NOT_BUILT.search(line[max(0, start - SHOW) : end + SHOW]):
                        found.setdefault((path, number), (name, excerpt(line, start, end)))
                        break
    print(f"\nPRD, architecture docs and agent files: {len(found)} lines beside a {domain.name} feature's name say not built or undecided.")
    if found:
        print("Compare each with that feature's task doc, whether or not this session edited it, and fix the wrong ones:")
    for (path, number), (name, around) in found.items():
        print(f"  [{name}] {path}:{number}: {around}")
    print(f'STILL OWED for each rule, date or status that changed: python3 -I {Path(__file__).resolve()} "{repo}" "<old value>" "<name>"')
    return 0


def main(argv):
    if argv[:1] == ["--features"] and len(argv) == 2:
        return features(Path(argv[1]).resolve())
    also, args = [], []
    rest = iter(argv)
    for arg in rest:
        if arg == "--also":
            glob = next(rest, None) or fail("--also needs a path or glob")
            also.append(glob.removeprefix("./"))
        elif arg.startswith("--") and arg != "--help":
            fail(f"unknown option {arg}")
        else:
            args.append(arg)
    if not args or args[0] in ("-h", "--help"):
        print(__doc__)
        return 0 if args else 2
    terms = [t for t in args[1:] if t.strip(" \t-")]
    repo, in_repo = root_of(Path(args[0]).expanduser())
    every = markdown_files(repo, in_repo)
    for glob in also:
        if not any(fnmatch.fnmatch(path, glob) for path in every):
            fail(f"--also {glob} matches no .md file")
    skipped = ignored(repo) if in_repo else ()
    files = [p for p in every if is_derived(p, also) and (own(p, skipped) or any(fnmatch.fnmatch(p, g) for g in also))
             and (repo / p).is_file()]
    if not files:
        print("DERIVED DOCS: none in this project")
        return 0
    text = {p: (repo / p).read_text("utf-8", "replace").splitlines() for p in files}

    if not terms:
        count = 0
        for path, lines in text.items():
            print(path)
            for number, line in enumerate(lines, 1):
                match = NOT_BUILT.search(line)
                if match:
                    count += 1
                    print(f"  {number}: {excerpt(line, *match.span())}")
        print(f"DERIVED DOCS: {len(files)} files, no terms given, {count} not-built phrases")
        return 0

    read, flagged = set(), set()
    for term in terms:
        words = [w for w in re.split(r"[\s-]+", term.strip()) if w]
        hits = search(text, words)
        read |= {h[1:3] for h in hits}
        flagged |= {h[1:3] for h in hits if h[0] == 0}
        print(f"'{term}': {len(hits)} lines, {sum(h[0] == 0 for h in hits)} NOT-BUILT")
        show(hits)
        if len(words) > 1:
            found = {w: search(text, [w]) for w in words if len(w) > 2 and w.lower() not in COMMON}
            rarest = min((w for w in found if found[w]), key=lambda w: len(found[w]), default=None)
            for word, lines in found.items():
                whole = not hits and word == rarest
                extra = [h for h in lines if (h[0] == 0 or whole) and h[1:3] not in read]
                read |= {h[1:3] for h in extra}
                flagged |= {h[1:3] for h in extra if h[0] == 0}
                if extra:
                    print(f"  around the word '{word}':")
                    show(extra)
    print(f"DERIVED DOCS: {len(files)} files, {len(terms)} terms, {len(read)} lines to read, {len(flagged)} NOT-BUILT")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
