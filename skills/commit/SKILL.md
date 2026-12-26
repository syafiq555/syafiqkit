---
name: commit
description: >
  Create git commits from staged changes, in single repos or multi-repo projects. Use whenever staged work is
  ready to be recorded in git. Phrases: "commit", "commit this", "commit
  staged changes". Pushes only on "commit and push" or "/commit push"; a plain commit never pushes.
---

# Git Commit

The goal is one or more commits that hold exactly this session's work, each subject describing what its feature does, with the changelog and task docs still telling the truth about what was committed. The user's checkout is often shared with peer sessions, so most of the care here is about not taking what is not yours.

## Workflow

The `gitStatus` context block at conversation start is a snapshot of the invoking directory only, taken at session start. It says nothing about nested repos, so run `git -C <subdir> status -s` for each nested repo before concluding what's in scope.

1. **Find repos to commit.** Check the working directory for staged changes, then subdirs for nested `.git` repos with staged changes. Skip any repo with nothing staged.

2. **Changelog gate.** If staged changes include user-visible fixes, features or improvements, add an entry to the **workspace-root `CHANGELOG.md`** (the top-level one above all sub-repos), not the sub-repo's own, even when committing inside a nested repo. A standalone single-repo project updates its own `CHANGELOG.md`. Do this without asking the user first.

   Read the root `CHANGELOG.md`, find or create today's `## [YYYY-MM-DD]` heading (always a dated heading in place of `[Unreleased]`; version numbers go inline in bullet text, in place of headings), and prepend a bullet under `### Fixed`, `### Added` or `### Changed`, tagged `- [<repo-name>] <description>`. Read `git diff HEAD -- CHANGELOG.md` there first: lines that are not yours mean a peer is in it, so leave it unstaged and commit it with `commit-own.py` (Ownership below), your bullet in the copy. Otherwise stage it with `git add <path-to-root>/CHANGELOG.md` (e.g. `../CHANGELOG.md` from a sub-repo); it lives outside the sub-repo's `.git`, so it goes in the root repo's commit, or a standalone `docs` commit in root.

   Judge the entry against the diff, not against its mere presence. A staged diff often bundles several independent user-visible changes built across sessions, so each distinct behaviour gets its own bullet even when today's heading already exists. And an existing entry is a claim to check: follow-up work often *reverses* what an earlier commit's entry described (a unit-per-invoice rule changed to one invoice per cycle), and both commits ship as one feature, so rewrite the sentence the diff contradicts. A second bullet beside a now-false one leaves the release note stating both.

3. **For each repo with staged changes**, read the diff (`git diff --staged --stat` and `git diff --staged`), then work through the following.

   **Ownership.** A commit takes whatever is staged, and on a shared checkout the index often holds peer work, so classify each staged path by content, not by assumption (📖 `../_shared/references/diff-ownership.md`). Committing a peer's files or stranding yours is the cost of a wrong guess, so: if a path is not yours, commit only your paths with `git commit -- <paths>`, and never run a bare `git commit` or `git add -A` on a shared index, including when splitting into several commits (each gets its own pathspec; unenforced, no hook in this plugin blocks it). When ownership is unclear, show the user the foreign list. A process check (`pgrep` for a test runner) says nothing about ownership. Measured 2026-10-01: a "commit and pull" took 331 pre-staged files, most belonging to three live sessions, after checking only for running tests. If you are about to commit more paths than this session edited, that is the symptom.

   The opposite error is as real: a handoff saying files "belong to another session" is a claim from when it was written. Run `ListAgents`; with no live session in this checkout those files are unowned work, and on "commit everything" or "ship everything" they are in scope (15/11/2026: four such files were left out of a ship until the user said "There's no other session running, u shouldve checked").

   For a long or computed path list, write one path per line to a file and pass `--pathspec-from-file=<file>` (run `git add --pathspec-from-file` first for untracked paths, which a pathspec commit refuses). A shell expansion over a list holding deleted files was refused by Claude Code's removal safety check, which cannot tell what the shell will run. A pathspec is not enough in two cases: a peer's hunk sits inside one of your files, or the repo's pre-commit hook stashes the tree (husky + lint-staged does). `python3 <this skill's base directory>/scripts/commit-own.py -F <message file> --content <shared path>=<its copy with only your lines> --add <wholly your files>` commits exactly that from a private index and brings the shared index up to date; run it with `--dry-run` first (📖 `../_shared/references/diff-ownership.md#peer-hunk-in-your-file` for making the copy). `commit-own.py --copy <shared paths>` makes those copies. Without `python3`, try `python` or `py -3`; with none, stop and tell the user, since a pathspec commit takes the peer's lines. A stashing hook also needs `--no-verify`, with its checks run by hand on your paths and said in the commit body, since skipping a hook is a decision the next reader should see.

   **Task docs.** A diff shows what changed, not what the feature is or whether it may be committed, so read the staged task docs before choosing a subject. For each staged `tasks/**` doc (and each staged file a `.claude/syafiqkit.json` `taskDocs` pattern names, which has its own shape: 📖 `../_shared/references/task-doc-setting.md`), read its Quick Start in full and each section a staged hunk sits in; its `Status:` line is a heading that points there, not content to report. A commit precondition in a Quick Start ("commit only when the user asks", "commit by pathspec only", "shared with another session: commit only our hunks") gates the commit: check it before the first `git commit`, and when it is unmet, stop and show the user. A staged `decisions/*.md` usually offers the best wording for the body. A subject written from a diff hunk, or a doc read that was only a grep of its Status line, is the symptom of skipping this.

   **Scope and message.** When staged changes span several features, make one commit per feature, because a single commit cannot be reviewed or reverted by feature; "commit all" settles ownership, not history structure. Write each subject from that group's diff and task doc, not from path names (measured 2026-10-07: titles guessed from `Mail/` and `Onboarding` paths were wrong for two of nine commits, one removed a step rather than "scoping" it, and cost a second force-push). Where peers' hunks share the worktree, build each commit with `commit-own.py` (above), so only your lines move. When one file's hunks belong to different features and per-hunk staging is impractical, group by file set and say in the final message which commits carry a neighbouring feature's hunks.

   Type is one of `feat`, `fix`, `refactor`, `chore`, `docs`, `perf`; the highest-impact type wins regardless of file count (a user-visible feature co-landing with a refactor is `feat`). Scope comes from file paths (`app/Services/Workshop/*` becomes `workshop`). Subject: `<type>(<scope>): <description>`, lowercase, no period, imperative, max 72 characters. Read `git log --oneline -5` first: a recent commit may already name the feature, and then the subject says what this batch adds on top.

   When the session worked a tracker card (a ClickUp, Jira or Linear task the request linked or named), end the body with `Task: <card URL or id>`, one line per card. `ship` reads these lines to close the card after the production deploy, and a session started after `/clear` has no other way to know the card exists. No card, no line.

   **Docs reflect committed state.** Check `tasks/**/current.md` for docs whose *files* appear in the staged set, even if the doc itself isn't staged. A doc's status belongs to its own feature; status read from a neighbouring doc lands in the message wrong. A staged doc from a domain your code didn't touch may record LIVE state (fixtures bought on production, a flag set on one environment) rather than BUILD state; that standing fact survives into whatever ships next, so carry it forward even when the commit is unrelated.

   Staleness is checked mechanically on purpose: `grep -n -i "uncommitted\|not yet pushed\|pending"` over those docs, and any hit means `task-summary` refreshes the doc. Every pre-commit line about "uncommitted" work is true at the moment it is written, which is why "is this hit really stale?" is an unreliable question to answer in the moment (D37; D57 in `tasks/plugin-maintenance/doc-condensation/decisions/bloat-generator-fixes.md` rejected relaxing it to judgment). The one carve-out is lexical: skip code-shaped tokens (camelCase, kebab, quoted strings like `pending-step chip`), which are domain terminology, and say which hits you skipped and why, since a silent skip looks identical to a doc with no stale markers. If `task-summary` already ran this session, grep after the fix to confirm the claim is resolved and skip a re-run when the grep is empty. Also run `grep -rl` across `tasks/**/*.md` for status claims about the features you're committing (e.g. "deferred pending backend work") and flip stale "deferred", "scoped" or "not built" language to match what shipped. Run it per repo from that repo's own root: grep does not see across repo boundaries, and a two-repo feature often leaves its stalest claim in the other repo's docs. `/ship` overrides this gate (`skills/ship/SKILL.md` Step 2). This gate's `task-summary` run satisfies `/done` Step 4 only when a real run happened, not when the hit matched code-shaped tokens; `/done` Step 4 scans independently (`skills/done/SKILL.md` Step 4).

   **Verify the commit.** Run `git show --name-only --format="" HEAD`, then `git status --short`, and read the file list against what you staged: a pre-commit hook can widen a commit after your last look, and `git log -1 --oneline` cannot see it, since one subject prints identically whether the commit holds your six files or the whole tree. Hook output showing `stash`, `Backing up original state` or `Applying modifications` means the staged-column reading you took earlier no longer describes what was committed. If the commit came back wider than staged, `git reset --soft HEAD~1` returns the commit's files to the index, then `git reset -- <each path the commit added beyond what you staged>` unstages just those, since a bare `git reset` would also unstage a peer's staged files on a shared checkout; re-commit with `--no-verify` and say so in the body. A commit made with `commit-own.py` is checked by its own output instead: where it says a hook widened the commit or left a path alone, show the user and leave the index as it is, since a reset or a plain `git commit` takes or drops what the peer staged. A pathspec scopes files, not hunks, so before committing a file another session also touched, read `git diff HEAD -- <path>` hunk by hunk and commit only yours (📖 `../_shared/references/diff-ownership.md#peer-hunk-in-your-file`).

4. **Validate.** No secrets committed (a committed secret is public the moment anyone pushes, and a later commit does not remove it from history), and the type matches the changes.

5. **Push, only if the user's invocation includes "push".** A plain commit never pushes. Per repo, check `git status -sb` for tracking state. With an upstream, `git push`, unless `git status -sb` shows `[behind N]`, where the push would be rejected. A rebase needs a clean index and a stash takes peers' staged work with it, so never pull or stash in the shared checkout; run `scripts/sync-push.sh` (`<this skill's base directory>/scripts/sync-push.sh`, the directory printed when the skill loaded) from the repo root. It replays your commits onto the remote tip without touching files, drops any the remote already holds, pushes, then moves the local branch to what it pushed, rewriting only paths whose working copy still matches one side. Exit 1 means a real conflict and nothing changed. Exit 2 means the remote is updated but a listed path holds a peer's edit, so the local branch stayed put: tell the user which paths. A hand-made throwaway worktree that cherry-picks and pushes is what this replaces: it leaves the local branch behind its own pushed copy, and every later push then shows "ahead N, behind M" over commits already upstream (beacon-mart 17/11, three times in one day).

   Two acts need the user's yes first because neither can be recalled: a force-push replaces commits already on a remote, and creating a new remote branch (no upstream, `git push -u origin <branch>`) is visible and hard to reverse. Both are unenforced; the confirmation is yours to ask.

## Commit Format

```bash
git commit -m "$(cat <<'EOF'
<type>(<scope>): <message>
EOF
)"
```

## Anti-Patterns

| Avoid | Instead |
|-------|---------|
| `fix: fixed stuff` | `fix(auth): resolve token expiry race condition` |
| `update code` | `refactor(orders): extract validation to service` |
| `wip` | `chore: wip - <context>` or don't commit |
| `refactor` when a user-visible feature also landed in the same staged set | `feat` — highest-impact type wins regardless of file count |
