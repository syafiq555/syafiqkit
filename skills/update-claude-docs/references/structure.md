# CLAUDE.md Structure Reference

Structure and best-practice rules for creating, rewriting or auditing a CLAUDE.md. SKILL.md's `create` and `rewrite` modes read all of it; `capture` mode reads only the Routing and Capture-filter sections.

---

## 1. The hierarchy — which file loads when {#hierarchy}

CLAUDE.md files are **concatenated additively**, filesystem-root → cwd. For *conflicts*, most-specific wins. Subdir files load **lazily** — only when Claude reads a file in that subdir — so a rule pushed down a level is scoped, not hidden.

| Scope | Path | Loads | Persist after `/compact`? |
|-------|------|-------|---------------------------|
| Managed policy | `/Library/…/ClaudeCode/CLAUDE.md` (macOS) | Always, can't exclude | N/A |
| **User (global)** | `~/.claude/CLAUDE.md` | Every session, ALL projects | Always |
| **User rules** | `~/.claude/rules/*.md` | Every session; loaded before project rules | Always |
| **Project root** | `./CLAUDE.md` **or** `./.claude/CLAUDE.md` | Every session in project | ✅ YES |
| **Project rules** | `./.claude/rules/*.md` (no `paths:`) | Every session, same priority as `./.claude/CLAUDE.md` | ✅ YES |
| **Path-scoped rules** | `./.claude/rules/*.md` with `paths:` frontmatter | ⚠️ Every session, in full — the glob does **not** gate loading (see below) | ✅ YES (loads like any rule file) |
| **Layer** | `./app/CLAUDE.md`, `./react/CLAUDE.md` | Lazily, when touching file under it | ❌ NO (reloads) |
| **Subdir / domain** | `./app/Domain/X/CLAUDE.md` | Lazily, when touching file under it | ❌ NO (reloads) |
| **Local** | `./CLAUDE.local.md` | Every session, appended *after* `CLAUDE.md` at each level | Always |
| **Companion** | `./.claude-companions/<shared\|local>/CLAUDE-*.md` | Never (manual pointer only) | Always, but hidden |
| **Auto memory** | `~/.claude/projects/<project>/memory/MEMORY.md` | Every session, first 200 lines / 25KB | Written by Claude, not you |

*(Hierarchy verified against `code.claude.com/docs/en/memory.md`, 2026-08-20.)*

⚠️ **A `paths:` glob does not keep a `.claude/rules/` file out of context.** The file loads in full every session; the glob only changes whether the model acts on it. Measured on CLI 2.1.235: the session's own UI printed `Loaded .claude/rules/_probe-convention.md` and the reply quoted the rule back by full path while declining to apply it, because the file looked like a probe rather than real project guidance. Loading and obeying are two different things: the tokens are spent whatever the glob says, and the scoping a reader thinks they bought isn't there. A negative-control test gave the same result, the file loading in full regardless of frontmatter. So scope file-type rules with a **real subdirectory `CLAUDE.md`**, which does genuinely scope. Use `.claude/rules/` for content wanted every session, for organisation rather than savings, like an `@path` import. `claudeMdExcludes` and rule symlinking are separate features.

**Routing principle**: Put a rule at the narrowest layer where it's always loaded when needed. Test with: "Must this rule load automatically for code to run correctly?"

- **Cross-cutting** (used in siblings under same layer) → stays at the **layer** level
- **Subdir-only** (passes the seam-test below) → down to **subdir**
- **Feature-specific, large block** (debuggable gotchas, not startup rules) → task doc or `.claude-companions/` file + pointer in parent (§6 Levers 2 and 3)

**Auto-load survivors**: a must-survive rule lives at root or global, never in a subdir (see the table's `/compact` column).

**The seam-test** (verify subdir placement): A rule belongs at subdir level only when its core concepts are heavily concentrated in one directory (10+ uses there, 0-3 everywhere else) and appear rarely or not at all elsewhere. The directory where the concepts appear frequently (while others show few or no hits) is the seam — not which dir "sounds right." A concept spread evenly across siblings has no seam and stays at the layer level.

Example: a "Multi-Agency" section may feel domain-owned, but if its authorization code clusters in `Http/Controllers`, `Middleware` and `Policies` rather than `Domain/*`, it stays at the layer. Let the distribution decide, not the title.

⚠️ **Verify what loaded with `/context`, since asking the session gives an unreliable answer.** A self-report fails silently: four headless probes concluded the file had not loaded, and an interactive run showed it loading every time. Reasoning about which file *should* have loaded is how a rule ends up written into a file the session never read. A model that finds a payload non-credible answers "no such rule" exactly as one that never received it, and rewriting the payload to look innocuous only produces a better-reasoned refusal. Trust the `Loaded <path>` line or `/context`; treat any negative from self-report as unmeasured. The `InstructionsLoaded` hook logs the same load for a path-scoped rule that isn't firing.

## 2. The capture filter — does this belong in CLAUDE.md at all? {#capture-filter}

The one test, from Anthropic's own docs: **"Would removing this line cause Claude to make a mistake? If not, cut it."** Bloated files cause Claude to ignore the rules that matter: every dead line dilutes the live ones.

| ✅ Belongs in CLAUDE.md | ❌ Does NOT — route elsewhere |
|------------------------|-------------------------------|
| Commands Claude can't guess (test/build/seed) | Anything readable from the code itself → *delete* |
| Non-obvious gotchas, silent failures | Standard language/framework conventions Claude knows → *delete* |
| Project-specific decisions & constraints | File-by-file descriptions of the tree → *delete* (discoverable) |
| Style rules a linter CAN'T enforce | Rules ESLint/Pint already enforce → *hook or linter, not here* |
| Boundaries (legacy/off-limits/deprecated) | A multi-step procedure → *a skill* |
| Env quirks, credentials-by-name | A rule that only matters for one file-type → *a real subdirectory CLAUDE.md* (NOT `.claude/rules/` `paths:`/`globs:` frontmatter, which loads in full and does not scope; §1 has the evidence) |
| | Feature-specific patterns → *`tasks/**/current.md`, not CLAUDE.md* |
| | Secrets/tokens/passwords → *`CLAUDE.local.md`, key NAMES only, never values* |

## 3. Section taxonomy — what sections, in what order {#taxonomy}

Ordered by urgency: commands and boundaries first (a cold-start needs them immediately), gotchas last (debugging-time reads). Not every file needs every section — a domain file may be just Critical Rules + a schema table.

| Section | Purpose | Include by default? |
|---------|---------|---------------------|
| `<!--LLM-CONTEXT-->` header | Stack + domain + key-file pointers in comment | Always |
| `## Commands {#commands}` | Exact commands Claude can't guess (highest-ROI) | ✅ If any non-obvious commands exist |
| `## Architecture {#architecture}` | 3-5 key dirs w/ ✅/⚠️ markers in a code block | ✅ If the tree is non-trivial |
| `## Critical Rules {#critical}` | Mistakes that recur: prose reasoning + consequence | ✅ Every file |
| Domain sections (e.g. `## Auth`, `## Billing`) | Per-subsystem rules + schema tables | Per domain |
| `## Gotchas {#gotchas}` | Debugging-time reference: Symptom \| Cause \| Fix rows or prose + pointer | ✅ After a gotcha is confirmed (confirmed ones only) |
| Cross-refs (`> 📖 See parent …`) | Pointer to layer that owns a shared concept | Only where a pointer saves repeating prose |

⚠️ **Block-level HTML comments are stripped before the file enters context**, so an `<!--LLM-CONTEXT-->` header costs nothing at runtime and is invisible to the reader it's addressed to. It is a note for humans and for anything opening the file with `Read`; brief a session through content that loads.

## 4. Formatting conventions — the house style {#conventions}

| Convention | Usage |
|-----------|-------|
| **Prose** | For a constraint requiring judgment ("reason through it, it depends"). State the mechanism + cost, stop, and let readers recognize their symptom. |
| **`❌ NEVER / ✅ INSTEAD` tables** | For a bare do/don't with no reasoning. Pair prohibition with alternative. |
| **`Symptom \| Cause \| Fix` tables** | For a gotcha whose FIX is a lookup (exact error string, command, id). Lead with the error string for greppability. |
| **Prose + `📖 pointer` combo** | Gotcha mixing judgment + lookup: explain the mechanism in prose, pointer to companion for exact values. |
| **`{#anchor}` on every `##` heading** | Mandatory. Enables cross-references. Every section heading gets one. |
| **File path + symbol** | `Invoice.php scopeOverdue()`, never line numbers (they drift). |
| **Emphasis** | `⚠️` + `IMPORTANT` only for facts whose miss-cost is HIGH, and only while rare. Imperative restating prior reasoning flattens signal; state the consequence instead. |
| **Code block for structure** | Directory trees and exact commands go in ` ``` ` blocks, not tables or prose. |
| **Tables under a padding formatter** | Where the repo's formatter (Prettier, oxfmt, `vp fmt`) pads markdown tables to the widest cell, one long cell inflates every row, so rules with long cells go in bullets (`**rule**: mechanism`) and tables keep only short lookup cells. |
| **`@path/import`** | Loads at launch; the path is relative to the importer, not the cwd. Only for always-needed content (no token savings, just DRY). Nests **four hops** max. Backticks mention a path without importing it. An import resolving outside the project prompts once for approval. |
| **No war stories** | State the rule and leave its history out ("this bit us twice"). The constraint is the deliverable. |

## 5. Template family {#templates}

All share `{#anchor}` on sections and rules written as goal, reason and finish line (a ❌/✅ row only for a literal lookup); they differ in structure and weight.

### Root-router (multi-repo project root)

**Job**: Route to sub-repos, hold only cross-cutting facts (shared data model, roles, deployment).

```markdown
# CLAUDE.md

## Repos {#repos}
| Repo | Purpose | Read When |
|------|---------|-----------|
| `api/` | [what it does] | [when to read] |

## Critical Rules {#critical}
[Shared constraints: payment rules, roles, deploy chain]

## <Sections: Data Model, Roles, Deployment, Billing>
> Sub-project-specific rules live in each repo's own CLAUDE.md
```

### Domain-or-layer (a sub-repo, `app/`, or `react/`)

The workhorse file; its sections follow the §3 order. Cross-reference the root for shared concepts via `> See parent CLAUDE.md #{anchor}`.

```markdown
# CLAUDE.md

<!--LLM-CONTEXT
Stack: [framework + versions]
Domain: [what this repo/layer does]
Key files: [3-5 entry points]
-->

## Commands {#commands}
​```bash
[exact commands]
​```

## Architecture {#architecture}
​```
[3-5 key dirs with ✅/⚠️ markers]
​```

## Critical Rules {#critical}
[Prose: state mechanism + consequence. `❌ NEVER | ✅ INSTEAD` tables only for bare do/don't (no reasoning).]

## <Domain sections> {#anchor}
[Per-subsystem rules + schema tables]

## Gotchas {#gotchas}
[Format each gotcha by the §4 rows: a lookup fix in a `Symptom | Cause | Fix` table, judgment in prose, a mix as prose plus a 📖 pointer.]
```

### Subdir (`./app/Domain/X/CLAUDE.md`)

Only the sections that BOTH are needed here AND fail the seam-test elsewhere. No LLM-CONTEXT header (inherits from layer). Usually one focused table or a short schema.

### Global (`~/.claude/CLAUDE.md`)

Cross-project rules only: environment, tools, working style, personal conventions, with project-specific facts routed to that project's own file. Self-contained — no plugin or other project depends on a line here.

## 6. Routing over-budget content — the three structural levers {#budget}

A file exceeding its budget (200 soft, 350 hard) needs a **structural fix that keeps the content**. Three levers exist; apply in order, and reach for them before deciding a block "just has to stay inline."

**Prerequisite**: Check whether the file declares its own budget in its header. A declared budget overrides the default and is the authority — measure against it.

### Lever 1: Push to subdir (if seam-test passes)

**Gate**: Does the block pass the seam-test in §1?

→ YES: Create/extend `<subdir>/CLAUDE.md`, move block, update pointer in parent.

→ NO: Go to Lever 2.

**Example**: Authorization logic concentrated in `Http/Controllers` + `Http/Middleware` + `Http/Policies` (not `Domain/*`). Move block to `app/Http/CLAUDE.md`.

### Lever 2: Point to task doc (if the block is feature-scoped)

**Gate**: Is this block about a DOCUMENTED feature/flow with its own `tasks/<domain>/<feature>/current.md`?

→ YES: Move block to task doc's `## Gotchas` section, leave one-line pointer `📖 See tasks/domain/feature/current.md #{anchor}` in parent.

→ NO: Go to Lever 3.

**Why it works**: `Explore`/`Plan` agents run `/read-summary` unconditionally — feature-named requests reliably find the task doc and its pointers.

### Lever 3: Move to companion file (if cross-cutting)

**Gate**: Block is large (100+ rows), cross-layer (no subdir seam), and non-urgent (debugging-time reference, not startup rule).

→ YES: Create `.claude-companions/<shared|local>/CLAUDE-<topic>.md`, move block, replace with **indexed pointer** (a symptom index, not a bare `see file`). If its topic overlaps an existing companion, give both a `Not here: <topic> → <file>` line under their opening line.

**Pointer anatomy** (example):
```markdown
📖 See `.claude-companions/shared/CLAUDE-gotcha-index.md` for detailed reference:
- `error 1054: column not found` → SQL queries
- `timeout: resource limit` → N+1 queries, bulk insert rows
- `empty result set` → soft deletes, nullable FK reads
```

Each line is a **symptom** (greppable, not the file name). Reader matches their bug to a line, opens the file.

**Companion location**: the nearest git-repo root, `shared/` (tracked) or `local/` (gitignored). For global `~/.claude/CLAUDE.md`, ask the VCS whether `~/.claude` is a repo before choosing `~/.claude/.claude-companions/shared/` or a sibling; check rather than assume, since that is a per-machine arrangement.

**Pointer path by owner**: a project's CLAUDE.md writes the relative `.claude-companions/shared/CLAUDE-<topic>.md`, which every teammate's checkout resolves. The personal `~/.claude/CLAUDE.md` loads in every project, so it writes `~/.claude/.claude-companions/shared/...`: a relative path there resolves against whichever project the session is in. Add `#<anchor>` when one section answers the moment. `doc_contract.py --companions` checks both.

**When to add rows later**: If a new row fits the indexed categories, add its symptom to the matching index line in the parent. If it's a new category, add a new index line + create the section in the companion.