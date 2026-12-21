---
name: continue-session
description: >
  Write a copy-paste prompt for a fresh session: task doc path, next goal, uncommitted state. Use
  whenever work is deferred at session end or context runs low, even unasked. Phrases:
  "continuation prompt", "handoff prompt", "carry this over", "I'm running out of context".
  Not a designer's brief: design-handoff.
---

# Continue Session

A fresh session knows nothing. This writes the paste that fixes that. The paste is a pointer to the task doc plus the few facts a fresh session cannot recover on its own; everything else lives in the doc it reads first, and a second copy in the paste drifts.

## When to offer it unprompted

Offer it once, at the end of the wrap-up, when work was deferred (parked for next time, with a reason such as time, context or a decision needed), when the session visibly compacted (earlier turns summarised, a skill re-read mid-run because it left your context), or when the user says they are running low, clearing, or starting fresh. Accept a no.

Key on the observable signals above, because your own sense of remaining context reports willingness, not membership: the answer reads identical whether something was loaded and deemed irrelevant or never loaded at all. `/context` is the user's command; you cannot read it.

## What the prompt carries

**Hard rules.** The paste states only what you checked: the path resolves, the file count and sha come from git now, and a peer's ownership of a file is named by a `ListAgents` session name you saw. It carries no secret, token or credential, since the paste is copied into another session and wherever the user keeps it. Nothing follows the closing fence, because text below a fence reads as part of the paste.

1. **The read line.** `/syafiqkit:read-summary <exact task doc path>`: a literal path, because keyword discovery can miss the doc and a handoff that sends the next session hunting has failed. In a project whose `.claude/syafiqkit.json` names its task docs, that is the named file (`Knowledge/projects/<slug>.md`), and "the Quick Start order" below reads as that doc's own open items. Confirm the path resolves first: a doc renamed or merged this session leaves your remembered name pointing at nothing, which the next session reads as "no doc".

When the work spans several docs, one invocation takes them all: `/syafiqkit:read-summary <doc1> <doc2> ...`, the doc holding the first step first. Every doc stays listed and only the command is not repeated, because one pass reads every path it is given (29/11/2026: a paste with one `read-summary` line per doc drew "the docs still can have, just read-summary no need to repeat"), so a second `/syafiqkit:read-summary` line in your paste is the mistake. A user who asks for the work split (one session per project) gets one paste per workstream with its own task doc or deadline, even where two share a repo (14/12/2026: an AI assistant folded into its repo's paste drew "the aia assistant one ?").

2. **`Next:`.** One line naming the goal, pointing at the doc's Quick Start for execution order. Waves, blockers and KIV blocks live in the doc, and restating them creates drift. Re-read the Quick Start first: if it is missing or disagrees with your `Next:`, fix the doc through a scoped `task-summary` invoke, not by hand, since it is what the next session will actually read.

The paste does not carry a decision reached or left open only in conversation, and `/clear` erases the only copy, so a scoped `task-summary` invoke writes each one into the doc, whether or not the Quick Start needed a fix: an open one under Next Steps' `### Blocked on <who or what>`, a settled one in Key Technical Decisions. Inside an unfinished `/done`, a hand edit to the doc makes its Knowledge and Task docs rows read as done with neither skill run (measured 2026-10-23), so finish `/done`'s Steps 3 and 4 first and write the paste last.

No task doc at all is the finding itself: create it now through `task-summary` (leaving plan mode first if it is on), absorbing the plan, then point the paste at it. A paste pointing at `~/.claude/plans/` or another personal-machine file hands over a source, not a home: the next session builds from a plan nothing maintains, and the user ends up invoking `task-summary` themselves (measured 2026-10-20).

While the Quick Start is open, check that work adding or reshaping screens has a design-research step naming all the design skills (`uiux`, `impeccable` and `taste`, since a user's "UI/UX" means all three), or `design-handoff` where the team designs elsewhere before its first build step. A plan whose files include pages but whose steps begin at the migration hands over a build with no design.

Two cases need the user's choice before `Next:` is written, asked through `AskUserQuestion`. When the Quick Start's next actions span more than one repo or product, the doc's order says what is unblocked, not what the user is focusing on (measured 2026-10-20: the paste named a Dourr build first, and the user was focusing on Autorentic). When your closing reply named a follow-up the Quick Start doesn't lead with and it is due or you can't tell, ask which the next session is for. If it clearly isn't due, keep the Quick Start's goal and say in one line above the fence what the follow-up waits on, since the user may have read it as the next job (measured 2026-12-14: the paste followed the Quick Start, the user answered "i meant the setting up", then asked whether it was needed yet).

3. **Uncommitted state.** File count and sha, with "don't commit unless asked" where the tree is dirty. Files you think a peer owns are named with that session's `ListAgents` name: the next session can check a name, while an unnamed claim outlives the peer and gets those files left out of a later commit.

**The paste may start while this session is still alive.** Users often open it in a parallel session on the same checkout, and the default above assumes this one has ended. Say up front whether that is safe. If it is, add a `Running:` line naming what this session still has in flight (a test suite, a background agent, a file it may still edit), because those are what the new session would otherwise commit around or run a second suite against; stop editing the files the paste names before handing over, and say so. Parallel is unsuitable while this session still has edits to make to those files, since two writers on one file share one commit. A paste written while this session still runs something it does not name is the mistake.

**Open product decisions** live in the task doc for the next session to surface via `AskUserQuestion` before building. Leave them in the doc for the next session to ask: a KIV in a paste is a question nobody answers. With no open decisions in the doc, drop that clause from `Next:`.

**A follow-up after the paste is shown amends the paste, not this session's work.** "It needs X too, right?" said against a handoff means put X in the doc's Quick Start and the paste. Starting X here spends this session on what the user just scheduled for the next one (measured 2026-10-20: "needs uiux/haiku research" launched two research agents, and the user said they meant the next-session prompt). Where it is genuinely unclear, amend the handoff and offer to run it now as a choice.

## Shape

```
/syafiqkit:read-summary tasks/<domain>/<topic>/current.md

Next: <the goal> — follow the Quick Start order. First ask me the open product decisions in the doc with AskUserQuestion.
State: <N files uncommitted / all committed at <sha>> — don't commit unless asked.
Running: <only when this session is still live: what it has in flight and this session's ListAgents name, e.g. "session checkout-app-9e's PHPUnit run: message it and wait for its idle notice before your own">
```

Keep it to what a fresh session cannot recover on its own: a decision for the user is a clause of `Next:` telling the next session to ask through `AskUserQuestion`.
