#!/usr/bin/env python3
"""Join a unit's files into one working copy outside the repo, then check the refreshed result.

  join_units.py join  <workdir> <file>...
      copies each source to <workdir>/original/, writes <workdir>/joined.md with a
      SOURCE marker before each (SKILL.md first, its frontmatter on top), and makes an empty <workdir>/out/. Paths under
      original/ and out/ are relative to the folder the sources share, so
      references/a.md goes back to out/references/a.md
      a skill is one join, so naming some of its files and not the rest (SKILL.md,
      references/*.md) stops here; --leave-out "<why>" joins them anyway
  join_units.py split <workdir> <document> <plan.json>
      plan: {"SKILL.md": ["anchor", ...], "references/a.md": ["anchor"]}, output
      paths relative to out/. A heading with a listed {#anchor} starts that file's
      text, which runs until the next listed one; the opening of the document goes
      to the first file. Rewrites each #anchor that now lives elsewhere to
      path#anchor, and prints what moved so outside pointers can be repointed
  join_units.py check <workdir>
      before installing <workdir>/out/ over the sources: reports a source
      changed since the join, a source with no output, and every {#anchor},
      markdown file name or file#anchor present in the sources and gone from out/

Writes only inside <workdir>. A lost anchor or a changed source exits 1; a lost
pointer is listed for a person to judge, since a redirect or merge can drop one.
Each output is listed with the path it will be copied to; one marked "new" had no
source there, and a check where no output matches a source exits 1.
"""
import json
import os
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
    absent = [str(source) for source in sources if not source.is_file()]
    if absent:
        sys.exit("no such file: " + ", ".join(absent))
    sources = list(dict.fromkeys(source.resolve() for source in sources))
    root = Path(os.path.commonpath([source.parent for source in sources]))
    if (work / "original").exists():
        sys.exit(f"{work} already holds a join; use a new folder")
    (work / "original").mkdir(parents=True)
    (work / "out").mkdir()
    sources.sort(key=lambda source: source.name != "SKILL.md")
    parts = []
    front = ""
    for source in sources:
        name = source.relative_to(root)
        data = source.read_bytes()
        copy = work / "original" / name
        copy.parent.mkdir(parents=True, exist_ok=True)
        copy.write_bytes(data)
        text = data.decode("utf-8")
        opening = re.match(r"---\n.*?\n---\n", text, re.S)
        if opening and not parts:
            front, text = opening.group(0) + "\n", text[opening.end():]
        parts.append(f"<!-- SOURCE: {name.as_posix()} -->\n\n{text}")
    (work / "root.json").write_text(json.dumps(str(root)), encoding="utf-8")
    joined = front + "\n".join(parts)
    (work / "joined.md").write_text(joined, encoding="utf-8")
    print(f"{len(sources)} files, {len(joined.encode())} bytes: {work / 'joined.md'}")
    print(f"paths under {work / 'out'} are relative to {root}")


def found(pattern, paths):
    return {match.group(0) for path in paths for match in pattern.finditer(path.read_text(encoding="utf-8"))}


def check(work):
    if not (work / "root.json").exists():
        sys.exit(f"{work} holds no join made by this version; join again in a new folder")
    root = Path(json.loads((work / "root.json").read_text(encoding="utf-8")))
    originals = sorted((work / "original").rglob("*.md"))
    outputs = sorted((work / "out").rglob("*.md"))
    if not originals or not outputs:
        sys.exit("nothing to check: original/ or out/ is empty")
    failed = False
    names = {original.relative_to(work / "original"): original for original in originals}
    for name, original in names.items():
        live = root / name
        if not live.exists() or live.read_bytes() != original.read_bytes():
            print(f"CHANGED SINCE JOIN: {live}")
            failed = True
        if not (work / "out" / name).exists():
            print(f"no output for: {name}")
    lost_anchors = sorted(found(ANCHOR, originals) - found(ANCHOR, outputs))
    if lost_anchors:
        print("LOST ANCHORS:", ", ".join(lost_anchors))
        failed = True
    for pointer in sorted(found(POINTER, originals) - found(POINTER, outputs)):
        print(f"pointer gone: {pointer}")
    placed = [(output, output.relative_to(work / "out")) for output in outputs]
    if not any(name in names for _, name in placed):
        print(f"WRONG FOLDER: no output matches a source; paths under out/ are relative to {root} (expected only if every source merged under a new name)")
        failed = True
    for output, name in placed:
        print(f"{output.stat().st_size:>8}  {root / name}{'' if name in names else '  (new)'}")
    sys.exit(1 if failed else 0)


def split(work, document, plan_path):
    plan = json.loads(plan_path.read_text(encoding="utf-8"))
    text = document.read_text(encoding="utf-8")
    if not isinstance(plan, dict) or not plan:
        sys.exit('plan must be an object such as {"SKILL.md": ["anchor"], "references/a.md": ["anchor"]}')
    outside = [name for name in plan if os.path.isabs(name) or ".." in Path(name).parts]
    if outside:
        sys.exit("plan paths are relative to out/: " + ", ".join(outside))
    if text.startswith("---\n") and "SKILL.md" in plan and next(iter(plan)) != "SKILL.md":
        sys.exit("list SKILL.md first in the plan, since the frontmatter goes to the first file")
    owner = {}
    for name, anchors in plan.items():
        for anchor in anchors:
            if anchor in owner:
                sys.exit(f"plan lists #{anchor} twice")
            owner[anchor] = name

    lines = text.split("\n")
    fenced, fence = [], None
    for line in lines:
        mark = re.match(r"\s*(`{3,}|~{3,})", line)
        inside = fence is not None
        if mark and fence is None:
            fence, inside = mark.group(1), True
        elif mark and mark.group(1).startswith(fence) and line.strip() == mark.group(1):
            fence = None
        fenced.append(inside)

    where, current, blocks = {}, next(iter(plan)), {name: [] for name in plan}
    for line, code in zip(lines, fenced):
        anchors = [] if code else ANCHOR.findall(re.sub(r"`[^`]*`", "", line))
        for anchor in anchors:
            if anchor in where:
                sys.exit(f"#{anchor} is on two lines")
            if line.startswith("#"):
                current = owner.get(anchor, current)
            elif anchor in owner:
                sys.exit(f"#{anchor} is not on a heading, so no file can start there")
            where[anchor] = current
        blocks[current].append((line, code))
    absent = sorted(set(owner) - set(where))
    if absent:
        sys.exit("plan names headings the document lacks: " + ", ".join(absent))
    empty = sorted(name for name, block in blocks.items() if not block)
    if empty:
        sys.exit("nothing would go into: " + ", ".join(empty))

    unknown = set()

    def relink(name, line):
        here = os.path.dirname(name) or "."

        def bare(match):
            anchor = match.group(1)
            if anchor not in where or where[anchor] == name:
                return match.group(0)
            return f"{os.path.relpath(where[anchor], here)}#{anchor}"

        def named(match):
            cited, anchor = match.group(1), match.group(2)
            target = os.path.normpath(os.path.join(here, cited))
            if target not in plan:
                target = os.path.normpath(cited)
            if anchor not in where or target not in plan:
                return match.group(0)
            if where[anchor] == name:
                return f"#{anchor}"
            return f"{os.path.relpath(where[anchor], here)}#{anchor}"

        parts = re.split(r"(`[^`]*`)", line)
        for at, part in enumerate(parts):
            pointer = re.fullmatch(r"`(?:[\w./-]+\.md)?#[A-Za-z0-9_-]+`", part)
            if at % 2 and not pointer:
                continue
            for anchor in re.findall(r"(?:^`|\]\()#([A-Za-z0-9_-]+)", part):
                if anchor not in where:
                    unknown.add((name, anchor))
            part = re.sub(r"([\w./-]+\.md)#([A-Za-z0-9_-]+)", named, part)
            parts[at] = re.sub(r"(?<![\w{./&-])#([A-Za-z0-9_-]+)", bare, part)
        return "".join(parts)

    for name, block in blocks.items():
        target = work / "out" / name
        target.parent.mkdir(parents=True, exist_ok=True)
        body = "\n".join(line if code else relink(name, line) for line, code in block)
        target.write_text(body.rstrip("\n") + "\n", encoding="utf-8")
        print(f"{target.stat().st_size:>8}  {name}")

    for name, anchor in sorted(unknown):
        print(f"no heading for #{anchor}, left as written in {name}")
    for original in sorted((work / "original").rglob("*.md")):
        old = original.relative_to(work / "original").as_posix()
        for anchor in ANCHOR.findall(original.read_text(encoding="utf-8")):
            if anchor in where and where[anchor] != old:
                print(f"moved: {old}#{anchor} -> {where[anchor]}#{anchor}")


def main(argv):
    why = None
    if "--leave-out" in argv:
        at = argv.index("--leave-out")
        why = argv[at + 1] if at + 1 < len(argv) else None
        argv = argv[:at] + argv[at + 2:]
    if len(argv) >= 4 and argv[1] == "join":
        join(Path(argv[2]), [Path(name) for name in argv[3:]], why)
    elif len(argv) == 5 and argv[1] == "split":
        split(Path(argv[2]), Path(argv[3]), Path(argv[4]))
    elif len(argv) == 3 and argv[1] == "check":
        check(Path(argv[2]))
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv)
