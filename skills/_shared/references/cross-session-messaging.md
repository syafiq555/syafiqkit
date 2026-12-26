# Knowing a Peer Session Exists Before You Write

Referenced by skills that write files another session might be writing too (read-summary, task-summary, update-claude-docs, condense-task-doc, merge-task-docs, update-plugin, done, quick-done). It belongs at the start of a session, since by the time a collision surfaces the overwrite has happened.

Two Claude sessions on one project overwrite each other silently. `diff-ownership.md` and `contested-doc-sections.md` handle this after the fact, reading the peer's bytes out of `git status`, so a peer who is mid-edit or holding changes in memory is invisible to them.

[Cross-session messaging](https://code.claude.com/docs/en/cross-session-messaging) (Claude Code 2.1.224+, macOS/Linux) closes that specific gap and nothing wider. `ListAgents` lists the sessions reachable from here; `SendMessage` delivers plain text to one by name.

**Rule:** a peer's existence is information and a peer's reply a courtesy, so neither one gates a write — the diff-content check still decides.

## The check

One early `ListAgents` call covers it. Local **interactive** peers are the ones that matter: they can be messaged in both directions, and one of them is what a concurrent writer looks like. Rows marked `Remote Control` are reply-only — you cannot open a conversation with them, so they are noise for this purpose.

**Expect that noise to dominate, and read the total as history rather than a concurrency count.** A `Remote Control` row is a resumable session reachable through Anthropic's servers (your other machines and Claude Code on the web). One call here returned 81 rows of which exactly **one** was a live local session; past conversations carry first-message titles (`Fix login button on mobile`, `Session interrupted by user`) where a live local session gets a folder-derived name like `dourr-a2`, so filter to local interactive before counting.

When an addressable peer exists, say so rather than acting on it silently, and send a one-line heads-up naming the exact path before anything destructive: a `## Quick Start` rewrite, a `## Last Session` overwrite, a restructure of a file this session did not create. Whatever comes back, `contested-doc-sections.md` and `diff-ownership.md` still govern the write.

⚠️ **An empty listing is not evidence that nobody else is writing.** The session that authored this file watched three files in its own checkout change mtime within the preceding minute while the only local interactive peer sat idle in an unrelated project — the writer never appeared as an addressable row. So run the diff-content check whatever the listing shows; where a listing and `git status` disagree, `git status` is the one that observed a write.

⚠️ **Discovery is weaker than it looks, and the failure is a confident wrong answer.** The `/list-agents` command prints each local session's working directory (`dourr-a2 · /Users/…/Herd/dourr`), while the `ListAgents` **tool** returns name, kind, status and ref with no directory, so it alone cannot answer "who else is in this project". Even the command's directory appears only for local rows, never the Remote Control majority. Names default to the folder (`/rename` makes it explicit); where a name doesn't identify a peer, you know only that *someone* is live, so when you cannot see where a peer is working, treat it as live.

**A peer's name can change between your messages; its `[ref]` does not.** A session renamed after your first send (its own `/rename`, or a title set from its task) answers the old name with "No agent named … is reachable", which reads as the peer having exited, so re-run `ListAgents`, match the row by the ref you noted the first time, and send to the name it now shows. Measured 03/11/2026: `checkout-app-3b [fc6e4f]` became `staff-pages-fix [fc6e4f]` between a heads-up and the commit notice.

## Why a reply cannot be a gate

Delivery is best-effort in ways that are invisible from the sending side:

| | |
|---|---|
| Receiver is **busy** | Reads it only when its current tool call ends |
| Receiver is on `bypassPermissions` and you are not | Message is **held** behind a dialog that expires (default 5 min), then **dropped**; the held queue is separate and caps at 100, dropping oldest |
| Receiver set `crossSessionInbound: refuse` | Dropped, and a refusal on arrival produces no sender-side notice at all |
| Repeats | Rate-limited per sender; identical repeats within a short window deduped |
| Receiver is just slow to read | Accepted-but-unread messages cap at 50 per session — a different queue from the held one above |

So silence could mean "no objection", "never read it" or "never arrived", with no way to tell which, and waiting on a reply turns a cheap courtesy into a stall. Messages carry plain text only — never files, never conversation history — so nothing about the peer's actual working state comes back either.

Two further limits worth knowing before building on this: a message cannot approve anything on the receiver's behalf or change its configuration, and a request your own permissions forbid goes back to the user, not to a peer.

**Waiting is the one case where a peer is a gate, and it has its own instrument.** When your next step genuinely needs a peer's run to end (a test suite against a shared site, a builder editing files you will read), send what you need confirmed with `notify_when_idle: true`, which spares both waiting on a reply and asking the user to relay. It delivers one idle notice when the peer next finishes its turn, so nothing is polled and silence still ends. Idle means the turn ended, not that the work is done, so read the peer's reply (or check the process) before acting on the notice.

## What this does not fix

Subagents spawned inside one session — a fan-out of build agents, `/done`'s simultaneous simplifier and reviewer, parallel version bumps — are not a cross-session problem, and messaging is the wrong tool reached for by name similarity. Those races are handled where they occur: disjoint file partitions, and re-reading a value immediately before writing it rather than trusting a read from the start of the turn.

The reverse also holds: **a subagent cannot see peer sessions.** It has no `ListAgents` or cross-session `SendMessage` (it can still message its own parent as `main`: 📖 `../../haiku/SKILL.md`, "A running agent can talk to you"), so a brief that says "wait until session X is idle" or "message X first" gives it a gate it cannot check. It will skip the gate or improvise one, so do the session-level check yourself before dispatching, or translate the gate into something the subagent can observe: a running process, a lock file, a file's mtime. Measured 2026-10-07: four builders handed "wait for session X" each reported they couldn't check, and each fell back to a process check on its own.

It also does not give a project's **source files** the protection its docs get. `diff-ownership.md` and `contested-doc-sections.md` govern task docs and CLAUDE.md, and nothing equivalent watches arbitrary application code — so on a source file a peer's existence is the whole of the warning, and what follows is ordinary care: read before you rewrite, keep edits small, and prefer a second question to an assumption about who owns what.

This file is only about learning, before you write, that a *peer session* you did not spawn is there. `diff-ownership.md` decides whose a change is once it is on disk, and `contested-doc-sections.md` says what to write once a doc comes back contested. All three can apply in the same run, and none implies the others.
