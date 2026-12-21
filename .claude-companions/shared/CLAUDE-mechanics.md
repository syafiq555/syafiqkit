# Plugin mechanics

Companion to `CLAUDE.md` § Plugin Architecture. `CLAUDE.md` keeps the hard rules and the placement table; this file keeps the mechanism behind them. Read the section a pointer names before the moment it names. Fuller incident history is in `docs/ARCHITECTURE.md` § 13 (Plugin design history).

## Plugin Architecture {#plugin-architecture}

### Skill and Command Structure {#skill-structure}

Read before writing or editing skill or agent frontmatter, or before spawning agents.

- **Skill frontmatter**: `name` defaults to the directory, and `when_to_use` adds extra triggers and shares `description`'s cap, so a long one eats the description's budget. `allowed-tools` pre-approves for one turn and `disallowed-tools` removes tools while the skill is active.
- **Listing budget**: all descriptions share one listing budget, 1% of the context window by default. Past it, the least-used skills lose their descriptions and stop auto-firing.
- **Reload**: the reload output reads like confirmation while a new skill's `description` is missing: the skill is invocable and never auto-fires (measured 2026-09-17 on two skills created in-session).
- **Compaction**: only each skill's first 5,000 tokens re-attach after compaction (25,000 shared, most recently invoked first). This corpus runs 4.46 bytes per token, so `bytes ÷ 4` over-reports by about 12%.
- **Subagent context**: a subagent inherits the CLAUDE.md hierarchy, never the parent's conversation (a `fork` inherits everything). Built-in `Explore` and `Plan` skip CLAUDE.md, which is why the Bootstrap pattern has them read it at runtime.
- **Agent templates**: `skills/agent-setup/templates/*.template.md` define project-local agents that read CLAUDE.md at runtime. Frontmatter: `tools:` (allowlist; omit to inherit every tool), `disallowedTools:` (resolved before `tools`), `memory`, `skills` (preloads full text at spawn), `permissionMode` (ignored for plugin subagents). Other fields: `code.claude.com/docs/en/sub-agents.md`.
- **Named agents**: six identical spawns gave one report and five silent completions (#27), so a run whose reports arrived proved nothing. See `docs/ARCHITECTURE.md` § 13.
- **Grants read as a whitelist.** A skill that spawns agents needs no `Agent` entry (`done`, `ship`, `agent-setup` omit the line). Unlisted tools stay callable; read as a whitelist, the grant makes one look blocked when it isn't. Verified against `code.claude.com/docs/en/skills.md`, 2026-08-20.
- **Subagent recursion.** A subagent can spawn subagents three layers deep (verified 2026-08-20); the only mechanical stop is omitting `Agent` from `tools:`.
- **Naming an agent.** Set `name:` on `Agent` when you need mid-flight addressability (correcting an agent, reclaiming a file), because a named agent's plain-text final output never reaches the caller (`CLAUDE.md`).

### Where a rule goes, by when it must fire {#rule-placement}

Read before choosing where a new rule lives, or before moving one.

- **Headless read-only runs.** `Skill(<one skill>)` in an allow list still let other skills load, because a skill pre-approves its own `allowed-tools`. `Bash(git branch *)` created a branch, and `Bash(git diff *)` wrote a file through `--output`. Measured 27/11/2026 under `dontAsk`, and the skill case also under `default` with `--permission-prompts none` (`headless-watch`'s mode). The deny list lives in `hooks/src/prompt/enhance.js` (`FORK_DENIED_TOOLS`) and `skills/headless-watch/scripts/watcher.sh` (`DENIED_TOOLS`). **Pass the prompt on stdin** (`echo "<prompt>" | claude -p --model sonnet --plugin-dir <checkout> --allowedTools "Skill,Read" --disallowedTools "Write,Edit,Bash,Agent"`): both tool flags take a list, so a positional prompt after them is swallowed as tool names ("deny rule 'our' matches no known tool", 12/12/2026).
- **Steering Claude off a built-in tool (WebFetch, WebSearch).** A plugin's `hooks/hooks.json` can register a `PreToolUse` hook that denies with `permissionDecisionReason` shown to Claude, and it fires inside subagents too ("Hooks from settings files, managed policy settings, and plugins also run inside subagents", `code.claude.com/docs/en/hooks.md`). A bare `"deny": ["WebFetch"]` hides the tool entirely ("removes the tool from Claude's context entirely", `permissions.md`), but the plugin manifest has no settings file, so no plugin can ship a deny rule; `CLAUDE_CODE_DISABLE_WEB_FETCH=1` is the env switch (no WebSearch twin). Deny rules win over a hook's `allow`. MCP tools are deferred until searched for, while built-ins are not, so a replacement tool sets `_meta["anthropic/alwaysLoad"]: true` to be seen beside them (`mcp.md`). All read 04/12/2026; `tools/webread-mcp` took the gentle route (instructions plus `alwaysLoad`, no hook) and fresh headless sessions picked it 3 of 3.
- **Moving a rule.** Moving it within an equally unread file changes nothing; it has to change loading row (`docs/ARCHITECTURE.md` § 13, the eight failed rewordings).

### The SessionStart Hook {#session-start-hook}

Read before editing `hooks/hooks.json`, `hooks/RULESET.md` or `hooks/prune-caches.sh`.

- **Matchers.** `hooks/hooks.json` prints `hooks/RULESET.md` into a session on `startup|resume|clear|compact`. The file is auto-discovered by its well-known path; neither manifest declares `hooks`.
- **Fork matcher.** The fifth documented matcher, `fork`, is deliberately absent. Its behaviour was never verified, and `docs/ARCHITECTURE.md` § 13 says why the gap was kept and what adding it would change.
- **Why shell form.** `/bin/sh` and `/bin/cat` need no shell profile. Claude Code is a native binary with no guaranteed Node, and a version-managed `node` lives in the profile, which a hook never sources. Exec form spawns `/bin/sh` by path, and Windows has none even with Git Bash (issue #37, 27/11/2026). Shell form runs in `sh -c` on macOS and Linux and in Git Bash on Windows; without Git Bash it falls to PowerShell and the hook fails there.
- **Output cap.** Past 10,000 characters the session gets a file path and a 2,000-character preview. The hook still reports success, leaving only "Output too large" in the start banner.
- **Missing ruleset.** The hook prints the restart line and exits 0. Tested from a clean environment on 24/11/2026; not yet seen in a live session.
- **Prune-caches.** A second `startup` entry runs `hooks/prune-caches.sh`, which deletes this plugin's retired cached versions: never one without an `.orphaned_at` marker, nor the running copy when it lives in the cache (a session left open on an older cached copy is protected only by the time limits). Run from a source checkout, it cleans `$CLAUDE_CONFIG_DIR` (or `~/.claude`)`/plugins/cache/syafiqkit/syafiqkit` instead of the checkout's parent (1.578.79). An orphaned copy goes once its `.orphaned_at` marker is over 7 days old, or over 24 hours old and outside the 10 newest markers, plus stale mod cache files (`hooks/CLAUDE.md#what-it-runs`). Both limits and the lack of an off-switch are the owner's call (2026-10-23; count cap 24/11/2026): a long-running session still needs its loaded version, and one open more than a day across 10+ releases loses it until restart.
- **Typeset files.** A typeset `.png` or `.json` is deleted only once no `<key>.ok` remains, because `typeset.js` writes pages before the marker.
- **Slow work.** Foreground deletion at about 2.5 s a copy cannot clear a backlog inside the hook's 30 s timeout, so an expired copy is renamed to `.pruning-<version>` and a detached `rm` deletes it. 53 copies piled up (30/11/2026).

### Agent Definition Parity {#agent-parity}

Read before editing an agent template or a `.claude/agents` file, or before fixing an agent's behaviour.

- **Grep both locations.** Grep the literal line across `.claude/agents/` and `skills/agent-setup/templates/`, and fix every hit.
- **Parity proves agreement, not correctness.** A reviewer's "identical" verdict was once contradicted by a three-line comparison, so run the comparison yourself.
- **Drift on both sides.** Each side can lead on different axes. An unhobbling sweep rewrites the template's prose while a live fix moves a guard in the generated file, so a wholesale copy either way discards the other's improvement. Decide per hunk.
- **Grants stated twice.** `- Agent  # lets this agent spawn Explore agents` reaches the agent as nothing, since a YAML comment is not the second statement. `grep '^  - Agent'` also misses `task-builder`, which omits `tools:` to receive the full set.
- **Density passes.** A density or `unhobble-instructions` pass can read a YAML guard as prohibition-shaped and strip it with the sentence explaining it.
