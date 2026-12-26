# Step 4: Task Docs

For Step 4: invoking `task-summary`, then measuring and judging what it wrote.

## Invoking task-summary

`task-summary` has a rule that only patterns which apply broadly go in CLAUDE.md, and it relies on Step 3 deciding first.

**A builder's doc edits do not count.** A builder or other agent editing task docs updates the files its brief named and leaves the hub's Quick Start and the project's derived views (every `ARCHITECTURE*.md` and `PRD.md`, and the rules inside `.claude/agents/*.md`) as they were. So unless `task-summary` itself already ran this session, the invoke stays bare: args claiming the agents' doc work is complete would be wrong while the hub and derived views are stale.

(19/11/2026: args saying "beyond what the builders already wrote" left a hub Quick Start listing two built features as not built, and `ARCHITECTURE.md` describing a superseded refund rule, until a bare re-run found both.)

## Measuring the doc set

**The measure covers the set: every file beside the index**, since an index of ~110 lines can front a `decisions/` file that is dense on its own. `find` over the doc directory catches them where a `decisions/*.md` glob fails: an unsplit doc has no such dir, and under zsh an unmatched glob aborts before `cat` runs. A count matched against the files you know are there shows the walk was complete.

The figures that answer the question are **per file, then total**, before and after: a correct split drops the index hard while its siblings grow, and only *which file grew* separates that from deletion. Lines and bytes are both needed, because a MADR restructure grows lines while shrinking bytes: `condense-task-doc` budgets lines, and bytes show whether prose was removed.

## Over budget

The threshold and the cut/keep rules live in `condense-task-doc`, their one home, since a number copied here would drift.

**"Over budget" means the index (`current.md`) is over `condense-task-doc`'s line or byte target, or one file is dense. A set total above that number is not an overage, and a source-capture file (the only copy of client PDFs, chats or meeting notes) is not dense for size; `condense-task-doc` owns that exemption.**

**Over budget has two outcomes**: `condense-task-doc` runs in the same turn, or the Output states that it was skipped and why. Reporting the overage alone is not an outcome.

**An overage predating this session, or a condense rewriting earlier work, is no reason to defer to the user**, because `condense-task-doc`'s guard reads the working tree and committed history is a baseline. Its accounting step says where the bytes went, which does not prove nothing was lost, so after the run the number is re-derived: your own `wc -c` on any file the report says grew to receive what left. A set whose members all shrank had no destination.
