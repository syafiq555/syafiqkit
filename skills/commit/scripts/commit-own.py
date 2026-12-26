#!/usr/bin/env python3
"""Commit only your own changes from a checkout another session is editing.

  commit-own.py -F message.txt [--patch own.patch] [--add PATH ...] [--no-verify] [--dry-run]

--patch   a diff holding only your hunks of files you share with someone else: save
          `git diff HEAD -- <files>` to a file and delete the hunks that are not yours.
          Line counts in hunk headers are recounted, so deleting lines is safe.
--add     files that are wholly yours, new and deleted ones included.

The commit is built in a private index, so nothing else staged or edited is taken,
and the shared index is brought up to date afterwards without dropping what it held.
"""
import argparse
import os
import subprocess
import sys
import tempfile


def git(*args, env=None, data=None, check=True):
    done = subprocess.run(["git", *args], capture_output=True, input=data, env=env)
    if check and done.returncode:
        sys.exit(f"git {' '.join(args)} failed:\n{done.stderr.decode(errors='replace')}")
    return done


def text(*args, **kwargs):
    return git(*args, **kwargs).stdout.decode(errors="replace").strip()


def entry(rev, path, env=None):
    if rev is None:
        out = text("ls-files", "-s", "-z", "--", path, env=env)
        fields = out.split("\t")[0].split()
        return (fields[0], fields[1]) if fields else None
    out = text("ls-tree", "-z", rev, "--", path)
    fields = out.split("\t")[0].split()
    return (fields[0], fields[2]) if fields else None


def store(mode, sha, path):
    git("update-index", "--add", "--cacheinfo", f"{mode},{sha},{path}")


def sync(old, new, path):
    before, after, shared = entry(old, path), entry(new, path), entry(None, path)
    if shared == after:
        return None
    if shared == before:
        if after:
            store(*after, path)
        else:
            git("update-index", "--force-remove", "--", path)
        return None
    if not (before and after and shared):
        return path
    with tempfile.TemporaryDirectory() as folder:
        names = []
        for label, sha in (("shared", shared[1]), ("before", before[1]), ("after", after[1])):
            names.append(os.path.join(folder, label))
            with open(names[-1], "wb") as handle:
                handle.write(git("cat-file", "blob", sha).stdout)
        merged = git("merge-file", "-p", *names, check=False)
    if merged.returncode:
        return path
    sha = text("hash-object", "-w", "--stdin", data=merged.stdout)
    store(after[0], sha, path)
    return None


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("-F", "--message-file", required=True)
    parser.add_argument("--patch")
    parser.add_argument("--add", nargs="+", default=[])
    parser.add_argument("--no-verify", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    if not (args.patch or args.add):
        parser.error("give --patch, --add or both")

    message = os.path.abspath(args.message_file)
    patch = os.path.abspath(args.patch) if args.patch else None
    add = [os.path.abspath(p) for p in args.add]
    os.chdir(text("rev-parse", "--show-toplevel"))
    for state in ("MERGE_HEAD", "CHERRY_PICK_HEAD", "REVERT_HEAD", "rebase-merge", "rebase-apply"):
        if os.path.exists(text("rev-parse", "--git-path", state)):
            sys.exit(f"{state} exists: finish that first, then commit")
    old = text("rev-parse", "HEAD")

    with tempfile.TemporaryDirectory() as folder:
        env = dict(os.environ, GIT_INDEX_FILE=os.path.join(folder, "index"))
        git("read-tree", old, env=env)
        if patch:
            git("apply", "--cached", "--recount", "--whitespace=nowarn", patch, env=env)
        if add:
            git("--literal-pathspecs", "add", "-A", "--", *add, env=env)
        names = git("diff", "--cached", "--no-renames", "--name-only", "-z", old, env=env).stdout
        files = [name.decode() for name in names.split(b"\0") if name]
        if not files:
            sys.exit("nothing to commit")
        if args.dry_run:
            print(text("diff", "--cached", old, env=env))
            return
        if text("rev-parse", "HEAD") != old:
            sys.exit("HEAD moved while building the commit: run again")
        git("commit", "-q", "-F", message, *(["--no-verify"] if args.no_verify else []), env=env)

    new = text("rev-parse", "HEAD")
    behind = [path for path in files if sync(old, new, path)]
    print(text("show", "--stat", "--format=%h %s", new))
    if behind:
        print("SHARED INDEX NOT UPDATED, a bare commit would undo your change there:", ", ".join(behind))
        sys.exit(2)


if __name__ == "__main__":
    main()
