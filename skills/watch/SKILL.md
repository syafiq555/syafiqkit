---
name: watch
description: >
  Keep checking a shared sheet, a Chat space or anything else on a repeat, and alert only on the
  user's turn. Use whenever something needs watching. Phrases: "watch the tracker", "watch the chat,
  tell me if someone asks me", "alert me when the client replies", "recheck every 20 min",
  "stop watching".
---

# Watch

The body of one check, run again on a schedule. Most changes are not the user's turn, and frequent alerts get ignored, so raise only what needs them.

## What is being watched

| Watched | How a check reads it |
|---|---|
| Shared Google Sheets (a tracker, UAT workbooks), with or without a Chat space | 📖 `references/sheets.md` |
| Another skill on a repeat (a customer-desk recheck, a status read) | That skill owns its gate, its night rules and its report. The watch adds only the schedule, one job and the stop below |
| Anything else (a command, a URL, a file, a chat) | Settle two things before the first check: the cheap signal that says it moved, and what would make it the user's turn |

For sheets, the reads, what counts as our turn and what to hold are only in `references/sheets.md`, so Read it before the first check and before scheduling anything, and again after a compaction.

A new tracker is `setup-tracker`'s. A one-time question about where something stands is not a watch.

## Setup (first check only)

Settle what is watched and the interval from the user's words, and read the project's own instructions before asking.

- **Should it carry on with Claude closed** (work hours, overnight, "even when I'm not in a session")? Then it is a `headless-watch` job, which runs the check unattended. `CronCreate` lasts only while this session stays open.
- **A repeating check in this session, with no job yet:** run the first check in full, then schedule one with `CronCreate` as below.

## Scheduling the job

### One job per target

A session can hold watch jobs this conversation never created, so memory of the jobs you made can't show that none exists. `CronCreate`, or saying a watch is off, follows a `CronList` result from the same turn, and each later invocation lists again.

- A job counts as a watch job when its prompt opens `watch check:` (or the older `watch-sheets check:`), invokes this skill, or runs the same thing the user now asks to watch (a `/loop 10m` job included). One that lacks the opener is replaced with one that has it, saying so.
- Each watched target gets one job. When more than one job watches the target the user is asking about, keep the one whose interval matches the latest request and delete the other jobs on that target, saying which; if none match, delete those and create one. Jobs watching other targets stay, since a deleted job can't be brought back.

Before the first `CronCreate`, also check what `CronList` cannot see:

- **Peers.** `CronList` sees only this session, so run `ListAgents` and ask each live peer in the same project whether it already watches this: two watchers on one thing double every alert and can both act on one item. If one does, tell the user and let them pick which keeps watching.
- **Background watchers.** Run `bash ~/.claude/watchers/bin/watcher.sh status` when that file exists, which stops a session job duplicating a background one.

### The job's prompt

- A job's prompt opens `watch check:`, which is how a later run finds it.
- For another skill, the rest of the prompt says to invoke it through the `Skill` tool with its args (`watch check: invoke the customer-reply skill with args recheck`).
- For sheets, the prompt runs the change gate itself: read 📖 `references/sheets.md` § The scheduled job before `CronCreate`.
- The alert route stays out of the prompt, even when the user names one: a baked-in route goes stale when they move between a channel and Remote Control, and the job would have to be replaced.

### Tell the user

Give the job id, the next-run time `CronCreate` returns, that it lasts only as long as this session, and the expiry `CronCreate` states. The cron expression's minutes are not the run times, because the scheduler shifts each job by a fixed offset (`13,33,53` fired at :00, :20 and :40).

## Each check

1. **Did anything change?** Read the cheapest signal that would move (a modified time, a newest message time, an exit status). Nothing moved: one quiet line with that value, and stop. A failed read, or no held value, counts as moved.
2. **Read what moved** the way the table above says, and keep only what is the user's turn.
3. **Peer sessions.** Run `ListAgents`. A peer counts only when it is live (not offline) and works in the same project. Its name or opening prompt says which project; a session in another repo is not overlap.
   - Only when something read this check is our turn, and a peer in this project is live, run `read-summary` for that item's domain and message the peer to ask whether it already has the item. Two sessions replying to one item is the failure this step prevents.
   - A peer's "yes, I have it" is that session's belief, which a compaction can erase while the item waits: when the item gains something new after the claim, ask again rather than leaving it, and a peer that then denies it puts it back to the user as our turn.
   - Going through a peer widens nothing: what this session would not be allowed to do is not something to ask a peer for.
4. **Look once more before alerting.** People keep typing while you check, so read the item again just before you report it as our turn.

**The baseline** (each signal's last value, plus what was already raised or the user said to leave) stays in the conversation rather than a file, because what is watched often holds personal data. After compaction, the next check re-reads everything and treats that as its new baseline. A check with no baseline reports nothing as moved: it records what it sees, and raises only what is our turn as it stands.

## Reporting

Nothing is written, sent or replied to because a check found something: the user picks, or the watched skill's own rules allow it.

### Something is our turn

- Raise it with `AskUserQuestion`, so the user sees it even when away from the transcript (with a messaging channel, see below).
- "Our turn" is the user's own items when the project gives each item an owner (a build card's assignee, an Item Owner rule): a teammate's item is one count line in the report rather than a question, even when the user's line is the last of ours on it.
- Name the item and its ask in plain words, who wrote it, and whether a peer already has it. Offer: draft replies now; leave it, they'll handle it; another session has it.
- Several items found in one check share one question.
- Something the user said to leave comes back only when that item itself has changed: an unrelated edit would otherwise raise it on every check.

**With a messaging channel** (the session was started with `--channels`, such as the official Telegram or Discord plugin), `AskUserQuestion` is not used: the alert goes through the channel's `reply` tool. Read 📖 `references/channel-reporting.md` when a channel is attached, before the first alert, draft or stop confirmation. The message carries the row or item, who wrote and a short gist, never the source's own text or anyone's personal details, and a draft gets a yes in the chat before anything is written to the sheet.

### Nothing is our turn

- Give a short report with what moved, any counts and each signal's value (the next scheduled check compares against them), and when the next check runs: the time this check fired plus the interval, or `CronList`'s next run (not the cron minutes).
- After several quiet checks in a row, say so in one line and remind them how to stop the job (`CronDelete` with the id).

## Stopping the watch

On `/loop off` or "stop watching":

- Delete every watch job `CronList` shows for the target the user named, or every watch job when they named none, then list again and report what is left: deleting only the remembered id leaves duplicate watchers running while the reply says nothing is scheduled.
- `CronList` can't see a background watcher, so also run `bash ~/.claude/watchers/bin/watcher.sh status` when that file exists, and offer `uninstall <name>` for any job watching the same thing; otherwise "the watch is off" is said while the phone keeps getting alerts.
- A check prompt queued before the delete can still arrive once; when `CronList` shows no job for its target, it gets one line saying that watch is off, and no check.

## Unattended run

Applies when a scheduled watcher (`headless-watch`) runs this skill. Nobody is at the terminal and no conversation survives between checks, so the baseline comes from the state the prompt hands you and goes back as the state you return.

- **For a sheets job, Read `references/sheets.md` in this skill's folder before any read:** it holds the checks and what the state holds.
- **State.** It is saved to a file on the user's Mac, so it holds only what tells new from seen, with no cell text and no names.
- **Checks** run as written, except that nothing is re-read before a reply, since nothing replies. Skip the peer step and every scheduling step (no `CronCreate`, `CronList`, `AskUserQuestion` or channel `reply`), and the watched source is only read.
- **Alert.** Return it as the verdict: the item, which side's role wrote, and a short gist, with the same third-party limits as a channel message (no source text, no personal details).
- **Already raised.** An item raised in an earlier run stays quiet until it moves, so record what you raised in the state: nobody can say "leave it" mid-run, so that record is all that keeps it out of alerts.
