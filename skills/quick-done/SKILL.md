---
name: quick-done
description: >
  Cheap docs-only wrap-up for a session judged small: CLAUDE.md capture and one task-doc update, no code review. Use whenever a wrap-up follows a small or one-line session. Phrases: "quick done", "quick wrap", "small", "just a typo". Use done for anything multi-file, about to ship, or that changed a live system.
---

# Quick Done

The cheap sibling of `/done`, for a session the user has already judged small.

If the session turns out bigger than it looked (several unrelated changes, a new user-facing journey, more than one domain), say `/done` fits better, since absorbing the extra scope here stops this skill being the cheap option.

Every signal in that sentence sizes a session by its diff, which inverts on the session that changed no code and instead acted on a live system: mutated production data, moved money, an irreversible command, altered infrastructure. `git status` is near-empty, so each escape clause reads as satisfied and the session looks smaller than a typo fix, yet what it produced is the reasoning behind an irreversible act, which exists only in the conversation and disappears at `/clear`. Re-make the size judgement against what the session *did*, since what it wrote misleads here. A doc set spanning more than one domain counts the same way: the incident sits in one, its cause usually in another. If the session has that shape, `/done` fits better.

## Step 1: CLAUDE.md capture

Run `git status --short` in every repo in play first. It shows which repos are in play; the wrap-up covers the whole session, since both doc steps are scoped to it and a session that changed no files still produced findings, decisions and open state. Taking the changed-file list as the scope documents only the parts that left a diff.

Invoke `syafiqkit:update-claude-docs`. It owns the capture decision, including deciding nothing is worth capturing; an empty pass is a real outcome.

If that skill spawns an agent, the repo-wide verb ban applies (`../_shared/references/agent-prompt-verb-ban.md`). Exposure is per agent, so one dispatch is no safer than a fan-out.

## Step 2: Task doc

Invoke `syafiqkit:task-summary` bare: an explicit path skips its multi-domain scan and misses related docs. Run it after Step 1, since the two doc skills are sequential-dependent.

Then run `python3 -I ${CLAUDE_SKILL_DIR}/../task-summary/scripts/doc_contract.py tasks/<domain>` on each domain it wrote to. It checks Quick Start size, both anchors, the `not here:` line, the 40 KB budget and one index row per folder (including a folder created, renamed or removed this session). Fix an error or warning in a doc this session wrote before the Output: anchors, `not here:`, links and index rows through `task-summary`; a size one (Quick Start or 40 KB) needs `condense-task-doc`, which quick-done does not run, so say `/done` fits better or run that skill on the one doc. One in a doc nobody touched this session is listed as legacy in the Output. A "no CLAUDE.md index" warning on a domain this session wrote into is owed: build it by `task-summary`'s recipe. A task doc named by the project's `.claude/syafiqkit.json` `taskDocs` (one file outside `tasks/`) has no checker to run, so its size check is `wc -lc` (📖 `../_shared/references/task-doc-setting.md`).

**Then run the derived-docs check, whatever files this session edited**: `python3 -I ${CLAUDE_SKILL_DIR}/../task-summary/scripts/derived_docs.py "<repo folder>" "<old value>" "<feature name>"`, unless `task-summary` just ran it. It looks for the copies nobody edited, so "my edits touch no PRD" is the reason to run it. The lines `doc_contract.py` lists as "not built or undecided" are compared with the task doc in the same step. No terms when nothing moved.

## Step 3: Plugin gate (only if it fires)

Three questions; only the third has a command. **Did a skill mislead you this session?** It sent you somewhere wrong, you corrected a step mid-execution, you worked around an instruction, or a trigger stayed silent when it should have fired. Answer by recalling the session, explicitly, before running any command, since `git status` shows files only: a misfire leaves the plugin tree clean, so the ownership check below returns empty and reads as "nothing to do" on exactly the sessions with a defect worth capturing. If yes, invoke `syafiqkit:update-plugin` regardless of what the check finds, and say which skill and what it cost. **Did the session build something another project would have to rebuild?** (a generic script, a procedure found by trial and error, an API call hand-rolled with a token). If yes, recommend a new skill, a skill update, or a new or extended plugin MCP server where the reusable part is access to an outside system, and let the user decide before anything is built. **Did this session hand-edit a plugin file?** That is the ownership check below.

Fixing the problem well is what empties the evidence. A skill that misled you, once worked around, leaves no artifact, and a session that recovered gracefully feels least like one with a defect because nothing visibly went wrong. Weigh the correction you made, not the state you finished in.

The checkout is shared across every project and may carry another session's concurrent work, so treat a dirty file as another session's until the diff shows it is yours: shipping a foreign edit under your version bump is the failure this gate exists to prevent.

**Check ownership:**
1. Run `git status --short` and `git log --oneline --since="<session start>"` (whole tree, `tools/` and `hooks/` included, committed work too) from the plugin checkout as CWD, since `git -C <path>` walks up to an enclosing repo and answers about the wrong tree. An empty list means no plugin file was edited. It closes the ownership question only. If the misfire answer was also no, the row reads "none" and names the invocations and corrections checked, so a skipped check can't read as clean.

2. For each file, verify you edited it this session:
   - **Mtime check:** read each file's modification time. One last modified before your session start wasn't edited this session, so it drops out. A later mtime proves nothing about who wrote it; the diff check decides.
   - **Diff check on unknowns:** read `git diff HEAD -- <file>` on anything you don't remember editing. A bare `git diff` misses the staged plane (`📖 ../_shared/references/diff-ownership.md`). An unrecognised file may be a peer's, so ask before treating it as yours. `ListAgents` can confirm a peer session is live (`📖 ../_shared/references/cross-session-messaging.md`), but only the diff read is durable.

What survives both checks was hand-edited this session: invoke `syafiqkit:update-plugin`, which owns everything downstream.

## Exit gate

Each Output row claims a step ran. Substantiate both doc steps with `git diff HEAD --stat -- <path>`, since invoking a skill is not the same as it having changed anything. A diff you did not write does not substantiate your step: in a shared checkout a peer may already have run these skills against these findings, leaving accurate content on the paths you were about to touch. Reading it confirms the content is right; whether your step ran is a separate question (📖 `../_shared/references/verifying-a-write-landed.md` for that trap and the empty-diff ones). The one asymmetry: `update-claude-docs` legitimately writes nothing when the session surfaced no reusable pattern, so an empty diff there is a result to report, while an empty diff from `task-summary` means the step still needs running, unless nothing moved and its check ran with no terms. A row you can't substantiate is a step to go run. No `DERIVED DOCS:` line since the last rule, status or feature change means the check never ran, even when `task-summary` had no doc to change: do that step of `task-summary` (§ After Writing) now.

New work arriving from the user mid-wrap-up is the likeliest way these steps get lost: fixing it produces its own endpoint that reads as the turn's conclusion, and the steps still owed drop out of view. If this turn was interrupted, resume where you left off and re-read this file, since recall is where owed steps drop out. 📖 `../_shared/references/one-turn-chain.md`.

A landed diff proves bytes moved, never that the right fact moved: a doc step can pass this gate having written the session's technical findings and none of its open state. So before the Output, ask what a reader would need that only exists in this conversation: anything unresolved, waiting on someone, or deliberately parked. If the answer isn't in a doc, `task-summary` isn't finished, and a `/clear` makes that permanent.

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

`task-summary` can surface its own Decisions output if something the user must decide emerges (a stub worth creating, a doc stale enough to act on); that appears in its own report, in place of the Decisions section above.

Where work was parked and the session is ending, offer a continuation prompt via `syafiqkit:continue-session` after the Summary and before the open questions, as one line: an offer rather than a step. Judge it from what was deferred and whether the session visibly compacted, since context left isn't observable from inside.

## What this deliberately doesn't do

Code review, the simplifier and product reviewer, the temp-artifact cleanup scan, the automated skill-health scan and mode selection are all left to `/done`: both steps here are doc writes. Code wrapped here is unreviewed, which matters most on the way to `/ship`, so run `/done`, or review it yourself, before shipping. A new user-facing flow, or any doubt the feature is complete end-to-end, belongs in `/done`'s product lens and simplification pass; `/done` surfaces a misfired skill in its own flow, and a session varied enough to need mode selection is a session for `/done`.
