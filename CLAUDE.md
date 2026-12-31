# CLAUDE.md

<!--LLM-CONTEXT
Stack: Claude Code plugin (Markdown skills and agents, shell hooks, Node mod)
Domain: syafiqkit, the plugin providing personal workflow automation
Key files: .claude-plugin/plugin.json, .claude-plugin/marketplace.json, hooks/RULESET.md, hooks/src/mod.js, skills/_shared/references/
-->

This file provides guidance to Claude Code (claude.ai/code) when working on this plugin: the syafiqkit Claude Code plugin providing personal workflow automation. Invoke skills directly by name, `/syafiqkit:<name>`; the Skills section below points to their registry by invocation pattern. {#quick-start}

## Commands {#commands}

```bash
git config core.hooksPath .githooks        # once per checkout; reasons in Version Bumping
claude plugin update syafiqkit@syafiqkit   # once after all changes land; reasons in Version Bumping
git push origin master                     # the branch is master, not main; HEAD:main creates a stray remote branch
```

## Project Docs {#project-docs}

| File | Read when |
|---|---|
| `docs/ARCHITECTURE-ESSENTIALS.md` | Before any edit: the rules that break silently |
| `docs/ARCHITECTURE.md` | Designing or changing a subsystem |
| `docs/PRD.md` | Scoping, or arguing whether something is in scope |
| `hooks/CLAUDE.md` | Editing the mod under `hooks/`: its rules, host-API traps and permissions |
| `tasks/plugin-maintenance/*/current.md` | Decision history per subsystem |

Where two disagree, the task doc wins over a derived view, and the files themselves win over both. `ARCHITECTURE-ESSENTIALS.md` is a set of extracts of rules stated in this file or the checklist and companion it points to: when a rule changes, change its extract too. `AGENTS.md` points here.

## Plugin Mechanics {#plugin-mechanics}

### Design Constraints {#design-constraints}

The following design constraints exist and should not be "fixed":

- **`claude-md-pruner` scope is wider than its name**: it prunes task docs too. Renaming breaks silent gates in `update-claude-docs` and `agent-setup`; `description:` carries the trigger surface.
- **Size policy lives in the condense skill only**: CLAUDE.md thresholds → `condense`'s `references/claude-md.md`; task doc thresholds → `references/task-doc.md`. Callers may name a number as a trigger and leave enforcement to that skill.
- **A plugin tool that acts outward (sends, posts, pays) is marked `_meta["anthropic/requiresUserInteraction"]: true`, which gates it instead of a code in its own result.** The model can replay any code a tool returns, so a "preview, then call again with this code" gate binds the text, not a human. The flag makes Claude Code prompt on every call, even in bypass mode; headless modes deny it (code.claude.com/docs/en/mcp.md). Pair it with a read-only preview the reply shows, and let the prompt replace any `AskUserQuestion` step, since it fires on every call. Keep arguments unambiguous, free text within a stated cap (gchat: 4000 characters, one message for a release note), every network call on a timeout, and an idempotency key from the approved values so an UNSURE retry cannot act twice. 📖 `docs/ARCHITECTURE.md` § 13 before reverting to elicitation.
- **Every change = version bump**: a fan-out of parallel edits means re-read before writing, and expect to bump again if it moved.
- **House style applies to every CLAUDE.md the skills touch, consumer repos included**: `update-claude-docs` and `condense` apply `references/structure.md` whoever's repo it is. Consistency proves a pass was uniform, not that it was right; what binds is content: the rule inventory and its diff, with the capture filter as the only licensed deletion. **Task docs are the exception** (`tasks/**`, `task-summary`): there, drift is a section going missing, not a shape that differs.

## Typical Workflow Sequences {#workflow-sequences}

Invoked as separate commands, not chained:

1. **Commit + release**: `/commit` + `/ship`, usually one instruction; `/ship` has its own commit step.
2. **Post-ship docs**: `/update-summary` (delegates to `task-summary`), then `/update-claude-docs`.
3. **Plugin maintenance**: `/update-plugin` standalone, sometimes much later. "Extend this too" mid-skill widens the current run, not a cue to re-invoke.
4. **Wrap-up size**: `/quick-done`, `/done` or `/full-done`, one of them. `/done` is the default; `/full-done` is typed only and chains the design skills and `/done` (plus `/ship` when typed).

## Plugin Architecture {#plugin-architecture}

### Skill and Command Structure {#skill-structure}

**Commands** (`commands/*.md`) take `description:` and `argument-hint:` frontmatter. **Skills** (`skills/<name>/SKILL.md`) take `description` (the only required field; matching uses it), `name`, `when_to_use` (shares description's 1,536-char cap), `allowed-tools`, `disallowed-tools` and `disable-model-invocation` (add only on a user request).

- **Descriptions**: keep each at 350 characters or fewer. All descriptions share one listing budget, and past it the least-used skills stop auto-firing. `python3 skills/ship/scripts/skill-limits.py --total` measures it; `.githooks/pre-commit` blocks a total over 22,000.
- **Standing rules**: the body enters context once and is never re-read, so a rule meant to hold for a whole task must be a standing instruction.
- **Trigger tests**: a mid-session reload registers a skill's name but not its description, so only a session started after the file was written tests auto-fire (measured 2026-09-17).
- **Compaction**: only each skill's first 5,000 tokens re-attach. Count with a tokenizer, since `bytes ÷ 4` over-reports by about 12%. Count command: `skills/update-plugin/references/harness-constraints.md`.
- **After disproving a figure, fix the method that computed it**, because a changelog entry that lists corrected values and names no method repeats the error.

📖 `.claude-companions/shared/CLAUDE-mechanics.md` § Skill and Command Structure, before writing or editing skill or agent frontmatter or spawning agents: the listing-budget mechanics, the token detail and subagent context.

### Where a rule goes, by when it must fire {#rule-placement}

A rule in the wrong loading moment is correct, present and silently inert. Choose the home by when the rule must be in front of the reader; the topic's own file may load too late.

| Must fire | Put it in | Loads |
|---|---|---|
| Every turn, no exceptions | A `UserPromptSubmit` hook's stdout | Once per turn, injected by the harness |
| Every session, surviving compaction | `hooks/RULESET.md` via the SessionStart hook, or a project-root `CLAUDE.md` | Session start and `compact` (context pressure, not turn count) |
| When a matching file is touched | `.claude/rules/*.md` with `paths:` frontmatter | On read of a matching path |
| When a named task starts | A skill body, first 5,000 tokens | On invoke |
| Only if the reader chooses to look | A `📖` reference | Never, unless opened |

**A rule that failed twice cannot be fixed by rewording it; move it to another row.** Skill bodies and CLAUDE.md are read once, so a verdict reached many turns later is answered from recall, which keeps the parts that matched the situation and drops the one that applied. Failed at least eight times before 2026-09-10. 📖 `docs/ARCHITECTURE.md` § Where a rule goes, by when it must fire.

A `📖` pointer defers a rule and never delivers one, so the sentence telling a reader they *have* a problem stays inline and only the fix procedure moves. A rule that must hold every turn has one home, a hook, the only mechanism the harness executes rather than the model choosing to consult. A second rewording means moving the rule.

**A headless `claude -p` meant to only read needs `--disallowedTools` as well as an allow list**, because allow patterns leak (measured 27/11/2026): deny `Skill`, `Agent` and git `--output`, and keep Bash patterns to commands that cannot write (`hooks/src/prompt/enhance.js` `FORK_DENIED_TOOLS`, `skills/headless-watch/scripts/watcher.sh` `DENIED_TOOLS`). 📖 `.claude-companions/shared/CLAUDE-mechanics.md` § Where a rule goes, by when it must fire, for the leaked patterns and before moving a rule to another row.

**`allowed-tools:` pre-approves; it never restricts.** It waives the prompt only for what it names, until the user's next message. Remove a tool with `disallowed-tools:` (skills) or `disallowedTools:` (agents, camelCase): each spelling is inert in the other's file, and a misspelling fails silently. *(Verified against `code.claude.com/docs/en/skills.md`, 2026-08-20.)*

**Agent templates** (`skills/agent-setup/templates/*.template.md`) read CLAUDE.md at runtime. `tools:` is an allowlist (omit it to inherit every tool) and `disallowedTools:` resolves before it, but `memory:` adds `Read`, `Write` and `Edit` whatever the list says (code.claude.com/docs/en/sub-agents.md, 26/12/2026). Verify a read-only agent by whether its enforcing line exists, since a file can read read-only yet grant `Write`.

A subagent inherits the CLAUDE.md hierarchy, never the parent's conversation (a `fork` inherits everything); built-in `Explore` and `Plan` skip CLAUDE.md. Subagents can spawn subagents three layers deep; the only mechanical stop is omitting `Agent` from `tools:` (verified 2026-08-20).

**`name:` on `Agent` makes the agent an addressable teammate whose plain-text final output never reaches the caller.** Tell every named agent to report via `SendMessage`, or omit `name:`; name an agent when it needs mid-flight addressability (correcting an agent, reclaiming a file) (📖 `docs/ARCHITECTURE.md` § 13: six identical spawns, five silent).

### The SessionStart Hook {#session-start-hook}

`hooks/hooks.json` prints `hooks/RULESET.md` into a session on matchers `startup|resume|clear|compact`; neither manifest declares `hooks`. **`fork` is deliberately absent**, so a forked session (`--fork-session`, `/fork`, `/branch`) gets no ruleset; its behaviour is unverified. 📖 `.claude-companions/shared/CLAUDE-mechanics.md` § The SessionStart Hook, before editing `hooks.json`, `RULESET.md` or `prune-caches.sh`.

**No script file, no `node`, deliberately.** The hook is one inline shell-form line (a `command` string with no `args`) that `cat`s the file, or prints a restart line when the file is gone. **Shell form** (exec form spawns `/bin/sh` by path, which Windows lacks), with the path from the double-quoted `$CLAUDE_PLUGIN_ROOT`. The fallback is the only branch: a script file, an env-var off-switch or any other guard reopens the design, not a patch. Check with `env -i PATH="/usr/bin:/bin" sh -c 'command -v node'`; `/bin/sh` and `/bin/cat` pass.

**Hook stdout is capped at 10,000 characters**; past it the session gets only a file path and a preview, and the hook still reports success. Measure `RULESET.md` with `wc -m` (UTF-8 locale) before any pass lands; `.githooks/pre-commit` blocks a commit at the cap where `core.hooksPath` is set.

**A missing ruleset prints the restart line and exits 0**, so it cannot block a session. **A `UserPromptSubmit` entry prints a reminder to call `uiux`, `impeccable` and `taste` when the message says "design skills"** (the rule in `uiux/SKILL.md` was loading one of the three or none, 10/12/2026). Same shell form, `/usr/bin/grep` on the `prompt` field only, silent otherwise. The wording leaves questions and handoff prompts alone; test a change to it in headless runs with both kinds. **A second command beside the ruleset's tells a session about the user's saved notes**, and only where `~/.claude/knowledge/INDEX.md` exists. It stays out of `RULESET.md`, which loads for everyone: a line there would send colleagues without notes on a search that fails. A per-message `UserPromptSubmit` reminder was tried and dropped on the owner's call (31/12/2026), since the replays did not show it doing better.

**A second `startup` entry runs `hooks/prune-caches.sh`**, which deletes this plugin's retired cached versions (never one without an `.orphaned_at` marker, nor the running copy when it lives in the cache) once their `.orphaned_at` marker is over 7 days old, or over 24 hours old and outside the 10 newest markers, plus stale mod cache files (`hooks/CLAUDE.md#what-it-runs`). A typeset `.png` or `.json` is deleted only once no `<key>.ok` remains; keep that condition in any edit of the script. The count cap exists because an age-only window grows with release rate. Both limits and the lack of an off-switch are the owner's call. The version-folder delete runs only inside a folder ending in `plugins/cache/syafiqkit/syafiqkit`: the plugin root's parent when it runs from the cache, else that path under `$CLAUDE_CONFIG_DIR` (or `~/.claude`), never a source checkout's own parent; keep that guard in any edit of the script. A directory-source install runs from the checkout even for the installed plugin (both prune logs said `run syafiqkit` on 12/12/2026), so an older parent-only rule pruned nothing and the cache reached 252 copies, 100 GB. It calls `/usr/bin/find` and `/bin/rm` by absolute path, since a hook gets no shell profile. **Nothing slow runs in the hook's own time**: an expired copy is renamed to `.pruning-<version>` and a detached `rm` deletes it. Each run logs to `$CLAUDE_PLUGIN_DATA/prune.log`; read it before guessing why copies remain. 📖 `.claude-companions/shared/CLAUDE-mechanics.md` § The SessionStart Hook, for why the typeset rule holds and why the limits are the owner's call.

### The Mod {#mod}

`hooks/src/mod.js` is a Claude Code mod (the band, `/task-docs`, `/changes`, the image gallery). 📖 `hooks/CLAUDE.md`: read before planning, editing or debugging it, including from a task doc or log; its rules, host-API traps and `~/.claude/doc-pane-cache/mod.log` live there. Its automatic load on reading a `hooks/` file is not yet verified.

### Agent Definition Parity {#agent-parity}

Generated `.claude/agents/<name>.md` must match `skills/agent-setup/templates/<name>.template.md`. Patch the template in the same change, or the next `/agent-setup` regenerates the old behaviour. When fixing an agent, grep both locations. Drift is silent: diff a spawn error such as `effort 'xhigh'/'max' not supported` against the template before blaming the environment.

**Parity proves the two files agree, never that either is right.** An edit touching both leaves them matching whatever it did. Check the frontmatter's own claims: a `description:` saying read-only beside a `Write`/`Edit` grant, or a `disallowedTools` block a checklist demands and no template produces, is a defect. Run any comparison yourself.

A safety-relevant grant is stated twice, in frontmatter and in the body prose that scopes it; a YAML comment beside a grant is not the second statement; read the body for what the agent is told to spawn. 📖 `skills/_shared/references/agent-may-not-redelegate.md` when a template holds `Agent`: the constraint every such template states in body prose. **Drift is not always one file being behind**: decide per hunk, as either side may be right. 📖 `.claude-companions/shared/CLAUDE-mechanics.md` § Agent Definition Parity, before editing an agent template or a `.claude/agents` file. **Agent memory is committed and, here, published** (`.claude/agent-memory/`, the owner's choice, 14/12/2026): a name, secret or private path in a note goes public, so write none (unenforced).

## Authoring Skills and Commands {#authoring}

### Conventions {#conventions}

Skills and commands follow these principles:

- **Autonomous over interactive**: complete without asking; use smart defaults.
- **Auto-create over abort**: missing docs become templates, so the workflow keeps moving.
- **Explicit criteria**: "2+ files OR business logic" not "significant changes."
- **Graceful degradation**: PRIMARY missing → auto-create; SECONDARY missing → skip + suggest.
- **Bootstrap pattern**: agents read CLAUDE.md at runtime; only essential rules inline.
- **Prompting style (unhobbled, 22/12/2026)**: a skill gives the goal, its reason and the finish line; a routing decision names the outcome for each case with why, and a numbered list stays wherever steps must happen in order, such as a validation loop for file writes (the owner, 26/12/2026). A prohibition stays only for an act that cannot be undone or leaves the machine, stake first, marked "unenforced" when nothing enforces it, so `❌ Never / ✅ Always` tables are not the house pattern. A skill writing formatted output re-reads its own output against its style rule.
- **Command or skill**: a command whose body becomes "run skill X" migrates to a skill.
- **Self-contained plugin**: reference only what a colleague has, since other users lack `~/.claude/CLAUDE.md`.
- **User preferences in skills, not shared memory**: plugin `memory/` is version-controlled; personal prefs go in project-local memory or skill defaults.

### Authoring Checklist {#authoring-checklist}

Find the moment you are in. Each line names the rules whose breach is silent there; the checklist file holds the rest and the incidents behind them.

#### Writing a skill's procedure {#checklist-writing}

Silent breaches: a guard placed anywhere but the step that writes, spawns or deletes, a git step that says nothing about what happens when git *errors*, and a bare dollar-zero token in a snippet, which the harness rewrites when the skill is invoked with an argument. 📖 `skills/_shared/references/editing-skills-checklist.md` § Writing a Skill's Procedure; § Self-Diagnosis: Git Probes; § Writing a Shell Snippet Into a Skill Body.

#### Placing a rule or extracting shared machinery {#checklist-placement}

Silent breaches: a rule shared by 3+ skills copied into each instead of moved to `skills/_shared/references/`, and a pointer used to deliver a rule (the sentence telling the reader they have the problem stays inline). 📖 `skills/_shared/references/editing-skills-checklist.md` § Placing a Rule or Extracting Shared Machinery; § Review Checklist, Pointer depth.

#### Registering and publishing a skill {#checklist-registry}

Silent breaches: a skill missing from either registry (`.claude-companions/shared/CLAUDE-skills-registry.md`, `README.md`), and `disable-model-invocation` added without a user request. A GitHub install ships `tasks/**` (measured 29/11/2026), but nothing keeps it current, so a consumer step depends on nothing there. A skill step that writes into this plugin routes through `update-plugin`, the only skill with an ownership gate. 📖 `skills/_shared/references/editing-skills-checklist.md` § Touching Any Skill: Registry Sync; § Naming Plugin-Internal Paths.

#### Editing steps, citations or a restructure {#checklist-citations}

Silent breach: a renumber that leaves a `rule N` or `Step N` citation pointing at a different item, since the file still reads as a clean sequence. Sweep the citation syntax instead of the retired label. 📖 `skills/_shared/references/editing-skills-checklist.md` § Citations and Renumbering.

#### Retracting or deleting a rule {#checklist-retraction}

Silent breach: deleting a rule because another file states it, when that file is this repo's `CLAUDE.md`, which consumers never load. Grep the whole tree for the practice, in its own vocabulary, first. 📖 `skills/_shared/references/editing-skills-checklist.md` § Retracting or Deleting a Rule.

#### Verifying a sweep or a probe {#checklist-verification}

Silent breaches: a checker that cannot fail or cannot pass (run a known-good and a known-bad case first), and a load-state claim taken from the model rather than from the harness's `Loaded <path>` report or `/context`. A passing control does not make every hit a defect: classify each hit first, since a "broken" target that is not path-shaped means you are reading the classifier (2026-09-11). 📖 `skills/_shared/references/editing-skills-checklist.md` § Review Checklist, Auditing pointers; § Why the rules are shaped this way.

📖 `skills/_shared/references/editing-skills-checklist.md`: checks per edit class. Read it before writing a shell snippet into a skill body: a skill invoked with an argument has bare dollar-zero rewritten in its own instructions.

## Publishing and Versioning {#publishing}

### Version Bumping {#version-bumping}

**Run the `core.hooksPath` command from `## Commands` (`{#commands}`) once per checkout.** It arms `.githooks/pre-commit`, which blocks a commit where the two manifests disagree, `hooks/RULESET.md` reaches 10,000 characters, a `.DS_Store` is staged, or a decision id (`### D12`, `### D-slug`) appears twice under `tasks/`; a `SKILL.md` staged without `CHANGELOG.md` only warns. The setting is local config, so an unset `core.hooksPath` looks identical to a passing hook, and a bare `/commit` on an unconfigured clone has no defence.

Version lives in two files and must match:

| File | Field |
|------|-------|
| `.claude-plugin/plugin.json` | `"version"` |
| `.claude-plugin/marketplace.json` | `plugins[0].version` |

Re-read both before editing: working copies may disagree from an uncommitted bump. Take the highest value claimed, and re-number an uncommitted entry that a later commit overtook, since `ship` scopes its release note from the last shipped version. Bump and CHANGELOG entry are one atomic change; if the entry isn't ready, leave the version at baseline. Parallel agents each re-read before bumping. Read the old version just before bumping, because a bump from a remembered number fails silently: `sed` finds nothing to replace, and a read-back of the new number passes on a peer session's bump (01/12/2026, the incident in 📖 `docs/ARCHITECTURE.md` § Version Bumping). Run the plugin update from Commands once after all changes land.

### Release Notes {#release-notes}

Release notes state the reader's action, since consumers install without repo access: (1) the CLI command to update, (2) which prior output becomes invalid, (3) edge cases a reader would wonder about. Mention regeneration only when agents or templates changed. A release that continues a feature from an earlier one repeats how to use it (the switch, its values, what still fails), since a colleague reads only the newest entry (25/11/2026: two fresh judges docked a fix-only entry that pointed back to an older one). After a mass rewrite, check each claim against the diff and name every behaviour change, because `/agent-setup` leaves an existing agent alone when a difference reads as rewording (26/12/2026: an entry written from memory made three false claims).

### Testing Changes {#testing-changes}

After modifying commands or skills, run the plugin update from Commands. No build step: markdown is interpreted directly.

**A plan that adds or changes what a skill does includes a `score-loop` pass before it ships** (Syafiq, 21/11/2026: "Always for skill upgrades"): a rubric frozen from the brief, fresh judges, and at least one fresh headless session given the user's own words, with its tool calls read. Haiku runs the skill in those sessions (Syafiq, 22/12/2026: "if haiku can follow a bit, sonnet will be better"), since a gap shows on the small model first. Syafiq's own words are a `/read-summary <question>` line (27/11/2026: "always find from the readsummary"), taken from the `<command-args>` of his past read-summary calls; a bare question tests a path he never takes, and a skill whose description matched still did not fire through read-summary until its preamble examples named it. Load the checkout with `--plugin-dir`, since a headless run otherwise loads the installed copy. Pass `--disallowedTools SendMessage ListAgents` too: a test session that finds live peers announces itself to them, and on 18/12/2026 two did, interrupting a working desk session. Give a skill that rewrites files a copy of the target in a scratch folder and `--allowedTools Read,Glob,Grep,Skill` (add `Bash` for the table), so the run is a plan and writes nothing. A test run whose working directory is a clone of this repo reads that clone's committed skill files, not your uncommitted edits, and a plugin loaded from the clone makes the clone's own files refuse every write: rsync the working tree's `skills/` into the clone and load the plugin from this checkout (06/12/2026, two wasted runs). The exception is a skill whose run edits the plugin itself: it loads from a throwaway full copy instead, or the test writes into this checkout (same item 7). Full procedure: 📖 `skills/_shared/references/editing-skills-checklist.md` § Verifying Edits After Writing, item 7. Ask the stop rule when planning. A wording fix with no behaviour change does not need one. **The same holds for a change to what the mod does** (`hooks/src/`), judged from the code, kit tests and host types in place of the headless check (Syafiq, 26/11/2026, after a mod build reached him without one and its loop found four real gaps). A plan for a skill or mod change that ends at "code-reviewer + product-reviewer" is missing that pass.

## Dependencies {#dependencies}

Optional external plugins:

| Plugin | Used by | Fallback |
|--------|---------|----------|
| `code-simplifier@claude-plugins-official` | `/done` | Manual cleanup if unavailable |
| `feature-dev@claude-plugins-official` | `/done` | Manual cleanup if unavailable |
| `claude-md-management@claude-plugins-official` | `/update-claude-docs` | Manual edits if unavailable |

## Skills by Invocation Pattern {#skills-by-pattern}

📖 `.claude-companions/shared/CLAUDE-skills-registry.md` when adding, renaming, removing or finding a skill or command. A new, renamed or removed one changes that file and `README.md` together, checked against `ls skills`; a skill that fires both ways takes a row in both the direct and proactive tables.
