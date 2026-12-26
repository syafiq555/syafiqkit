# CLAUDE.md Structure Reference

Rules for creating, rewriting or auditing a CLAUDE.md. SKILL.md's `create` and `rewrite` modes read all of it; `capture` mode reads the Routing and Capture-filter sections, plus §3, §4 and §5 where SKILL.md sends it.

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

⚠️ **A `paths:` glob does not keep a `.claude/rules/` file out of context.** The file loads in full every session, tokens spent; the glob only changes whether the model acts on it. Measured on CLI 2.1.235: the UI printed `Loaded .claude/rules/_probe-convention.md` and the reply quoted the rule by full path while declining to apply it, because the file looked like a probe. A negative-control test also loaded it in full regardless of frontmatter. So to keep a file-type rule out of unrelated work, put it in a **real subdirectory `CLAUDE.md`**; `.claude/rules/` suits content wanted every session, for organisation rather than savings, like an `@path` import. `claudeMdExcludes` and rule symlinking are separate features.

⚠️ **The `Loaded <path>` line or `/context` settles what loaded; a "not loaded" from the model's self-report is still unmeasured.** Four headless probes concluded the file had not loaded; an interactive run showed it loading every time. A model that finds a payload non-credible answers "no such rule" exactly as one that never received it, and making the payload look innocuous only produces a better-reasoned refusal. Reasoning about which file *should* have loaded is how a rule gets written into a file the session never read. For a path-scoped rule that isn't firing, the `InstructionsLoaded` hook logs the same load.

**Routing principle**: aim each rule at the narrowest layer that still loads it whenever it is needed, so it arrives in time without costing unrelated work. The question that settles it: "Must this rule load automatically for code to run correctly?"

- **Cross-cutting** (used in siblings under same layer) → stays at the **layer** level
- **Subdir-only** (passes the seam-test below) → down to **subdir**
- **Feature-specific, large block** (debuggable gotchas, not startup rules) → task doc or `.claude-companions/` file + pointer in parent (§6 Levers 2 and 3)

**Auto-load survivors**: a rule that has to survive `/compact` goes at root or global, because a subdir file is gone afterwards until something reloads it (the table's `/compact` column).

**The seam-test** (verify subdir placement): A rule belongs at subdir level only when its core concepts are concentrated in one directory (10+ uses there, 0-3 everywhere else). That directory is the seam, not whichever "sounds right". A concept spread evenly across siblings has no seam and stays at the layer level.

Example: a "Multi-Agency" section may feel domain-owned, but if its authorization code clusters in `Http/Controllers`, `Middleware` and `Policies` rather than `Domain/*`, it stays at the layer. The distribution settles it, since a title can suggest an owner the code doesn't have.

## 2. The capture filter — does this belong in CLAUDE.md at all? {#capture-filter}

The one test, from Anthropic's own docs: **"Would removing this line cause Claude to make a mistake? If not, cut it."** Bloated files cause Claude to ignore the rules that matter: every dead line dilutes the live ones.

| ✅ Belongs in CLAUDE.md | ❌ Does NOT — route elsewhere |
|------------------------|-------------------------------|
| Commands Claude can't guess (test/build/seed) | Anything readable from the code itself → *delete* |
| Non-obvious gotchas, silent failures | Standard language/framework conventions Claude knows → *delete* |
| Project-specific decisions & constraints | File-by-file descriptions of the tree → *delete* (discoverable) |
| Style rules a linter CAN'T enforce | Rules ESLint/Pint already enforce → *hook or linter, not here* |
| Boundaries (legacy/off-limits/deprecated) | A multi-step procedure → *a skill* |
| Env quirks, credentials-by-name | A rule that only matters for one file-type → *a real subdirectory CLAUDE.md* (`.claude/rules/` `paths:`/`globs:` frontmatter loads in full and does not scope; §1 has the evidence) |
| | Feature-specific patterns → *`tasks/**/current.md`, not CLAUDE.md* |
| | Secrets/tokens/passwords: a committed value can't be recalled → *`CLAUDE.local.md`, key NAMES only, never values* (unenforced) |

## 3. Section taxonomy — what sections, in what order {#taxonomy}

Ordered by urgency: commands and boundaries first (a cold-start needs them immediately), gotchas last (debugging-time reads). Not every file needs every section — a domain file may be just Critical Rules + a schema table.

| Section | Purpose | Include by default? |
|---------|---------|---------------------|
| `<!--LLM-CONTEXT-->` header | Stack + domain + key-file pointers in comment | Always |
| `## Commands {#commands}` | Exact commands Claude can't guess (highest-ROI) | ✅ If any non-obvious commands exist |
| `## Architecture {#architecture}` | 3-5 key dirs w/ ✅/⚠️ markers in a code block | ✅ If the tree is non-trivial |
| `## Critical Rules {#critical}` | Mistakes that recur: prose reasoning + consequence | ✅ Every file |
| Domain sections (e.g. `## Auth`, `## Billing`) | Per-subsystem rules + schema tables | Per domain |
| `## Gotchas {#gotchas}` | Debugging-time reference: Symptom \| Cause \| Fix rows or prose + pointer | ✅ Once a gotcha is confirmed; a guessed one misleads the next debugger |
| Cross-refs (`> 📖 See parent …`) | Pointer to layer that owns a shared concept | Only where a pointer saves repeating prose |

⚠️ **Block-level HTML comments are stripped before the file enters context**, so an `<!--LLM-CONTEXT-->` header costs nothing at runtime and the session never sees it. It is for humans and anything opening the file with `Read`, so whatever a session has to know goes in content that loads.

## 4. Formatting conventions — the house style {#conventions}

| Convention | Usage |
|-----------|-------|
| **Prose** | For a constraint requiring judgment ("reason through it, it depends"). Give the mechanism + cost and end there; readers recognize their own symptom from it. |
| **`❌ NEVER / ✅ INSTEAD` tables** | For a bare do/don't with no reasoning. Each prohibition sits beside its alternative, so the reader has somewhere to go. |
| **`Symptom \| Cause \| Fix` tables** | For a gotcha whose FIX is a lookup (exact error string, command, id). Lead with the error string for greppability. |
| **Prose + `📖 pointer` combo** | Gotcha mixing judgment + lookup: explain the mechanism in prose, pointer to companion for exact values. |
| **`{#anchor}` on every `##` heading** | Every section heading carries one, because cross-references resolve by it. |
| **File path + symbol** | `Invoice.php scopeOverdue()` in place of line numbers, which drift. |
| **Emphasis** | `⚠️` + `IMPORTANT` is only for a fact whose miss-cost is HIGH, and stays rare so it keeps working. An imperative restating prior reasoning flattens signal; state the consequence instead. |
| **Code block for structure** | Directory trees and exact commands go in ` ``` ` blocks, not tables or prose. |
| **Tables under a padding formatter** | Where the repo's formatter (Prettier, oxfmt, `vp fmt`) pads markdown tables to the widest cell, one long cell inflates every row, so rules with long cells go in bullets (`**rule**: mechanism`) and tables keep only short lookup cells. |
| **`@path/import`** | Loads at launch; the path is relative to the importer, not the cwd. Only for always-needed content, since it saves no tokens (just DRY). Nests **four hops** max. Backticks mention a path without importing it. An import resolving outside the project prompts once for approval. |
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

The workhorse file; its sections follow the §3 order. A shared concept keeps one home in the root, so point to it with `> See parent CLAUDE.md #{anchor}`.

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

Its sections are those that BOTH are needed here AND fail the seam-test elsewhere. No LLM-CONTEXT header (inherits from layer). Usually one focused table or a short schema.

### Global (`~/.claude/CLAUDE.md`)

Holds cross-project rules (environment, tools, working style, personal conventions); it loads in every project, so project-specific facts go to that project's own file. Self-contained: no plugin or other project depends on a line here.

## 6. Routing over-budget content — the three structural levers {#budget}

A file over budget (200 soft, 350 hard) needs a **structural fix that keeps the content**. Each of the three levers keeps the content while lightening the file, so try them in order before concluding a block "just has to stay inline."

**Prerequisite**: A budget the file declares in its header overrides the default, so that is the figure to measure against.

### Lever 1: Push to subdir (if seam-test passes)

**Gate**: Does the block pass the seam-test in §1?

On a yes, move the block into `<subdir>/CLAUDE.md` (new or extended) and update the parent's pointer, so readers are sent to its new home. On a no, try Lever 2.

**Example**: Authorization logic concentrated in `Http/Controllers` + `Http/Middleware` + `Http/Policies` (not `Domain/*`) puts the block in `app/Http/CLAUDE.md`.

### Lever 2: Point to task doc (if the block is feature-scoped)

**Gate**: Is this block about a DOCUMENTED feature/flow with its own `tasks/<domain>/<feature>/current.md`?

On a yes, the block moves to the task doc's `## Gotchas` section and the parent keeps the one-line pointer `📖 See tasks/domain/feature/current.md #{anchor}`, so a reader can still get there. On a no, try Lever 3.

**Why it works**: `Explore`/`Plan` agents run `/read-summary` unconditionally — feature-named requests reliably find the task doc and its pointers.

### Lever 3: Move to companion file (if cross-cutting)

**Gate**: Block is large (100+ rows), cross-layer (no subdir seam), and non-urgent (debugging-time reference, not startup rule).

On a yes, move the block to `.claude-companions/<shared|local>/CLAUDE-<topic>.md` and leave an **indexed pointer** in its place: a symptom index, because a bare `see file` gives a reader nothing to match their bug against. Where its topic overlaps an existing companion, a `Not here: <topic> → <file>` line under the opening line of both sends a reader who opened the wrong one onward.

**Companion location**: the nearest git-repo root, `shared/` (tracked) or `local/` (gitignored). For global `~/.claude/CLAUDE.md`, the choice between `~/.claude/.claude-companions/shared/` and a sibling turns on whether `~/.claude` is a repo. That differs from machine to machine, so ask the VCS before choosing.

**Pointer anatomy** (example):
```markdown
📖 See `.claude-companions/shared/CLAUDE-gotcha-index.md` for detailed reference:
- `error 1054: column not found` → SQL queries
- `timeout: resource limit` → N+1 queries, bulk insert rows
- `empty result set` → soft deletes, nullable FK reads
```

Each line is a **symptom** (greppable, not the file name). Reader matches their bug to a line, opens the file.

**Pointer path by owner**: a project's CLAUDE.md writes the relative `.claude-companions/shared/CLAUDE-<topic>.md`, which every teammate's checkout resolves. The personal `~/.claude/CLAUDE.md` loads in every project, so it writes `~/.claude/.claude-companions/shared/...`: a relative path there resolves against whichever project the session is in. Add `#<anchor>` when one section answers the moment. `doc_contract.py --companions` checks both.

**When to add rows later**: a new row in an indexed category adds its symptom to that index line in the parent; a new category adds an index line and a companion section.