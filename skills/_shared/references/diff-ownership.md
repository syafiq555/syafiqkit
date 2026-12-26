# Determining Which Files in a Diff Are YOURS

Referenced by skills whose steps branch on file ownership (commit, done, task-summary, read-summary). Apply before any step that writes, partitions, or scopes agents across a working tree.

**Rule:** classify by diff **content**, because the harness auto-stages edits and your own writes land staged (`M `) exactly like another writer's pre-existing staged work, which leaves the status plane with no ownership signal at all.

Read the file's diff against `HEAD` and look for a string this session introduced; finding one makes it yours, and finding none makes it someone else's.

**Diffing against `HEAD` is the load-bearing part.** A bare `git diff` reads only the unstaged plane and `--cached` only the staged one, so either alone comes back empty on a file living in the other plane and reports the work as foreign. A real run classified 8 of its own 11 files as another writer's this way, every one exiting 0 with no error to notice.

The same split misleads when you check that your own edit landed. `git diff HEAD --stat` compares HEAD to the working tree, so it goes empty the moment the working copy is right, while the staged copy can still hold the value you just undid (a reverted version bump: disk says one number, the index another). `git status` then shows `MM` and a peer reading the tree sees the old state. `git status --short` distinguishes them; `git show :<path>` reads what's actually staged.

**Mtime is not the cheap version of this check.** Concurrent sessions in one checkout work the same window — a measured case had a peer's writes at 17:48–17:49 against this session's at 17:50–17:51, interleaved. Timestamps answer precisely and confidently yet say nothing about who wrote: treat one as evidence about *when* only, and settle ownership on content.

The string settles it only if your session alone could have written it, such as an identifier you added, a filename you created or a phrase from a rule you drafted. A word from the surrounding prose matches the other writer's copy too — and so does **a version number, which is the trap worth naming**, because a peer bumping in the same window writes that same string into their own changelog heading. Grepping `1.140.6` classified a file as owned whose diff was entirely someone else's release notes. A marker is safe when the peer had no reason to type it, which a shared version never satisfies.

⚠️ **The failure is silent and inverts the guard.** Reading `M ` as "someone else's" scopes every downstream step to almost nothing — agents review an empty slice, doc skills skip the docs you changed, and each step reports success. It shows as a file you edited minutes ago classifying "pre-existing", or you owning one file out of a large diff.

⚠️ Both planes can be true at once. A file you edited that *also* carries another writer's staged work is contested-and-yours — treat it as contested (don't clobber) while still counting it in your own scope.

⚠️ **A whole-file rewrite of a structured file destroys a peer's staged work, and correct parsing is what makes it invisible.** JSON, YAML or a locale bundle has no anchor to mismatch: parse, mutate, serialise, and every value round-trips exactly, but keys the peer staged after your read are absent from the object you write — a silent deletion no assertion inside the script can catch. Measured 2026-09-10: adding four keys to a shared `common.json` this way produced 27 insertions and 14 deletions, the deletions being another session's onboarding copy, and it surfaced only because the diff stat was implausible for four keys. So before serialising a whole file you did not write all of, stop: that write can delete a peer's work. `Edit` per key is the way in even where a script is the obvious instrument, since it fails loudly on a stale anchor instead of quietly on a stale read, and where a script is genuinely warranted, run `git diff --stat` immediately after and read the change count against what you intended to add.

This rule only sees a peer that has already written, so where one is plausible, open the session with `cross-session-messaging.md`, which finds it before the collision.

**In a project with no git repo, the command above errors rather than answering** (`fatal: not a git repository`), and so does every variant of it — there is no diff plane to classify against, so nothing here degrades gracefully. Ownership falls back to sole-by-construction, which is weaker than it sounds: `cross-session-messaging.md` is the only remaining way to learn a peer exists, and an empty listing isn't proof. `verifying-a-write-landed.md` carries the detection command and the rest of the substitutions. Note the caution inverts from the usual reassurance — with no stash, no `checkout --` and no reflog, anything a peer or an agent overwrites is unrecoverable, so a case this file would normally call merely contested is closer to fatal.

## When a file you must patch is contested

Leave the file unedited, since the peer's work sits in it, and report the finding now. Put the rule where it survives:

| Situation | Action |
|-----------|--------|
| The rule is shared by 2+ skills anyway | Write it to `_shared/references/<topic>.md` — the canonical home regardless — and add pointers from whichever callers are free |
| Only the contested file needs it | Write the finding into the run's report and name the exact edit owed, so the next session applies it in one step |
| A peer asks you to write it because the file isn't theirs | Check who contests it before agreeing. A file can be contested by a *third* session, and taking the write then relocates the collision rather than resolving it |

For that last row: this file and `contested-doc-sections.md` otherwise assume two parties, where "not mine" implies "free". With three sessions it doesn't — the target can be mid-write by someone neither of you has messaged, so settle it by the diff's content, not by who asked.

The same holds for an agent's write: an editing agent (pruner, rewriter, simplifier) holding `Edit` treats a contested file like a clean one unless its brief says otherwise. Re-check ownership where you dispatch, not where you first looked.

A skipped dispatch takes the table's second row: name the deferred work and the file it is owed against in something that outlives the transcript (the run's report at minimum, and the task doc's next-steps section where one exists), since the session that resolves the contest is usually not this one.

A dictated edit also asserts behavior in files you have not read, and landing it makes you the author of those claims in a team-visible file, so ask for the diffs and verify them, or decline and let the party who can verify write it.

These verbs are repo-wide and take the other writer's uncommitted changes with them, unrecoverably, so never `git stash`/`checkout -- .`/`reset`/`clean`/`restore` to "clear" contested work (unenforced: no hook or deny rule refuses them).

⚠️ **The same verbs are equally unsafe pointed at your OWN work**, and can lose it, so don't stash your own edits to test whether a failure is yours. Stashing your own file to answer "is this failure mine?" passes every peer-protecting guard (the agent-prompt verb ban included) while being the same repo-wide operation. On an auto-staged tree a plain `git stash push` can `pop` back *silently incomplete*: a new file is deleted outright, a modified one reverts to HEAD, and `git status` renders the result as a clean tree with no `UU`, no conflict markers and nothing for a marker-grep to find. Measured 2026-09-10 — two files lost for an hour, surfacing as a bundler's "failed to resolve import" that presented first as an E2E locator regression and then as a layout bug, none of which pointed at git.

Two habits close it. **Read a baseline without moving anything**, since `git show HEAD:<path>`, `git diff HEAD -- <path>`, or a second worktree at HEAD all answer "was this failing before?" while the working tree stays put. And **run the restore as its own command** and read what it prints, because `git stash pop >/dev/null && echo restored` prints success on a failed pop. Recovery, once it happens, is `git checkout stash@{0} -- <path>` per file rather than a second `pop` — a stash on a shared checkout holds several sessions' work and popping it wholesale is its own collision.

## When a peer's hunk sits inside a file you are committing {#peer-hunk-in-your-file}

**A pathspec scopes FILES, not hunks.** `git commit -- <file>` takes the whole worktree copy, so a peer's in-flight key in a shared locale file, CHANGELOG or doc paragraph ships under your message. `git show --name-only` cannot reveal it either — the file list is exactly what you intended. Build the commit from a temporary index, which leaves the shared one alone:

```bash
export GIT_INDEX_FILE=/tmp/my-commit-index && git read-tree HEAD
git update-index --add <files that are wholly yours>
# shared file: write HEAD's copy plus only your lines to a scratch file, then
git update-index --cacheinfo 100644,$(git hash-object -w <scratch>),<shared path>
git diff --cached HEAD            # read every hunk: yours only
git commit --no-verify -F <msg> && unset GIT_INDEX_FILE
```

⚠️ **`git commit-tree` writes an empty commit without complaint**, where `git commit` would refuse one. If the `update-index`/`add` step failed, the scripted chain still moves the branch to a commit carrying no files. zsh makes that failure likely: it does not word-split `$PATHS`, so a space-separated list held in a scalar reaches git as one path that doesn't exist. Hold the paths in an array (`P=(a b); git add -- "${P[@]}"`), and move the branch only when `git write-tree` differs from `git rev-parse HEAD^{tree}`.

`--no-verify` is needed when a pre-commit hook stashes the tree (lint-staged does), since that restores the peer's files into your commit; the flag skips the hook's checks too, so run them on your paths by hand first and say so in the body. ⚠️ **Afterwards the shared index still holds your PRE-commit copies** (`MM` in `git status`): a peer's next bare commit would silently revert your change. `git add` each of your paths so index matches worktree, then confirm `git diff --cached HEAD -- <shared path>` shows only the peer's hunks. A path you committed from a worktree copy the shared index never held has no index entry to match: `git add` it or `git reset -q -- <path>` (both leave the index at HEAD for that path), and `git diff --cached --name-only` must then come back empty for your paths.
