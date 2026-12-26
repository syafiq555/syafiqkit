# Delegating a CLAUDE.md Prune

This serves Step 4 of `update-claude-docs`, once a prune is decided. It holds the three checks behind the spawn decision (floor, ownership, finished edits), the spawn decision table, and the agent prompt.

After Steps 1–3, pruning goes to the project's own `claude-md-pruner` agent where one exists, so look for it first.

The table turns on the pruning floor, which only you can compute at this step, so measure it first: the file's current line count and this session's net delta to it (procedure in `../../_shared/references/verifying-a-write-landed.md`, which varies by VCS and project setup; size-based skips in `../../_shared/references/declared-budget.md`). Left until Step 5, an unmeasured floor defaults to "not under the floor" and the gate spawns the pruner on a stale premise.

Ownership needs the same fresh look: a check from Steps 1–3 is stale, since a peer can start editing mid-run, so re-run the diff-content check (`../../_shared/references/diff-ownership.md`, which also defines "contested") against the file you are about to hand the pruner.

A background prune is safe on a file whose edits are finished. The pruner reads the file at start, so an entry added mid-edit can be deleted on a premise your later edits invalidate; with edits still open, finish them first or hold the pass.

A spawn against a skip case is at best a no-op; against a contested file it destroys a peer's uncommitted work.

| Agent found? | Action |
|-------------|--------|
| Yes, but the file is **contested** (per the re-check above, not Steps 1–3's) | **Skip the spawn** — pruning is a restructure, which `SKILL.md`'s ownership policy already forbids on a contested file. Report the size against budget, and land the deferral somewhere durable per `diff-ownership.md`'s contested-file table rather than only in this transcript |
| Yes, no pruning decision declared, not contested, and the file is not under the floor | Launch `subagent_type: "claude-md-pruner"` with file paths to scan |
| Yes, but pruning/splitting is recorded as **decided**, OR the file is under the floor | **Skip the spawn** — report current size against the file's own budget instead |
| No | Skip pruning: an inline pruning prompt would lack the agent's classification rules and safeguards |

**Agent prompt**: `Prune these CLAUDE.md files: [list paths]. Run in background.`, plus the sections you wrote in Steps 1–3, named explicitly, since the agent re-checks ownership itself and your uncommitted writes are what it will find. Without that list it cannot tell your edits from a third session's, which leaves it to refuse a legitimate dispatch or prune a peer's work. Lost uncommitted work does not come back, and this agent holds `Bash` and `Edit`, so a file slice scopes what it *reads* and never what a `git` command it runs *touches*. So the prompt also carries the repo-wide verb ban, written into it verbatim (unenforced: the tool grant still allows each one): `stash · checkout -- . · reset · clean · restore · commit · push`. 📖 `../../_shared/references/agent-prompt-verb-ban.md` for why each verb is on the list and how to check any agent's real tool grants.

The agent owns its classification rules, litmus tests and never-delete safeguards, so leave its instructions as they are.
