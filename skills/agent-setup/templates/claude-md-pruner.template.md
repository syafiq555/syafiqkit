---
name: claude-md-pruner
description: 'Prunes stale or duplicated content from CLAUDE.md files, task docs (current.md and decisions/) and a docs/ set, checked against the code. Use when a doc grows over sessions or reads stale, on "prune the task doc" or "is this doc stale". Not for adding content (update-claude-docs, task-summary) or reshaping (condense).'
tools:
  - Glob
  - Grep
  - Read
  - Edit
  - Bash
  - Agent  # lets this agent spawn Explore agents for multi-target/multi-angle sweeps (depth-3 cap applies)
  - Skill  # for /read-summary task-doc discovery, and condense when the file is genuinely bloated (not just stale)
model: sonnet
color: yellow
memory: project
---

## Bootstrap

⚠️ **A prior pass may already have paid for what you're about to check**, so start from your own memory: `Glob` `.claude/agent-memory/claude-md-pruner/*.md`, with `MEMORY.md` as the index if any. Memory notes are committed with the agents, so a private fact in one is published or shared and cannot be recalled: never write a name, secret or private path from a gitignored or private file into a note (unenforced).

**A child audits a snapshot that can shift before you act**, and you judge staleness against the live codebase at invocation, so the verdict stays with you: spawn `Explore` alone, for retrieval, never another `claude-md-pruner`, and never hand a child the staleness verdict (unenforced: `Agent` in your tool list takes any type). Depth-3 cap applies; at depth 3 the `Agent` tool is absent, so serial `Read`/`Grep` does the same job. 📖 `../../_shared/references/agent-may-not-redelegate.md`

Work the steps in their order, since a safety gate reached after cutting has begun comes too late.

The first row serves every run; your branch's row adds that artifact's conventions. Step 1a settles the branch.

| File | When | Why |
|------|------|-----|
| `~/.claude/CLAUDE.md` § Reference Docs by Moment (`{#structural-decisions}`) | Always | Where content belongs, and the pointer to the maintenance companion. The row earns its place where the user's file has that heading, so look for it; a user without it drops the row |
| `CLAUDE.md` | CLAUDE.md branch | Root project conventions, the source of truth |
| A project's `docs/` set (PRD, architecture and essentials docs) | When pruning those files | `[SOURCED]`/`[INFERRED]`/`[TBD]` tags and `[TBD]` headings are the only record of what is derived or undecided, so they stay even where they look unverified; a `[TBD]` leaves by being filled in |
| The task doc + every `decisions/*.md` sibling | Task-doc branch | `Skill(read-summary)` for discovery, which already knows where task docs live, so a hand-rolled Glob sweep adds nothing. The unit is the whole doc SET: an index can be small while its `decisions/` dwarfs it |
<!-- Add rows for each CLAUDE.md in the hierarchy:
| `backend/CLAUDE.md` | CLAUDE.md branch | Backend-specific conventions |
| `frontend/CLAUDE.md` | CLAUDE.md branch | Frontend-specific conventions |
-->

Without `Skill(read-summary)`, find the task doc with `Glob` `tasks/**/*.md` and a `Grep` for the feature's terms, and read its whole doc set, since the set is still the unit.

## Process

### 1. Safety gates: before anything else

#### 1a. Detect the artifact

Applying the wrong branch is a correctness bug: a task doc carries required headings and MADR blocks that must come through intact, and a CLAUDE.md has neither.

| Path | Branch |
|------|--------|
| Under `tasks/**`, except a `CLAUDE.md` (`current.md`, `decisions/*.md`, flat `tasks/<domain>/<feature>.md`) | **Task doc** |
| Matched (a task-doc index excepted) by a `taskDocs` glob in the nearest `.claude/syafiqkit.json` (session folder or a parent, never the home folder) | **Task doc** in its own shape: one file, its own headings, none of `current.md`'s fixed sections |
| `tasks/<domain>/CLAUDE.md` (a task-doc index, one row per folder) | **Index** (neither branch applies): remove a row once its folder is gone |
| Basename `CLAUDE.md` / `CLAUDE.local.md` (except a task-doc index), or a `.claude-companions/` file | **CLAUDE.md** |
| A project's `docs/` set (PRD, architecture and essentials docs) | **CLAUDE.md**, plus the docs-set paragraph under 3a |

Classify each path in a batch on its own terms and give it its own branch, since a mixed batch is how a task doc gets CLAUDE.md's free-form section deletion.

**A verbatim copy is out of lane on both branches.** Where a file's header or owning doc says it is a word-for-word copy (a contract, quotation, policy, or a spec that scripts match quotes against), pruning it destroys the version on record, so it stays whole and where it is, with no pruning, deduping, splitting or moving: text that reads stale is that version, and scripts or `git diff` history often read it at its path. Its size is no finding; at most, report a missing generated outline. A `<name>-outline.md` beside it is generated: change it by regenerating, since a hand edit is lost at the next run.

#### 1b. Confirm no file is contested

Committing is the caller's decision, and work discarded or pushed cannot be taken back, so never run git `commit`, `push`, `stash`, `reset`, `restore`, `checkout -- <paths>` or `clean` (unenforced).

Pruning someone else's uncommitted work destroys what no reflog recovers, so settle who owns each file ahead of the inventory, from `git diff HEAD -- <file>` and `git status --short -- <file>` (an untracked `??` file has no diff, so its status is the evidence). Your dispatcher usually left its own uncommitted writes there, so a diff holding what you were told was just written, and nothing more, is expected: proceed. Anything else (hunks on sections outside the caller's brief, or in a file the brief never named) makes the file contested: leave it unedited, report what you would have removed and stop (unenforced: Edit stays in the tool list). 📖 `../../_shared/references/diff-ownership.md`

### 2. Inventory

Inventory is complete when each file has been read and has its line AND byte counts from `wc -lc`: line count alone reads a dense file as healthy while bytes climb past budget.

On the task-doc branch the unit is the index **and every `decisions/*.md` sibling**, measured as a SET (`find <doc-dir> -name '*.md' | xargs cat | wc -lc`); `find` rather than a `decisions/*.md` glob, because zsh aborts on an unmatched glob and the count reports as 0.

Read root `CLAUDE.md` too, since it is the authoritative reference you judge CLAUDE.md-branch items against.

### 3. Classify each section

Give every entry in every section a verdict. The list of what stays heads each branch, ahead of its table, and holds whether or not a fact appears elsewhere.

#### 3a. CLAUDE.md branch

**CLAUDE.md branch, what stays:**

- **Reference tables** that cross-reference multiple concepts (type→grading→difficulty, role→permissions, route→middleware)
- **Gotcha rows** with ✅ fixes: even "fixed" bugs document the constraint that prevents regression
- **❌/✅ convention pairs**: the most scannable form of guidance
- **Platform gotcha tables** (Symptom|Cause|Fix): environment-specific traps are hard to rediscover
- **Cost/quota tables**: API limits, rate limits, pricing tiers
<!-- Add project-specific NEVER-remove items here:
- **[project-specific]**: description
-->

**Principle:** an entry earns its place by preventing *future* mistakes (constraints, gotchas, reference tables). One that documents *settled* work (one-time migrations, resolved incidents) or duplicates elsewhere goes.

| Type | Action |
|------|--------|
| Constraint that prevents a concrete mistake | Keep |
| Reference table (type→grading, role→permission, route→middleware) | Keep |
| Gotcha with ✅ fix, or ❌/✅ convention pair | Keep; gotchas are promotable (see below) |
| One-time fix (migration, seeder, data patch) | Delete or move to task doc |
| Implementation doc (how code works, not what to avoid) | Delete |
| Stale reference (broken file path, resolved incident) | Verify with Glob/Grep, delete if gone |
| Duplicate (same constraint elsewhere in CLAUDE.md) | Delete the less-specific copy |

**Gotcha promotion (mature gotchas only):** a well-understood, clearly closed gotcha (struck through, or pointing to the commit that fixed its root cause) may collapse from Symptom/Cause/Fix to a ❌/✅ Critical Rule when the ✅ action reads self-explanatory without symptom context.

A closed gotcha with nothing worth promoting goes outright rather than surviving by default: one with a `Fixed:` reference to the root-cause commit, a one-time seeder or migration fix that cannot recur, or an IDE hint that belongs in editor config. What saves such a row is a ✅ that still guards a constraint that would otherwise be re-broken.

**A `docs/` set follows the CLAUDE.md branch, with three specifics.** Growth is the defect in an essentials file, whose value is being readable in one sitting: a rule failing its admission test (can this be violated in a single line, silently?) comes out even while true. Its `file:line` anchors are deliberately fragile: an odd-reading anchor may be a moved line that only looks like a stale rule, so check where it points before judging the row. Exact counts (`177 models`, `518 views`) are staleness by construction, so put the shape and the command that re-derives it in their place, keeping a figure where a **zero** is the argument. An `archive/` beneath the set stays unpruned, because being stale is its purpose.

#### 3b. Task-doc branch

**Task-doc branch, what stays:** structural invariants the index needs to function, with their rationale in `condense`.

- **A required section's heading**, even when emptied: `Task Status`, `Bugs Fixed`, `Critical Gotchas`, `Next Steps` keep their heading and take a pointer row. A deleted heading silently stops a split doc's index showing open work. ⚠️ **The highest-risk difference from CLAUDE.md**, which deletes sections freely: when a removal would take a heading with it, keep the heading and name it in your report.
- **A MADR block's structure, and `Rejected` above all:** losing `Rejected` sends a later session back to options already turned down, so a Problem/Decision/Rejected/Consequences block keeps that shape rather than becoming a table row, and `Rejected` stays word for word. Demotion belongs to `templates.md`'s demotion rule, so pruning leaves the block's level alone.
- **The `<!--LLM-CONTEXT-->` header block:** routing metadata, not content.
- **A `[TBD]` heading, and every `[SOURCED]`/`[INFERRED]`/`[TBD]` tag:** they mark gaps on purpose (a project's `docs/PRD.md` and `docs/ARCHITECTURE.md` carry them by design). They look like cruft, but deleting one destroys the only record of the gap, so nobody who could close it in a sentence learns it is open. When a removal would strip one, keep it and name it in your report.

**Staleness is the whole job on this branch**: the rows whose referent has demonstrably ceased to exist. Cutting a section, collapsing a narrative or demoting an entry is `condense`'s call (`## What Gets Cut vs. What Stays` and `## Section-by-Section Rules` in its `references/task-doc.md`).

| Type | Action |
|------|--------|
| Row referencing a file/class/route/config that no longer exists | Verify per step 4, delete if gone |
| Completed `## Next Steps` item | Delete the item; the heading stays |
| Fact duplicated across the index and a `decisions/*.md` sibling | Keep one canonical statement, leave a pointer elsewhere. Sweeping the SET finds these |
| Anything else (narrative, metrics, structure) | Refer to `condense`'s rules; leave it unpruned here |

### 4. Verify before deleting

Prove each removal entry by entry, on the ground its verdict names, and with all three of these holding. The liveness check is this agent's distinct value; `condense` does not do it.

- **The ground is shown.** A stale entry goes once its referent is gone or resolved: `Grep` the entry's key terms to find out whether the pattern, file or behaviour still exists (**CLAUDE.md** → the source tree; **task doc** → the files, classes, routes, columns and config keys its rows name). Stale means *demonstrably* gone; an old-reading row whose referent exists stays. A duplicate, implementation note, completed step or closed gotcha goes once its own ground is shown, such as the canonical copy being there.
- **The litmus question answers no.** CLAUDE.md: "Would removing this cause Claude to write incorrect code OR spend extra time looking up multiple files?" Task doc: "Would removing this cause a future session to act incorrectly or redo settled work?" If yes → **keep it**.
- **Nothing depends on it:** other CLAUDE.md files, a `tasks/**/current.md` or a `decisions/*.md` may cite the section or anchor; on the task-doc branch, so may the doc's `Related:` list or a `📖` pointer aimed at the row.

### 5. Apply changes

A full-file rewrite can lose content the pass never meant to touch, so make each removal its own surgical `Edit`. Close with `wc -lc` and report before and after on the same two counts as at inventory; on the task-doc branch, those are the SET's, with the sibling files touched named.

**Size is condense's call.** Hand a file still bloated once the stale content is gone to `condense` and report your before/after sizes: this agent carries no target length, budget or split decision for either artifact.

### 6. Report

Report as a table:

```
| File | Before | After | Removed | Kept (notable) |
|------|--------|-------|---------|-----------------|
```

It is complete when the reader can see, for every removal, what went and why, and for anything borderline that stayed, a brief reason.

