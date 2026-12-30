---
name: done
description: >
  Post-task cleanup: simplify changed code, review the diff, design-review a changed screen, update task
  docs, capture session knowledge. Use whenever a task is finished, even if they only say it's complete.
  Phrases: "/done", "done", "wrap up", "finalize", "done with a design review". A small session goes to
  quick-done.
---

# Post-Task Workflow

The wrap-up finishes in one turn with every step run. Naming a step instead of invoking it leaves a pause, and waiting for Step 1 agents is the only legitimate one.

**User args**: instructions given with `/done` override the defaults, so they shape the run from the start and show in the Output's **User args** row (omitted when none).

**The contract.** You owe seven rows: Simplify · Review · Product · Knowledge · Task docs · Derived docs · Plugin, plus Design whenever the diff changes something a person sees, and Motion on every run ("no motion in diff" when none). A row claims a step ran: an agent dispatched, or a skill invoked *and confirmed to have changed something on disk*. An unsubstantiated row is a skipped step, and running it is what earns the `✅`.
Steps recalled from memory read as `✅` without having run, so once this file's body has left view (compaction, agents returning, an interrupted turn), read it again.

**"Has /done run?" is answered by git, not memory, whoever asks.** The evidence is the list of code commits after the one the last Output covered (`git log --oneline <that-sha>..HEAD -- <code paths>`): any you wrote means the reply is a run now, not "done already". A session that wrote nothing (fresh, or after `/clear`), or args naming a release ("then /ship, last posted 1.488.0"), scopes the run to every commit since that release no `/done` Output covered, whoever wrote it: where a push is the ship, a peer's unreviewed push has already gone out (📖 `${CLAUDE_SKILL_DIR}/references/git-variants-by-state.md` § Work Already Committed). Git settles only whether Step 1 needs agents: a `/done` the user types is a run, with Steps 3 to 5 and the Output following every time, since "nothing new since <sha>" with those steps unrun is the failure (18/12/2026: the user answered "run the whole /done").

## Mode selection (decide first)

The mode follows from what `git status --short` and the recent commits show.

| Mode | When | Step 1 runs | Verification |
|------|------|------------|--------------|
| **Full** (default) | Multi-file features, multi-domain work, or anything with external inputs | Three agents + partition | Agent reports |
| **Docs-only** | Diff is entirely markdown (task docs, CLAUDE.md, SKILL.md, commands/, agents/, references/, `docs/`) | Reviewers + simplifiers per the count table, + referential-integrity check; product reviewer per Step 1 | Agent reports + pointer resolution, anchor uniqueness, link validity, no wedged table rows |
| **Infra-only** | Configuration code only (CI, Dockerfile, nginx/env, provisioning scripts), no application code | None (skip Step 1) | Read 📖 `${CLAUDE_SKILL_DIR}/references/modes.md` § Infra-only mode |
| **Ops-only** | Out-of-band system changes (deploy, backfill, config flip); no repo diff or commit | None (skip Step 1) | Read 📖 `${CLAUDE_SKILL_DIR}/references/modes.md` § Ops-only mode |

For a trustworthy docs-only file count and pointer sweep, follow 📖 `${CLAUDE_SKILL_DIR}/references/modes.md` § Docs-only mode (committed files count too, `docs/ARCHITECTURE*.md` counts get re-derived, § Referential integrity).

**Ambiguous signal:** an empty `git status --short` skips Step 1 unless commits need review; the Design review still runs for anything built outside the repo; Steps 3 to 5 run regardless, since they scan the conversation: an email- or notes-only session still owes them, and an Output reading "nothing to wrap up" with Steps 3 and 4 uninvoked is the failure. A git error leaves the mode unknown, so it takes **full mode** with substitutes per 📖 `${CLAUDE_SKILL_DIR}/../_shared/references/verifying-a-write-landed.md`.

## Step 1: Simplify + Review + Product Review (parallel)

- **Simplifier**: is the code *clean*? (duplication, readability, consistency)
- **Reviewer**: is the code *correct*? (bugs, security, logic errors, conventions) A UI diff with no Playwright spec is a finding (`setup-playwright`): runtime behaviour belongs to a spec.
- **Product reviewer**: is the *feature* complete and valuable (missing journeys, dead ends, UX and business gaps a diff cannot catch)? Every full-mode run sends it, a backend helper with no screen included, since a missing case or an unsettled money rule needs no screen to matter; docs-only only when the markdown is the product, so who reads it settles that first (📖 `${CLAUDE_SKILL_DIR}/references/modes.md` § Product reviewer scope).
- **Design review**: does the changed *screen* read well for its reader at every width? It is owed when the diff touches something a person sees (a `.css`, template or screen file means a Design row) or this session built one outside the repo (listed from the session, not git). `uiux`, `impeccable` and `taste`'s review path (customer screens) start in one batch and the Design row names all three (📖 `${CLAUDE_SKILL_DIR}/references/design-review-merge.md`). The skills' measuring halves (`check-render`, `record-clickthrough`, `impeccable`'s two isolated reviewers) run as its § Dispatch says, one skill per agent, because one agent handed all three, or a builder's "invoked uiux", reads screenshots and is not a design pass. When the skills return, its § Merge and § Fix, then show govern what comes next: one merged score, the findings **fixed in this step** and shown, except one that changes who can do or see something, wording a customer is promised or a direction the user picked. The proof is the `PASS COMPLETE` line of `uiux`'s `scripts/check-pass.mjs`, quoted in the Design row (native app: § Proving the pass is complete).
- **Motion review**: is the motion *right*? It is judged from the added lines of `git diff HEAD` and this session's commits, so an empty tree or a Design row "not run" still owes it. Any motion hit brings `ui-motion`'s motion review, with those files, into the same batch (search terms: 📖 `${CLAUDE_SKILL_DIR}/references/design-review-merge.md` § Dispatch).
- **Motion graphics**: a built, redesigned or polished screen missing a motion moment, with no line saying why, is a Design finding whether or not the Motion review ran. The diff does not show this, so record the rendered screen and judge the frames (moments and recording steps: `uiux`'s `references/motion-routing.md` § Motion every screen ships).

### Agents to run

Project agents take priority, so a glob of `.claude/agents/` for the three types below comes before picking a fallback.

| Agent | Type to dispatch |
|-------|------------------|
| Simplifier | `"code-simplifier"` or fallback `"code-simplifier:code-simplifier"` |
| Reviewer | `"code-reviewer"` or fallback `"feature-dev:code-reviewer"` |
| Product reviewer (scope per Step 1) | `"product-reviewer"`; if absent (project or user-level), the Product row says it was skipped and names `/agent-setup` |

**Project agents written this session won't register in time** (📖 `${CLAUDE_SKILL_DIR}/references/dispatch.md` § Project Agents and Fallbacks: workaround and Output note).

### Agent Count

The count of changed files (variants: 📖 `${CLAUDE_SKILL_DIR}/references/git-variants-by-state.md`) scales the fan-out **per role**:

| Changed files | Reviewers | Simplifiers | Product | TOTAL |
|---|---|---|---|---|
| ≤30 | 1 | 1 | 1 | **3** |
| 31–80 | 2 | 2 | 1 | **5** |
| 81+ | 3 (cap) | 3 (cap) | 1 | **7** |

Name the band before the batch, so the count follows the table. 📖 `${CLAUDE_SKILL_DIR}/references/dispatch.md` (partitioning, briefing, count rationale).

### Ownership & Partition

Ownership shows in diff *content*, not memory: `ListAgents` finds the live peers to ask about each file, and the commit list is the paths you wrote, since `git status` minus peers' folders can still hold others' work. 📖 `${CLAUDE_SKILL_DIR}/references/dispatch.md` § Who Owns What.

**Multi-repo sessions** partition by repo first, scale on the repos' summed counts, and name the *other* repo's paths out of bounds in every brief.

**Each file has one writer per fan-out, you included**, since two editors overwrite each other. Simplifier and reviewer both carry `Edit`, so their file lists are split or one is briefed report-only, and your own edit to a file you granted starts from a fresh read of it.

### Brief and Dispatch

**A file partition scopes reads, not git: `stash`, `checkout -- .`, `reset`, `clean` and `restore` destroy unrecoverable work, `push` leaves the machine, and `commit` and package installs change the shared tree, so every agent prompt bans `stash`, `checkout -- .`, `reset`, `clean`, `restore`, `commit`, `push` and package installs by name (unenforced), and asks the agent to stop every background command or wait loop it started before it reports.** **A partition does not cover shared resources** (a test database, a dev server port), so each batch has one named suite runner. Where the suite shares one test database, every other agent runs no tests at all, since a filtered run still rebuilds that schema under the runner (16/12/2026: a reviewer's `--filter` run gave the runner 4 missing-table errors); where each run gets its own database, an agent runs only its own filtered files. 📖 `${CLAUDE_SKILL_DIR}/references/dispatch.md` § Shared Resources.

An agent spawned with `name:` has its findings silently absent unless it reports via `SendMessage`, so its brief asks for that.

**Dispatch** is finished when every agent has gone out in one message and they run concurrently. Partitioning belongs in an earlier message, because a sentence followed directly by an `Agent` call serialises the batch.

### While They Run and After

**While they run**, Step 2 and Step 5's gates are the work to get on with, and Steps 3 and 4 wait for the reports so the docs hold what they found. Previewing changes in parallel breaks the check that makes delegation safe. The harness re-invokes you, so **ending the turn** is how you wait, and a repeated call that returned nothing new with no other work queued is the cue. 📖 `${CLAUDE_SKILL_DIR}/../_shared/references/explore-delegation.md` § The Waiting Game

A `<task-notification>` says an agent finished, not what it found. **Once all agents complete**, `git rev-parse HEAD`, `git status -sb` and the remaining steps need a fresh look, since an agent that committed or pushed shifts every later check. An agent `ListAgents` still shows as working after its report needs a `TaskStop` (25/12/2026: one's loop ran four hours). A no-`Write` reviewer cannot keep its own `Memory notes` lines, so saving each one comes ahead of Step 3 (📖 `${CLAUDE_SKILL_DIR}/references/dispatch.md` § Memory Notes From a Reviewer Without Write).

Each agent sees one slice and a universal "clean" proves little, so their reports get reconciled against each other (📖 `${CLAUDE_SKILL_DIR}/references/after-agents.md` § What the Agents Could Not See, § Settling Disagreements and § Verifying What Came After the Agents). Cross-agent findings are applied *after* both return, by you or a fresh dispatch rather than a message to a running agent.

Every reviewer question, however low the reviewer ranks it, goes into one `AskUserQuestion` call ahead of Step 4, so the task doc records answers. A question about behaviour is researched, and the code under each premise opened, before it goes into an option. Before building that call, § Reviewer Questions of the same file says which to research first and which not to ask.

## Step 2: Clean up temp code

The tree ends free of temporary artifacts (debug UI, logging, commented-out migration code), and one worth keeping is a question for the user before it stays.

**"Nothing depends on this" is a claim about consumers.** A grep for the *data* the routine produces, not its entry point, tests it, since a routine called dead by its entry point may still feed output.

**A component published to a design system has a second home.** Publishing is the user's call, since it changes what a shared system serves. Its sync config, not its directory name, decides what is mirrored, so a diff that touched a component directory owes a look at whether anything republishes it, with the count in Output and the re-sync offered, not run. 📖 `${CLAUDE_SKILL_DIR}/references/after-agents.md` § Step 2 Consumer Checks.

## Steps 3 + 4: Capture Knowledge + Update Task Docs (sequential: Step 3, then Step 4)

Step 3 finishes before Step 4 starts, since in parallel a fact may land in both docs or neither.

**Step 3, Capture Session Knowledge:** `syafiqkit:update-claude-docs`, invoked bare or with only a hint (args listing only code facts drop the early-session behavioural insights). The drafting is the skill's job, because a CLAUDE.md entry drafted here reads complete and gets Step 4 skipped. A file it reports over its limit goes in the Output's Knowledge row with both figures and `/condense <file>`.

**Step 4, Update Task Docs:** `syafiqkit:task-summary`, invoked bare for a multi-domain scan (an explicit path misses related docs). **A builder's or agent's doc edits are not `task-summary` having run**, so args saying "already wrote", "already updated" or "scoped to what's new" are right only if `task-summary` itself ran earlier this session (📖 `${CLAUDE_SKILL_DIR}/references/task-docs-step.md` § Invoking task-summary).

**The Derived docs row quotes the `DERIVED DOCS:` line `task-summary`'s `derived_docs.py` printed, and what was fixed.** No such line since the last rule, status or feature change means it never ran, and that step of `task-summary` (§ After Writing) is still owed.

**The step ends once what it wrote is measured** (📖 `${CLAUDE_SKILL_DIR}/references/task-docs-step.md` § Measuring the doc set and § Over budget). An over-budget doc goes through `condense` in the same turn, or the Output says it was skipped. Each domain touched then gets `python3 -I ${CLAUDE_SKILL_DIR}/../task-summary/scripts/doc_contract.py tasks/<domain>`: an error or warning in a doc this session wrote (the script names each check) is this session's to fix, a size one through `condense` and the rest (anchors, `not here:`, links, index rows) through `task-summary`; one in a doc nobody touched goes in the Task docs row as legacy, not owed. A "no CLAUDE.md index" warning on a domain this session wrote into is owed, not legacy, and `task-summary`'s recipe builds it.

**A project whose `.claude/syafiqkit.json` names `taskDocs` keeps some task docs as one file each outside `tasks/`.** Step 4's update lands in that file when the work is covered by one, not in a new `tasks/` doc beside it, so the Task docs row names that file, and a `tasks/` path there is the slip. `wc -lc` alone measures its size, since `doc_contract.py` does not read it (📖 `../_shared/references/task-doc-setting.md` § What changes when it names files).

## Step 5: Capture plugin learnings (every run answers all three gates)

**Gate A comes first and reads the transcript, not a command**, since a status command's output shows no user correction. Its evidence is every skill this session invoked and every user correction or redirect (a step the user added or had to run by hand counts); each one a skill owns is a signal for `update-plugin` (📖 `${CLAUDE_SKILL_DIR}/references/step5-gates-and-plugin-update.md` § Gate A).

**Gate B** fires when this session wrote anywhere in the plugin tree (skills, commands, agents, `tools/`, `hooks/`), defect or no. **Gate A** fires on a real skill signal: a misfire, a wrong step, a workaround. **Gate C** fires when a project build would be reused elsewhere and no skill or plugin tool carries it yet (test: "would the next project have to rebuild this?"), so the session's most reusable artifact sitting in a project folder means a Gate C yes. A new skill, extended skill or MCP server ships to every project, so none is built before the user answers this step's `AskUserQuestion`. Each yes comes with a recommendation of a skill (`skill-creator`), an extended skill, or a plugin MCP server where the reusable part reaches an outside system. Examples: 📖 `${CLAUDE_SKILL_DIR}/references/step5-gates-and-plugin-update.md` § Gate C Examples.

Gate B is answered by the commands in § Gate B of the same file, run from the plugin checkout (`~/.claude/plugins/syafiqkit`): committed work counts, a peer's files drop out, and work already routed does not re-fire. Each surviving file is reported as replaced, routed or grew (§ Reporting Gate Findings). A fired gate goes to `syafiqkit:update-plugin`, which owns everything downstream (§ Plugin Update).

## Exit Gate: Verify Steps Ran Before Writing Output

The exit is earned when the work matches the approved plan or scope, not merely this skill's steps, and part-done work gets finished. **Before the Output says what is left, check each promised line (the scope or plan, ones already marked done included, or each thing asked for when there is neither) against the code**, since tests cover only what was built. What the code lacks, or a line reading "done, except", is open and listed (📖 `${CLAUDE_SKILL_DIR}/references/exit-and-output.md` § Open Questions).

**Files changed since dispatch have had no review**, so code written after the Step 1 fan-out goes to a reviewer (and a product reviewer on the Step 1 rule), and a Review row listing fixes with no agent dispatched after them is the slip. A few one-line patches may skip it, with the Review row saying so (design fixes excepted: `design-review-merge.md` § Fixes Wait for the Code Agents).

Each Output row stands on something you invoked (📖 `${CLAUDE_SKILL_DIR}/references/exit-and-output.md` § When Each Row Is Fillable).

**Every test covering what changed is green on its last run**, so a fix made after the last run gets its tests run again, and a subset that leaves out changed tests does not count. **A red test suite blocks the exit, whoever caused it**: a pre-existing failure is still yours to fix, so "fails on master too" needs a row saying it was fixed. Keep the full runner output, since a `tail` drops the failure names a fix needs, and on a red run or a shared checkout read 📖 `${CLAUDE_SKILL_DIR}/references/exit-and-output.md` § Red Suites and Interrupted Turns.

**Steps a CLAUDE.md adds to `/done` bind this run too.** A grep of the loaded instructions for `/done` ahead of the Output finds them, and each gets done rather than offered. A huddle write merges rather than appends, so read 📖 `${CLAUDE_SKILL_DIR}/references/exit-and-output.md` § Steps a CLAUDE.md Adds to /done before it.

**The session, read from the top, shows what a reader would lose**: anything that lives just in this conversation (a plan in prose, a rule to stop doing, anything parked). A grep of the docs shows whether it landed, since a diff proves bytes moved, not that the right fact moved, and a missing one goes back to Step 4.

**Work the user sent mid-turn is where the wrap-up gets lost**, so after an interruption the run resumes at the step it left, with this file read again (📖 `${CLAUDE_SKILL_DIR}/../_shared/references/one-turn-chain.md`).

## Output

The reader wants to know **what was built** and what they have to decide, so the Output is grouped by change, not by workflow step, and ends on the decisions. Template, cell formats, phone-table, multi-repo and handoff-word rules: 📖 `${CLAUDE_SKILL_DIR}/references/exit-and-output.md` § Output Shape and § Open Questions, needed ahead of writing.

**Deferred work** (parked, an explicit "next session", or a visible compaction) earns a one-line offer of `syafiqkit:continue-session` between the Summary and the open questions. Those signals decide it, not a guess at what's left.

The skeleton is `## /done Summary`; each `### [Change]` (kept even when all ✅) has a `| Step | Result |` table with rows Review, Simplify, Product, Design, Motion, Cleanup, Test; then `### Session` with Knowledge, Task docs, Derived docs, Plugin (gates A, B, C) and User args. An empty row drops out instead of reading "N/A", though Derived docs and Plugin show on every run.

Open questions come last, as one `AskUserQuestion` call rather than a written list when there are one to four; five or more add `## Decisions` after the Summary, directly above that call.
