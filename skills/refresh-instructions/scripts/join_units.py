#!/usr/bin/env python3
"""Join a unit's files into one working copy outside the repo, then check the refreshed result.

  join_units.py join  <workdir> <file>...
      copies each source to <workdir>/original/, writes <workdir>/joined.md with a
      SOURCE marker before each, and makes an empty <workdir>/out/
      a skill is one join, so naming some of its files and not the rest (SKILL.md,
      references/*.md) stops here; --leave-out "<why>" joins them anyway
  join_units.py check <workdir> <source-folder>
      before installing <workdir>/out/*.md into <source-folder>: reports a source
      changed since the join, a source with no output, and every {#anchor},
      markdown file name or file#anchor present in the sources and gone from out/

Writes only inside <workdir>. A lost anchor or a changed source exits 1; a lost
pointer is listed for a person to judge, since a redirect or merge can drop one.
"""
import re
import sys
from pathlib import Path

ANCHOR = re.compile(r"\{#([A-Za-z0-9_-]+)\}")
POINTER = re.compile(r"[A-Za-z0-9_./-]+\.md(?:#\{?[A-Za-z0-9_-]+\}?)?")


def left_out(sources):
    named = {source.resolve() for source in sources}
    missing = set()
    for source in named:
        folder = next((f for f in (source.parent, source.parent.parent) if (f / "SKILL.md").exists()), None)
        if folder:
            missing |= {folder / "SKILL.md", *folder.glob("references/*.md")} - named
    return sorted(missing)


def join(work, sources, why=None):
    if not sources:
        sys.exit(__doc__)
    missing = left_out(sources)
    if missing and not why:
        names = "\n  ".join(str(path) for path in missing)
        sys.exit(f"one skill is one join; not named here:\n  {names}\nadd them, or say why with --leave-out \"<why>\"")
    names = [source.name for source in sources]
    if len(set(names)) != len(names):
        sys.exit("two sources share a file name; join them in separate units")
    if (work / "original").exists():
        sys.exit(f"{work} already holds a join; use a new folder")
    (work / "original").mkdir(parents=True)
    (work / "out").mkdir()
    parts = []
    for source in sources:
        data = source.read_bytes()
        (work / "original" / source.name).write_bytes(data)
        parts.append(f"<!-- SOURCE: {source.name} -->\n\n{data.decode('utf-8')}")
    joined = "\n".join(parts)
    (work / "joined.md").write_text(joined, encoding="utf-8")
    print(f"{len(sources)} files, {len(joined.encode())} bytes: {work / 'joined.md'}")


def found(pattern, paths):
    return {match.group(0) for path in paths for match in pattern.finditer(path.read_text(encoding="utf-8"))}


def check(work, source_folder):
    originals = sorted((work / "original").glob("*.md"))
    outputs = sorted((work / "out").glob("*.md"))
    if not originals or not outputs:
        sys.exit("nothing to check: original/ or out/ is empty")
    failed = False
    for original in originals:
        live = source_folder / original.name
        if not live.exists() or live.read_bytes() != original.read_bytes():
            print(f"CHANGED SINCE JOIN: {live}")
            failed = True
        if not (work / "out" / original.name).exists():
            print(f"no output for: {original.name}")
    lost_anchors = sorted(found(ANCHOR, originals) - found(ANCHOR, outputs))
    if lost_anchors:
        print("LOST ANCHORS:", ", ".join(lost_anchors))
        failed = True
    for pointer in sorted(found(POINTER, originals) - found(POINTER, outputs)):
        print(f"pointer gone: {pointer}")
    for output in outputs:
        print(f"{output.stat().st_size:>8}  {output.name}")
    sys.exit(1 if failed else 0)


def main(argv):
    why = None
    if "--leave-out" in argv:
        at = argv.index("--leave-out")
        why = argv[at + 1] if at + 1 < len(argv) else None
        argv = argv[:at] + argv[at + 2:]
    if len(argv) >= 4 and argv[1] == "join":
        join(Path(argv[2]), [Path(name) for name in argv[3:]], why)
    elif len(argv) == 4 and argv[1] == "check":
        check(Path(argv[2]), Path(argv[3]))
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv)
