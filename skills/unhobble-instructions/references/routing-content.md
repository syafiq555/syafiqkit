# Routing Content Out of a File

Read when deciding where content leaving a file goes. `SKILL.md` § Routing and § Rewriting carry the principle and traps.

## A file with no destination changes the bar

How the file reaches its reader decides which moves are open, so settle that first. Without a working directory (a hook payload, a prompt assembled at runtime, a manifest concatenated by CI), a `📖` line resolves nowhere and a lazy-load skill is unreachable, so the only moves are keep or delete, and the bar on cutting rises because anything cut is destroyed.

## The four residency questions

Taken in order, they settle where a piece of content lives. One that passes all four stays resident; there is no fifth option where content is neither kept nor given a home.

1. **Is it derivable?** What `ls`, `grep`, the manifest or `--help` would reconstruct is cut outright rather than moved, since a companion full of things `ls` would have answered is a file nobody opens twice. The test is being able to name that command: "a competent reader would know this" is not one, and it is the phrase under which a harness quirk (`git checkout HEAD --` because the harness auto-stages) or a version constraint loses its only home.

2. **Is it safety-critical?** Then it stays resident.

3. **Does it need to arrive before action, or only during failure?** A routine-choice rule (which tool, what to check before acting) stays resident: behind a pointer it fires only after someone violates it. A consultation rule, implementation detail or symptom-indexed gotcha reaches someone already holding a failure, so a pointer costs nothing.

4. **Is it a reference table or lookup?** A catalog usually moves into a reference file or a lazy-load skill, even after its prose is sharpened.

Content that is task-specific rather than general belongs in the skill that performs that task.

A file that is *already* a lookup table has two levels to judge, and "rows stay rows" settles only the first. The second is the shape a reader meets: related rows under a jumpable heading, one frame per kind of content (a NEVER/ALWAYS header over symptom rows trains a reader to see rules), and rows sharing a cause merged. "It should stay tabular" after three row edits answers the first level only. A new column asks every row for a value, and where the source recorded no cause the honest cell is `—`, since a mechanism guessed from what usually causes the symptom reads as recorded (a measured pass filled such a column with six wrong causes in the rows' own register).

## Multiple tiers in one file is the split signal

A SKILL.md holding both resident rules and lazy-loaded material has two audiences competing for one brevity budget, so split rather than keep trimming.

**The shape to reach for is a symptom index over per-category files.** One row per symptom stays resident, pointing at an anchor, and every mechanism and fix body moves behind the anchors, so the resident half never re-accumulates them.

Measured on a real corpus: a 74.7 KB `CLAUDE.md` left 17 KB resident, and a 184 KB companion became a 31 KB hub over six files with no anchor lost.

The clusters follow the symptom a reader searches on rather than the headings the file already has. Inheriting those headings is the default outcome, not a lapse, and passes every check (destination exists, pointers resolve, resident file shrank), but a reader holds a symptom ("the flag reads as never-set", "my rows silently disappeared") and a category index asks them to already know its category.

A symptom table atop the single large file is the near-miss that reads as the fix: every body is still in one file. The index earns its name only when bodies live in separate topic-scoped files it routes between (itself a small file the parent points at), per `../../condense-claude-md/references/structural-splits.md` §"The pointer is the whole ballgame". Judge by whether one file now answers one symptom, not by whether an index exists.

📖 `../../condense-claude-md/references/structural-splits.md` — the clustering method, the per-category index requirement, the maintenance rule, and the rows that have no symptom and therefore cannot be evicted at any frequency.
