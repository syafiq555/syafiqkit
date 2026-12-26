# Resolving Path — Multi-Domain Scan

For input that is empty or a task description.

## Sources for Domains

**Code domains:** file paths from `git status --short` give them. Committed work leaves that empty, so `git diff --name-only <base>..HEAD`, with `<base>` the session's starting HEAD, covers it; a non-git project takes an mtime listing off session start (see `../../_shared/references/verifying-a-write-landed.md`). The scan stops at this repo's `tasks/` tree, so a session that touched a second repo re-runs it from that root and updates its `tasks/**/current.md` in the same pass.

**Decision domains:** a session whose product is a decision rather than a code change still needs routing, and the question is what it knows that exists in the conversation alone. A scope call carries its reason with it (defer, decline, block-on-X), since the item is unactionable next session without why. Work parked pending someone else's answer is the most often lost and most expensive to lose: it looks finished from inside the session and abandoned from outside.

## Domain Table

**Map existing docs** by content, since folder names mislead (`src/modules/qc-review/` does not match `setup/upload-redesign/`). Candidate-gathering suits the `Explore` agent (`Glob tasks/**/*.md` plus any `taskDocs` patterns from the project's `.claude/syafiqkit.json`, then `Grep` for the concept's vocabulary and synonyms), while the mapping judgment stays inline. Its completion notification is the thing to wait for, since re-globbing the same tree meanwhile repeats its work (`../../_shared/references/explore-delegation.md`). A `Merged into`/`Supersedes` redirect leads to the live doc, which is how a duplicate gets avoided.

The table holds all domains before the first write:

```
| Domain/Feature | Source | Task Doc | Action |
|---|----------|--------|--------|
| webhook phone fix | code changes | tasks/notifications/webhook/current.md | Update |
| freemium tab | WhatsApp msg | tasks/student/freemium/current.md | Create |
```

Then each task doc is created or updated, and every issue mentioned gets one, even as a 📋 Planning stub. A session that reverse-mapped a whole module for lack of a task doc has already done the work of writing it, so the doc is created now; a note saying "no task doc exists for X" guarantees the next session repeats the same study.
