---
name: refresh-instructions
description: >
  Three-pass refresh of a doc (CLAUDE.md, task docs, skill, README, runbook): restructure, condense, unhobble, checked between passes. Use whenever an instruction file needs tidying, even if they never say "refresh". Phrases: "refresh the instructions", "tidy this doc in one go". One pass only: run that skill directly.
---

# Refresh Instructions

Three passes on the same file, in order: **restructure** → **condense** → **unhobble**, with a reorganization of the set between condense and unhobble (step 6b). Files that serve one job are first joined into one (step 2a).

## Should you run all three passes?

| Condition | Action |
|---|---|
| File is already well-structured AND tight, and nobody asked for a full pass | `unhobble-instructions` alone, deep form (📖 `references/process-details.md#deep-pass-3-brief`): the least a run owes, since skipping every pass is a failed run. A full pass asked for gets all three |
| File is bloated OR misordered | All three |
| File is already a pointer router (always-loaded `CLAUDE.md`) | Its movable mass shows whether a pass has much to move, so measure that first (📖 `references/before-pass-1.md#router-floor`) |
| File is structured but density unknown | Bytes per line (`wc -c` ÷ `wc -l`): 120–150 or more is a cue to condense, not a verdict |
| File holds a markdown table the repo's formatter pads (Prettier, oxfmt, `vp fmt`) | Padding inflates bytes, so remove it before judging density (📖 `references/before-pass-1.md#table-padding`) |
| A `decisions/` file under ~40 KB that is mostly decision blocks, verbatim quotes or a meeting record | Pass 1 and 3 only, named in the scope line: condense moves little in records (📖 `references/before-pass-1.md#record-heavy-decisions`) |
| File is over its size budget | Bloated, however tidy (📖 `references/process-details.md#budget-figures`). A split shows from the first read, so judge it before Pass 1, or after Pass 1 on a joined file (📖 `references/before-pass-1.md#split-before-pass-1`) |

"The invocation added work", "it ran earlier" and "it is already tight" skip a needed pass; `wc -lc` settles tightness.

Splitting a gitignored file (a `CLAUDE.local.md`) can publish what was private: `git check-ignore` each new path first, adding the folder to `.gitignore` if it prints nothing.

## Pick the skills by file type

| Target | Pass 1 (restructure) | Pass 2 (condense) | Pass 3 (unhobble) |
|---|---|---|---|
| `CLAUDE.md` | `update-claude-docs` (rewrite) | `condense` | `unhobble-instructions` |
| Task doc index (`current.md`) | `task-summary` (Full Template) | `condense` | `unhobble-instructions` |
| Task doc theme file (`decisions/*.md`) | `task-summary` (theme-file shape per `templates.md#theme-file`) | `condense` | `unhobble-instructions` |
| Project doc set (`docs/PRD.md`, `ARCHITECTURE.md`, `ARCHITECTURE-ESSENTIALS.md`) | `setup-project-docs` (update) | `condense` | `unhobble-instructions` |
| CLAUDE.md companion (`.claude-companions/**/*.md`) | `update-claude-docs` (rewrite, symptom-router shape) | `condense` | `unhobble-instructions` |
| Skill or agent file (`SKILL.md`, its `references/*.md`, a module entry file, `.claude/agents/*.md`) | `update-claude-docs` (rewrite, own shape) | `condense` | `unhobble-instructions` |
| Any other living doc (README, runbook, spec sibling) | about one task or feature: `task-summary`; else `update-claude-docs` (rewrite, own shape) | `condense` | `unhobble-instructions` |

A Pass 1 agent with no shape takes any template it finds, so settle it first for a README, runbook, design doc or task-doc set (📖 `references/process-details.md#pass-1-shape`).

## Process

This invocation authorises every pass; a failed verification pauses. A later pass compounds any loss, so install a result only once its gates (frontmatter, tokens, spans, pointers, numbered steps) and a before/after scenario test hold.

### 1. Resolve the target set

**Your reply carries one line before the first `Agent` call**: the files, how many agents on which model (figures: 📖 `references/process-details.md#model-tier`), which files step 2a joins and why the rest stay apart, why any is excluded, whether the set is a guess, where extracted text may land. An unstated scope narrows silently, and an unstated size shows up only on the bill; it informs the user, and the agents still run. For a file that looks excludable: 📖 `references/before-pass-1.md#target-set`.

- **Rules about to change** are agreed on one page first, which every pass, restore and reviewer prompt names (📖 `references/before-pass-1.md#content-first`).
- **Named set.** Resolve the words against the working directory, not the repo root.
- **Bare invocation.** The target is first every living doc this session wrote or flagged, instruction files included, then the working directory's CLAUDE.md. With nothing touched and no CLAUDE.md there, ask rather than climb to a parent.
- **CLAUDE.md unit.** Each CLAUDE.md and CLAUDE.local.md plus every `.claude-companions/**/*.md`, gitignored `local/` included; companions count as CLAUDE.md. `find . -iname 'claude*.md' -o -path '*/.claude-companions/*'` lists them. Refreshed separately, a parent is condensed after its companions, so it can move content into them; joined (step 2a), the tracked ones are one file, and gitignored ones are refreshed on their own.
- **Task doc unit.** `current.md` **plus its `decisions/*.md` siblings**, one document split across files. Where the files are not joined, each gets its run (siblings in parallel); a file left out is named in the scope line with why. Such a set, or a doc `.claude/syafiqkit.json` `taskDocs` names, has its own budgets, captures and domain index: 📖 `references/before-pass-1.md#task-doc-set`, before Pass 1.
- **Source captures** stay in the set. Each pass skill guards its own, so hand it over rather than skip a pass.
- **Skill unit.** `SKILL.md` plus the files it routes to, named in the scope line so none is silently left out, vendored ones included. A vendored one with no `upstream/SKILL.upstream.md` gets one before Pass 1, and an existing copy stays untouched, since that merge base cannot be recovered later (📖 `references/before-pass-1.md#vendored-skill`).
- **Extraction.** A condense pass may move content to named destinations by default: its prompt names them, and the anchors and pointers you will check afterwards. Over budget, leave extraction open, since a ban leaves condense a floor it reports truthfully.

### 2. Snapshot

Before Pass 1, keep a pass-0 copy of each file and any movable agent memory note (step 8's reviewer reads it), with byte and line counts. A copy inside a git repo can be committed with the work, so keep it outside every repo (`git check-ignore` it, or `/tmp`), in a folder named for this session: a date-only one once fed an agent another session's files. If a git probe fails, use `wc`/`cmp` and mtime (📖 `../_shared/references/verifying-a-write-landed.md`).

**A target with passwords, keys or test logins** (often a `CLAUDE.local.md` or local companion): a line printed to check a pass leaves the secret in the transcript for good, so keep this file out of `git diff`, `grep` and dumps, and read only a freshly made masked copy. A secret in a tracked file is published, so carry none into one; snapshots and the check file stay outside git. `scripts/seccheck.py` saves, masks and checks around each pass: 📖 `references/credentials.md#credential-targets`, before the first snapshot or prompt.

### 2a. More than one file: join them into one and refresh that

Join the targets that serve one job into one working file with `python3 ${CLAUDE_SKILL_DIR}/scripts/join_units.py join <workdir> <file>...` (it stops on a skill's unnamed files; `--leave-out "<why>"` for those left alone below), with `<workdir>` outside every repo, then move `joined.md` to the file it will become and treat it as any single file; split only where it changes what loads. `<workdir>/original/` restores a source if a gate fails. A `cp` over a peer session's files erases its changes: look with `ListAgents` before the join, and while one is using them, stay in `<workdir>` (📖 `references/before-pass-1.md#join`, A peer using the files). A set the user names as a whole ("the claude.md set", "all") is one job, joined before Pass 1 because files refreshed one by one only grow; its every-project file joins too and is split back out afterwards as a small router. Task docs join per domain, with Passes 2 and 3 split by section; over several domains, unless only tidying was asked for, add the truth check: claims checked against the code before the passes, cross-domain facts and reviews after them (📖 `references/process-details.md#truth-first`). Left alone: credential holders, gitignored files (joined into a tracked one, private content gets published), verbatim or generated copies, vendored files, and in any other set the every-project file, since a join would carry their content where it must not go. A file a client or other outsider reads joins only with a check: after the split, diff it against its original and move back any internal note, path or figure that arrived. 📖 `references/before-pass-1.md#join`, before joining.

**Always fold a target agent's git-tracked, unchanged memory notes (`.claude/agent-memory/<agent>/`) into its file before choosing passes** (Syafiq, 27/12/2026). Read 📖 `references/before-pass-1.md#agent-memory` first: a deleted note git does not hold is gone, and a private one folded into a tracked file is published.

### 3. Write each pass's prompt

**Passes, restores, between-pass reviewers, managers and truth checks run on `haiku`, named per call; one failing a check (step 4) is re-run on `sonnet`.** The last reviewers (step 8, § Truth first) and reader walk (8b) start on `haiku` too; no agent checks their work, and your step 8 diff read covers outward-acting rules alone (📖 `references/process-details.md#model-tier`).

`haiku`'s body never re-attaches and a prompt written from recall drops clauses, so load `Skill(haiku)` before each pass's prompt (Pass 1, 2 and 3). A repeat load can answer "already loaded" and attach nothing; then open `../haiku/SKILL.md` at `## Writing the prompt`. One skill per prompt, since several overwrite each other.

Before any pass prompt, read 📖 `references/process-details.md` whole, since each is built from it.

#### Every prompt

Each prompt needs:

- A pass agent's `commit`, `push`, `stash`, `reset`, `checkout -- .` or `clean` can publish or discard work, so the prompt's own text bans them (shared-file lists get skipped)
- Target file type and shape (task doc index: Full Template, keeping subject headings)
- Protected facts, minus what the agreed page drops, and that page
- A structural boundary for this pass: `condense` measures row counts (deliberate deletions); `unhobble-instructions` names what became a principle or moved.
- Moving text into an existing file by blind append duplicates it, so the agent reads the destination first and, where the rule is there, points at it and drops the source copy.
- Your verified current-state facts, for every pass (1 included) and parallel agent, since a restructure rewrites status lines too. Re-check results land on a dated record as one status section dated today; per-row cells bloat it. An over-budget file that comes out larger is a failed pass.
- From Pass 2 on, a sentence saying the uncommitted diff is the earlier pass's output, so an agent does not mistake it for a peer's and stop.
- On a credential target a quoted secret stays in the transcript for good, so every pass and reviewer prompt asks for each secret byte-identical, quoted nowhere, the file opened with Read alone, since a grep prints it.

### 4. Dispatch Pass 1, then verify

Run `python3 ${CLAUDE_SKILL_DIR}/scripts/check_after.py <snapshot> <result>` (`--joined` until the split), then read the whole file for what it cannot see: a joined file still stacked as its old files, a move whose destination lacks the text (grep a phrase there), a fact or reason in no source (open the source). Rows turned into decision blocks can carry invented fields (📖 `references/verifying.md#decision-blocks`). A split also gets 📖 `../_shared/references/verifying-a-relocation.md` before Pass 2, its reader-task walk left to step 8b.

**After every pass** (📖 `references/verifying.md#after-pass-incidents` when a pass report looks clean but odd):

- A failed verification (unless it lists lost items and the agreed page drops each one) pauses the run, since the next pass would compound the loss: patch or revert, then snapshot again before continuing.
- The next agent may silently revert a patch made between verify and dispatch, so the next prompt states the post-patch state for it to check before editing (counts for a condense prompt, facts for Pass 3).
- An identifier survives while the claim around it flips, so re-measure boundaries rather than count survivors. A "no edits warranted" verdict is legitimate and also the cheapest fail-state, so re-take any number its reasoning rests on. A pass that made no principle and moved nothing off the hot path, or claims changes without saying whether it did either, only reworded.
- Done: anchors and pointers resolve, and an extraction shows both sides (sources shrank, companion appeared).
- An agent given no facts can invent an absence ("does not exist", "design-only"), so grep a reported one before the next pass builds on it (📖 `references/verifying.md#after-pass-incidents`).

**Parallel agents** see one file each, so the cross-file citation sweep is yours (📖 `references/verifying.md#parallel-incidents`).

- Renumbering strands citations in siblings, so after every pass grep the whole set for citation syntax (`step [0-9]`, `rule [0-9]`, `line [0-9]`, `§ <heading>`) rather than old labels, until each hit names what it meant.
- A sibling another agent is editing is a closed destination: the prompt names it and asks for sibling-bound text listed verbatim in the report and left in place, since an agent once listed a block and deleted its only copy too.
- A larger set goes out in waves, and one too big to verify from one context takes a manager agent per unit (a unit is one joined file, step 2a, worked in a copy outside the repo that you install), whose brief copies the bullets of 📖 `references/process-details.md#manager-per-unit` word for word. A commit can capture a half-checked set, so every commit, like the cross-file citation sweep, stays with you.

### 5. Snapshot again

A new folder per pass keeps each later check's baseline (step 6a reads the pre-condense copy).

### 6. Dispatch Pass 2, then verify

After a split or move, grep the whole repo for stray citations of the old path and anchor. On a joined file, measure too, since the gates pass text that was only scattered (📖 `references/before-pass-1.md#join`). A condense that stops because "the rest is protected" or at a byte figure, with narration, repetition or movable stories left, shows a defect in the prompt, not a floor: loosen the protection or split, and re-dispatch the same skill.

Before Pass 3 a fresh reviewer (prompt read-only, naming the banned git verbs) compares the pre-condense snapshot with the result section by section (📖 `references/verifying.md#loss-review`), and each unit's verbatim losses go to a file for step 6a.

### 6a. Restore before loosening, as its own dispatch

One prompt asked to restore and loosen only restores, so restoring gets its own agent, with the pre-Pass-2 file and the loss list, for a task-doc set, a target whose Pass 2 moved content out, or one with a listed loss (📖 `references/verifying.md#restore-sweep-incidents`, before briefing it). After Pass 3, diff each file against the pre-Pass-3 snapshot: growth with nothing converted gets reverted.

### 6b. Reorganize where it changes loading

Plan moves across the whole set yourself, since one file's agent cannot see where another's rule belongs. A move can drop the only copy, so it finishes with citations swept and each destination seen to hold the text. "Nothing loads differently" is valid.

Reorganise without limit or asking where loading improves (the user, 20/11/2026). A move can leave a rule unreachable: 📖 `references/reorganize.md#reorganize` before moving any rule or splitting, merging or creating a file.

### 7. Snapshot again

Copy the files to a new folder, which Pass 3 is checked against (6a, 8).

### 8. Dispatch Pass 3, then verify

A prompt that only cites the brief has not carried it, so paste `references/process-details.md#deep-pass-3-brief` into Pass 3's prompt in full.

- Verify with `check_after.py --loosened`, and read each `CHECK` row: it passes when every step's content survives and no citation names a removed number or heading.
- Where a file's rules make something leave the machine or act in a way that can't be undone, read its whole word diff yourself before installing (`git diff --no-index --word-diff`), since a reword can reverse a rule while every gate passes (31/12/2026: "quote none as settled" became "quote these as open"). Put each reversed line back to its original wording and read the diff again; a file with many goes back to Pass 3 on `sonnet` from the step 7 copy.
- Reject a result that did not loosen, on your own counts, not the agent's: absolutes, command marks and passive orders in the pre-Pass-3 snapshot and the result, plus the lost literal code spans. A manager brief carries this too. When to send one back: 📖 `references/verifying.md#did-it-loosen`.
- A rule on an act that can't be undone (commit, push, post, send, delete, create in a live system) is lost if only a pointer holds it, though a reviewer reads it as kept. So a fresh reviewer compares the pass-0 snapshot with the final files, and each such rule goes back inline at its step. A split-created file has no pass-0 copy, so the reviewer reads it against its source too. What else it restores is in the last bullet of `references/process-details.md#deep-pass-3-brief`; brief it from 📖 `references/verifying.md#irreversible-act-survival`.
- Leave the frontmatter `description` as it is in every pass. No check compares it, so read the body against it after Pass 3 (📖 `references/verifying.md#body-against-description`).

### 8b. Walk reader tasks through the final set

No text check sees a reader dead-end after a move. Where the refresh split a file or moved rules, a fresh agent walks real reader tasks through the final set before step 9, enough to touch each moved rule, and the report lists each task's outcome. Brief it from 📖 `../_shared/references/verifying-a-relocation.md#reader-task-walk`.

### 9. Re-measure before reporting, after the last write

Done is each file within `condense`'s limit for its kind, measured that procedure's way, not estimated (commands: 📖 `references/verifying.md#re-measure`). A file that can still shrink without losing facts gets its pass, snapshot and reviewers too. One over for a reason no pass may remove (a verbatim or record file, open backlog, the frontmatter `description`) stays uncut, reported with why. A later write (release or follow-up fix too) restarts the measure on files it touched, since a longer path can push a `SKILL.md` over, and text moved between files walks step 8b again.

On a target that makes claims about a codebase (agent memory, task docs), no pass checks that a surviving claim is still true, so read each relocated open-state claim against the code yourself before reporting.

### 9b. `git fetch` before committing or reporting {#mid-run-push}

Inside git with an upstream, a teammate's push mid-run can be overwritten by your working copy and leaves your claims stale. Where upstream changed a target or added a record about one, finish with every line of theirs kept and each "open" and "blocked" claim re-read against it (📖 `references/mid-run-push.md#mid-run-push`). Committing and pushing belong to `commit`.

### 10. Report pass-by-pass

The report opens on before and after side by side: size per file, and a few old and new lines quoted from the files, naming any line that reads worse and the better version; without quoted pairs it is unfinished. Then what each pass moved, and agents per model. A credential target's snapshots, masked copy and check file stay until `/done`'s reviewers return. Then delete every snapshot and agent-made backup, since their secrets outlive the run (📖 `../haiku/references/verifying.md` § Surplus writes).

## Editing this skill

Edits go through 📖 `../update-plugin`, in the source checkout.
