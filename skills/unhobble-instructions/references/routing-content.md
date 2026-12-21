# Routing Content Out of a File

Read when something should leave a file and you're deciding where it goes. `SKILL.md` carries the principle and traps; this file carries the four residency questions and the full test.

## The four residency questions

They run in sequence.

1. **Is it derivable?** What `ls`, `grep`, the manifest or `--help` would reconstruct is cut outright. The test is being able to name that command: "a competent reader would know this" is not one, and it is the phrase under which a harness quirk (`git checkout HEAD --` because the harness auto-stages) or a version constraint loses its only home.

2. **Is it safety-critical?** A prohibition like "never edit generated files" or "never push to main" stays resident however seldom it applies, because it has to reach even a session that follows no pointer. Its cost is fixed; its value is irreplaceable.

3. **Does it need to arrive before action, or only during failure?** A routine-choice rule (which tool, what to check before acting) stays resident: behind a pointer it fires only after someone violates it. A consultation rule, implementation detail or symptom-indexed gotcha is read by someone already holding a failure, so a pointer costs nothing.

4. **Is it a reference table or lookup?** A catalog (error strings, commands, config paths) usually moves behind a pointer or into a lazy-load skill, even after its prose is sharpened.

A file that is *already* a lookup table has two levels to judge, and "rows stay rows" settles only the first. The second is the shape a reader meets: related rows under a jumpable heading, one frame per kind of content (a NEVER/ALWAYS header over symptom rows trains a reader to see rules), and rows sharing a cause merged. "It should stay tabular" after three row edits answers the first level only. A new column asks every row for a value, and where the source recorded no cause the honest cell is `—`, since a mechanism guessed from what usually causes the symptom reads as recorded (a measured pass filled such a column with six wrong causes in the rows' own register).

## Pick the destination by why it failed

Content that failed on **derivability** gets deleted rather than moved — a companion full of things `ls` would have answered is a file nobody opens twice. Content that failed on **timing** (read only once someone holds a failure) goes behind a pointer. Content that failed because it's a **catalog** — error strings, commands, config paths — becomes a reference file or a lazy-load skill. Content that is **task-specific** rather than general belongs in the skill that performs that task.

Passing all four means it stays resident. There is no fifth option where content is neither kept nor given a home.

## A file with no destination changes the bar

Some files reach their reader without a working directory: a hook payload, a prompt assembled at runtime, a manifest concatenated by CI. A `📖` line in one of those resolves nowhere and a lazy-load skill is unreachable, so the only moves are keep or delete — and that raises the bar on cutting, because content that would normally be relocated is now being destroyed. How a file reaches its reader therefore decides which routing tests mean anything, and is the first thing to establish.

## Multiple tiers in one file is the split signal

A SKILL.md holding both resident rules and lazy-loaded material has two audiences competing for the same brevity budget — one reading every session, one arriving on demand. That is the point to split rather than to keep trimming.

**The shape to reach for is a symptom index over per-category files.** One row per symptom stays resident, each pointing at an anchor; every mechanism and fix body moves behind those anchors. The reader matches their own symptom, follows one anchor, opens one small file — so the resident half stays a routing surface and never re-accumulates the bodies.

Measured on a real corpus: a 74.7 KB `CLAUDE.md` left 17 KB resident, and a 184 KB companion became a 31 KB hub over six files with no anchor lost.

The clusters follow the symptom a reader searches on rather than the headings the file already has — a split that follows existing headings rebuilds the same wall one file over.

Inheriting the source's structure is the default outcome, not a lapse: the content arrives grouped that way, and regrouping reads as a second job. It passes every check (the destination exists, pointers resolve, the resident file shrank), so nothing in the result exposes it. The cost falls on the reader, who arrives holding a symptom ("the flag reads as never-set", "my rows silently disappeared") and not a category name. A category index asks them to already know their symptom's category, which is the knowledge they came for: the difference between a lookup and a hunt.

A symptom table atop the single large file is the near-miss that reads as the fix. It answers "how does a reader find their row" and leaves every body in one file. The index earns its name only when bodies live in separate topic-scoped files it routes between (itself a small file the parent points at), per `../../condense-claude-md/references/structural-splits.md` §"The pointer is the whole ballgame". Judge by whether one file now answers one symptom, not by whether an index exists.

📖 `../../condense-claude-md/references/structural-splits.md` — the clustering method, the per-category index requirement, the maintenance rule, and the rows that have no symptom and therefore cannot be evicted at any frequency.
