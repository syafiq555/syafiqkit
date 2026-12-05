# Step 5: Plugin Capture Gates and Update Logic

Every run answers all three gates in the Plugin row; only the `update-plugin` invoke is skipped when none fires. Gate C's test question sits in the SKILL.md step (answered in the moment); its examples are below. When a gate fires, invoke `syafiqkit:update-plugin`, which owns everything downstream.

## Gate A — Skill Signal

Capture if a skill misfired, a workflow step was wrong, a trigger missed, or an absent rule caused a mistake. Most runs have none.

**What counts as a signal:**
- A deviation you caught (you declined to follow a step or worked around something)
- A workaround you typed into an agent prompt

**What does NOT count:**
- Merely using skills successfully
- A correct-looking step that went as planned

For each signal: record what instruction the skill or docs lacked. The fix belongs in the agent file or docs, not in the prompt.

**Gate A is answered by recalling the session, not by status command.** Did a skill send you somewhere wrong? Did you correct a step mid-execution? Did you work around an instruction? A `git status` cannot answer these. On any session where you fixed something, treat Gate A as likelier.

## Gate B: Session Wrote to the Plugin Tree

Measure the whole tree, committed work included: a shipped `tools/` change leaves an empty status, and a skill-only filter misses it (18/11/2026: a Chat tool was built, reviewed and pushed, and `update-plugin` never ran). A `tools/` change carries a skill's routing and changelog duties, so it fires Gate B too.
```bash
# Run from the plugin checkout (CWD), not git -C <path>, which walks up to enclosing repos
git status --short
git log --oneline --since="<session start>"
```

The checkout is shared by every project, so it may carry another session's work. **Settle ownership:**

1. Compare each file's modification time against your session's start
2. Files stamped OUTSIDE your window drop out (earlier = prior work, later = peer writing concurrently)
3. If the list empties, Gate B did not fire

**Important:** A clean mtime pass is not ownership — read `git diff HEAD -- <file>` on anything you don't remember editing, since a foreign edit is recognisable on sight. `HEAD` matters: a bare `git diff` misses the staged plane the harness auto-stages your own work into, so it reports your files as foreign. Getting this wrong ships someone else's in-flight work under your version bump.

See `${CLAUDE_SKILL_DIR}/../_shared/references/diff-ownership.md` for the full logic.

**Gate B re-fires on work already routed.** Once files land in a session commit they stay in `git show --stat` for every later `/done`. A second run sees the same hit with nothing new, which reads as unrouted. Ask what changed since the last `update-plugin` run: nothing new means the gate is satisfied. A genuinely new signal means invoking scoped to it. Check the CHANGELOG head too: the signal may already be captured, and two bumps in one afternoon collide.

## Reporting Gate Findings

For each surviving file, say which happened:

- **Replaced** — a rule replaced one already there
- **Routed** — content moved to `references/`
- **Grew** — the file grew and no retirement was available

The third answer is legitimate and worth stating plainly; what it is NOT is the silent default, which is how a corpus reaches 2:1 additions-to-removals with every individual rule justified.

## Gate C Examples

The reusable part is often reaching an outside system (an API, a Google file, a vendor portal), so a plugin MCP server can be the answer rather than a skill (`gsheets-mcp` gained its export tools this way).

Other reusable work built inside a project: a generator or checker whose logic names nothing project-specific; a multi-step procedure worked out by trial and error; an API call hand-rolled with `curl` and a minted token.

The ask comes before the build because a skill is hours of work and ships to every project, so the choice between a skill, an extended skill and an MCP server belongs to the user.

## Plugin Update

Invoke `syafiqkit:update-plugin` once all three gates are checked:

- **Owner** → patch the skill files + version bump + CHANGELOG
- **Consumer** → draft and offer to file as a GitHub issue upstream

Either way the finding survives.

## Gate Rationale

**Gate B is a *file-modification* test and cannot answer whether a skill misled you, it only says the plugin tree changed.** Reverting a bad edit erases the evidence Gate B looks for, so better defect handling makes the gate likelier to report nothing (measured 2026-09-03: a session reverted its own edits, leaving an empty status and a "gate did not fire" report, and two invocations later the same signal patched five files).