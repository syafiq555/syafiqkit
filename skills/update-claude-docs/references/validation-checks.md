# Validation Checks

After writing each entry (Step 5, Validate):

1. Re-grep the keyword, since that confirms the write landed and is the only proof when the target is `CLAUDE.local.md` or a companion, both gitignored. ⚠️ This is a landed-check, not the duplicate-check: that search belongs before the write, in Step 3 (Write), since its outcome decides what you write. Skipped it? Running it now still pays, even if it shrinks or deletes what you just wrote, since a late duplicate is cheaper than one that ships.

2. An entry earns its place when removing it would let Claude repeat the mistake; delete one that fails that test. The section gets a matching question: if a reader absorbed the whole of it, what would they default to? A row passing on its own can still be the twentieth mechanical row beside one line of judgment, training the opposite of what it says.

3. Narrative markers ("happened", "repeatedly", "caught", "twice") show history riding along. Rewrite to the constraint alone, since git history already holds the story.

4. A "Fix" column does its job when it names a specific, verifiable action (file, method, config, exact guard); vague wording ("investigate", "handle better") gives the next reader nothing to verify.

5. If the file is now over budget, flag it, so that Step 4's pruner handles the shrink. Default: 350 lines; check `../../_shared/references/declared-budget.md` if the file states its own figure.

6. Re-read the entry against the "New signals → Add entry" shape rule (`entry-style.md`): does prose violate its intended form? An entry landing as `**Never X**` instead of reasoning prose may pass the checks above and still be the wrong shape.

7. If the entry names a command, does it clear the non-guessable bar, or is it a routine act you happened to perform this way? Rewrite the second kind to the thing to establish, which holds on more machines. This check goes last, because a session writes the command it just ran without noticing, and the entry reads concrete until someone runs it on another platform.
