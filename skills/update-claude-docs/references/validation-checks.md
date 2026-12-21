# Validation Checks

After writing each entry (in Step 3):

1. Re-grep the keyword to confirm the write landed: the only proof when the target is `CLAUDE.local.md` or a companion, both gitignored. ⚠️ This is a landed-check, not the duplicate-check: the real search against duplication belongs before the write, in Step 3 (Write), since its outcome decides what you write. Skipped it? Run it now and be willing to shrink or delete what you just wrote; a late duplicate is still cheaper than one that ships.

2. Ask: "Would removing this let Claude repeat the mistake?" If no, delete. Then ask the same of the section: if a reader absorbed the whole section, what would they default to? A row passing on its own can still be the twentieth mechanical row beside one line of judgment, training the opposite of what it says.

3. Scan for narrative markers ("happened", "repeatedly", "caught", "twice") — rewrite to state the constraint and drop its history.

4. Check "Fix" columns — must name a specific, verifiable action (file, method, config, exact guard), in place of vague wording ("investigate", "handle better").

5. If the file is now over budget, flag it (Step 4's pruner handles the shrink). Default: 350 lines; check `../../_shared/references/declared-budget.md` if the file states its own figure.

6. Re-read the entry against the "New signals → Add entry" shape rule: does prose violate its intended form? An entry landing as `**Never X**` instead of reasoning prose may pass the checks above and still be the wrong shape.

7. If the entry names a command, does it clear the non-guessable bar, or is it a routine act you happened to perform this way? Rewrite the second kind to the thing to establish. Run this last: a session writes the command it just ran without noticing, and the entry reads concrete until someone runs it on another platform.
