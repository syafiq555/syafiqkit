---
name: ship
description: >
  Ship code to production: commit, changelog, push, verify the CI/CD deploy, write the release note and
  close the tracker cards the commits name. Use whenever finished code must reach the live site, even if
  they never say "ship". Phrases: "ship it", "deploy", "push to prod". Assumes /done or /quick-done has
  already run.
---

# Ship

End-to-end shipping workflow: commit → changelog → push → verify deploy → release note.

The chain runs in one turn: a sub-skill's closing summary or report looks like an ending and isn't one, so the chain is done when this skill's own Output block is written.

**A deploy made after the Output is a new ship.** A follow-up fix pushed to the deploy branch in the same session owes Steps 4b and 5 again: CHANGELOG line, task doc's verified state, tracker entry, client's sheet row, team post (📖 `references/ship-step-details.md` § Follow-up deploy after the Output).
After a compaction, which steps ran comes from evidence (the commit, the push, the release note each step writes), not the summary. 📖 `../_shared/references/one-turn-chain.md` for where the stop lands.

## Prerequisites

**Reviewed code is what ships.** `/done` runs the review; `/quick-done` leaves code unread, so after it say so and get a review.

**`/done` reaching its Output, not only its review, clears the code.** Before Step 1, find the last `/done` Session table written in this conversation after the code; with none, finish `/done`'s Steps 3 to 5 first. Code built from that `/done`'s own closing answers gets another `/done`, since that `/done` never reviewed it. 📖 `references/ship-incidents.md` (18/11/2026, 27/11/2026).
**Review covers only what reviewers saw.** Code written after they returned reads as covered when it isn't, and the peer-commit rule below never catches it. Before the push, run `git diff --stat <last-reviewed-SHA>..HEAD -- <code paths>` and send anything non-trivial to a reviewer (product too, where users see it). 📖 `references/ship-incidents.md` (2026-11-10). A summary line saying the last fixes were "checked with tests" or "not agent-reviewed" means this gap is open, so close it before the push.

**"Ship everything" on a shared checkout pushes code nobody here reviewed.** Dispatch a reviewer (product too, where users see it) on the range's commits this session neither wrote nor saw through `/done`, before the push, which cannot be recalled. A gap named in the Ship Summary is not a review. 📖 `references/ship-incidents.md` (2026-10-10).

## Workflow

Run in sequence, except Step 4a's kickoff, which backgrounds and doesn't block Step 5; finish Step 4b when it resolves. An error ends the chain with a report.

**Key principle: a ship is complete when the user-visible change is live at the destination, not when source is pushed or CI goes green.** Verify each artifact where it lives (git, registry, server, DB), not from the exit code or pipeline report.

### Step 1: Detect Repos

Find repos with uncommitted changes: `git status --short` in the root and each sub-repo.

Commit only repos with changes, but check every repo, clean or not, for unpushed commits (`git log origin/main..HEAD`): a sub-repo committed earlier still needs its push, and Step 3 pushes exactly those repos.

### Step 2: Commit Each Repo

`/commit` owns this step (`../commit/SKILL.md`), sub-repos first, then root.

Ship adds two things on top of `/commit`:

1. **Version-bump gate (plugin/package repos):** every file carrying the version is bumped before staging. `grep -rn '"version"' <manifest-dir>` finds the secondary fields (`plugins[0].version` drifts silently; the repo's `CLAUDE.md#version-bumping`).

   **Then print every version the repo declares and read them as a set: they all agree with the CHANGELOG's top heading.** A printed list is the check, not recall. The highest value counts once its CHANGELOG entry exists (📖 `references/ship-step-details.md` § Step 2: Version heading order; `references/ship-incidents.md`).

   **Before `/commit`, a repo with a root `skills/` folder runs `python3 <this skill's base directory>/scripts/skill-limits.py --changed`** (the skills this release changes); a skill the Commit row names as OVER gets its rare branches moved into `references/`, and the Commit row names the skill-listing total when over. Every repo, `skills/` folder or not, also checks each `CLAUDE.md` and `CLAUDE.local.md` in the commits this ship pushes against `condense-claude-md`'s trigger (200 lines or 40 KB), fixed with `/condense-claude-md <file>`. Any file still over goes in the Commit row and again in the Operator commentary; the check warns and does not block. 📖 `references/ship-step-details.md` § Step 2: Size checks, for the report wording and the token count.

2. **Task-doc deploy state is verified output from Step 4, not input to it.** Step 4b writes what lands, so now fix only other stale content in the doc.

**When `/commit` returns, Step 3 starts in this same turn.** Committed and unpushed is the worst place to stop; a reply that says "next is the push" has already stopped.

### Step 3: Push

A push sends the whole branch, not just today's commit.

**Deploy target:** `CLAUDE.md`/`CLAUDE.local.md` says which branch deploys where. Targets differ by project, and CI goes green either way, so the wrong branch is silent.

**A checkout or stash over a peer's uncommitted work destroys it unrecoverably, so `git status --short` runs before any checkout of the deploy branch.** Where the tree holds someone else's work, leave it unchecked-out and unstashed and rebuild only your SHAs on the deploy branch's tip (📖 `references/promotion-worktree.md` § First choice). The diff against `origin/<deploy-branch>` is the check: it lists only your files.

**A push by SHA leaves the checked-out branch behind, so follow it with `<this skill's base directory>/../commit/scripts/sync-push.sh --no-push`** when the pushed commit lands on the branch you're on, or the next push reads ahead and behind. 📖 `references/promotion-worktree.md` (recipes, next-leg merge rule); `references/ship-step-details.md` § Step 3: sync-push exit codes.

**What's riding along:** a `chore:` or `docs:` commit can hide live behavior, so read the hunks of `git diff --name-only <deploy-branch>..HEAD`, not the subjects. Anything that moves money, mail or user-visible state goes out on the user's decision before merging; a summary line after is too late. When uncertain, ask.

**Backlog and authorship:** surface the count and authors of `git log origin/<deploy-branch>..HEAD` in the Ship Summary; another author's work that rides along is the user's call (📖 `references/ship-step-details.md` § Step 3: Backlog and authorship). Unreviewed work follows the Prerequisites review gate, findings fixed first.

**If conflicts occur:** merge the CHANGELOG by section rather than by hunk; every other file keeps both sides, since picking one drops a colleague's work. 📖 `references/merge-conflict-resolution.md` (changelog, entry count, cherry-picks).

**Safety: a reset orphans unpushed commits,** so before any reset `git log --oneline @{u}..HEAD` comes back empty; when it doesn't, merge directly (📖 `references/orphaned-commits.md`).

**Check GitHub auth:** `gh auth status`; on the wrong account, prefix the `gh` calls with `GH_TOKEN=$(gh auth token --user <user>)` rather than switching the shared account (📖 `references/ship-step-details.md` § Step 3: GitHub account).

Then `git push`. If `git status -sb` shows `[behind N]` or the push is rejected as non-fast-forward, run `<this skill's base directory>/../commit/scripts/sync-push.sh` from the repo root instead of pulling.

### Step 4a: Kick Off CI/Deploy

**Before backgrounding, three checks decide whether polling tells you anything:** (1) is CI the route (polling a deploy never queued hangs or reports a false negative); (2) is there an **irreversible ordering constraint**, such as a migration before the code reading it or a flag flipped in a fixed order (a missed one cannot be repaired afterwards); (3) does a task doc record a **standing manual step or go-live obligation** the diff doesn't touch (📖 `references/ship-incidents.md`, Step 4a).

**Once those pass, queue the deploy in the background** and go to Step 5 while it runs. A docs-only push (root repo only) skips CI verify. Match the run to *your* commit's SHA: a poll that reads the newest run exits green on its first tick while your deploy is still queued. Further pushes to that branch (a `/done` docs commit included) wait until it resolves or fold into the same push: under `cancel-in-progress` concurrency a later push cancels the run you are verifying, and the watch reports "canceled", not a result for your fix.

📖 `references/step4-polling-and-sequencing.md`, read before starting the poll in 4a (§ Concurrency cancels the run you verify).

### Step 4b: Verify at Destination

**Once CI/deploy resolves, verify the artifact is live** (the Key principle).

**If CI failed, read the failed job's log (`gh run view <id> --log-failed`) before saying anything about it.** Only a fault outside the change gets a rerun, named in the report. Anything the change caused is fixed in this run (a rerun fails the same way), through the Prerequisites review gate and `/commit`, then Step 4a runs again on its own SHA. A second failure on the same cause stops the loop: report it with the log. 📖 `references/ship-step-details.md` § Step 4b: CI failure loop (rerun-worthy faults, SSH timeout, billing) and § Step 4b: Server-side fixes; `references/ship-incidents.md` § CI failure left at "suggest a rerun".

**Verify by artifact type** (recipes and traps: 📖 `references/ship-deploy-verification.md`). With no prod server documented, the code check is skipped; the workflow file outranks an alias naming another host. A seed runs after the code lands: run before it, it executes the old file and changes nothing.
- **Code:** `remote <prod-server> "cd <deploy-path>/<repo> && git log --oneline -1"` matches the pushed SHA.
- **Schema:** ask the DB (migration status, a query for the new column), since migrations can run apart from code.
- **Provider switched from test to live** (checked on the production deploy): until the live settings are verified, Prod Verify reads ⚠️ not verified and Step 5 items 8 to 12 are held (📖 `references/ship-step-details.md` § Step 5 item 8: Held note), so nobody is told payments are live. Creating them changes the live provider, so show the user the exact endpoint, events and settings and create them only on their yes. (📖 `references/ship-step-details.md` § Step 4b: Provider switched from test to live; `references/ship-incidents.md` § Live webhook missing after a go-live.)

**Update the task doc with the verified outcome:** flip `Status:`, tick the deploy box, record observed command output (not "deployed ✅"), then grep for the old state and fix each hit with a positive grep control. A status word survives in every summary block that once repeated it (the LLM-CONTEXT header, Quick Start, Task Status and Last Session), so reading the edited section finds only some.

If prod HEAD doesn't match or behavior is wrong: report the mismatch.

**A personal side project on an sslip.io host or raw IP gets `side-domain` in this ship, once Prod Verify passes** (📖 `references/ship-step-details.md` § Step 4b: Side-domain).

### Step 5: Release Note

Frame the note from the task doc (`tasks/**/current.md`), not the changelog, which lists wins one by one and over-claims when work is partial. Repos with no `CHANGELOG.md` follow 📖 `references/ship-step-details.md` § Step 5: No-changelog repos.

**A docs-only push still owes the team post when the team acts on what it carries** (📖 `references/ship-step-details.md` § Step 5: Docs-only post).
Scope the note to everything the push carried, including production changes made outside git. A later ship in the same session rebuilds that one note, unless the user says the earlier one went out. Take the last-deployed version from the commit range, not a CHANGELOG heading this session edited. A note reaching back past this push also falls under the Prerequisites review gate (📖 `references/ship-step-details.md` § Step 5: Release-note scope; `references/ship-incidents.md` 27/11/2026).

1. Read `tasks/**/current.md` (`read-summary`): what's done, deferred, and what the effort *was*.
2. Read the CHANGELOG entries in scope.
3. **The note opens on what was accomplished.** Deferred work closes it; a hand-off to a named person says how in one line, or where the steps are. Regroup by feature: what users could not do before, what they can now.
4. **Raw CHANGELOG text goes to gchat-format unparaphrased.** Count shipped items against the output bullets; a mismatch means something dropped. Cross-check `git diff --stat <last-deployed>..<HEAD>` for user-facing changes (copy, status labels, templates, buttons) a mid-work changelog missed, add them, then format.
5. **A documented tracker's most recent entry sets the format, so open it before formatting.** Its length, structure and voice beat any default; titles drift, so list the newest few by date and read the top one, plus the one before it when they differ. 📖 `references/ship-incidents.md` (stale tracker format).
6. Format with the `gchat-format` skill, invoked even when it ran earlier in the session (📖 `references/ship-incidents.md`, 13/11/2026), unless the project's docs spell out a plain-text format for that destination: then draft to that, and the captures in item 8 are still owed (📖 `references/ship-step-details.md` § Step 5 item 6). Then copy to the clipboard (`pbcopy`). A note drafted without a `Skill` call, where the project doc names bold or bullets or no format at all, shows the skill was skipped.
7. **When the work answers an ask someone posted in Chat, reply to that ask first**, where it was asked and in the sender's voice through `casual-message`; the project's release space follows (📖 `references/ship-step-details.md` § Step 5 item 7; `references/ship-incidents.md`, 19/11/2026).
8. **Where the team reads release notes in a Chat space, the clipboard is not delivery.** A ship that switched a provider to live holds items 8 to 12 until Step 4b's check passes, and a note the user holds for later is saved where the next session looks (both § Held note). When the project docs name the space (or an earlier post sits in it), preview with the Chat send tool in this run; its permission prompt is the one confirmation, so an `AskUserQuestion` before it would be a second confirmation and the preview goes straight to the send. **A note about a changed screen then gets its captures, one per screen it names, as a thread reply under it, in the same run:** thread replies with fewer captures than the screens named mean the change is visible and the post is incomplete. With none from the session, take them at ship time and open each before it goes, keeping only seeded demo data since local and staging hold real customer data (📖 `references/ship-deploy-verification.md` § Release Captures). Docs naming no space prove nothing (📖 `references/ship-step-details.md` § Step 5 item 8: Posting to the space and captures, Chat space discovery; `references/ship-incidents.md` § Release note only on the clipboard).
9. If the project documents an issue tracker (`CLAUDE.md`/`CLAUDE.local.md`), post there in the same run, updating this release's entry rather than duplicating it, and set a posted release-note card to the list's done status (📖 `references/ship-step-details.md` § Step 5 item 9; `references/ship-incidents.md` 25/11/2026).
10. **Close the tracker cards this release finished, when the shipped commits name any** (`Task:` lines; most ships have none), and only once the deploy that counts as shipped is verified: production by default, since a card closed on a staging-only deploy tells the requester it is live, unless the project's instructions say a verified staging deploy counts (production later takes everything). Built work still waiting on the client goes to the board's waiting status. Each card's status gets read back, and a parent card stays open when only one child shipped (📖 `references/ship-step-details.md` § Step 5 item 10).
11. **Answer the sheet row this ship fixed.** When the user asked to fix a client tracker row or a tester's Fail, only that row reaches the reporter, once the deploy is verified where it landed: re-read the row first, append the reply with `cell_append_line` so other people's colours survive (📖 `references/ship-step-details.md` § Step 5 item 11: Re-reading the row, sheet reply rules). The line says what the reporter can now see or do, not that a setting was flipped or something built. The row stays unwritten when it was only context, the fix is partial, someone wrote after the fix, the line would promise something the user did not choose, or the sheet has no documented rule: the draft then goes in Decisions and the row reads "not written" in Client rows (📖 `references/ship-step-details.md` § Step 5 item 11). A posted release note with the reporting row still ending on the client's line means this item was skipped.
12. **Log the release in the user's own work log, when their instructions name one** (📖 `references/ship-step-details.md` § Step 5 item 12). A Cards row with no Work log row, where their instructions name a daily log, means this item was skipped.

## Output

The release note is its own labelled fenced block after the table. **Operator commentary (open items, offers, next steps) sits above the fence**, because the copy label reads "copy everything inside the fence below, nothing outside it"; caveats for Chat readers go inside the fence.

````
## Ship Summary

| Step | Status | Details |
|------|--------|---------|
| Commit | ✅ | [repos committed, commit hashes; skills or CLAUDE.md files over a limit, omitted when none] |
| Push | ✅ | [repos pushed] |
| CI/CD | ✅ | [deploy status per repo] |
| Prod Verify | ✅ | [what you observed on the server: HEAD match, or the shipped behavior itself; ⚠️ not verified with what is missing, e.g. a live webhook the user still has to create] |
| Release Note | ✅ | [posted to <space> at <time>, or why not posted]; text below |
| Images | ✅ | [captures sent as a thread reply, each opened first and named as from the session or taken at ship time; or the ones dropped and why] |
| Cards | ✅ | [cards flipped to done, from `Task:` lines; omit the row when the range named none] |
| Client rows | ✅ | [each row answered: sheet, row, the line written, the status it moved to; omit when the work came from no shared sheet] |
| Work log | ✅ | [the user's daily log row written and ticked, and plan rows the deploy made true; omit only when their instructions name no log] |

[Operator commentary: open items, caveats, offers, status the user should know. Omit if none. The ONLY place commentary goes; a choice the user must make goes in Decisions below, since anything parked here gets read past.]

## Decisions

1️⃣ [what's true now]
   [the question]

(only when the ship left something the user has to decide, after the table; one to four go through one AskUserQuestion call instead of this block; shape and thresholds in `../_shared/references/decision-first-output.md`)

**Release note (posted to <space> at <time>, shown for reference; nothing to send):**

```
[gchat-format output: Google Chat syntax, changes-only]
```
````

The fence's label says what the user still does with it. When the note was posted (Step 5 item 8), the label says where and when. Only a note that went to the clipboard, or was held back, keeps the copy label ("copy everything inside the fence below, nothing outside it"). A Release Note row that says posted takes the posted label.

The release-note fence's closing backticks end the reply.

## References

📖 **Failure modes & recovery:**
- `references/orphaned-commits.md`: recovery
- `references/step4-polling-and-sequencing.md`: Step 4a polling and sequencing
- `references/ci-provider-polling.md`: CI provider traps
- `references/ship-deploy-verification.md`: deploy recipes, aliases, captures
- `references/merge-conflict-resolution.md`: conflicts
- `references/promotion-worktree.md`: promoting from a shared checkout
- `references/ship-step-details.md`: detail behind one-line rules
- `references/ship-incidents.md`: dated incidents
