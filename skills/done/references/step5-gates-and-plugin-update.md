# Step 5: Plugin Capture Gates and Update Logic

Every run answers all three gates in the Plugin row, and a run where none fires skips just the `update-plugin` invoke.

## Gate A — Skill Signal

A skill that misfired, a workflow step that was wrong, a trigger that missed or an absent rule that caused a mistake is worth capturing. Most runs have none, and a session where you fixed something is likelier to have one.

**What counts as a signal:**
- A deviation you caught (you declined to follow a step or worked around something)
- A workaround you typed into an agent prompt

**What does NOT count:**
- Merely using skills successfully
- A correct-looking step that went as planned

Each signal is recorded as the instruction the skill or docs lacked, and its fix belongs in the agent file or docs, since one left in a prompt is gone with that run.

## Gate B: Session Wrote to the Plugin Tree

The measure is the whole tree, committed work included, since a shipped `tools/` change leaves an empty status and a skill-only filter misses it (18/11/2026: a Chat tool was built, reviewed and pushed, and `update-plugin` never ran). A `tools/` change carries a skill's routing and changelog duties, so it fires Gate B too.

**Gate B says the plugin tree changed, which is silent on whether a skill misled you**: reverting a bad edit erases its evidence (measured 2026-09-03: a session reverted its own edits, leaving an empty status and a "gate did not fire" report, and two invocations later the same signal patched five files).

```bash
# Run from the plugin checkout (CWD), not git -C <path>, which walks up to enclosing repos
git status --short
git log --oneline --since="<session start>"
```

The checkout is shared by every project, so it may carry another session's work, and getting ownership wrong ships someone else's in-flight work under your version bump. A file's modification time gives the first cut: one stamped outside your session's window drops out (earlier = prior work, later = peer writing concurrently), and an emptied list means Gate B did not fire.

A clean mtime pass is not ownership. For anything you don't remember editing, `git diff HEAD -- <file>` settles it, since a foreign edit is recognisable on sight. `HEAD` matters: a bare `git diff` misses the staged plane the harness auto-stages your own work into, so it reports your files as foreign.

See `${CLAUDE_SKILL_DIR}/../_shared/references/diff-ownership.md` for the full logic.

**Gate B re-fires on work already routed**, since committed files stay visible to every later `/done`. Nothing new since the last `update-plugin` run means the gate is satisfied; a genuinely new signal means invoking scoped to it. The CHANGELOG head is worth a look too: the signal may already be captured, and two bumps in one afternoon collide.

## Gate C Examples

Reaching an outside system (an API, a Google file, a vendor portal) can call for a plugin MCP server rather than a skill (`gsheets-mcp` gained its export tools this way). Other reusable work built inside a project: a generator or checker whose logic names nothing project-specific; a multi-step procedure worked out by trial and error; an API call hand-rolled with `curl` and a minted token.

A skill, extended skill or MCP server is hours of work and ships to every project, so the choice is the user's: ask before building one.

## Reporting Gate Findings

The report names, for each surviving file, which of these happened:

- **Replaced** — a rule replaced one already there
- **Routed** — content moved to `references/`
- **Grew** — the file grew and no retirement was available

The third answer is legitimate and worth stating plainly, since a silent default is how a corpus reaches 2:1 additions-to-removals with every individual rule justified.

## Plugin Update

With all three gates answered, `syafiqkit:update-plugin` is invoked, and what it does depends on who runs it:

- **Owner** → patch the skill files + version bump + CHANGELOG
- **Consumer** → draft and offer to file as a GitHub issue upstream

