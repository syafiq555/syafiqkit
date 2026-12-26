# Counting Changed Files: Git Variants by Repo State

The count comes from `git status --short` (`git diff --name-only` misses new files), or from the variant below that matches the repo's state.

## Normal case
```bash
git status --short
```
A multi-repo project needs it in every repo.

## Work Already Committed

The working tree no longer shows committed work, so the count runs off the session's base commit.

### Picking `<base>`

`<base>` is HEAD at session start (or merge-base with trunk if unknown), and stays that for a session that committed its own work.

A session that wrote nothing, or args naming the last release, uses that release's commit as `<base>` (`git log --format=%h -S'"version": "<release>"' -- <version-file> | tail -1`, any one file carrying the version). With no release named or no version file, the newest commit a `/done` Output names (task doc or session log) serves; with none, ask the user for the last release, commit or date before reviewing, since the session-start base gives an empty range.

```bash
git diff --name-only <base>..HEAD
```

### Review scope from a release base

The review scope is the uncovered commits in `git log --oneline <base>..HEAD`. A commit is covered when a `/done` Output names it or it touches only `tasks/**` notes. Everything else is code, including skills, agent files, references, CLAUDE.md and hook-injected rulesets, since a reader acts on them.

A small follow-up is not covered by an earlier wrap-up (27/11/2026: six versions, including a peer's unreviewed push, were live while an empty-session `/done` reported nothing to review).

### When the range comes back empty

**Trap:** the range assumes `HEAD` is the session's branch. In a worktree, a branch you left, or another repo's PR branch, `<base>..HEAD` comes back empty while `git status --short` shows files that aren't yours.

**Recovery:** commit SHAs anchor the work where branch names don't:
```bash
git log --author=<you> --since=<session start> --all --oneline
```

Then diff those directly:
```bash
git show <sha>:<path>
```

This works even when the files don't exist in your current checkout.

## Git Errors: Not a Repository or No First Commit

A missing `git init`:
```
fatal: not a git repository
```

A repo with no first commit:
```bash
git status  # succeeds, reads empty
git diff HEAD  # errors on missing revision
```

**Solution:** the session still has code, so it is **full mode** with only the mechanisms substituted (mtime for the changed-file list, re-read/grep for write verification), per `${CLAUDE_SKILL_DIR}/../_shared/references/verifying-a-write-landed.md`.

The mtime count against session start:
```bash
find . -newermt "<session start>" -type f -not -path './node_modules/*' -not -path './vendor/*'
```

In a non-git project, ownership is sole by construction (that reference has the caveat).
