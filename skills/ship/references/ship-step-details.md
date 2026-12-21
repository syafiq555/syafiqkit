# Ship step details

Read the section SKILL.md points to, at the moment it names. Each section is the detail behind a one-line rule in SKILL.md; the rule stays in SKILL.md. The incidents behind these details are in `ship-incidents.md`.

## Step 4b: Provider switched from test to live

Where you hold live access, show the user the exact endpoint, events and settings, create them on their yes, and check each where it lives: the endpoint listed and enabled in the live dashboard, its secret and keys on production, and the provider's test event answered with a 2xx where it offers one. Without access, those settings go in the Output's Decisions for the user to create. Spot the switch in the diff, env or task doc: a live key replacing a test one (`sk_test_` to `sk_live_`), a mode flag set to live, or a stated go-live. Providers keep webhook endpoints, secrets and keys per mode, so nothing from test mode exists in live.

## Step 4b: Side-domain for a side project

A personal side project with no real address yet (its first deploy, or still on an sslip.io host or a raw IP) gets one in this ship, once Prod Verify passes: run `side-domain`, which routes `<name>.<umbrella>`, 301s any old host and moves uploads to R2 only when the app stores any. Whether the project is a side project and which umbrella domain it uses come from the global `CLAUDE.md` `#side-domain` (check `git remote -v` against it); a client or employer app keeps its own deploy docs. Search hiding stays as it is until the owner chooses to open it.

## Step 4b: Server-side fixes after a CI failure

A fix on the server itself (an extension, a secret, a firewall rule) goes through `remote` only where the project's docs grant that host; otherwise give the user the exact command and report the deploy failed.

## Step 5: Release-note scope

When the user names the last version they posted ("last posted 1.488.0"), the note starts there however many pushes followed, and a later ship in the same session rebuilds that one note to include its own version rather than replacing the earlier note on the clipboard; the user's word that the earlier one went out ends that. Find the last-deployed version with `git log --oneline <pre-push-SHA>..<pushed-SHA> -- <version-file>`. A note scoped back past this push covers commits already pushed: any that no `/done` Output covered (marked as in `../../done/references/git-variants-by-state.md` § Work Already Committed) go through the Prerequisites review gate before the note is written, since announcing them is releasing them to readers.

## Step 5 item 6: formats the project names

A written format that names bold sections or lists still gets the call, which supplies the syntax while the project's words set the shape. The doc's words outrank the space's latest posts, which teammates may have typed plain. A user who names `gchat-format` still gets its formatting.

## Step 5 item 8: Chat space discovery

Docs naming no space is not evidence there is none: list the Chat spaces, open the one named after the project, and record it in the project's local instructions.

## Step 5 item 9: tracker MCP scope

If the tracker's MCP server is project-scoped (a repo's `.mcp.json`), start a session in that repo and hand it the post rather than reporting the tracker unreachable. Multi-repo ships need one entry per repo. No tracker documented: skip the step silently.

## Step 5 item 11: sheet reply rules

The reply cell, signature, colour and next status come from the project's own rule for that sheet: a tracker usually hands the row to whoever acts next, a test workbook usually puts the check back to runnable, and a fix that touches a test script's source owes that sync too. The line says what they can now see or do, and describes the fix by that outcome rather than as a setting flipped or something already built (`casual-message` § Replying to their message). Append the reply with `cell_append_line` so other people's colours survive; the status cell takes a plain value write. When the row was only context, the fix is partial, someone wrote after the fix, the line would promise something the user did not choose, or the sheet has no documented rule, write nothing: put the draft in the Output's Decisions block and mark the row "not written" in Client rows.

## Step 5 item 12: work log wording

The release card and the team post feel like the whole record, and the user's personal log is the one place nobody else updates. Today's row for the project gets the shipped outcome, ticked, in the log's own conventions, and a plan row the deploy just made true (a later "X to production" row) is rewritten or ticked. Read the instruction's own location and conventions before writing, whether it is a daily huddle sheet, a standup doc or a timesheet. For a huddle sheet the write is a merge into the project's row for that day, with no new row (`done` § Steps a CLAUDE.md Adds to /done).

## Step 5: Release-note scope, the rest

A docs-only range can hide a live release made outside git (the 2026-10-23 incident in `ship-incidents.md`), so the version comes from the commit range. A defect the review finds in pushed code is fixed in a new version, pushed, and the note then covers that version too.

## Step 5: Docs-only post

"No screen changed" is a reason for no release note, not for no post: the post then explains the situation and what was done, per `gchat-format` § Work not shipped. Examples of what the team acts on: a proposal, a plan, a decision record, a tracker row someone owns. Those earn a post; a typo or private working notes stay out of the chat.

## Step 5 item 8: Held note

For a provider switched to live, the note stays in the fenced block until the check passes. The Release Note, Cards, Client rows and Work log rows read "held: provider not verified", and everything goes out once the user confirms the live settings exist and the check passes on a re-run.

**A note the user holds for later ("post Monday") is written where the next session looks, not only in this session's Output.** Save the draft and its captures to a folder, then record that folder, the deploy SHA and "held, not posted" as an open item in the project's task doc, replacing any earlier held-note item it supersedes; the run that posts it deletes that item. On 21/12/2026 a held 19/12 GB Mart note was found only by searching the old session transcript, while the task doc still called an already-posted 17/12 note "held unsent".

## Step 3: sync-push exit codes

`sync-push.sh` (run from the repo root instead of pulling when the branch is behind or the push is rejected as non-fast-forward) replays your commits on the remote tip and moves the local branch without touching peers' files. Exit 1: a real conflict. Exit 2: a peer's edit blocks the local move after the push succeeded.

## Step 2: Version heading order

A heading this push adds sits above the last shipped one (re-number an uncommitted entry a peer's push has overtaken). A value behind the others is ordinary; take the highest only once its CHANGELOG entry exists.

## Step 3: Backlog and authorship

`git log origin/<deploy-branch>..HEAD` lists unpushed commits. Surface their count in the Ship Summary and check authorship with `git log --format='%an' <deploy-branch>..HEAD | sort | uniq -c`: one name can hide several sessions. Another author's work that rides along gets its touched surface named for the user to decide, then the Prerequisites review gate.

## Step 3: GitHub account

Check `gh auth status` first. `gh` auth is independent of the SSH remote alias. The active account is shared with other sessions, so a `gh` call that needs the other account takes `GH_TOKEN=$(gh auth token --user <user>)` rather than a switch. When the push is rejected or the branch is behind, `sync-push.sh` replays your commits on the remote tip instead of a pull.

## Step 5: No-changelog repos

A repo with no `CHANGELOG.md` skips the changelog gate and the release note, except an internal repo (plugin, script, tooling), which still gets a release note: it ships too.

## Follow-up deploy after the Output

A follow-up fix pushed to the deploy branch in the same session owes Steps 4b and 5 again: the CHANGELOG line, the task doc's verified state, the tracker entry, the team post, and the client's sheet row when the fix answers one (a row told "live on staging" is answered again once production is verified). Edit the earlier post when the fix only adds to it, so nobody is notified twice.

## Step 4b: CI failure loop

A rerun is for a fault outside the change: a runner fault, a network blip, a flaky test in untouched code whose earlier runs on this branch pass; name it in the report. A failure the change caused is fixed in this run through the Prerequisites review gate and `/commit`, Step 4a runs again on its own SHA, and Step 5 is re-read against the fixed payload (a posted release note is edited, not reposted). A deploy-step SSH timeout goes to `ci-ssh-deploy-timeout`; a job refused for billing gets no rerun.

## Step 5 item 7: Answering a Chat ask

Search the recent Chat spaces for the pasted text of the ask before choosing a destination. Answer it where it was asked, in the sender's voice through `casual-message`; the project's release space follows.

## Step 5 item 8: Posting to the space and captures

Preview with the Chat send tool in this run and show the user its line and the full text. Its permission prompt is the one confirmation, so the preview goes straight to the send with no `AskUserQuestion` step between. A note about a changed screen then gets its captures as a thread reply under the post, in the same run, previewed like the post. Which captures are safe to send, each opened first, is in `ship-deploy-verification.md` § Release Captures. When the session rendered none, take them at ship time per that section so the post carries them.

## Step 5 item 9: Tracker card state

A posted release-note card is a record: set it to the list's done status and read the status back. Update this release's entry rather than duplicating it.

## Step 5 item 10: Closing tracker cards

Read `git log <pre-push-SHA>..<pushed-SHA> --format=%B` for `Task:` lines; most ships have none. Flip each named card only once the deploy that counts as shipped is verified. That is production by default, since a card closed on a staging-only deploy tells the requester it is live; a project whose `CLAUDE.md` says a verified staging deploy counts (because production later takes everything) closes cards on staging. A card whose work is built but still waits on the client (API access, a gate, an answer) goes to the board's waiting status, not done (04/12/2026: a staging-verified card left open until the user said "Staging can be treated as deploy too, since production will just take everything to production"). Read each card's status back. A parent or project card stays open when only one child shipped. A card named only in conversation is invisible here.

## Step 5 item 11: Re-reading the row

When the user asked to fix a client tracker row or a tester's Fail, only that row reaches the reporter; the post and card reach the team. Once the deploy is verified where it landed, re-read the row first (someone may have written since), then add one line on what they can now do and where it is live (staging only, or production), and set the status.

## Step 2: Size checks before `/commit`

`skill-limits.py --changed` (from the repo root, with this skill's base directory) prints the Commit row's skill lines: each skill it reports OVER (past the 5,000 tokens kept after compaction, or a description past 1,536 characters), "may be over" or "long" (a listed description past 350), plus its closing skill-listing total when that says OVER. Its fix: move rare branches into `references/`, or install tiktoken for an exact count.

CLAUDE.md check: `wc -l -c` on each `CLAUDE.md` and `CLAUDE.local.md` in the commits this ship pushes, in every repo, skills folder or not. A file past 200 lines or 40 KB is `condense-claude-md`'s trigger; the fix is `/condense-claude-md <file>`.
