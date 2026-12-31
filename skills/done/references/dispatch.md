# Dispatching the Step 1 Agents

Read while preparing and sending the Step 1 batch: who owns what, how many agents, how the files split, what each is told, how the calls go out.

## Who Owns What

### Detecting Ownership

Ownership can be partial: a background agent still running from the prior step, a parallel session's files, work already in the tree, or two sessions' edits in one file. The easy signals mislead, since the harness auto-stages your own writes like a peer's, an untracked file has no `git diff HEAD`, and after a compaction "files I remember editing" is the summary's list.

So for a file on the boundary, compare its mtime against your session start and, where you don't remember editing it, read `git diff HEAD -- <file>` (full logic: `${CLAUDE_SKILL_DIR}/../_shared/references/diff-ownership.md`). A filename says what a file is about, not when it changed: files edited for a feature often carry no trace of it in their names (2026-09-22: a filename grep filed ~20 of the session's own edits as another session's).

### Building the List

- 09/11/2026: a simplifier rewrote two untracked files a peer had restructured that morning, taken from a summary's file list.
- 12/11/2026: a file handed to a peer stayed listed, so an agent edited the peer's work. A released file comes off the list before partitioning.
- 12/11/2026: two CRP45 files rode into a marketplace commit because the list was `git status` minus presumed peer folders, and an exclusion filter passes every peer file it did not anticipate.

### When You Don't Own the Whole Diff

- Each agent gets **your** files, with contested paths named off-limits in the brief itself, since a partition list reads as advisory and a reviewer handed a peer's uncommitted file will "fix" it
- Skills in Steps 3-4 get a scoped read-only verification arg, since a bare invocation covers the peer's files too
- A commit here can carry a peer's work into history: where the split is file-level, commit with an explicit pathspec; where one file carries both sessions' work, stop and let the user decide
- **Then read the commit back: `git show --name-only --format="" HEAD`.** A reformatting pre-commit hook (lint-staged and friends) can sweep a peer's half-finished work into your commit even with a correct pathspec and clean staged column. `/commit` Step 3 owns the check and recovery

### Protecting the Tree

`stash`, `checkout -- .`, `reset`, `clean` and `restore` destroy unrecoverable work, `commit`, `push` and package installs reach past the agent's task, a review agent with edit tools will run these verbs, and a file partition doesn't scope repo-wide commands. So every agent prompt bans `stash`, `checkout -- .`, `reset`, `clean`, `restore`, `commit`, `push` and package installs by name (unenforced: the plugin ships no hook that blocks them). It also asks the agent to stop every background command or wait loop it started before it reports.

## How Many Agents

The batch scales with the changed-file count, unless a user arg sets it. The git variants in `git-variants-by-state.md` give the count, and this table gives agents per role:

| Changed files | Reviewers | Simplifiers | Product | TOTAL agents |
|---|---|---|---|---|
| ≤30 | 1 | 1 | 1 | **3** |
| 31–80 | 2 | 2 | 1 | **5** |
| 81+ | 3 (cap) | 3 (cap) | 1 | **7** |

The count is **per role**; the product reviewer stays a single agent over everything, since it judges the whole feature.

## Partitioning

### Partitioning by Write Authority

Same-role agents get disjoint slices by domain/directory. Each file also has one writer across roles, even on a small diff where one list for one simplifier and one reviewer looks correct: reading may overlap, so either split the files or tell one role to report without editing (27/11/2026: three groups each got both roles on one list).

The reason is that a concurrent write is hard to diagnose afterwards: half-written files raise diagnostics (undefined method, unused imports) that pass for real defects, and a hash taken to check a reported edit says nothing unless it predates that edit. Where an overlap is unavoidable, record each file's hash BEFORE emitting and compare after all agents report; until then, mid-run diagnostics on a shared file are noise.

### Edits Against a Partitioned File

You count as a writer too. An `Edit` against remembered text still applies to a string that survived a rewrite while its paragraph moved, so a file you granted an agent is best left until it returns, or re-read before each of your edits (2026-09-15: a restored figure landed beside a paragraph a simplifier had refolded).

### Shared Resources

What each prompt will make its agent *run* matters as much as what it edits, since database, dev server port, seeded fixtures and queues are shared, and your own suite run counts too. Contention impersonates your own diff: the failure **changes between runs** and sits outside the diff, while `git status` shows a fine tree. `ps`/`pgrep` shows whether another instance is running; after that, one reset of the resource and a re-run alone settles it (25/11/2026: four agents ran one Pest suite with a shared `Storage::fake()` folder, and photo tests failed at random).

## Briefing Each Agent

Project agents bootstrap from the CLAUDE.md files and task doc themselves, so the prompt carries the task, not project conventions. A prompt whose content doesn't fit its `subagent_type` goes undetected, so each is written for its role.

**All agents get** their own file slice (full paths).
- **Simplifier:** duplication, readability, pattern consistency; each reworded sentence reported as before and after, since a rule can invert while every grep word survives (2026-10-30: a sentence describing a defect came back as an instruction to commit it). The brief names the project's dependency check (`deptrac`, arch tests) to run after any edit that adds an import (26/11/2026: a "use the enum" edit put an Orders import in a Ledger class).
- **Reviewer:** bugs, security, logic errors, project convention violations.
- **Product reviewer:** the **feature** built and its **task-doc path** (e.g. `tasks/admin/school-accounts/current.md`), plus the **user's original report verbatim** and any artifact under review outside the diff (tracker post, plan, drafted reply). Your summary encodes your own scope, and what it drops comes back as false gaps (2026-09-25: a compressed timeline drew five findings on items the posted text named).

A slice plus a focus area buys a clean-looking pass. A brief that can find something also carries:

1. **The judgement call you are unsure about**, including any conflict with a project rule, so the agent argues the case
2. **What you have already verified**, so it isn't handed back as corroboration
3. **What you did not check and want hunted** outside the slice. A re-review names the **class** the fix belongs to (2026-11-10: asking about the key missed a redirect target that still differed; the class was body, status, headers, redirect target, timing)
4. **What you checked and excluded, with the words you used**, so the agent can overturn it. "Same class, separate pass" is wrong when an instance is the user's original symptom on a screen the diff never reached (2026-09-18: one of four excluded call sites served a PM their previous company's financial statements; only the product reviewer, holding the verbatim words, caught it)

Checking whether a generated file is stale rewrites it, so a report-only brief also names build and generator scripts as writes and points the agent to a check mode or scratch path.

A `name:`d agent is a background teammate whose plain-text final output never reaches you, so either its brief asks for the report via `SendMessage` or it goes without `name:`. The failure is silent and non-deterministic (of six identical spawns, one reported unprompted). `name:` earns that cost where mid-flight addressability matters (correcting an agent, claiming a file back).

## Emitting the Batch (Non-Negotiable)

**The message's first token is an `Agent` call**, with the rest back-to-back in it, because a batch composed after other text is where it gets split (history below). A count, plan or "spawning N agents" goes after the last call or in the partition message, sent separately before the batch. A line of approach the harness asks for (background or status-tracked sessions) goes there too. See `${CLAUDE_SKILL_DIR}/../_shared/references/explore-delegation.md`.

## Project Agents and Fallbacks

Project agents register at session start, so one written this session fails with *"Agent type not found"*, and a project that just generated its agents has no plugin fallbacks either. `/reload-plugins` doesn't help, since project agents aren't plugins. Dispatch `Agent(subagent_type: "general-purpose")` with "read `.claude/agents/<name>.md` and adopt it as your brief, then …", which keeps its role, process and false-positive tables, and name that dispatch in the `/done` Output. A file read as text applies none of its frontmatter, so pass its `model:` as the call's `model`, and state its tool limit in the brief: the stand-in holds every tool, so a file whose `tools:` or `disallowedTools:` keeps `Edit` and `Write` from it means report only, leaving every file as it is (unenforced).

### Memory Notes From a Reviewer Without Write

A reviewer without `Write` (a product reviewer from `agent-setup`'s template) ends its report with a `Memory notes` line. Nothing else saves those notes, so each goes into `.claude/agent-memory/<agent>/` and its `MEMORY.md` index before Step 3.

## Dispatch History

**The count table stays inlined in the skill:** behind a `📖`, three agents felt like the whole batch at any diff size (2026-09-22: a 110-file diff, seven-agent band, got three). Every report still comes back clean because each agent reviews only what it is handed.

**The one-message rule has failed eight recorded times** (latest 2026-09-18), each a dispatch composed from memory after the partition reasoning; restating it in the skill made it less followed. The eighth hid behind the carve-out: a sentence about the partition read as the allowed preamble.
