# Task Doc Measurement and Condense Logic

After invoking `task-summary`, measure the doc set before leaving the step.

## Three Core Rules

1. **Measure the set, with every file beside the index.** Use `find` instead of a `decisions/*.md` glob: an unsplit doc has no such dir, and under zsh an unmatched glob aborts before `cat` runs, so the reading describes the directory layout rather than the docs. Once a doc splits, `decisions/*.md` routinely outweighs the index several times; an index reading ~110 lines can front a `decisions/` file that is dense on its own.

2. **"Over budget" means the index (`current.md`) is over `condense-task-doc`'s line or byte target, or one file is dense. A set total above that number is not an overage, and a source-capture file (the only copy of client PDFs, chats or meeting notes) is not dense for size; `condense-task-doc` owns that exemption.** **Over budget has two outcomes only.** Run `condense-task-doc` in the same turn, or state in the Output that it was skipped and why. Reporting the overage alone is not an outcome.

3. **Expect the pull to defer, and recognize it rather than trusting it.** An overage predating this session, or a condense rewriting earlier work, feels like a reason to defer to the user; the run goes ahead in both cases. `condense-task-doc`'s guard reads the working tree, so committed history is a baseline, and its accounting step must say where the bytes went. That rules out a set shrinking with no file grown to receive the content, though it does not prove nothing was lost. So dispatch it, then re-derive the number: where the report names a file that grew to receive what left, `wc -c` that file yourself. A set whose members all shrank had no destination, and that claim costs nothing to write whether or not it is true.

## Taking the measurement

Measure **per file, then total**: a correct split drops the index hard while its `decisions/*.md` siblings grow, and only *which file grew* separates that from deletion; a fused total shows neither. Take a per-file listing of the whole set with its total, before and after, compared line by line.

Count lines and bytes together, because they disagree in a way that is itself the signal: a MADR restructure grows lines while shrinking bytes, so lines alone would report it as growth. Lines are what `condense-task-doc` budgets against; bytes are what tells you whether prose was actually removed.

Cover the set the way the directory is actually shaped. Walk the doc directory for markdown files with `find` (rule 1) instead of guessing its structure, and satisfy yourself the count found roughly the number of files you know are there.

The threshold and the cut/keep rules live in `condense-task-doc`; read them there rather than carrying a number in this file, where it would drift.
