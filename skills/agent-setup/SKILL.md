---
name: agent-setup
description: >
  Create or refresh .claude/agents files (code-reviewer, product-reviewer, others) from templates.
  Use whenever a project's agents need setup or one misfires, even if they never say "agent".
  Phrases: "setup project agents", "create code reviewer", "update agent prompts". Not a one-line
  wording tweak.
---

# Project Agent Setup

Create or update project-specific agents that discover project conventions at runtime by reading CLAUDE.md files.

## Core Concept

Project agents bootstrap themselves by reading CLAUDE.md files at runtime, so only critical rules (those whose absence crashes or corrupts data) live inline.

**Architecture**:
```
CLAUDE.md files (source of truth) ──Read at runtime──> Agent behavior
Agent file = role definition + Bootstrap directive + ~15 critical rules
```

## When to Use

- When setting up a new project for the first time
- When project conventions change significantly (agent behavior needs updating)
- Directly via `/agent-setup`

Agents read CLAUDE.md dynamically, so a new gotcha there reaches them without an agent edit; the agent files change when their behavioral instructions or inline critical rules do.

## Agents

Seven agents with distinct responsibilities:

| Agent | Purpose | Writes | Must NOT | Model |
|-------|---------|--------|----------|-------|
| **Explore** | Locate files/symbols/callers. Project-aware built-in agent. Answers location questions; findings are its text response. | Scratchpad only, outside the repo (`/tmp/`) | Edit application source; append to caller's plan | haiku |
| **Plan** | Design approach, identify critical files, trade-offs, blast radius. Project-aware built-in agent. | `~/.claude/plans/` and its own `.claude/agent-memory/Plan/` | Edit application source or task docs | sonnet |
| **task-builder** | Implements one file-partitioned slice of already-triaged work. The only agent writing new feature code. Spawned alone for any focused, non-trivial build (the main session keeps planning and verifying), or in parallel when a task splits by file. | Owned files only (from partition spec) | Files outside the partition; files shared with other spawned agents | sonnet |
| **code-reviewer** | Hunts bugs, security issues, convention violations. Reads task doc and gathers all changes before reviewing. | None (read-only) | Make changes; assume task intent without reading the doc | sonnet |
| **code-simplifier** | DRY, clarity, consistency, dead code cleanup. Applies Rule of Three. | Application files only | Venture beyond three instances; edit if only one use exists | sonnet |
| **product-reviewer** | Product lead doing business analysis and design review: catches missing journeys and dead ends, the rules a *working* journey gets wrong (an action live against a state that forbids it, rows a user can't tell apart before a merge, a request a stranger can spam, a capability one party has and its counterpart doesn't), and what the screen leads with. Reads task doc (intent) + built code; recommends, never implements. | None (read-only) | Make changes; assume intent without reading the task doc; report clean because the journeys traced | sonnet |
| **claude-md-pruner** | Prunes CLAUDE.md + `tasks/**` task docs for staleness. Preserves reference tables, mappings, required headings, MADR blocks. | CLAUDE.md + task docs only | Size-policy decisions (`condense-claude-md`/`condense-task-doc`); deletion of documented rows; removal of NEVER-remove content | sonnet |

**Why seven**: 📖 `references/agent-setup-rationale.md` § Why seven, when a seventh is proposed or one is removed.

**Explore and Plan shadow the built-in agents** via `name:` frontmatter (capitalized, no hyphen) → `subagent_type`, so they override the built-in project-wide. Blocking a tool takes `disallowedTools: [X]`. The resolution order matters: `disallowedTools` is applied first, then `tools` is narrowed against what remains. An empty or absent `tools:` line inherits the full set rather than granting nothing, so a tool left off that line is still callable. Their `Write` grants are in 📖 `references/agent-setup-rationale.md` § Explore and Plan write grants.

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

**Agent memory is committed with the agents, so a private fact that reaches a note is published or shared** (the incident: 📖 `references/agent-setup-rationale.md` § Memory incident). `memory: project` makes each agent write notes into `.claude/agent-memory/<agent>/` inside the repo, and a note holds whatever the agent read, including a gitignored `CLAUDE.local.md` or private file the Bootstrap table points it at. The folder stays out of `.gitignore` unless the user asks for local notes: ignoring a folder with tracked files leaves its index published and its new notes local (rationale file, owner's 14/12/2026 reversal). On a public repo (`gh repo view --json visibility`), or any repo whose agents read a private file, every agent that can write notes needs one body line (the templates carry it; add it to an older agent): never write a name, secret or private path from a private or ignored file into a memory note. That line is prose and unenforced, and a published secret cannot be recalled, so it stays at full strength. Then say in the report that the notes will be published or shared, and that `.claude/agent-memory/` is worth reading before each commit. A scratchpad path an agent is told to use sits outside the repo.

If agents already exist, run Step 5 in full against every one of them: a clean result is the one nobody re-examines, so an agent that looks established gets the same check as one that looks broken. Diff each against `templates/<name>.template.md` (the full file, since a grep or heading-only extract misses what only a read sees; 📖 `references/agent-setup-verification.md` § Read the agent as the agent will execute it), then triage the output into "reworded, ignore" versus "capability absent, real finding". Ask what the template's agent can do that this one can't, since a structurally sound agent can still lack a capability the template gained later.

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
| **Sibling repo driven from same session** | Add a `⚠️ Two-repo session` note + a SECOND Bootstrap table for the sibling's CLAUDE.md files, and have the agent `git status --short` BOTH repos (see below) |

**Multi-repo (sibling) sessions**: the active agent covers both repos, so add a `⚠️ Two-repo session` banner, a second Bootstrap table for the sibling's CLAUDE.md files, sibling-only rules tagged so they apply to that repo's files alone, and `git status --short` run in *each* repo (`git diff --name-only` hides staged and untracked files, so `git status --short` is the check). 📖 `references/agent-setup-rationale.md` § Multi-repo sessions.

The sibling's path is per-machine and the agent file is usually committed (the templates' wording), so the banner resolves `../<sibling-name>` at runtime and carries the result in a placeholder like `$SIBLING`.

### Step 3: Extract Critical-Only Rules

Read CLAUDE.md files and extract the roughly 15 rules that cause the most frequent mistakes: the ones where getting it wrong crashes or corrupts something repeatedly at runtime, not the ones an agent can look up once and move on from. The test is whether the breach would surface as damage the agent cannot see in its own reasoning (a crash, a corrupt write, a misrouted record) rather than something it would notice the first time it read the code. Examples of that shape: broken models or dead columns, wrong column names in eager loads, framework version API changes, theme token violations, dual-write/data-integrity rules, polymorphic relationship gotchas, and base-class requirements. Environment setup, dev commands, one-time gotchas, tool preferences, and schema details stay in CLAUDE.md; the agent reads them at runtime instead. A wrong webhook field path that silently misroutes data earns an inline rule; a Docker host setting doesn't.

### Step 4: Write Agent Files

**Write each agent unhobbled:** the goal, its reason and the finish line, with each "do not X" turned into the outcome wanted plus why. A prohibition stays only for an act that cannot be undone or leaves the machine, stake first.

Write agents from the templates in `templates/`, carrying every rule the template teaches into the project's own voice. The rules survive; the vocabulary is replaced: a template example about eager-loading columns becomes an example about whatever this project actually has, and an agent already expressing a rule in its own words needs no edit to match the template's phrasing. Where a template rule contradicts the project's own CLAUDE.md, the project wins: write its rule, since an agent carrying the template's version is the one rule a CLAUDE.md read at runtime cannot correct. Tailored rather than restated: Bootstrap paths, the inline critical rules, and domain-specific guidance, all of which name things that exist here. Rules carry facts and the reason they matter, in place of trip-wires for each failure mode. Frontmatter and the stated role (who each agent is) keep full strength, since they define what the agent *is*.

**Each agent file contains:**

1. **Frontmatter**: name, description, tools, model, color, `memory: project`. These are fixed values, and several fail silently when wrong: `product-reviewer` needs `disallowedTools: [Write, Edit]` in camelCase; `task-builder` needs no `tools:` line at all to preserve its `Agent` grant; and `memory: project` does nothing unless the body reads it back. The `description` is read by the calling session on every turn to decide whether to dispatch, never by the agent, so it stays at 350 characters or fewer: what the agent does, when to send it in the user's words, and one "not for X (other agent)" boundary. Detail goes in the body, which loads only when the agent runs. `${CLAUDE_SKILL_DIR}/references/agent-setup-verification.md` holds the correct frontmatter per agent, so a read there replaces guessing and a missed enforcement line.

2. **Bootstrap section**: reads project CLAUDE.md files and task docs
   - Table of CLAUDE.md files with what each contains (one row per file or layer).
   - `Explore`/`Plan` run `/read-summary` on every call, written as the default with its reason in place of a caveat or banner (📖 `references/agent-setup-rationale.md` § Why Explore and Plan run /read-summary on every call).
   - Multi-repo: second table for sibling repo's task-doc root; no hardcoded absolute paths (use `$SIBLING` placeholder; have agent resolve it at runtime).

3. **Process section**: numbered steps for the agent's workflow
   - Varies by agent (gather changes → review → report for reviewers; plan stages for Plan; etc.). Read existing templates for the shape.

4. **Domain-specific sections** (optional, project-specific)
   - Search strategy (Explore), planning lenses (Plan), review categories (reviewer), simplification patterns (simplifier), etc.

5. **High-Frequency Mistakes table**: ~15 critical rules, inline only
   - Facts whose absence crashes or corrupts data. Derivable facts, one-time setup, and symptom-indexed gotchas stay in CLAUDE.md (read at runtime).
   - Multi-repo sessions: tag sibling-only rules so they apply only to that repo's files.

6. **Agent-specific tables.** Each judging agent carries a table of what to leave alone: `code-reviewer`'s known false positives, `code-simplifier`'s preserve-these, `product-reviewer`'s expected gaps plus its severity tiers. These are what stop a reviewer reporting deliberate design as a defect, so they get filled with this project's real cases rather than copied placeholders. Take the shape from each agent's own template.

   Guidance a template carries inside an HTML comment (`<!-- ... -->`) is lost the moment placeholders are stripped, so anything in one that instructs rather than exemplifies belongs in the agent's own prose before the comment goes.

7. **Output Format section**: markdown template for findings/changes (reviewers/simplifier/product-reviewer).

8. **Constraints section** (reviewer only): scope, confidence thresholds, severity order, off-limits files.

**Key principles when extracting rules:**

- `<!-- INJECTED -->` markers are a deprecated pattern; generated agents carry none.
- Every `Agent`-holding template states the re-delegation rule inline in its body, rather than relying on a `📖` pointer: spawn only `Explore`, only for retrieval, never a same-typed child. Carry that principle into the generated agent in its own voice, naming the retrieval agent this project actually has. A copied `📖 ../../_shared/references/agent-may-not-redelegate.md` is dead outside the templates tree (📖 `references/agent-setup-verification.md` § Fixed values), so the generated agent states the rule itself. `Explore` is the design exception: nested `Explore` is its intended behaviour, so it carries no ban.
- Task-doc discovery: every task-doc-consuming agent (`Explore`, `Plan`, `task-builder`, `code-reviewer`, `code-simplifier`, `product-reviewer`, `claude-md-pruner`) calls `/read-summary` with a short Glob+Grep fallback, since reimplementing its logic duplicates it.

### Step 5: Verify

📖 `references/agent-setup-verification.md`: read it before verifying, since it owns the checks below; this summary only says what kind of thing you are checking.

**Can this agent still do its job here?** This is a read, not a search. Walk each agent's process as the agent would execute it, watching for a step whose command contradicts the guideline above it, for anything stated below the step that depends on it, and for cited paths that no longer resolve. A grep for presence will never see these. A Bootstrap row's section citation can outlive its heading, so compare it with the doc's actual headings as well as file existence, and re-read a row that characterises what a doc contains. 📖 `references/agent-setup-verification.md` § Read the agent as the agent will execute it; § A Bootstrap row can cite a section that no longer exists.

**Are the fixed values right?** Colour per agent name, model tier per role, `memory: project` with a line that actually reads it back, diagnostics only on the two agents that judge correctness, `task-builder` with no `tools:` line at all, and `disallowedTools: [Write, Edit]` on `product-reviewer`. That line is the enforcement, since the harness grants a tool merely left off `tools:`. Only that agent needs it. `code-reviewer` omits it deliberately (its read-only-ness is role prose, not frontmatter), as do `code-simplifier`, `Explore`, `claude-md-pruner` and `task-builder`. When a generated agent and its template both omit a line, that agreement is the strongest evidence available, so the pairing stands. 📖 `references/agent-setup-verification.md` § Fixed values, for the colour and model tier per agent.

**Does each agent carry its own project's content?** Each fill-in table names things that exist in this project. A correct heading over the template's own `<!-- e.g. ... -->` examples passes every phrase-match and never fires. Each trap or expected-gap row rests on a record, and the record is what gets checked, beyond the repo's vocabulary. 📖 `references/agent-setup-verification.md` § Placeholders and real content; `references/agent-setup-rationale.md` § A row that names a reversed rule.

Which side is stale is a finding rather than an assumption, and a difference in wording is not staleness. What counts is a missing capability: a step, a grant, a guard or a subject the template's agent has and this one lacks.

For an agent with **no template** (Step 1's third case), only the first question applies: can it still do its job here. The second and third are comparisons with nothing to compare against. Report what's broken and keep its shape as found.

**Newly created agents register on session start, not mid-session.** `/reload-plugins` does not fix this. When an `Agent` call fails with "Agent type not found" right after setup, dispatch `general-purpose` with the agent file as its brief instead of waiting for the next session: 📖 `references/agent-setup-rationale.md` § Registration fallback.

A confirmed gap gets repaired in the same pass, since a verdict diagnoses the problem and fixes nothing. Write the repair the way Step 4 would have the first time: the missing capability goes into this agent's own voice, naming what exists in this project, with the template's wording left behind. Where the generated side turned out to be the right one, patch the template instead, minus anything project-specific that must not travel upstream. A missing agent is created outright.

## Output

Report per agent what happened to it: created, updated, verified unchanged, or verified and repaired, since those are different claims and a bare "verified" hides which. Name what changed for each repair, and say which CLAUDE.md files the fleet now bootstraps from.

The generated file's own shape is whatever the templates produce; read one rather than a description of one. Re-deriving agent tables from CLAUDE.md rebuilds the duplication the Bootstrap pattern exists to avoid.
