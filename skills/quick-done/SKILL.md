---
name: quick-done
description: >
  Cheap docs-only wrap-up for a session judged small: CLAUDE.md capture and one task-doc update, no code review. Use whenever a wrap-up follows a small or one-line session. Phrases: "quick done", "quick wrap", "small", "just a typo". Use done for anything multi-file, about to ship, or that changed a live system.
---

# Quick Done

The cheap sibling of `/done`, for a session the user has already judged small.

Cheapness is what this skill offers, and absorbing a bigger session ends it, so when the session turns out larger than it looked (several unrelated changes, a new user-facing journey, more than one domain), tell the user `/done` fits better.

What the session *did* sizes it better than its diff does. Acting on a live system (production data, money, an irreversible command, infrastructure) with no code changed leaves `git status` near-empty, so the session looks small, while the reasoning behind that act sits in the conversation alone and dies at `/clear`: tell the user `/done` fits better there. A doc set spanning more than one domain counts the same way, since the incident sits in one and its cause in another.

## Step 1: CLAUDE.md capture

Start by finding the repos in play, with `git status --short` in each. The wrap-up then covers the whole session: one that changed no files still produced findings, decisions and open state, and scoping to changed files would document just the parts that left a diff.

Hand the capture to `syafiqkit:update-claude-docs`, which owns that decision, nothing-worth-capturing included, so accept an empty pass as a real outcome.

When that skill spawns an agent, the repo-wide verb ban applies to it (`../_shared/references/agent-prompt-verb-ban.md`), a single dispatch as much as a fan-out, because each agent is exposed on its own.

## Step 2: Task doc

Once Step 1 has finished (the two doc skills are sequential), hand the task doc to `syafiqkit:task-summary` bare, since an explicit path skips its multi-domain scan and misses related docs.

Each domain it wrote to should then pass `python3 -I ${CLAUDE_SKILL_DIR}/../task-summary/scripts/doc_contract.py tasks/<domain>`, which checks Quick Start size, both anchors, the `not here:` line, the 40 KB budget and one index row per folder (a folder created, renamed or removed this session included). An error or warning in a doc this session wrote is yours to clear before the Output, by its kind:

- Anchors, `not here:`, links and index rows go through `task-summary`.
- A size one (Quick Start or 40 KB) needs `condense-task-doc`, which sits outside quick-done, so either tell the user `/done` fits better or run that skill on the one doc.
- A "no CLAUDE.md index" warning on a domain this session wrote into is your debt too, paid by building the index from `task-summary`'s recipe.

An error or warning in a doc nobody touched this session goes in the Output as legacy. A task doc named by the project's `.claude/syafiqkit.json` `taskDocs` (one file outside `tasks/`) has no checker, so `wc -lc` is how you see its size (📖 `../_shared/references/task-doc-setting.md`).

**Copies of a changed fact can sit in files nobody edited, and the derived-docs check is what finds them**, so run it whatever files this session edited ("my edits touch no PRD" included), unless `task-summary` just ran it: `python3 -I ${CLAUDE_SKILL_DIR}/../task-summary/scripts/derived_docs.py "<repo folder>" "<old value>" "<feature name>"`. With nothing moved, it takes no terms. In the same step, compare the lines `doc_contract.py` lists as "not built or undecided" with the task doc.

## Step 3: Plugin gate (only if it fires)

Three questions, of which the third alone has a command.

**Did a skill mislead you this session?** (it sent you somewhere wrong, you corrected a step mid-run, you worked around an instruction, or a trigger stayed silent when it should have fired). Recall is what can answer this, so settle it explicitly before any command: `git status` shows files, and a misfire leaves the plugin tree clean, so the ownership check reads "nothing to do" on exactly the sessions worth capturing. On a yes, hand it to `syafiqkit:update-plugin` whatever that check finds, saying which skill and what it cost.

**Did the session build something another project would rebuild?** (a generic script, a procedure found by trial and error, an API call hand-rolled with a token). On a yes, recommend a new skill, a skill update, or a new or extended plugin MCP server where the reusable part is access to an outside system, and leave building it until the user decides.

**Did this session hand-edit a plugin file?** The ownership check below answers that.

Fixing the problem well empties the evidence: a worked-around skill leaves no artifact, and a graceful recovery feels least like a defect. So judge by the correction you made rather than by the state you finished in.

Shipping someone else's edit under your version bump is the failure this gate prevents, and the checkout is shared and may carry another session's concurrent work, so a dirty file counts as another session's until the diff shows it is yours.

**Check ownership**, to end up knowing which plugin files this session hand-edited:
1. Gather candidates from `git status --short` and `git log --oneline --since="<session start>"` (whole tree, `tools/` and `hooks/` included, committed work too), with the plugin checkout as CWD, since `git -C <path>` walks up to an enclosing repo and answers about the wrong tree. An empty list means no plugin file was edited, which closes the ownership question and leaves the other two open. With the misfire answer also no, write the row as "none" and name the invocations and corrections you checked, so a skipped check can't read as clean.

2. Confirm each candidate as yours:
   - **Mtime check:** a file last modified before your session start wasn't edited this session and drops out. A later mtime proves nothing about who wrote it; the diff check decides.
   - **Diff check on unknowns:** for anything you don't remember editing, read `git diff HEAD -- <file>`, since a bare `git diff` misses the staged plane (`📖 ../_shared/references/diff-ownership.md`). An unrecognised file may be a peer's, so ask before treating it as yours. `ListAgents` can confirm a peer session is live (`📖 ../_shared/references/cross-session-messaging.md`), while the diff read is the evidence that lasts.

Files that survive both checks were hand-edited this session, so hand them to `syafiqkit:update-plugin`, which owns everything downstream.

## Exit gate

Each Output row claims a step ran, so back both doc steps with `git diff HEAD --stat -- <path>`, since an invoked skill may have changed nothing. A diff you did not write backs nothing for your step, because a peer may already have run these skills against these findings: reading it confirms the content is right, and leaves open whether your step ran (📖 `../_shared/references/verifying-a-write-landed.md` for that trap and the empty-diff ones). The two empty diffs differ. From `update-claude-docs` it is a result to report, as that skill writes nothing when no reusable pattern surfaced. From `task-summary` it means the step still needs running, unless nothing moved and its check ran with no terms. A row you can't substantiate is a step to go run. With no `DERIVED DOCS:` line since the last rule, status or feature change, the check has yet to run, even where `task-summary` had no doc to change, so do that step of `task-summary` (§ After Writing) now.

New work arriving mid-wrap-up is the likeliest way owed steps get lost, because its own endpoint reads as the turn's conclusion. After an interruption, pick up where you left off and re-read this file, since recall is where owed steps drop out (📖 `../_shared/references/one-turn-chain.md`).

A landed diff proves bytes moved and leaves open whether the right facts did: a doc step can write the technical findings and none of the open state. So before the Output, ask what a reader needs that exists in this conversation alone: unresolved, waiting on someone, or deliberately parked. Anything like that missing from the docs means `task-summary` has more to do, and `/clear` makes the loss permanent.

## Output

```
## Quick Done Summary

| Step | Result |
|------|--------|
| CLAUDE.md | [file path → what was captured, or "nothing reusable surfaced"] |
| Task doc | [doc path → one-line summary; the `DERIVED DOCS:` line `task-summary`'s `derived_docs.py` printed, the terms, and what was fixed] |
| Plugin | [skill files patched + version bump, or "none" + what was checked; never omitted] |

Skipped by design: code review, simplify, product review, cleanup scan. The code was not read for defects.

## Decisions

1️⃣ [what's true now]
   [the question]

(only when something open surfaced, and last: one to four go through one AskUserQuestion call instead of this block; shape and thresholds in `../_shared/references/decision-first-output.md`)
```

When `task-summary` surfaces its own Decisions output (a stub worth creating, a doc stale enough to act on), that appears in its own report, in place of the Decisions section above.

With work parked and the session ending, offer a continuation prompt via `syafiqkit:continue-session` as one line, after the Summary and before the open questions, for the user to take up or skip. What was deferred and whether the session visibly compacted are your signals, since context left isn't observable from inside.

## What this deliberately doesn't do

Both steps here are doc writes, which leaves code review, the simplifier and product reviewer, the temp-artifact cleanup scan, the automated skill-health scan and mode selection to `/done`. The code wrapped here is unreviewed and `/ship` would send it live, so give it `/done`, or your own review, first. Take a new user-facing flow, or any doubt the feature is complete end-to-end, to `/done`'s product lens and simplification pass; `/done` also surfaces a misfired skill, and a session varied enough to need mode selection is a session for `/done`.
