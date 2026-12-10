---
name: refresh-instructions
description: >
  Three-pass refresh of a doc (CLAUDE.md, task docs, skill, README, runbook): restructure, condense, unhobble, checked between passes. Use whenever an instruction file needs tidying, even if they never say "refresh". Phrases: "refresh the instructions", "tidy this doc in one go". One pass only: run that skill directly.
---

# Refresh Instructions

Three passes on the same file, in order: **restructure** → **condense** → **unhobble**, with a reorganization of the set between condense and unhobble (step 6b). Condense works on correctly-ordered content; unhobble works on tight prose instead of fighting structure and density at once.

This skill sequences the three; all mechanics live in `syafiqkit:haiku` (snapshot, verify, patch discipline).

## Should you run all three passes?

| Condition | Action |
|---|---|
| File is already well-structured AND tight | Run only `unhobble-instructions` |
| File is bloated OR misordered | Run all three |
| File is already a pointer router (always-loaded `CLAUDE.md`) | Byte-count its movable mass (incident stories, quotes, one-moment detail) before writing prompts; when small, say in the scope line it is near its floor and the lever is loading scope (step 6b), not condensing (📖 `references/process-details.md` § Router near its floor) |
| File is structured but density unknown | Check bytes per line (`wc -c` ÷ `wc -l`): near 120–150 or above reads as dense, a cue to condense rather than a verdict |
| File holds a markdown table the repo's formatter pads (Prettier, oxfmt, `vp fmt`) | Measure the padding first (📖 `references/process-details.md` § Measuring table padding), take it out, then judge density again |
| A `decisions/` file under ~40 KB that is mostly decision blocks, verbatim quotes or a meeting record | Condense keeps those whole: run Pass 1 and 3 only, and say so in the scope line (📖 `references/process-details.md` § Decision files that are mostly records) |
| File is over its size budget | Bloated, however tidy. **Every condense prompt says "no byte target, cut until the next cut would remove a fact a future session acts on"** and quotes no figure or range. A SKILL.md's budget is the 5,000-token re-attach limit, counted with a tokenizer after the last pass and never named in a pass prompt (📖 `references/process-details.md` § Budget figures: a figure in a prompt becomes the floor). **Before Pass 1, judge whether a split suits the file** (📖 § Splitting before Pass 1); if so, split inside this refresh by `condense-claude-md`'s split rule |

**Don't use "the invocation added work", "it ran earlier" or "it is already tight" as a reason to skip, and a hand edit never stands in for a pass.** A file over its budget runs all three dispatched passes. Measure tightness with `wc -l` and `wc -c`, whatever invoked the skill. The phrases above are the exits a manager reached for: in one run, 3 of the first 6 hand-edited an over-budget file, calling it "already tight" or "risk higher than gain" (📖 `references/process-details.md` § A manager per unit).

**On files without a template owner (README, runbook, design doc), "well-structured" means rules sit where readers need them.** Decide the native shape before Pass 1's prompt, and name the shape authority for a PRD- or architecture-like target (📖 `references/process-details.md` § File-type specifics).

## Pick the skills by file type

| Target | Pass 1 (restructure) | Pass 2 (condense) | Pass 3 (unhobble) |
|---|---|---|---|
| `CLAUDE.md` | `update-claude-docs` (rewrite) | `condense-claude-md` | `unhobble-instructions` |
| Task doc index (`current.md`) | `task-summary` (Full Template) | `condense-task-doc` | `unhobble-instructions` |
| Task doc theme file (`decisions/*.md`) | `task-summary` (theme-file shape per `templates.md#theme-file`) | `condense-task-doc` | `unhobble-instructions` |
| Project doc set (`docs/PRD.md`, `ARCHITECTURE.md`, `ARCHITECTURE-ESSENTIALS.md`) | `setup-project-docs` (update) | `condense-task-doc` | `unhobble-instructions` |
| CLAUDE.md companion (`.claude-companions/**/*.md`) | `update-claude-docs` (rewrite, symptom-router shape) | `condense-claude-md` | `unhobble-instructions` |
| Skill or agent file (`SKILL.md`, its `references/*.md`, a module entry file, `.claude/agents/*.md`) | restructure by own shape (the steps a session walks first; rare branches to `references/` with a pointer) | `condense-claude-md` | `unhobble-instructions` |
| Any other living doc (README, runbook, spec sibling) | restructure by own shape | `condense-task-doc` | `unhobble-instructions` |

**`condense-task-doc` on the bottom two rows is deliberate** (📖 `references/process-details.md` § Why condense-task-doc takes the bottom rows).

## Process

1. **Resolve TARGET SET explicitly, and state it before Pass 1** in one line that names the files, the reason for any exclusion, and whether the set is a guess.
   - **Named set.** Resolve the words against the working directory, not the repo root.
   - **Bare invocation.** The target is first every living doc this session wrote or flagged, instruction files included, then the working directory's CLAUDE.md. With nothing touched and no CLAUDE.md there, ask rather than climb to a parent, since the parent-tree reading is the one that got reverted (📖 `references/process-details.md` § Target-set incidents).
   - **CLAUDE.md unit.** Each CLAUDE.md and CLAUDE.local.md plus every `.claude-companions/**/*.md` beside it, gitignored `local/` ones included. Credential-holding ones follow § A target that holds credentials. Condense a parent after its companions, so it can move content into them.
   - **Task doc unit.** `current.md` plus its `decisions/*.md` siblings, one document across files; a doc the project's `.claude/syafiqkit.json` `taskDocs` names is one file in its own shape, refreshed in place, measured with `wc -lc` instead of `doc_contract.py` (📖 `../_shared/references/task-doc-setting.md`). Siblings grow unattended, so they hold the density the refresh exists to fix; `ls -lc current.md decisions/*.md` shows each one's density. A pass that adds, renames or removes a task folder puts the domain index (`tasks/<domain>/CLAUDE.md`) in the set for its row; a domain of three or more folders with no index gets one built before Pass 1 by `task-summary`'s recipe (`../task-summary/references/templates.md` § Building a missing index).
   - **Source captures** stay in the set. Each pass skill guards its own, so hand it over rather than skip a pass. **Tell: your scope line excludes a sibling as "verbatim", "capture" or "read by scripts".**
   - **Skill unit.** `SKILL.md` plus the files it routes to, named up front; a vendored skill is in scope like any other. Before Pass 1, a skill with no `upstream/SKILL.upstream.md` gets one, never overwriting an existing copy (📖 `references/process-details.md` § Skill unit: upstream copies, § Vendored skill numbering).

2. **Snapshot** the files (a copy of each, the pass-0 snapshot step 8's reviewer reads), with byte and line counts, before Pass 1, into a folder named for this session, not the date alone, outside every git repo (`git check-ignore` on it, or `/tmp`) (📖 `references/process-details.md` § Target-set incidents). Probe git once; where it fails, use `wc`/`cmp` and mtime (📖 `../_shared/references/verifying-a-write-landed.md`). **A target holding passwords or keys** gets a masked copy and a token-set survival check, not a printed diff (📖 `references/process-details.md` § A target that holds credentials).

3. **Load `Skill(haiku)` before each pass's prompt** (Pass 1, again before Pass 2, again before Pass 3), because by the third prompt the rule is recalled rather than read, and recall drops the clause that applied. A repeat load can answer "already loaded" and attach nothing; the fallback is in 📖 `references/process-details.md` § Why load Skill(haiku) three times, not once. Never list several skills in one prompt; they overwrite each other. Each prompt needs:
   - Banned git verbs named in the prompt's own text, even when a shared rules file also carries them: `commit`, `push`, `stash`, `reset`, `checkout -- .`, `clean`
   - For Pass 2 on a file over its line limit: the split authorised up front, as many new sibling files by reader as it takes (📖 `references/process-details.md` § Split briefs for over-limit files). Say too that a 📖 pointer added beside a body that stays is not a move; the line count decides.
   - Target file type and shape (task doc index: Full Template, keeping subject headings)
   - Protected facts as NAMED INSTANCES with costs. A form-based class ("keep all `⚠️` lines") can't be tested; "the 2026-09-06 chunk-load incident, the only evidence this rule exists" can. A rule the file records as failing from recall goes on the list by name and stays a hard rule: an unhobble pass reads a hard rule beside a softer exception as a contradiction and softens it, so any exception must be one the file already states, written into the rule's own sentence, never an invented one (📖 `references/process-details.md` § Protecting facts when building the list). A sentence another file quotes goes on the list as "verbatim, with nothing added beside it". **On a file over budget, an incident story is protected by its destination, not its location:** name where the full story may move; condense keeps the rule plus one figure and a pointer (📖 § Protected-list incidents). **List only facts you checked this session**; an unverified one goes in as a claim to check against the code, never as "keep as is". A fact listed as "keep as is" without a check was a false write-guard claim that survived three passes (📖 `references/process-details.md` § Protected-list incidents).
   - A structural boundary for this pass: `condense-task-doc` measures row counts (deliberate deletions); `unhobble-instructions` names whether anything became a principle or left the hot path.
   - Where a pass may move text into an existing file, read the destination first and, where it already states the rule, delete from the source and point at it instead of appending a copy (📖 § Destination reads).
   - From Pass 2 on, a sentence saying the target's uncommitted diff is the earlier pass's own output, since condense skills gate on a peer's uncommitted work (📖 § Prompt-time incidents).
   - The current-state facts you verified, in every pass's prompt, Pass 1 included, since a restructure rewrites status lines too. Re-check results go on a dated record as one grouped status section dated today, never a status cell per row. A pass that leaves an over-budget file larger has failed, rather than handing Pass 2 more to cut (📖 § Status lines in restructure prompts).
   - For Pass 3 on a task-doc set, or any target whose Pass 2 moved content out: the file as it stood BEFORE Pass 2, and an instruction to restore from it any rejected alternative, quoted wording, measured figure or stated reason whose loss changes what a reader would conclude, unless a 📖 pointer's destination holds it. The agent proves that by grepping a distinctive phrase at the destination and quoting the hit or the zero (📖 § Incidents behind the restore and sweep rules).
   - **Encode counts in the prompt as a gate, for every list or table a condense pass may touch, and again after any patch between passes:** `"This file should have 18 gotchas and 8 related paths; if you see fewer, stop and report rather than proceeding."` A section protected by name has no count to fail, and bullets folded into a paragraph lose items unseen (📖 `references/process-details.md` § Count gates). Where content may move out, the count spans this file plus the named destinations, so a relocated item counts as kept.
   - **Pass 3 prompts demand a quoted repo source (file and line) for every reason an agent adds**, and every prompt says an `Edit` with an empty `new_string` eats the newline and fuses list items, so a removal uses a non-empty replacement. A Tell is dropped only where the rule beside it names the same concrete symptom, with both quoted: one condense agent dropped 9 of 13 on a default-keep brief (09/12/2026), and Pass 3 agents added reasons that changed an action or cited nothing.
   - **Tell each condense prompt whether provenance on a claim ("checked on Packagist", "proven by a probe file") is process detail or evidence.** Unhobble restores what condense strips, so both churn the same lines. Provenance recording how a claim was verified is evidence, kept unless another line carries the same check (📖 `references/process-details.md` § Target-set incidents).

4. **Dispatch Pass 1**, then verify (byte/line diff, then read the whole file for meaning). Where Pass 1 turned rows into decision blocks, check the new `**Rejected**` and `**Problem**` fields against the snapshot (📖 `references/process-details.md` § Pass 1 that turned rows into decision blocks). A pass that split the file also gets 📖 `../_shared/references/verifying-a-relocation.md` before Pass 2, its reader-task walk left to step 8b.

**Stop between passes if verification fails.** A condense running on an unverified restructure compounds what restructure dropped. Patch or revert, then snapshot again before continuing.

**With one agent per file in parallel, the cross-file citation sweep is yours; no agent can do it.** After every pass, grep the whole set for citation syntax (`step [0-9]`, `rule [0-9]`, `§ <heading>`), not old labels, and check each hit still names what it meant. An agent may not write into a sibling another agent edits in the same pass; its prompt names those siblings as closed destinations and asks it to list moved text verbatim in its report. A larger set goes out in waves (📖 `references/process-details.md` § Waves under the agent cap). A set too big to verify from one context goes to one manager agent per unit; its brief carries the bullets of 📖 `references/process-details.md` § A manager per unit word for word, since a brief written from this line alone omits the fresh-reviewer and no-hand-pass rules.

5. **Snapshot again**, into a new folder per pass. An earlier snapshot is the baseline a later check diffs against, so writing into one erases the comparison. Pass 3's restore check reads the pre-condense copy, so a file a split created later goes in the later snapshot only.

6. **Dispatch Pass 2**, then verify. A condense that stops early because "the rest is protected" or at a byte figure, while narration, repetition or movable incident stories remain, has found a defect in the prompt, not a floor: loosen the protection or run the split, re-dispatch the same skill, then go on. A hand-written prompt in its place drops that skill's rules. The count gate and the named list check only what you thought to name. Before Pass 3, a fresh reviewer compares the pre-condense snapshot with the result section by section for rules deleted rather than moved, for a figure or quote now credited to a different source, for a hedge ("likely", "not proven", "untested") that went missing, for each dropped Tell judged DUPLICATE or DISTINCT, and for a rule now only behind a pointer, its sentence telling the reader they have the problem gone with the detail, since a merge moves a claim while every token survives, and checks each extract's source sentence where other files extract from this one (📖 `references/process-details.md` § Losses past every count). Save each unit's verbatim losses to a file its Pass 3 prompt names. **Tell: your Pass 2 verification is a grep of phrases you listed in the prompt.**

6b. **Reorganize where it changes loading** (§ Key Principles): plan moves across the whole set yourself, since one file's agent cannot see where another file's rule belongs; each move passes 📖 `references/process-details.md` § Reorganization checks; dispatch, sweep citations, verify destinations. "Nothing would load differently" is valid.

7. **Snapshot again.**

8. **Dispatch Pass 3**, verify. Then a fresh reviewer compares the pass-0 snapshot with the final files. It looks for any rule that governs an act that can't be undone (commit, push, post, send, delete, create in a live system) and now sits only behind a pointer. Each one goes back inline at its step. A file a split created is checked against the file it came from. The between-pass reviewer misses these, since a moved rule reads as kept; this is separate from step 3's restore (📖 `references/process-details.md` § Irreversible-act survival).

8b. **Where the refresh split a file or moved rules between files, walk 3 to 5 real reader tasks through the final set before step 9**, drawn from symptoms, extensions and recorded incidents, never from the new headings. A fresh agent gets only a task in a reader's words and the file that loads first, and opens a pointer only when its wording names that task's moment. Fix each dead end, walk it again, and list each task's outcome in the report (📖 `../_shared/references/verifying-a-relocation.md#reader-task-walk`).

9. **Re-measure before reporting, after the last write.** Hold each file to its condense skill's limit, measured that skill's way: the command for each file type is in 📖 `references/process-details.md` § Measurement by file type, never estimated. A file that can still shrink without losing facts gets its pass, snapshot and reviewers included. One over for a reason no pass may remove (a verbatim or record file, open backlog, the frontmatter `description`) is reported as still over and why, never cut further or called done. A later write (a release or follow-up fix) gets the same measure on the files it touched, since a longer path can push a `SKILL.md` over; one that moves text between files walks step 8b again.

9b. **`git fetch` before committing or reporting.** Where upstream changed a target or added a record about one, keep every line of theirs and re-read your "open" and "blocked" claims against it: 📖 `references/process-details.md` § A push that lands mid-refresh.

10. **Report pass-by-pass**, not net diff: readers need to know what each pass moved. A credential target's snapshots and check file stay until `/done`'s reviewers return, not until this report (📖 `references/process-details.md` § A target that holds credentials).

## Key Principles

**State scope explicitly.** Name the files in scope and where extracted text may land, and give the agent a decision rather than a silence to fill; silent narrowing lets rewording pass for structural work: bytes fall while line count hides that nothing moved. **Never forbid extraction on a file over budget:** moving incidents out is `condense-claude-md`'s main lever, and a ban leaves it a floor it reports truthfully. Protect anchors and pointers by checking them after the pass, not by banning the move.

**File organization is in scope with no limit, judged by what it does to loading** (the user, 20/11/2026). Split, merge, create a companion or move a rule between levels without asking, whenever the result loads less every session or puts a rule where the moment it applies finds it. Always-loaded files (root `CLAUDE.md`, `CLAUDE.local.md`) keep what every session needs plus 📖 pointers; a rule for one folder goes to that folder's `CLAUDE.md`, which loads only when work touches it; one-moment detail goes to a companion behind a pointer naming the moment. A `.claude/rules/` file is not a lever (📖 `references/process-details.md` § Reorganization checks). A reshuffle that changes nothing about loading is churn. Each move updates the files citing the old place, and a standalone folder keeps its pointers resolvable from its own root.

**Don't ask permission at checkpoints.** Invoking this skill authorises the whole sequence. A verified pass is a reason to continue (📖 `references/process-details.md` § When to pause between passes: the real case).

**Verify structurally, not by counting survivors.** A "no edits warranted" verdict is legitimate and also the cheapest fail-state: re-take any number its reasoning rests on. A pass that made no principle and moved nothing off the hot path only reworded. An extraction is verified on both sides: sources shrank, and the companion appeared. After Pass 3, read the body against the frontmatter `description`, which no pass may edit: an unhobble pass reconciling two rules can make the body contradict the description, and no byte, pointer or anchor check sees it.

**On a target that makes claims about a codebase (agent memory, task docs), no pass checks whether a surviving claim is still true.** Words like "unfixed" or "still missing" survive every pass. Read each relocated open-state claim against the code yourself before reporting, and carry the reverse check into every condense prompt (📖 `references/process-details.md` § Incidents behind the restore and sweep rules).

📖 `references/process-details.md`: the incidents and conventions behind these steps, by section.
