# Worked example: a launch-week watch

One project, five days before go-live, with a `/loop 10m` running over three sheets. Names below are made up.

- **Tracker:** about 80 rows. Replies go in column F and status in E. Each status names who acts next: Pending Client-Business, Pending Client-IT, Pending Us, Closed. Every person writes in their own text colour.
- **UAT Phase 1:** a Summary tab with counts per role tab (Checks, Not run, Pass, Fail, Waiting), a Defects tab, and tester columns J to L (Tester, Date, Remarks) on each role tab.
- **UAT Phase 2:** the same layout.

## What the first check found

- `cells_awaiting_reply` listed 4 rows. In all four, the client's last line passed the item to someone on their own side: "Sam pls review", "Sam, pls confirm", "noted, deal with it later". Each row's status was Pending Client-Business or Pending Client-IT, so none was our turn. Reporting "4 rows await reply" would have been an alert nobody could act on.
- One row was Pending Us. Its last two lines were the client saying it could wait until after go-live, and us agreeing. So it was not a new ask either.
- UAT: 22 Pass, 0 Fail, 23 Waiting. Both defects tabs were empty. Every tester remark already ended with our reply or the client's.
- Peers: two live sessions, both in another repo, so no overlap and no `read-summary` run.

That made it a quiet check: no `AskUserQuestion`, just a short report.

## The fourth check: a status-only move

The reply check gave the same 4 rows, but diffing each row's status against the last check showed that row 80 had gone from Pending Client-IT to Closed (`skippedByStatus` also went from 23 to 24, though a count alone would miss a close paired with a reopen), with no new text anywhere. A check that diffed only reply text would never have shown it.

The tracker's `modifiedTime` was 19:16 local time, between the third check (around 19:12) and the fourth (around 19:22). The UAT Phase 1 file's `modifiedTime` was 18:45, before the watch started, which matched its unchanged counts. That is the evidence behind gating each check on `modifiedTime`.

## What the run taught

| Lesson | Where it went |
|---|---|
| A line after ours is often routing on the client's side, not an ask | Each check, step 2: the status decides |
| A closed row adds no text | Each check, step 3: per-row status diff |
| Three identical checks cost three full reads | Each check, step 1: the `modifiedTime` gate |
| "Check the other sessions" found only sessions in other repos | Each check, step 5: count only live peers in this project, and only when something is our turn |

## The scheduled prompt

The prompt opens `watch-sheets check:`, names each sheet's id, and says: "`drive_file_get` each. If this conversation holds no earlier `modifiedTime` for a sheet, a read fails, or any `modifiedTime` differs from the one held, invoke the Skill tool with `syafiqkit:watch-sheets` and <the user's wording>. Otherwise reply one quiet line giving each sheet's `modifiedTime`, and stop."

A watched Chat space joins the same prompt: `messages_list` on it with `since` set to the newest message time held, as an ISO timestamp with offset (the tool takes `1h`, `7d` or a timestamp, not `20m`), and a message newer than the one held (compared by its `message:` name, since `since` can list the held one again) counts as moved, and invokes the skill as a sheet change does. As for a sheet, no message held or a failed read counts as moved too; the first `since` is the newest message time from the setup read, and the quiet line also gives each space's newest message time.

**Route-stale note.** Leave the alert route (a chat id, "alerts go to Telegram") out of the prompt, including when it arrives as the user's wording: args that only name a route ("use telegram") become a plain "watch <the sheets>" in the job, or the route rides along in the passed-through words. The skill picks the route when it alerts, from what is connected then, and a baked-in route goes stale when the user moves between a channel and Remote Control, so the job has to be replaced.

## Dated incidents behind the rules

- The alert bar comes from Google's SRE guidance: "Every page should be actionable".
- Setup (25/11/2026): a teammate's `#37751c` beside the owner's `#38761d` listed 16 rows of our own suggestions as awaiting us.
- Step 1 (measured): a row closed between two checks matched the tracker's `modifiedTime`.
- Step 2 (measured): 22 Closed rows on one tracker, all sign-offs.
- Setup (09/12/2026): `13,33,53` fired at :00, :20 and :40, and a check promised for 14:53 left the user waiting.
- Step 7 (09/12/2026): a colleague posted a full meeting agenda between draft and send, and three drafted messages became one short addition.
- Reporting (09/12/2026): the user was asked about two rows on a colleague's cards and answered "focus mine only, i will only interfere when needed".
- Reporting (05/12/2026): rows answered that morning went unmentioned, and the user asked "i thought some of it already answered?"
- Reply drafting (05/12/2026): three rewrites before the user asked for `casual-message`.
