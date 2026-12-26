# Retracting a Rule

Read when a patch WITHDRAWS a practice (a step, a command or a rule is removed): unlike an addition, its reach is not bounded by where you edit.

## Why the scope is wider than the files you edit

Every site that prescribed the retracted practice keeps instructing it, and reads as correct because it *was* correct until now: no contradiction, broken pointer or failing check flags it.

Then the CHANGELOG entry names the files the fix touched, and a later session reads that list as the files that *needed* touching. The entry certifies a scope the pass never established.

Measured 2026-09-03: release 1.225.0 removed the token-diff verification step and patched its four named files. Two more still prescribed it, one as a numbered step in a shared verification checklist, and both sat on the delegated-rewrite path the removal was written about. A reviewing agent sweeping the four named files reported nothing else prescribed it, which was true of the four and false of the corpus.

## What to do instead

The retraction is finished when no file still prescribes the practice, so grep the corpus for the **practice in its own vocabulary**: what the step told people to *do*, in place of the files the entry lists. A retracted step is usually worded several ways, so search the action rather than the label: the command it said to run, the artifact it said to produce, the check it said to perform.

Treat a surviving prescription as in scope even where it predates the retraction. Age is not evidence that a site is exempt; it usually means the site is where the practice originally came from.

When the entry is written, describe what the corpus now says rather than which files changed. "No skill now prescribes X" is a claim a later session can check. "Removed from A, B, C and D" is a list that silently goes stale the moment a fifth file is found.
