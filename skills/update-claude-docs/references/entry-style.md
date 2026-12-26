# Entry Style Rules

## Before writing

The points below build on the three judgment-shaped rules in 📖 `../../_shared/references/writing-style.md` (capture filter, prose-vs-value, mechanism-not-trip-wire), so absorb those first.

- **Rows ≤2 sentences**: the constraint and the single reason it exists, with ≤1 parenthetical per sentence, since a row is scanned.
- **The constraint without its history**: how the mistake happened, or how often, belongs in git history, so the entry carries what holds now.
- **One concrete example max**: one symptom string or code snippet is enough, since more instances of the same failure add length without clarity.
- **Corrections need verification**: an entry asserting a doc, an agent, or a prior session got something wrong lands in a team-visible file, where every later reader takes it as settled. So where a single command settles the claim, run it before writing; where none does, write the observation and leave the verdict open.
- **A prohibition travels with its alternative**: "don't X" alone leaves the reader to guess what to do, so it comes with "do Y instead".

## New signals → Add entry

An answer of "it depends, reason about it" reads best as that reasoning in prose: 2-4 sentences stating the mechanism so the reader recognises their own situation. An answer that is a specific string the reader could not otherwise produce (an IP, an id, a credential key, an invocation meeting the non-guessable bar) takes a table row, where the exact characters can be copied. A signal mixing both (judgement plus one value) gets prose ending in a `📖 <companion> {#anchor}` pointer, with the value at that anchor (see `../../condense-claude-md/references/prose-vs-value-split.md`).

### Shape by signal type

A first capture reads as plain statement-of-fact prose, free of trigger phrases and prescribed sequences. At every refinement stage the entry opens on the bolded claim itself where a `⚠️` might have gone, since the mechanism-plus-Tell shape carries the weight the emoji would have decorated. The imperative shape (`**Never X**`) marks a repeat violation, not a first discovery, so it waits for the "Violations → Escalate" path (`violations-refinement.md`). A `**Never X**` entry that needs a carve-out is the symptom of that shape coming back where prose was cleaner.

- **Gotchas / Guidance**: the test above decides.
- **Behavioral corrections**: the same test decides. A correction of the form "you reached for the wrong thing, here's why" is reasoning and belongs in prose. `❌ NEVER | ✅ ALWAYS` earns its place when the correction is a bare swap with no reasoning worth stating (this command, not that one). In both shapes, the specific past action is the thing to compare against, more than a general principle.
- **Patterns**: prose + code, for reusable ones.

A `❌/✅` table that has grown to **one row** is the shape to re-read, whichever way it got there. Either the reasoning arrived later with nowhere to go, or the siblings were merged away; both read as house style, so nobody re-opens them. If the row reads better as one sentence, it was prose that got tabulated.

### Naming a command

**Naming the routine command is the failure mode the table-row shape invites.** A rule saying what to *establish* holds on every machine; pinned to one invocation it holds on yours and misleads everywhere else (a flag that means something different on another platform, a shell that parses the line differently, a search keyed to wording that has since changed). Each returns a clean-looking result that stops the reader looking further, which is worse than no answer; listing the variants multiplies the defect.

A reader can work out a missing command but cannot recover from a confident wrong one. So name the thing to find out ("read the file's modification time", "ask the VCS whether it would ignore this path"), since whoever is standing in the environment can pick the right invocation. The exception is a non-guessable invocation, which `derivability-examples.md` keeps.
