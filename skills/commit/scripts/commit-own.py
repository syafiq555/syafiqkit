#!/usr/bin/env python3
"""Commit only your own changes from a checkout another session is editing.

  commit-own.py --copy PATH ...
  commit-own.py -F message.txt [--content PATH=COPY ...] [--add FILE ...] [--no-verify] [--dry-run]

--copy     for files you share with someone else: writes the last committed version of each
           into a new folder and prints PATH=COPY. Apply only your lines to each COPY.
--content  the PATH=COPY that --copy printed. Refused if PATH was committed since.
--add      files that are wholly yours, new and deleted ones included. No folders.

The commit is built in a private index, so nothing else staged or edited is taken,
and the shared index is brought up to date afterwards without dropping what it held.
"""
import argparse
import collections
import os
import subprocess
import sys
import tempfile
import time


def git(*args, env=None, data=None, check=True):
    env = dict(env or os.environ)
    if args[0] != "commit":
        env["GIT_LITERAL_PATHSPECS"] = "1"
    for attempt in range(20):
        done = subprocess.run(["git", *args], capture_output=True, input=data, env=env)
        if done.returncode and b"index.lock" in done.stderr and attempt < 19:
            time.sleep(0.25)
            continue
        break
    if check and done.returncode:
        raise RuntimeError(f"git {' '.join(args)} failed:\n{done.stderr.decode(errors='replace')}")
    return done


def text(*args, **kwargs):
    return git(*args, **kwargs).stdout.decode(errors="replace").strip()


def names(*args, **kwargs):
    return [name.decode() for name in git(*args, "-z", **kwargs).stdout.split(b"\0") if name]


def head_entry(rev, path):
    fields = text("ls-tree", "-z", rev, "--", path).split("\t")[0].split()
    return (fields[0], fields[2]) if fields else None


def shared_entry(path):
    fields = text("ls-files", "-s", "-z", "--", path).split("\t")[0].split()
    return (fields[0], fields[1]) if fields else None


def store(mode, sha, path, env=None):
    git("update-index", "--add", "--cacheinfo", f"{mode},{sha},{path}", env=env)


def blob(entry):
    return git("cat-file", "blob", entry[1]).stdout


def merge(data, before, after):
    with tempfile.TemporaryDirectory() as folder:
        sides = []
        for label, content in (("data", data), ("before", before), ("after", after)):
            sides.append(os.path.join(folder, label))
            with open(sides[-1], "wb") as handle:
                handle.write(content)
        done = git("merge-file", "-p", *sides, check=False)
    return None if done.returncode else done.stdout


def has_lines_of(data, before, after):
    have, old, new = (collections.Counter(side.splitlines()) for side in (data, before, after))
    added, removed = new - old, old - new
    return bool(added or removed) and all(have[line] >= new[line] for line in added) and all(have[line] <= new[line] for line in removed)


def working_file_lacks(old, new, path):
    if not os.path.isfile(path):
        return True
    with open(path, "rb") as handle:
        data = handle.read()
    before, after = blob(head_entry(old, path)), blob(head_entry(new, path))
    merged = merge(data, before, after)
    if merged is None:
        return not has_lines_of(data, before, after)
    return merged != data


def sync(old, new, path, whole):
    before, after, shared = head_entry(old, path), head_entry(new, path), shared_entry(path)
    if shared == after:
        return True
    if whole or shared == before:
        if after:
            store(*after, path)
        else:
            git("update-index", "--force-remove", "--", path)
        return True
    if not (before and after and shared):
        return False
    merged = merge(blob(shared), blob(before), blob(after))
    if merged is None:
        return shared[0] == after[0] and has_lines_of(blob(shared), blob(before), blob(after))
    mode = shared[0] if before[0] == after[0] else after[0]
    store(mode, text("hash-object", "-w", "--stdin", data=merged), path)
    return True


def lint_staged_in_hooks():
    hooks = text("rev-parse", "--git-path", "hooks")
    custom = text("config", "--get", "core.hooksPath", check=False)
    for path in (os.path.join(custom or hooks, "pre-commit"), ".husky/pre-commit"):
        if os.path.isfile(path):
            with open(path, errors="replace") as handle:
                if "lint-staged" in handle.read():
                    return True
    return False


def build(old, shared_files, whole_files, env):
    git("read-tree", old, env=env)
    for path, copy in shared_files:
        entry = head_entry(old, path)
        filters = "--no-filters" if b"\r\n" in blob(entry) else f"--path={path}"
        store(entry[0], text("hash-object", "-w", filters, "--", copy), path, env=env)
    if whole_files:
        git("add", "-A", "--", *whole_files, env=env)


def make_copies(paths):
    folder = tempfile.mkdtemp(prefix="commit-own-")
    for path, name in paths:
        entry = text("rev-parse", "--verify", "-q", f"HEAD:{name}", check=False)
        if not entry:
            sys.exit(f"{path} is not a committed file: a new file that is wholly yours goes through --add")
        copy = os.path.join(folder, name.replace(os.sep, "__"))
        with open(copy, "wb") as handle:
            handle.write(git("cat-file", "blob", entry).stdout)
        with open(copy + ".base", "w") as handle:
            handle.write(entry)
        print(f"{path}={copy}")
    return 0


class Parser(argparse.ArgumentParser):
    def error(self, message):
        sys.exit(f"nothing committed: {message}")


def main():
    parser = Parser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("-F", "--message-file")
    parser.add_argument("--copy", nargs="+", action="extend", default=[], metavar="PATH")
    parser.add_argument("--content", action="append", default=[], metavar="PATH=COPY")
    parser.add_argument("--add", nargs="+", action="extend", default=[], metavar="FILE")
    parser.add_argument("--no-verify", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    if not args.copy:
        if not (args.content or args.add):
            parser.error("give --content, --add or both")
        if not args.message_file:
            parser.error("give -F with the message file")
    if any("=" not in pair for pair in args.content):
        parser.error("--content takes PATH=COPY")

    message = args.message_file and os.path.abspath(args.message_file)
    pairs = [[os.path.abspath(part) for part in pair.split("=", 1)] for pair in args.content]
    add = [os.path.abspath(path) for path in args.add]
    root = os.path.realpath(text("rev-parse", "--show-toplevel"))

    def inside(path):
        return os.path.relpath(os.path.join(os.path.realpath(os.path.dirname(path)), os.path.basename(path)), root)

    if args.copy:
        paths = [(path, inside(os.path.abspath(path))) for path in args.copy]
        os.chdir(root)
        return make_copies(paths)
    shared_files = [(inside(path), copy) for path, copy in pairs]
    whole_files = [inside(path) for path in add]
    os.chdir(root)

    for state in ("MERGE_HEAD", "CHERRY_PICK_HEAD", "REVERT_HEAD", "rebase-merge", "rebase-apply"):
        if os.path.exists(text("rev-parse", "--git-path", state)):
            sys.exit(f"{state} exists: finish that first, then commit")
    if names("ls-files", "-u"):
        sys.exit("the shared index has an unresolved conflict: resolve it first, then commit")
    old = text("rev-parse", "HEAD")
    both = {path for path, _ in shared_files} & set(whole_files)
    if both:
        sys.exit(f"given to --content and --add, which would take the whole file: {', '.join(both)}")
    for path in whole_files:
        if (os.path.isdir(path) and not os.path.islink(path)) or text("cat-file", "-t", f"{old}:{path}", check=False) == "tree":
            sys.exit(f"--add takes files, and {path} is a folder, which could hold someone else's work")
    for path, copy in shared_files:
        entry = head_entry(old, path)
        if not entry:
            sys.exit(f"{path} is not a committed file: a new file that is wholly yours goes through --add")
        if not os.path.isfile(copy + ".base"):
            sys.exit(f"{copy} was not made by --copy: make it with --copy {path}")
        with open(copy + ".base") as handle:
            if handle.read().strip() != entry[1]:
                sys.exit(f"{path} was committed since your copy was made: run --copy again and redo your lines")
    if not args.no_verify and not args.dry_run and lint_staged_in_hooks():
        sys.exit("the pre-commit hook runs lint-staged, which stashes the tree: run your checks, then add --no-verify")

    with tempfile.TemporaryDirectory() as folder:
        env = dict(os.environ, GIT_INDEX_FILE=os.path.join(folder, "index"))
        build(old, shared_files, whole_files, env)
        files = names("diff", "--cached", "--no-renames", "--name-only", old, env=env)
        if not files:
            sys.exit("nothing to commit")
        if args.dry_run:
            print(text("diff", "--cached", "--no-ext-diff", old, env=env))
            return 0
        planned = text("write-tree", env=env)
        if text("rev-parse", "HEAD") != old:
            sys.exit("HEAD moved while building the commit: run again")
        done = git("commit", "-q", "-F", message, *(["--no-verify"] if args.no_verify else []), env=env)
        sys.stderr.write((done.stdout + done.stderr).decode(errors="replace"))

    new = text("rev-parse", "HEAD")
    print(text("show", "--stat", "--format=%h %s", new))
    widened = names("diff", "--no-renames", "--name-only", planned, f"{new}^{{tree}}")
    stale = []
    for path in sorted(set(files) | set(widened)):
        try:
            if not sync(old, new, path, path in whole_files and path not in widened):
                stale.append(path)
        except RuntimeError:
            stale.append(path)
    missing = [path for path, _ in shared_files if working_file_lacks(old, new, path)]
    if missing:
        print("COMMITTED, BUT THE WORKING FILE LACKS YOUR LINES, so the next commit of it undoes them. Add them there:", ", ".join(missing))
    if widened:
        print("COMMITTED, BUT A HOOK CHANGED WHAT WENT IN. Check these before pushing:", ", ".join(widened))
    if stale:
        print("COMMITTED. The shared index was left as it was for:", ", ".join(stale))
        print("Look at `git diff --cached -- <path>`: if it takes your lines back out, tell the other session. Do not reset it.")
    return 2 if widened or stale or missing else 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except RuntimeError as error:
        sys.exit(str(error))
