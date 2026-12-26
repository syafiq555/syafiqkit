# Banning repo-wide verbs in a spawned agent's prompt

A ban left in a rules file the agent is told to read may not reach it: on 28/11/2026 a haiku agent briefed "read common.md and follow it", where the ban lived, committed and pushed. So the ban goes in the prompt's own text.

Every agent this plugin spawns holds `Bash`, including the ones whose role reads as read-only — `Explore` carries `Bash Write Edit`, `claude-md-pruner` carries `Bash Edit`, and the reviewers carry `Bash`. Verify with:

```bash
awk '/^tools:/{f=1;next} f&&/^[a-z]/{exit} f&&/^  - /{printf "%s ", $2}' .claude/agents/<name>.md
```

These verbs destroy uncommitted work or rewrite shared state, so name them as off-limits in the prompt of any agent you dispatch:

```
stash · checkout -- . · reset · clean · restore · commit · push
```

The first five are repo-wide and destroy uncommitted work that no partition protects — a file slice scopes what an agent *reads*, never what a `git` command it runs *touches*. The last two are outside any review or doc agent's mandate and rewrite shared state.

A one-agent dispatch is not safer than a fan-out; the exposure is per-agent, not per-batch. An agent that runs one of these leaves every other check green, because the work it destroyed is exactly the work nothing else was tracking.

**Package-manager installs are the same kind of verb for the dependency folder**, so name them too: `npm install`, `npm ci`, `pnpm` (any subcommand, `pnpm exec` included), `yarn`, `composer install`/`update`, `pip install`. `node_modules` and `vendor` are shared like the test database: every build, test copy and peer session links to the one folder. On 21/12/2026 a review agent type-checked with `pnpm exec tsc` in an npm project; pnpm installed itself, swapped `node_modules` for its own symlinks and left `pnpm-lock.yaml` behind, and only `npm ci` restored it. The prompt also needs what to run instead: `npx tsc --noEmit`, or the project's own script.

**The same prompt asks for commands that run without a question**, since a command Claude Code cannot read stops the agent until the user answers by hand. Four habits do it: full paths and no `cd`; one job per command, with no loop, heredoc or `$( )`; a script written to a file first, then run by one plain command (`node -e '...'` for an agent with no `Write`); and new output in a new folder, so nothing needs deleting. On 24/12/2026 a design judge's `cd /tmp/x; rm -f el/*; python3 - <<'EOF'` stopped a scoring round on a permission prompt until the user answered it.

**And it asks the agent to leave nothing running**: each background command or wait loop it started has exited or been stopped before it reports, and a wait has an iteration cap. A leftover loop holds the machine and keeps the agent listed as working long after its report. Once it reports, check `ListAgents`; `TaskStop` ends one that is still listed as working.

This is a **delegation** rule — what you put in a prompt. The superficially similar rule in `diff-ownership.md` and `contested-doc-sections.md` is self-directed (you hold these verbs back yourself when clearing contested work); both can apply at once and neither implies the other.
