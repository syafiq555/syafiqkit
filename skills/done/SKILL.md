---
name: done
description: >
  Post-task cleanup: simplify changed code, review the diff, design-review a changed screen, update task
  docs, capture session knowledge. Use whenever a task is finished, even if they only say it's complete.
  Phrases: "/done", "done", "wrap up", "finalize", "done with a design review". A small session goes to
  quick-done.
---

# Post-Task Workflow

Run the steps in one turn. Naming a step instead of invoking it is a pause; waiting for Step 1 agents is the only legitimate one.

**User args**: address any `/done` instructions first, since they override the defaults, and put them in the Output's **User args** row (omitted when none).

**The contract.** You owe seven rows: Simplify · Review · Product · Knowledge · Task docs · Derived docs · Plugin, plus Design whenever the diff changes something a person sees, and Motion always ("no motion in diff" when none). A row claims a step ran: an agent dispatched, or a skill invoked *and confirmed to have changed something on disk*. An unsubstantiated row is a skipped step, so run it before writing `✅`.
Re-read this file whenever its body has left view (compaction, agents returning, an interrupted turn): recalled steps read as `✅` without having run.

**"Has /done run?" is answered by git, not memory, whoever asks.** Find the commit the last Output covered and list code commits after it (`git log --oneline <that-sha>..HEAD -- <code paths>`): any you wrote means run it now, and the reply is the run, not "done already". A session that wrote nothing (fresh, or after `/clear`), or args naming a release ("then /ship, last posted 1.488.0"), scopes the run to every commit since that release no `/done` Output covered, whoever wrote it: where a push is the ship, a peer's unreviewed push has already gone out (📖 `${CLAUDE_SKILL_DIR}/references/git-variants-by-state.md` § Work Already Committed). Git settles only whether Step 1 needs agents: a `/done` the user types is a run, so Steps 3 to 5 and the Output always follow, since "nothing new since <sha>" with those steps unrun is the failure (18/12/2026: the user answered "run the whole /done").

## Mode selection (decide first)

Read `git status --short` and recent commits, then match a mode.

| Mode | When | Step 1 runs | Verification |
|------|------|------------|--------------|
| **Full** (default) | Multi-file features, multi-domain work, or anything with external inputs | Three agents + partition | Agent reports |
| **Docs-only** | Diff is entirely markdown (task docs, CLAUDE.md, SKILL.md, commands/, agents/, references/, `docs/`) | Reviewers + simplifiers per the count table, + referential-integrity check; product reviewer per Step 1 | Agent reports + pointer resolution, anchor uniqueness, link validity, no wedged table rows |
| **Infra-only** | Configuration code only (CI, Dockerfile, nginx/env, provisioning scripts), no application code | None (skip Step 1) | Read 📖 `${CLAUDE_SKILL_DIR}/references/rare-modes.md` |
| **Ops-only** | Out-of-band system changes (deploy, backfill, config flip); no repo diff or commit | None (skip Step 1) | Read 📖 `${CLAUDE_SKILL_DIR}/references/rare-modes.md` |

**Docs-only:** count changed files from `git show --stat <this-session's commit>` plus the uncommitted diff. **Referential integrity is this mode's addition; a sweep that flags many pointers usually means a faulty extractor, so check it first.** 📖 `${CLAUDE_SKILL_DIR}/references/docs-only-mode.md` (touching `docs/ARCHITECTURE*.md` re-derives its stated counts; § Referential integrity).

**Ambiguous signal:** an empty `git status --short` skips Step 1 unless commits need review; the Design review still runs for anything built outside the repo; Steps 3 to 5 always run, since they scan the conversation: an email- or notes-only session still owes them, and an Output reading "nothing to wrap up" with Steps 3 and 4 uninvoked is the failure. When git errors, run **full mode** with substitutes per 📖 `${CLAUDE_SKILL_DIR}/../_shared/references/verifying-a-write-landed.md`.

## Step 1: Simplify + Review + Product Review (parallel)

- **Simplifier**: is the code *clean*? (duplication, readability, consistency)
- **Reviewer**: is the code *correct*? (bugs, security, logic errors, conventions) A UI diff with no Playwright spec is a finding (`setup-playwright`): runtime behaviour belongs to a spec.
- **Product reviewer**: is the *feature* complete and valuable (missing journeys, dead ends, UX and business gaps a diff cannot catch)? Full mode; docs-only only when the markdown is the product, so ask who reads it first (📖 `${CLAUDE_SKILL_DIR}/references/docs-only-mode.md` § Product reviewer scope).
- **Design review**: does the changed *screen* read well for its reader at every width? Runs whenever the diff touches something a person sees (a `.css`, template or screen file means a Design row), or this session built one outside the repo (listed from the session, not git). `uiux`, `impeccable` and `taste`'s review path (customer screens) start in one batch; the Design row names all three. Findings merge into one score and are **fixed in this step**, except one that changes who can do or see something or a direction the user picked. Open every capture; deliver before and after with `SendUserFile` when the reader may be on a phone. 📖 `${CLAUDE_SKILL_DIR}/references/design-review-merge.md` (re-read § Merge). The skills' measuring halves (`check-render`, `record-clickthrough`, `impeccable`'s two isolated reviewers) run as the reference's § Dispatch says, one skill per agent: one agent handed all three, or a builder's "invoked uiux", reads screenshots and is not a design pass. `uiux`'s `scripts/check-pass.mjs` on the pass folder says which half is missing, and the Design row quotes its `PASS COMPLETE` line from `check-pass.mjs` (📖 `${CLAUDE_SKILL_DIR}/references/design-review-merge.md` § Dispatch); a native app, where it cannot run, quotes its record instead: `uiux` `references/design-pass-details.md` § Finding the page, native app.
- **Motion review**: is the motion *right*? Decided by the added lines of `git diff HEAD` and this session's commits, not by rendering, so an empty tree still runs it. On any motion hit, invoke `emil-review-animations` with those files in the same batch (a Design row "not run" does not excuse it). 📖 `${CLAUDE_SKILL_DIR}/references/design-review-merge.md` § Dispatch.
- **Motion graphics**: a built, redesigned or polished screen missing a motion moment, with no line saying why, is a Design finding whether or not the Motion review ran: record the rendered screen and judge the frames, not the diff (moments and recording steps: `uiux`'s `references/motion-routing.md` § Motion every screen ships).

### Ownership & Partition

Judge ownership by diff *content*, not memory: run `ListAgents`, ask any live peer about each file, and build the commit list from paths you wrote, not `git status` minus peers' folders. 📖 `${CLAUDE_SKILL_DIR}/references/owner-and-partition.md`.

**A partition scopes reads, not git, so every agent prompt names these verbs as banned: `stash`, `checkout -- .`, `reset`, `clean`, `restore`, `commit`, `push`, and package installs, and asks the agent to stop every background command or wait loop it started before it reports.** **A partition does not cover shared resources** (a test database, a dev server port): name one suite runner per batch; every other agent runs no tests at all where the suite shares one test database, since a filtered run still rebuilds that schema under the runner (16/12/2026: a reviewer's `--filter` run gave the runner 4 missing-table errors), and only its own filtered files where each run gets its own database. 📖 `${CLAUDE_SKILL_DIR}/references/emission-and-agent-counts.md` § Partitioning by Write Authority.

**One agent per file for writes, you included.** Simplifier and reviewer both carry `Edit`, so split their file lists or brief one report-only. Re-read a granted file before each of your own edits (📖 `${CLAUDE_SKILL_DIR}/references/owner-and-partition.md` § Edits Against a Partitioned File).

**Multi-repo sessions:** partition by repo first (📖 `${CLAUDE_SKILL_DIR}/references/git-variants-by-state.md` counts each repo; sum them for agent scaling), and mark the *other* repo's paths out of bounds in every brief.

### Agents to run

**Check for project agents first** by globbing `.claude/agents/` for the three types in the table below.

| Agent | Type to dispatch |
|-------|------------------|
| Simplifier | `"code-simplifier"` or fallback `"code-simplifier:code-simplifier"` |
| Reviewer | `"code-reviewer"` or fallback `"feature-dev:code-reviewer"` |
| Product reviewer (scope per Step 1) | `"product-reviewer"` or skip if absent (project or user-level) |

**Project agents written this session won't register in time** (📖 `${CLAUDE_SKILL_DIR}/references/project-agent-dispatch.md`: workaround and Output note).

A `<task-notification>` says an agent finished, not what it found. An agent spawned with `name:` has its findings silently absent unless it reports via `SendMessage`, so brief it to.

### Agent Count & Prompting

Count changed files using the variants in 📖 `${CLAUDE_SKILL_DIR}/references/git-variants-by-state.md`, then scale **per role**:

| Changed files | Reviewers | Simplifiers | Product | TOTAL |
|---|---|---|---|---|
| ≤30 | 1 | 1 | 1 | **3** |
| 31–80 | 2 | 2 | 1 | **5** |
| 81+ | 3 (cap) | 3 (cap) | 1 | **7** |

**Name the band before the batch**, so the count follows the table. 📖 `${CLAUDE_SKILL_DIR}/references/emission-and-agent-counts.md` (partitioning, briefing, count rationale).

**Now dispatch.** Send every agent in one message so they run concurrently: narration before the first `Agent` call ends the message after that call, serialising the batch, so a sentence followed directly by an `Agent` call is the slip. Partitioning goes in a message *before* the batch.

**While they run:** work Steps 2 to 5 below, without previewing changes in parallel (it breaks the check that makes delegation safe). Then **end the turn**; the harness re-invokes you, and a repeated call that returned nothing new with no other work queued is the cue to end it. 📖 `${CLAUDE_SKILL_DIR}/../_shared/references/explore-delegation.md` § The Waiting Game

**After all agents complete:** re-read `git rev-parse HEAD` and `git status -sb` (an agent that committed or pushed shifts every later check) and the remaining steps. An agent `ListAgents` still shows as working after its report is stopped with `TaskStop` (25/12/2026: one's loop ran four hours). Save each `Memory notes` line a no-`Write` reviewer returned before Step 3 (📖 `${CLAUDE_SKILL_DIR}/references/project-agent-dispatch.md`).

Reconcile agents against each other: each sees one repo, domain or layer, so a universal "clean" proves little (📖 `${CLAUDE_SKILL_DIR}/references/agent-blind-spots.md`).

Cross-agent findings are applied *after* both return, by you or a fresh dispatch carrying the finding, in place of messaging a running agent.

Every reviewer question, however low the reviewer ranks it, goes through one `AskUserQuestion` call before Step 4, so the task doc records answers, not open questions. When a question changes what the product does for a person, research it first and open the code each premise rests on (📖 `../_shared/references/decision-first-output.md` § Earning the decision). Screen-state questions belong to the Design step's `uiux` call and are not asked, unless the answer changes who can do or see something or what a customer is promised (📖 `${CLAUDE_SKILL_DIR}/references/reviewer-questions.md`).

## Step 2: Clean up temp code

Remove temporary artifacts (debug UI, logging, commented-out migration code) or ask before keeping.

**"Nothing depends on this" is a claim about consumers.** Grep the *data* the routine produces, not its entry point, since a routine called dead by its entry point may still feed output.

**A component published to a design system has a second home.** Its sync config, not its directory name, decides what is mirrored: when the diff touched a component directory, check whether anything republishes it, state the count in Output and offer the re-sync rather than running it. 📖 `${CLAUDE_SKILL_DIR}/references/agent-blind-spots.md` § Step 2 Consumer Checks.

## Steps 3 + 4: Capture Knowledge + Update Task Docs (sequential: Step 3, then Step 4)

Run Step 3 before Step 4: in parallel, a fact may land in both docs or neither.

**Step 3, Capture Session Knowledge:** Invoke `syafiqkit:update-claude-docs` bare, or with only a hint (args listing only code facts drop the early-session behavioural insights). A CLAUDE.md entry drafted here reads complete and gets Step 4 skipped, so leave drafting to the skill. A file it reports over its limit goes in the Output's Knowledge row with both figures and `/condense-claude-md <file>`.

**Step 4, Update Task Docs:** Invoke `syafiqkit:task-summary` bare for a multi-domain scan (an explicit path misses related docs); a scoped invoke to what's NEW counts only if it already ran this session. **A builder's or agent's doc edits are not `task-summary` having run**, so args containing "already wrote", "already updated" or "scoped to what's new" are wrong unless `task-summary` ran earlier in this session (📖 `${CLAUDE_SKILL_DIR}/references/step4-task-doc-invocation.md`).

**The Derived docs row quotes the `DERIVED DOCS:` line `task-summary`'s `derived_docs.py` printed, and what was fixed.** No such line since the last rule, status or feature change means it never ran: do that step of `task-summary` (§ After Writing) now.

**Before leaving this step, measure what it wrote.** 📖 `${CLAUDE_SKILL_DIR}/references/task-doc-measurement.md`. Over budget: run `condense-task-doc` in the same turn, or say in the Output it was skipped. Then run `python3 -I ${CLAUDE_SKILL_DIR}/../task-summary/scripts/doc_contract.py tasks/<domain>` on each domain touched: an error or warning in a doc this session wrote (the script names each check) is fixed now, a size one through `condense-task-doc` and the rest (anchors, `not here:`, links, index rows) through `task-summary`; one in a doc nobody touched goes in the Task docs row as legacy, not owed. A "no CLAUDE.md index" warning on a domain this session wrote into is owed, not legacy: build it now by `task-summary`'s recipe.

**A project whose `.claude/syafiqkit.json` names `taskDocs` keeps some task docs as one file each outside `tasks/`.** Step 4's update lands in that file when the work is covered by one, not in a new `tasks/` doc beside it, so the Task docs row names that file, and a `tasks/` path there is the slip; only `wc -lc` checks its size, since `doc_contract.py` does not read it (📖 `../_shared/references/task-doc-setting.md` § What changes when it names files).

## Step 5: Capture plugin learnings (every run answers all three gates)

**Gate A first, from the transcript, not a command**, since a status command's output shows no user correction. List every skill this session invoked and every user correction or redirect (a step the user added or had to run by hand counts); each one a skill owns is a signal for `update-plugin` (📖 `${CLAUDE_SKILL_DIR}/references/step5-gates-and-plugin-update.md` § Gate A).

**Gate B** fires when this session wrote anywhere in the plugin tree (skills, commands, agents, `tools/`, `hooks/`), defect or no. **Gate A** fires on a real skill signal: a misfire, a wrong step, a workaround. **Gate C** fires when a project build would be reused elsewhere and no skill or plugin tool carries it yet (test: "would the next project have to rebuild this?"), so the session's most reusable artifact sitting in a project folder means a Gate C yes. For each yes, recommend a skill (`skill-creator`), an extended skill, or a plugin MCP server where the reusable part reaches an outside system, and ask in this step's `AskUserQuestion` before building: a skill ships everywhere. Examples: 📖 `${CLAUDE_SKILL_DIR}/references/step5-gates-and-plugin-update.md` § Gate C Examples.

For Gate B, `git -C` walks up to an enclosing repo, so run the status and log from the plugin checkout (`cd ~/.claude/plugins/syafiqkit`). Committed work counts; settle ownership by mtime and `git diff HEAD -- <file>` (📖 `${CLAUDE_SKILL_DIR}/references/step5-gates-and-plugin-update.md` § Gate B, with the commands). For each surviving file say replaced, routed or grew (§ Reporting Gate Findings). **Gate B re-fires on work already routed:** nothing new since the last `update-plugin` run means satisfied (§ Gate B). Once ownership is settled, invoke `syafiqkit:update-plugin`, which owns everything downstream (owner and consumer paths: § Plugin Update).

## Exit Gate: Verify Steps Ran Before Writing Output

Confirm the work is done against the approved plan, not only this skill's steps; part-done means finish first.

**List the files changed since dispatch.** Code written after the Step 1 fan-out has had no review, so it goes to a reviewer (and a product reviewer where a user sees the change), and a Review row listing fixes with no agent dispatched after them is the slip. A few one-line patches may skip it, with the Review row saying so (design fixes excepted: `design-review-merge.md` § Fixes Wait for the Code Agents).

**A red test suite blocks the exit, whoever caused it.** A HEAD baseline tells you what to fix, not whether: a pre-existing failure is still yours to fix, so an Output saying a test fails "on master too" needs a row saying it was fixed. Verify each Output row before writing it, and keep the full runner output, since a `tail` drops the failure names a fix needs (📖 `${CLAUDE_SKILL_DIR}/references/exit-gate-rules.md` § Red Suites and Interrupted Turns).

**Steps a CLAUDE.md adds to `/done` bind this run too.** This file never names them: grep the loaded instructions for `/done` before the Output and do each one, since an Output that offers to update something a CLAUDE.md told `/done` to update has skipped it (📖 `${CLAUDE_SKILL_DIR}/references/exit-gate-rules.md` § Steps a CLAUDE.md Adds to /done).

**Read the session from the top.** Is anything a reader needs only in this conversation (a plan in prose, a rule to stop doing, anything parked)? Grep the docs for it: a diff proves bytes moved, not that the right fact moved. Missing → back to Step 4. Open questions go after the Summary, last (📖 `${CLAUDE_SKILL_DIR}/references/output-structure-rules.md`).

**Interrupted turn.** Work the user sent mid-`/done` makes the wrap-up the step most likely lost. **Before writing Output, ask whether this turn was interrupted; if so, resume at the step you left and re-read this file.** 📖 `../_shared/references/one-turn-chain.md`.

## Output

Report what was built, grouped by **what was built**, not by workflow step; end with what the user has to decide, since the reader starts at the bottom of the terminal. A written list of one to four questions above the Summary is the failure this guards against. 📖 `${CLAUDE_SKILL_DIR}/references/output-structure-rules.md` before writing the Output (template, Decisions shape, open-question, multi-repo, phone-table and handoff-word rules).

**If work is deferred** (parked, an explicit "next session", or a visible compaction), offer `syafiqkit:continue-session` after the Summary and before the open questions, as one line, judged by those signals, not a guess at what's left.

**Quick rules:**
- One to four open questions: one `AskUserQuestion` call after the Summary, in place of a written list; five or more add `## Decisions` after the Summary, directly above that call.
- Omit empty rows rather than writing "N/A", except Derived docs and Plugin (its three gates), which always show.
- Every table keeps its `|------|--------|` line under the header, or the phone app shows raw pipes.
- One change = one `### [Change]` + `### Session`. A change with only ✅ still gets its heading.
- Skeleton (cell formats in the reference): `## /done Summary`, then `## Decisions` per the rule above. Each `### [Change]` carries a `| Step | Result |` table with rows Review, Simplify, Product, Design, Motion, Cleanup, Test. `### Session` carries Knowledge, Task docs, Derived docs, Plugin (gates A, B, C) and User args.
