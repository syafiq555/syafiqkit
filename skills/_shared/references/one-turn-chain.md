# Running a multi-step chain in one turn

For any skill whose workflow is a fixed sequence of steps, some of which invoke a sub-skill (`/done`, `/ship`).

## The rule

Ending the turn with steps outstanding is a pause, even when you announce it and ask nothing. Honest partial progress ("Step 3 done, ready for Step 4") is neither a confirmation request nor a false claim, so it evades every guard framed around those — it reads as transparency while leaving the run half-finished. Naming a remaining step is not performing it.

## Where it actually fires: the sub-skill return boundary

The stop is not random. It lands where a nested `Skill(...)` call returns, because a sub-skill ends by writing its own terminal summary — a heading, a validation table, a results block. That artifact is shaped exactly like the end of a turn, so completing the *sub-skill* reads as completing the *work*.

Two consequences for anyone writing or following such a chain:

- **A restatement in the preamble does not reach the boundary.** A parent workflow needs the cue *at* each step that hands off to a sub-skill, in that step's own text, not only at the top of the file.
- **A sub-skill invoked as a step of a parent workflow closes without a sign-off.** Its closing summary is for a standalone invocation, because inside a chain it is the thing that manufactures the stopping point.

## The same trap at the artifact-write boundary

A written plan file, report or summary also *looks* like the turn's deliverable, so the step that ACTS on it — submitting it for approval, routing it to its owner, invoking the next skill — reads as optional follow-up. An artifact nobody was asked to approve, or a finding nobody routed, has changed nothing: do that step in the same turn instead of describing the file.

## Naming the next step is the stop

Announcing "next is Step N" reads as orientation rather than a pause, so a correctly-placed boundary warning can be followed and still not fire. So let writing the next step's name be the trigger to call it, in that same message — a sentence naming the next step with no tool call after it is where the chain stops.

## When the turn ends without you choosing to

A chain can also be severed involuntarily, which the guards above, assuming the turn is still running, do not reach. Two things sever it: a context compaction between steps, and **new work arriving from the user mid-chain** — a bug report, a screenshot, a "this is still broken". The second is more frequent and better disguised, because answering it is right; the chain is abandoned silently, its steps recalled afterwards rather than re-read.

⚠️ **The tell is that the interrupting work is itself completable.** Its own endpoint (tests green, a screenshot confirming it) gets written up as the turn's conclusion. So finish the interrupting work, then ask what was running when it arrived, and resume at the step you left from a fresh read of the skill body, not memory of it — the fix displaced it, and several steps' worth of file edits sit between you and the last time you read it. A wrap-up interrupted three times is still owed its Output block.

After a compaction, prose about an unfinished step reads as settled context: a summary can name the remaining step and still be walked straight past, especially when the resumed turn holds a sub-skill's terminal summary and is told not to recap.

So on re-entry, answer which steps ran from evidence: each step writes something (a file, a doc, a commit), and whether it changed on disk is checkable. `/done` states the standard as its Output-table rule: a row is fillable only if the artifact it claims actually changed. A summary saying a step completed is the account under review, never the evidence for it.

## What "done" means for the chain

The parent workflow's final Output block is the only sign-off. Until it is written, every sub-skill return is a mid-point — including the last one before it.
