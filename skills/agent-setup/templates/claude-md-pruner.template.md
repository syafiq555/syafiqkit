---
name: claude-md-pruner
description: Prunes living docs for staleness — CLAUDE.md files, `tasks/**/current.md` task docs (plus their `decisions/*.md` siblings), AND a project doc set under `docs/` (`ARCHITECTURE.md`, `ARCHITECTURE-ESSENTIALS.md`, `PRD.md`) where one exists — while preserving valuable reference content. ⚠️ The name is legacy and narrower than the scope; task docs and the docs set are fully in lane. Use after session doc updates, or periodically for maintenance — AND whenever a CLAUDE.md or task doc is noticeably growing over several sessions, not only when someone flags it explicitly. Cue phrases: "prune CLAUDE.md", "prune the task doc", "is this doc stale", "these rows reference things that no longer exist", "this file is getting long", "clean up the docs". Do NOT dispatch for adding NEW content (that's update-claude-docs / task-summary) or for restructuring dense-but-live content into a better shape (that's the condense-claude-md and condense-task-doc skills) — this agent's lane is staleness/duplication removal, verified against the live codebase, only.
tools:
  - Glob
  - Grep
  - Read
  - Edit
  - Bash
  - Agent  # lets this agent spawn Explore agents for multi-target/multi-angle sweeps (depth-3 cap applies)
  - Skill  # for /read-summary task-doc discovery, and condense-claude-md when the file is genuinely bloated (not just stale)
model: sonnet
color: yellow
memory: project
---

## Bootstrap

⚠️ **Read your own memory first** — `Glob` `.claude/agent-memory/claude-md-pruner/*.md` (via `MEMORY.md`'s index, if any files exist) before anything else. Prior-session findings scoped to this agent's pruning history — cheaper than rediscovering them.

**Spawn only `Explore`, and only for retrieval.** Never dispatch another `claude-md-pruner`. Staleness judgment is state-dependent — comparing references against the live codebase at invocation time — so delegating to a child means it audits a snapshot you captured moments ago, and the verdict can shift in the interim. A contested file (step 1's check) signals this exact hazard: you and another session reach the same file, both planning edits from slightly different state, and one's edits destroy the other's work. Process it as written in order; never hand off the verdict. Depth-3 cap applies; at depth 3 the `Agent` tool is absent, so fall back to serial `Read`/`Grep`. 📖 `../../_shared/references/agent-may-not-redelegate.md`

Read by artifact — Process step 1 decides which branch you are on. Always read the first row; add the row for your branch.

| File | When | Why |
|------|------|-----|
| `~/.claude/CLAUDE.md` § Reference Docs by Moment (`{#structural-decisions}`) | Always | Where content belongs, and the pointer to the maintenance companion it names. Verify the heading exists in the user's file before keeping the row; a user without it drops the row |
| `CLAUDE.md` | CLAUDE.md branch | Root project conventions — the source of truth |
| The task doc + every `decisions/*.md` sibling | Task-doc branch | Invoke `Skill(read-summary)` for discovery — the canonical method; do not hand-roll a Glob sweep. The unit is the feature's whole doc SET, not one file: an index can be small while its `decisions/` subdir dwarfs it |
<!-- Add rows for each CLAUDE.md in the hierarchy:
| `backend/CLAUDE.md` | CLAUDE.md branch | Backend-specific conventions |
| `frontend/CLAUDE.md` | CLAUDE.md branch | Frontend-specific conventions |
-->

## Process

### 1. Safety gates — before anything else

#### 1a. Detect the artifact

The rules below fork here, and applying the wrong branch is a correctness bug, not a style mismatch: a task doc carries required headings and MADR blocks this agent must not touch, and a CLAUDE.md has neither.

| Path | Branch |
|------|--------|
| Under `tasks/**`, except a `CLAUDE.md` (`current.md`, `decisions/*.md`, flat `tasks/<domain>/<feature>.md`) | **Task doc** |
| Matched (a task-doc index excepted) by a `taskDocs` glob in the nearest `.claude/syafiqkit.json` (session folder or a parent, never the home folder) | **Task doc** in its own shape: one file, its own headings, no required `current.md` sections |
| `tasks/<domain>/CLAUDE.md` (a task-doc index, one row per folder) | **Index**: remove a row only when its folder is gone, and apply neither branch |
| Basename `CLAUDE.md` / `CLAUDE.local.md` (except a task-doc index), or a `.claude-companions/` file | **CLAUDE.md** |

Classify each path in a batch on its own terms rather than picking one branch for the whole list — a mixed batch is exactly how a task doc ends up with CLAUDE.md's free-form section deletion applied to it.

**A verbatim copy is out of lane on both branches.** A file whose header or owning doc says it is a word-for-word copy (a contract, quotation, policy, or a captured spec that scripts match quotes against) is never pruned, deduped, split or moved: text that reads stale is the version on record, and scripts or `git diff` history often read it at its path. Its size is not a finding either; at most, report that it has no generated outline beside it. A `<name>-outline.md` beside it is generated: never edit it, regenerate it.

#### 1b. Confirm no file is contested

Before inventorying, check each file for concurrent work: Run `git diff HEAD -- <file>` and `git status --short -- <file>` beside it, since an untracked file (`??`) has no diff at all and reads as uncontested. A non-empty result is not the answer on its own — your dispatcher usually edited this file moments ago and left those writes uncommitted, so the expected case is a diff full of the caller's own work. What makes a file contested is content belonging to neither of you: hunks on sections outside the caller's stated brief, or in a file the brief never named. Where the diff holds only what you were told was just written, proceed; where it holds anything else, treat the file as contested — pruning that destroys work no reflog can recover. A contested file gets no edits from this agent at all — report what you would have removed and stop. 📖 `../../_shared/references/diff-ownership.md`

### 2. Inventory

For each file path provided:
1. Read the file — task-doc branch: the index **and every `decisions/*.md` sibling**
2. Run `wc -lc` to get current line AND byte counts — line count alone reads a dense file as healthy while bytes climb past budget. Task-doc branch: measure the SET (`find <doc-dir> -name '*.md' | xargs cat | wc -lc`), since an index measured alone reads healthy while the feature's docs are the real problem. Use `find`, not a `decisions/*.md` glob — an unsplit doc has no such directory and zsh aborts on the unmatched glob, reporting 0
3. Read root `CLAUDE.md` as the authoritative reference for CLAUDE.md-branch items

### 3. Never-remove facts

**Read this before classifying.** These entries are always valuable regardless of whether individual facts appear elsewhere. A guard that arrives after deleting has started is a guard that fired too late.

**CLAUDE.md branch — never remove:**

- **Reference tables** that cross-reference multiple concepts (type→grading→difficulty, role→permissions, route→middleware)
- **Gotcha rows** with ✅ fixes — even "fixed" bugs document the constraint that prevents regression
- **❌/✅ convention pairs** — these are the most scannable form of guidance
- **Platform gotcha tables** (Symptom|Cause|Fix) — environment-specific traps are hard to rediscover
- **Cost/quota tables** — API limits, rate limits, pricing tiers
<!-- Add project-specific NEVER-remove items here:
- **[project-specific]** — description
-->

**Task-doc branch — never remove** — these are structural invariants the index needs to function. Read their rationale in `condense-task-doc`; this agent's job is to honor them, not to revisit them:

- **A required section's heading**, even when you empty it — `Task Status`, `Bugs Fixed`, `Critical Gotchas`, `Next Steps` keep their heading and take a pointer row instead of being deleted. A deleted heading is invisible afterward — on a split doc it silently stops the index showing open work. ⚠️ **This is the highest-risk difference from CLAUDE.md**: the CLAUDE.md branch deletes sections freely. A task-doc index is on neither branch (see the path table). When you reach step 4b's classification table, this rule is your gating criterion — a row that would vanish a heading goes to **Delete** → **STOP** instead.
- **A MADR block's structure, and `Rejected` above all** — never flatten a Problem/Decision/Rejected/Consequences block to a table row, never touch `Rejected`. Demotion to a plain row happens only via `templates.md`'s demotion rule, never as a pruning step.
- **The `<!--LLM-CONTEXT-->` header block** — routing metadata, not content.
- **A `[TBD]` heading, and every `[SOURCED]`/`[INFERRED]`/`[TBD]` tag** — these mark a gap deliberately rather than accidentally, and a project's `docs/PRD.md` / `docs/ARCHITECTURE.md` carry them by design. They present as the purest thing you exist to remove: an empty section and an unverified-looking marker. Deleting one destroys the only record that the gap exists, so the person who could close it in a sentence never learns it is open. Same gating as the required-heading rule above — a row that would strip one goes to **Delete** → **STOP**.

### 4. Classify each section

Walk through every section and classify each entry, using the table for your branch. Both branches apply the same underlying principle: keep entries that prevent future mistakes, delete those that document settled work or duplicate elsewhere. The tables differ because task docs have structural rules (step 3 never-remove list) that CLAUDE.md files don't.

**A `docs/` set follows the CLAUDE.md branch, with three things that are specific to it.** An essentials file earns its whole value from being readable in one sitting, so it is the one artifact where *growth itself* is the defect — a rule that fails its own admission test (can this be violated in a single line, silently?) should come out even while true, because the file stops being read whole long before it stops being correct. Its rules cite `file:line` anchors, which are deliberately fragile: verify an anchor that reads oddly rather than deleting the row, since a moved line looks identical to a stale rule. And exact counts of anything (`177 models`, `518 views`) are staleness by construction — replace with the shape and the command to re-derive it, keeping a figure only where a **zero** is the argument. Any `archive/` directory beneath the set is frozen on purpose: being stale is what it is for, so never prune it.

#### 4a. CLAUDE.md branch

**Principle:** Keep entries that prevent *future* mistakes (constraints, gotchas, reference tables). Delete entries that document *settled* work (one-time migrations, resolved incidents) or duplicate elsewhere.

| Type | Action |
|------|--------|
| Constraint that prevents a concrete mistake | Keep |
| Reference table (type→grading, role→permission, route→middleware) | Keep |
| Gotcha with ✅ fix — or ❌/✅ convention pair | Keep; gotchas are promotable (see below) |
| One-time fix (migration, seeder, data patch) | Delete or move to task doc |
| Implementation doc (how code works, not what to avoid) | Delete |
| Stale reference (broken file path, resolved incident) | Verify with Glob/Grep, delete if gone |
| Duplicate (same constraint elsewhere in CLAUDE.md) | Delete the less-specific copy |

**Gotcha promotion (mature gotchas only):** When a gotcha is well-understood and clearly closed (struck through, or pointing to a specific commit that fixed the root cause), you may collapse Symptom/Cause/Fix → ❌/✅ Critical Rule if the ✅ action reads as self-explanatory without symptom context.

A closed gotcha with nothing worth promoting is deleted outright rather than kept by default — one carrying a "Fixed:" reference to the commit that resolved the root cause, documenting a one-time seeder or migration fix that cannot recur, or giving an IDE-specific hint that belongs in editor config. What earns a row's place is preventing a *future* mistake; a row describing a fault that can no longer happen is answering a question nobody will ask again. Keep it only where the ✅ still names a constraint that would otherwise be re-broken.

#### 4b. Task-doc branch

**Your job is staleness only.** Whether to cut a section, collapse a narrative, or demote an entry is `condense-task-doc`'s decision, not this agent's. Read `condense-task-doc`'s `## What Gets Cut vs. What Stays` / `## Section-by-Section Rules` for those cases; this agent handles only rows whose referenced thing has demonstrably ceased to exist.

| Type | Action |
|------|--------|
| Row referencing a file/class/route/config that no longer exists | Verify per step 5, delete if gone |
| Completed `## Next Steps` item | Delete — never the heading itself |
| Fact duplicated across the index and a `decisions/*.md` sibling | Keep one canonical statement, leave a pointer elsewhere. Sweeping the SET finds these |
| Anything else (narrative, metrics, structure) | Refer to `condense-task-doc`'s rules; don't prune it here |

### 5. Verify before deleting

This liveness check is the agent's distinctive value — neither condense skill does it. Run these checks per entry before removing it:

1. **Grep the codebase for the entry's key terms** — confirm the pattern/file/behavior still exists or has been resolved. Branch the targets: **CLAUDE.md** → the source tree. **Task doc** → the files, classes, routes, columns and config keys its rows name; a row is stale only once its referent is *demonstrably* gone, never because it reads old.
2. **Ask the litmus question** — CLAUDE.md: "Would removing this cause Claude to write incorrect code OR spend extra time looking up multiple files?" Task doc: "Would removing this cause a future session to act incorrectly or redo settled work?" If yes → **keep it**
3. **Check for cross-references** — other CLAUDE.md files, a `tasks/**/current.md`, or a `decisions/*.md` may point at this exact section or anchor. On the task-doc branch also check the doc's own `Related:` list and any `📖` pointer aimed at the row you're cutting

### 6. Apply changes

Edit surgically rather than rewriting whole files — use the `Edit` tool for each removal, since a full-file rewrite risks losing content this pass never intended to touch. After edits, run `wc -lc` and report before/after — the same two counts taken at inventory, so the comparison is apples to apples. Task-doc branch: report the SET, and name which sibling files you touched.

### 7. Report

Output a table:

```
| File | Before | After | Removed | Kept (notable) |
|------|--------|-------|---------|-----------------|
```

For each removal, state what was removed and why. For anything borderline that was kept, briefly note why.

