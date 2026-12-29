---
name: agent-setup
description: >
  Create or refresh .claude/agents files (code-reviewer, product-reviewer, others) from templates.
  Use whenever a project's agents need setup or one misfires, even if they never say "agent".
  Phrases: "setup project agents", "create code reviewer", "update agent prompts". Not a one-line
  wording tweak.
---

# Project Agent Setup

Create or update project-specific agents.

## Core Concept

Project agents bootstrap themselves by reading CLAUDE.md files at runtime, so only critical rules (those whose absence crashes or corrupts data) live inline. A new gotcha in CLAUDE.md reaches them without an agent edit; the agent files change when their behavioral instructions or inline critical rules do.

**Architecture**:
```
CLAUDE.md files (source of truth) ──Read at runtime──> Agent behavior
Agent file = role definition + Bootstrap directive + ~15 critical rules
```

## Agents

| Agent | Purpose | Writes | Out of bounds | Model |
|-------|---------|--------|----------|-------|
| **Explore** | Locate files/symbols/callers. Project-aware built-in agent. Answers location questions; findings are its text response. | Its own `.claude/agent-memory/Explore/` and a `/tmp/` scratchpad | Edit application source; append to caller's plan | haiku |
| **Plan** | Design approach, identify critical files, trade-offs, blast radius. Project-aware built-in agent. | `~/.claude/plans/` and its own `.claude/agent-memory/Plan/` | Edit application source or task docs | sonnet |
| **task-builder** | Implements one file-partitioned slice of already-triaged work. The only agent writing new feature code. Spawned alone for any focused, non-trivial build (the main session keeps planning and verifying), or in parallel when a task splits by file. | Owned files only (from partition spec) | Files outside the partition; files shared with other spawned agents | sonnet |
| **code-reviewer** | Hunts bugs, security issues, convention violations. Reads task doc and gathers all changes before reviewing. | None (read-only) | Make changes; assume task intent without reading the doc | sonnet |
| **code-simplifier** | DRY, clarity, consistency, dead code cleanup. Applies Rule of Three. | Application files only | Venture beyond three instances; edit if only one use exists | sonnet |
| **product-reviewer** | Product lead doing business analysis and design review: catches missing journeys and dead ends, the rules a *working* journey gets wrong (an action live against a state that forbids it, rows a user can't tell apart before a merge, a request a stranger can spam, a capability one party has and its counterpart doesn't), and what the screen leads with. Reads task doc (intent) + built code; recommends, never implements. | None (read-only) | Make changes; assume intent without reading the task doc; report clean because the journeys traced | sonnet |
| **claude-md-pruner** | Prunes CLAUDE.md + `tasks/**` task docs for staleness. Preserves reference tables, mappings, required headings, MADR blocks. | CLAUDE.md + task docs only | Size-policy decisions (`condense`); deletion of documented rows; removal of NEVER-remove content | sonnet |

**Why seven**: 📖 `references/agent-setup-rationale.md` § Why seven, when a seventh is proposed or one is removed.

**Explore and Plan shadow the built-in agents** via `name:` frontmatter (capitalized, no hyphen) → `subagent_type`, so they override the built-in project-wide. Their `Write` grants are in 📖 `references/agent-setup-rationale.md` § Explore and Plan write grants.

```
Project/
├── CLAUDE.md
├── subproject/CLAUDE.md
└── .claude/
    └── agents/
        ├── Explore.md
        ├── Plan.md
        ├── task-builder.md
        ├── code-reviewer.md
        ├── code-simplifier.md
        ├── product-reviewer.md
        └── claude-md-pruner.md
```

## Setup Process

### Step 1: Check Project Structure

Find what already exists: the agent files under `.claude/agents/`, and every `CLAUDE.md` in the project at any depth.

If no agents exist, create `.claude/agents/` and generate all seven from templates. If no CLAUDE.md exists, generate with the base template only (no project-specific inline rules to extract yet).

**Agent memory is committed with the agents, so a private fact that reaches a note is published or shared** (the incident: 📖 `references/agent-setup-rationale.md` § Memory incident). `memory: project` makes each agent write notes into `.claude/agent-memory/<agent>/` inside the repo, and a note holds whatever the agent read, including a gitignored `CLAUDE.local.md` or private file the Bootstrap table points it at. The folder stays out of `.gitignore` unless the user asks for local notes: ignoring a folder with tracked files leaves its index published and its new notes local (rationale file, owner's 14/12/2026 reversal). On a public repo (`gh repo view --json visibility`), or any repo whose agents read a private file, every agent that can write notes needs one body line (the templates carry it; add it to an older agent): never write a name, secret or private path from a private or ignored file into a memory note. That line is prose and unenforced, and a published secret cannot be recalled, so it stays at full strength. Then say in the report that the notes will be published or shared, and that `.claude/agent-memory/` is worth reading before each commit. Point any scratchpad path an agent is told to use outside the repo, since a file inside it can be committed.

If agents already exist, run Step 5 in full against every one, including those that look established: a clean result is the one nobody re-examines. What you are after is anything the template's agent can do that this one can't, since a structurally sound agent can still lack a capability the template gained later. Diff the full file against `templates/<name>.template.md`, because a grep or heading-only extract misses what only a read sees (📖 `references/agent-setup-verification.md` § Read the agent as the agent will execute it), and sort each difference into "reworded, ignore" or "capability absent, real finding". A guard the template has and the agent lacks is a finding too: an older agent holding `Bash` with no ban on git `commit`, `push`, `stash`, `reset`, `restore`, `checkout --` and `clean` gets one, since what those discard or push cannot be taken back.

Pair each existing file with `templates/<name>.template.md` and ask which side of the pairing is missing:

| What you find | What it is | How to read it |
|---|---|---|
| Agent + matching template | The expected case. Drift in either direction is a finding. | Read for capability gaps (Step 5 below). |
| Template, no agent | A missing agent. | Generate it this pass. |
| Agent, no template | A hand-written or inherited agent from outside this plugin, another plugin, or an older setup. The shape it's in is somebody's decision, not a lapse. | Judge whether it can still do its job here: paths resolve, description still accurate, tool grants match the claimed role. Its owner decides any reshaping. Keep its sections and its own voice, since a same-named agent generated on top replaces their decision (📖 `references/agent-setup-rationale.md` § Agents with no template). |
| A retired plugin agent (`browser-verifier`) | A leftover copy that still gets dispatched. | Offer to delete it; its checks become Playwright specs. |

### Step 2: Identify CLAUDE.md Hierarchy

Map the project's CLAUDE.md files to determine what the Bootstrap section references:

| Pattern | Bootstrap entries |
|---------|-------------------|
| Single `CLAUDE.md` | Just root file |
| Root + sub-projects | Root + conditional reads per sub-project |
| Root + layer files (`app/`, `resources/js/`) | Root + conditional reads per layer |
| **Sibling repo driven from same session** | Root plus the sibling's (see below) |

**Multi-repo (sibling) sessions**: the active agent covers both repos, so add a `⚠️ Two-repo session` banner, a second Bootstrap table for the sibling's CLAUDE.md files, sibling-only rules tagged so they apply to that repo's files alone, and `git status --short` run in *each* repo (`git diff --name-only` hides staged and untracked files). 📖 `references/agent-setup-rationale.md` § Multi-repo sessions.

The sibling's path is per-machine and the agent file is usually committed (the templates' wording), so have the banner resolve `../<sibling-name>` at runtime and carry the result in a placeholder like `$SIBLING`.

### Step 3: Extract Critical-Only Rules

Read CLAUDE.md files and extract the roughly 15 rules that cause the most frequent mistakes: those whose breach crashes or corrupts something repeatedly at runtime, as damage the agent cannot see in its own reasoning (a crash, a corrupt write, a misrouted record) rather than something it would notice on first reading the code. Examples: broken models or dead columns, wrong column names in eager loads, framework version API changes, theme token violations, dual-write/data-integrity rules, polymorphic relationship gotchas, base-class requirements. Leave environment setup, dev commands, one-time or symptom-indexed gotchas, tool preferences, schema details and anything derivable in CLAUDE.md, since the agent reads it at runtime. A wrong webhook field path that silently misroutes data earns an inline rule; a Docker host setting doesn't.

### Step 4: Write Agent Files

**Write each agent unhobbled:** the goal, its reason and the finish line, with each "do not X" turned into the outcome wanted plus why. A prohibition stays only for an act that cannot be undone or leaves the machine, stake first.

**Agent files are committed, so copy no name, secret, server detail or other private fact from a gitignored or private source (`CLAUDE.local.md`, a private note) into one, since a published fact cannot be recalled** (unenforced). A Bootstrap row or sibling placeholder may still point at such a file or repo by a relative path with a neutral description ("local setup, read if present"), because the agent reads it at runtime. Where the repo is public and that path or sibling name itself gives something away, have the agent ask for it instead.

Write agents from the templates in `templates/`, carrying every rule the template teaches into the project's own voice. Keep the rule and swap the vocabulary: a template example about eager-loading columns becomes one about whatever this project actually has, and an agent already expressing a rule in its own words needs no edit to match the template's phrasing. Where a template rule contradicts the project's own CLAUDE.md, the project wins: write its rule, since an agent carrying the template's version is the one rule a CLAUDE.md read at runtime cannot correct. Tailor Bootstrap paths, inline critical rules and domain-specific guidance to name things that exist here, and give each rule its fact and why it matters rather than a trip-wire per failure mode. Keep frontmatter and the stated role (who each agent is) at full strength, since they define what the agent *is*.

The generated file's own shape is whatever the templates produce; read one rather than a description of one. Re-deriving agent tables from CLAUDE.md rebuilds the duplication the Bootstrap pattern exists to avoid.

**Each agent file contains:**

1. **Frontmatter**: name, description, tools, model, color, `memory: project`. These are fixed values, and several fail silently when wrong: `product-reviewer` needs `disallowedTools: [Write, Edit]` in camelCase; `task-builder` needs no `tools:` line at all to preserve its `Agent` grant; and `memory: project` does nothing unless the body reads it back. The calling session reads the `description` on every turn to decide whether to dispatch, and the agent itself never does, so hold it to 350 characters or fewer: what the agent does, when to send it in the user's words, and one "not for X (other agent)" boundary. Put detail in the body, which loads only when the agent runs. Take each agent's frontmatter from its template and check it against `${CLAUDE_SKILL_DIR}/references/agent-setup-verification.md`, since a guess is how an enforcement line goes missing. Blocking a tool takes `disallowedTools: [X]`.

2. **Bootstrap section**: reads project CLAUDE.md files and task docs
   - Table of CLAUDE.md files with what each contains (one row per file or layer).
   - `Explore`/`Plan` run `/read-summary` on every call; write that as their default with its reason, in place of a caveat or banner (📖 `references/agent-setup-rationale.md` § Why Explore and Plan run /read-summary on every call).
   - Multi-repo: a second table for the sibling repo's task-doc root, written with the `$SIBLING` placeholder (Step 2) because an absolute path is per-machine.

3. **Process section**: the agent's workflow, in the shape its template uses
   - Varies by agent (gather changes → review → report for reviewers; plan stages for Plan; etc.). Read existing templates for the shape.

4. **Domain-specific sections** (optional, project-specific)
   - Search strategy (Explore), planning lenses (Plan), review categories (reviewer), simplification patterns (simplifier), etc.

5. **High-Frequency Mistakes table**: the Step 3 rules, inline only; in multi-repo sessions, sibling-only ones are tagged (Step 2).

6. **Agent-specific tables.** Each judging agent carries a table of what to leave alone: `code-reviewer`'s known false positives, `code-simplifier`'s preserve-these, `product-reviewer`'s expected gaps plus its severity tiers. These are what stop a reviewer reporting deliberate design as a defect, so fill them with this project's real cases rather than copied placeholders, in the shape each agent's own template has.

   Guidance a template carries inside an HTML comment (`<!-- ... -->`) is lost the moment placeholders are stripped, so move anything in one that instructs rather than exemplifies into the agent's own prose before the comment goes.

7. **Output Format section**: markdown template for findings/changes (reviewers/simplifier/product-reviewer).

8. **Constraints section** (reviewer only): scope, confidence thresholds, severity order, off-limits files.

**Key principles when writing agent files:**

- `<!-- INJECTED -->` markers are a deprecated pattern; generated agents carry none.
- Every `Agent`-holding template states the re-delegation rule inline: spawn only `Explore`, only for retrieval, never a same-typed child. Have the generated agent state it in its own voice, naming this project's retrieval agent, because a copied `📖 ../../_shared/references/agent-may-not-redelegate.md` is dead outside the templates tree (📖 `references/agent-setup-verification.md` § Fixed values). `Explore` is the design exception: nested `Explore` is intended, so it carries no ban.
- Task-doc discovery: have every task-doc-consuming agent (`Explore`, `Plan`, `task-builder`, `code-reviewer`, `code-simplifier`, `product-reviewer`, `claude-md-pruner`) call `/read-summary`, with a short Glob+Grep fallback, since reimplementing its logic duplicates it.

### Step 5: Verify

📖 `references/agent-setup-verification.md`: read it before verifying, since it owns the checks below and this summary just names what you are checking.

**Can this agent still do its job here?** A read, not a search, since a grep for presence cannot see these: walk each agent's process as it would execute it, watching for a step whose command contradicts the guideline above it, a dependency stated below the step that needs it, and cited paths that no longer resolve. A Bootstrap row's section citation can outlive its heading, so compare it with the doc's actual headings, and re-read a row that characterises what a doc contains. 📖 `references/agent-setup-verification.md` § Read the agent as the agent will execute it; § A Bootstrap row can cite a section that no longer exists.

**Are the fixed values right?** Colour per agent name, model tier per role, `memory: project` with a line that actually reads it back, diagnostics only on the two agents that judge correctness, `task-builder` with no `tools:` line at all, and `disallowedTools: [Write, Edit]` on `product-reviewer`. 📖 `references/agent-setup-verification.md` § Fixed values, for the colour and model tier per agent and which agents omit `disallowedTools` on purpose.

**Does each agent carry its own project's content?** Look for things that exist in this project in each fill-in table, since a correct heading over the template's own `<!-- e.g. ... -->` examples passes every phrase-match and never fires. Check each trap or expected-gap row against the record it rests on, beyond the repo's vocabulary. 📖 `references/agent-setup-verification.md` § Placeholders and real content; `references/agent-setup-rationale.md` § A row that names a reversed rule.

**Has a private fact already reached one?** On a public repo, or where a source is private, read each existing agent for facts that came from that source and report them, noting that removing one leaves it in git history.

For an agent with **no template** (Step 1's third case), only the first question applies: can it still do its job here. The second and third are comparisons with nothing to compare against. Report what's broken and keep its shape as found.

**Newly created agents register on session start, not mid-session.** `/reload-plugins` does not fix this. When an `Agent` call fails with "Agent type not found" right after setup, dispatch `general-purpose` with the agent file as its brief instead of waiting for the next session: 📖 `references/agent-setup-rationale.md` § Registration fallback.

Repair a confirmed gap in the same pass, since a verdict fixes nothing. Write the repair as Step 4 would: the missing capability in this agent's own voice, naming what exists in this project. Where the generated side turned out to be the right one, patch the template instead, minus anything project-specific that must not travel upstream. Create a missing agent outright.

## Output

Report per agent what happened to it: created, updated, verified unchanged, or verified and repaired, since those are different claims and a bare "verified" hides which. Name what changed for each repair, and say which CLAUDE.md files the fleet now bootstraps from. Where agent files were written and the repo is public or a source was private, ask the user to read `.claude/agents/` before committing.
