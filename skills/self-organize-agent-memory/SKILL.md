---
name: self-organize-agent-memory
description: >
  Have a project agent move a bloated table or standing-facts block out of its own .md file into
  .claude/agent-memory/<agent>/. Triggers: "code-reviewer's false-positives list is bloated", "move
  some of it to memory". Not for a plain condense of a file.
disable-model-invocation: true
---

# Self-Organize Agent Memory

The mechanic: dispatch the agent **onto itself**, not a different reviewer agent auditing it from outside. Whichever agent owns the bloated file deciding what belongs in its own memory produces a result in that agent's own established voice and judgment; a different agent making the same call is grading someone else's homework by a rubric it invented. This applies identically no matter which agent has the problem — the file just happens to be `code-simplifier.md` in one project, `code-reviewer.md` in another.

## When this applies

A project agent's `.md` file has a block of content that is dense, standing, and self-contained — `code-simplifier`'s "these patterns look like bugs but aren't" table, `code-reviewer`'s "known false positives, don't re-flag these" table, a list of prior extraction verdicts, anything the agent would otherwise re-derive from scratch each session if it weren't written down. It's grown to the point where scrolling past it to reach the procedural steps (Bootstrap, Process, Rules) costs more than it should. That's the trigger, not a line-count threshold: a table earning its length with real distinct facts isn't the problem this skill exists for.

**Bootstrap/Process/Rules stay inline, even if they'd technically fit in memory.** Agent-memory is Glob'd on demand, not loaded automatically, so a step the agent needs every invocation, in a fixed order, would become something it might forget to look up. Only the standing-fact kind moves: true whatever task the agent is doing this run, not something that governs *how* the agent runs.

Check first whether the agent already has an `agent-memory/<agent-name>/` directory (`Glob .claude/agent-memory/<agent>/*.md`). If it does, this continues an established pattern. If not, decide alongside the agent whether creating one is right, or whether the content is too small or one-off for a whole new persistent directory (a handful of rows might just stay inline).

## Running it

**The move rewrites the agent file and `MEMORY.md`, and a live peer's uncommitted lines there can be lost for good, so check both before dispatching** (unenforced; 📖 `../_shared/references/diff-ownership.md`): the dispatched agent cannot see other sessions. A dirty file alone is the baseline; lines a live session wrote mean waiting, and telling the user which file.

Dispatch the agent on itself with something like: *"Read your own definition file. Some of the content in it is a standing reference table rather than a procedural instruction. Decide for yourself what belongs inline (things you need every invocation, in the order you need them) versus what belongs in your own agent-memory (dense standing facts you'd Glob on demand) — your Bootstrap/Process/Rules steps never move, only the standing-fact content. If you decide to move something, first read your existing `agent-memory/<you>/MEMORY.md` (if one exists) and follow whatever shape it already uses — some agents index as a flat list of pointers, others group by domain with headers and inline facts alongside pointers; match your own established shape rather than picking a new one. Write the moved content into memory files in whatever format actually serves the content, and add an index row for each new file to MEMORY.md in the same pass. Come back with what you moved and why."*

Leave the migration steps and output format to the agent: it read this content session after session and is better placed to judge its own shape than an outside audit applying a template. Where the format question is genuinely open (self-contained entries vs. a shared-principle-plus-instances structure, one memory file vs. several split by some real axis), that's the agent's call to make and explain.

## Verify, don't trust the summary

First confirm the dispatched agent actually wrote to disk — 📖 `../_shared/references/verifying-a-write-landed.md`'s mirror-direction note: a subagent's closing report can describe specific, plausible moves against a target whose bytes never changed, and every check below passes trivially on an unedited file.

Then confirm nothing was silently dropped: pull every distinctive identifier from the original content (a class name, a bug number, a decision ID, an exact error code) and grep the new memory files for each. A rewrite that generalizes a specific fact into vaguer prose — "an unhandled error" instead of "a raw 1062 MySQL duplicate-key error" — reads as a clean summary and is a real loss; a re-read that just confirms the prose sounds plausible misses it.

Then confirm the agent's own file still makes sense alone: the pointer to the new memory file(s) is clear, nothing inline and load-bearing (a tool grant reason, a Bootstrap ordering) went out with the table, and any other file naming an entry count or the old inline content was updated.

Last, confirm `MEMORY.md` gained a row for each new file: one with no index entry is invisible to a future session's `Glob`-then-`MEMORY.md` bootstrap read, the same fact-loss one level up.

## After

A later `refresh-instructions` run on the agent folds these notes back into its file, so run this again afterwards if the file is bloated once more.

`update-plugin` picks up if a later session finds the self-organized memory format didn't serve the agent well, or the split axis it chose turns out wrong.
