---
name: refresh-instructions
description: >
  Three-pass refresh of a doc (CLAUDE.md, task docs, skill, README, runbook): restructure, condense, unhobble, checked between passes. Use whenever an instruction file needs tidying, even if they never say "refresh". Phrases: "refresh the instructions", "tidy this doc in one go". One pass only: run that skill directly.
---

# Refresh Instructions

Three passes on the same file, in order: **restructure** → **condense** → **unhobble**, with a reorganization of the set between condense and unhobble (step 6b).

All mechanics live in `syafiqkit:haiku`. Every `📖 § X` in this file is a section of `references/process-details.md`.

## Should you run all three passes?

| Condition | Action |
|---|---|
| File is already well-structured AND tight | Run only `unhobble-instructions`, always in its deep form (📖 § Deep Pass 3 brief). A run that skips every pass, or loosens only by swapping a command for a "since X" clause, has not run Pass 3 |
| File is bloated OR misordered | Run all three |
| File is already a pointer router (always-loaded `CLAUDE.md`) | Byte-count its movable mass (incident stories, quotes, one-moment detail) first; when small, say in the scope line it is near its floor and the lever is loading scope (step 6b), not condensing (📖 § Router near its floor) |
| File is structured but density unknown | Check bytes per line (`wc -c` ÷ `wc -l`): 120–150 or more is a cue to condense, not a verdict |
| File holds a markdown table the repo's formatter pads (Prettier, oxfmt, `vp fmt`) | Measure and remove the padding first (📖 § Measuring table padding), then judge density |
| A `decisions/` file under ~40 KB that is mostly decision blocks, verbatim quotes or a meeting record | Condense keeps those whole: run Pass 1 and 3 only, and say so in the scope line (📖 § Decision files that are mostly records) |
| File is over its size budget | Bloated, however tidy. A figure in a prompt becomes the floor, so each condense prompt says "no byte target, cut until the next cut would remove a fact a future session acts on" and quotes no figure or range (📖 § Budget figures). A SKILL.md's budget is the 5,000-token re-attach limit, counted with a tokenizer after the last pass and kept out of pass prompts. Before Pass 1, judge whether a split suits the file (📖 § Splitting before Pass 1); if so, split inside this refresh by `condense-claude-md`'s split rule |

"The invocation added work", "it ran earlier" and "it is already tight" skip a needed pass. `wc -l` and `wc -c` settle tightness (📖 § A manager per unit).

On files without a template owner (README, runbook, design doc), "well-structured" means rules sit where readers need them. Decide the native shape before Pass 1's prompt, and name the shape authority for a PRD- or architecture-like target (📖 § File-type specifics).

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

The bottom two rows take `condense-task-doc` (📖 § Why condense-task-doc takes the bottom rows).

## Process

📖 `references/process-details.md`: the incidents and conventions behind these steps, by section.

Invoking this skill authorises the whole sequence, its passes chosen then, so go on past a clean checkpoint (📖 § When to pause between passes: the real case). A pass's result is installed only after its gates hold (frontmatter, tokens, spans, pointers, numbered steps) and a before/after scenario test.

1. **Resolve the TARGET SET and state it before Pass 1** in one line (the files, why any is excluded, whether the set is a guess).

   **Naming the set**

   - **Named set.** Resolve the words against the working directory, not the repo root.
   - **Bare invocation.** The target is first every living doc this session wrote or flagged, instruction files included, then the working directory's CLAUDE.md. With nothing touched and no CLAUDE.md there, ask rather than climb to a parent (📖 § Target-set incidents).

   **Units in the set**

   - **CLAUDE.md unit.** Each CLAUDE.md and CLAUDE.local.md plus every `.claude-companions/**/*.md` beside it, gitignored `local/` ones included. Credential-holding ones follow § A target that holds credentials. Condense a parent after its companions, so it can move content into them.
   - **Task doc unit.** `current.md` plus its `decisions/*.md` siblings, one document across files; a doc the project's `.claude/syafiqkit.json` `taskDocs` names is one file in its own shape (📖 § Task doc sets, which holds the `ls -lc` density check; 📖 `../_shared/references/task-doc-setting.md`). A pass that adds, renames or removes a task folder puts the domain index (`tasks/<domain>/CLAUDE.md`) in the set for its row; a domain of three or more folders with no index gets one built before Pass 1 by `task-summary`'s recipe (`../task-summary/references/templates.md` § Building a missing index).
   - **Source captures** stay in the set. Each pass skill guards its own, so hand it over rather than skip a pass.
   - **Skill unit.** `SKILL.md` plus the files it routes to, named up front; a vendored skill is in scope like any other, and before Pass 1 a vendored skill with no `upstream/SKILL.upstream.md` gets one, leaving an existing copy intact (📖 § Skill unit: upstream copies, § Vendored skill numbering).

   **Scope and extraction**

   - Name the files in scope and where extracted text may land (📖 § Target-set incidents).
   - Over budget, leave extraction open and check anchors and pointers after the pass: a ban on moving leaves condense a floor (📖 § When to pause between passes).

2. **Snapshot** the files (a copy of each, the pass-0 snapshot step 8's reviewer reads), with byte and line counts, before Pass 1, into a folder named for this session, not the date alone, outside every git repo (`git check-ignore` on it, or `/tmp`) (📖 § Target-set incidents). Probe git once; where it fails, use `wc`/`cmp` and mtime (📖 `../_shared/references/verifying-a-write-landed.md`). A target holding passwords or keys would print them in a diff, so it gets a masked copy and a token-set survival check (📖 § A target that holds credentials).

3. **Load `Skill(haiku)` before each pass's prompt** (Pass 1, 2 and 3). A repeat load can answer "already loaded" and attach nothing; the fallback is in 📖 § Why load Skill(haiku) three times, not once. One skill per prompt, since several overwrite each other. Each prompt needs:

   **Every prompt**

   - Banned git verbs named in the prompt's own text, even when a shared rules file also carries them: `commit`, `push`, `stash`, `reset`, `checkout -- .`, `clean`
   - Target file type and shape (task doc index: Full Template, keeping subject headings)
   - Protected facts as named instances with their costs, since a form-based class cannot be tested. A rule the file records as failing from recall goes on the list by name and stays a hard rule; an exception is one the file already states, written into the rule's own sentence (📖 § Protecting facts when building the list). A sentence another file quotes goes on the list as "verbatim, with nothing added beside it". On a file over budget, an incident story is protected by its destination, not its location: name where the full story may move; condense keeps the rule plus one figure and a pointer. The list holds facts you checked this session; an unverified one goes in as a claim to check against the code, since no pass checks it later (📖 § Protected-list incidents). A task doc's copy of `CLAUDE.md` is not protected.
   - A structural boundary for this pass: `condense-task-doc` measures row counts (deliberate deletions); `unhobble-instructions` names whether anything became a principle or left the hot path.
   - Where a pass may move text into an existing file, read the destination first and, where it already states the rule, delete from the source and point at it instead of appending a copy (📖 § Destination reads).
   - The current-state facts you verified, in every pass's prompt, Pass 1 included. Re-check results go on a dated record as one status section dated today. A pass that leaves an over-budget file larger has failed, rather than handing Pass 2 more to cut (📖 § Status lines in restructure prompts).
   - From Pass 2 on, a sentence saying the target's uncommitted diff is the earlier pass's own output (📖 § Prompt-time incidents).

   **Pass 2 (condense) prompts**

   - For Pass 2 on a file over its line limit: the split authorised up front, as many new sibling files by reader as it takes (📖 § Split briefs for over-limit files). A 📖 pointer added beside a body that stays is not a move; the line count decides.
   - On a target that makes claims about a codebase, the condense prompt says to re-check each open-state claim against the code, not only those it cuts (step 9).
   - Each condense prompt says whether provenance on a claim ("checked on Packagist", "proven by a probe file") is process detail or evidence. Provenance recording how a claim was verified is evidence, kept unless another line carries the same check (📖 § Target-set incidents).

   **Count gates**

   - Folded bullets can lose items unreported, so the prompt carries counts as a gate for every list or table a condense pass may touch, refreshed after any patch between passes: `"This file should have 18 gotchas and 8 related paths; if you see fewer, stop and report rather than proceeding."` (📖 § Count gates). Where content may move out, the count spans this file plus the named destinations, so a relocated item counts as kept. Pass 3 gets facts on its gate, not rule counts, which would forbid its merging. Run Pass 3 on Sonnet: it is judgement work.

   **Pass 3 (unhobble) prompts**

   - Pass 3's prompt opens with its goal, to loosen rather than repair, and the pass reaches past sentences to structure: rules a current model no longer needs are deleted or folded, and step lists collapse into a goal and its completion criteria (claude.dev, "Unhobbling agent harnesses", Lance Martin, 08/12/2026). Commands (never, always, must; cross, tick and warning marks; do/don't tables) become the judgement and its reason. Lookup tables (symptom to fix, values), code blocks and literal code spans stay. A passive order ("X is asked before Y", "is read", "is checked", "is compared") scores zero absolutes and still commands: grep the result for `(is|are) (asked|read|checked|compared)` and rewrite each hit as its reason. Rules that `unhobble-instructions`' fates (1) or (3) keep, named hard rules on the protected list and any rule on an irreversible act keep full strength, written stake first so no reading makes them optional. Every other wording has a better version, even one that looks fine as it is (Syafiq, 22/12/2026: "all wording even if seen like maybe it's fine to be hobbled, but it always hv better ways of writing to be unhobbled"). Facts restored at step 6a go on its gate, which carries facts in place of rule counts. Pass 3 is always the deep version (Syafiq, 22/12/2026: "always for this skill", after a light round left a router at 19 absolutes and most companions as command lists): its prompt carries the brief in 📖 § Deep Pass 3 brief, every file gets it however tight, and each surviving absolute is given a fate in the report.
   - Pass 3 prompts demand a source in the report for every added reason (the target file, a quoted repo file and line, or "plain behaviour of" the named command) and say a reason explains the rule without changing what the reader does. The doc itself cites a heading or anchor, since a line number stales on the next edit. Every prompt says an `Edit` with an empty `new_string` eats the newline and fuses list items, so a removal uses a non-empty replacement. A Tell is dropped only where the rule beside it names the same concrete symptom, with both quoted (📖 § Prompt-time incidents).

4. **Dispatch Pass 1**, then verify: `python3 ${CLAUDE_SKILL_DIR}/scripts/check_after.py <snapshot> <result>` (tokens, frontmatter, spans, pointers, headings), then read the whole file. Where Pass 1 turned rows into decision blocks, check the new `**Rejected**` and `**Problem**` fields against the snapshot (📖 § Pass 1 that turned rows into decision blocks). A pass that split the file also gets 📖 `../_shared/references/verifying-a-relocation.md` before Pass 2, its reader-task walk left to step 8b.

A failed verification pauses the run, since the next pass would compound the loss: patch or revert, then snapshot again before continuing (📖 § Verification and patching cycles).

After every pass, verify structurally, not by counting survivors. A "no edits warranted" verdict is legitimate and also the cheapest fail-state, so re-take any number its reasoning rests on. A pass that made no principle and moved nothing off the hot path only reworded. Check anchors and pointers, and verify an extraction on both sides: sources shrank, and the companion appeared.

With one agent per file in parallel, none sees the others, so the cross-file citation sweep is yours. After every pass, grep the whole set for citation syntax (`step [0-9]`, `rule [0-9]`, `line [0-9]`, `§ <heading>`), not old labels, and check each hit still names what it meant. A sibling another agent is editing this pass is a closed destination: name it in the prompt, and have sibling-bound text listed verbatim in the report and left in place. A larger set goes out in waves (📖 § Waves under the agent cap). A set too big to verify from one context goes to one manager agent per unit; its brief carries the bullets of 📖 § A manager per unit word for word.

5. **Snapshot again**, into a new folder per pass. An earlier snapshot is the baseline a later check diffs against, so writing into one erases the comparison. Step 6a's restore reads the pre-condense copy.

6. **Dispatch Pass 2**, then verify. After a split or move, grep the whole repo for the old path and anchor. A condense that stops early because "the rest is protected" or at a byte figure, while narration, repetition or movable incident stories remain, has found a defect in the prompt, not a floor: loosen the protection or run the split, re-dispatch the same skill, then go on.

   Before Pass 3, a fresh reviewer (its prompt read-only, naming the banned git verbs) compares the pre-condense snapshot with the result section by section, since a merge moves claims while tokens survive (📖 § Losses past every count), for:
   - rules deleted rather than moved
   - a figure or quote now credited to a different source
   - a hedge ("likely", "not proven", "untested") that went missing
   - each dropped Tell, judged DUPLICATE or DISTINCT
   - a rule now only behind a pointer, where the sentence telling the reader they have the problem went with the detail
   - each extract's source sentence, where other files extract from this one

   Save each unit's verbatim losses to a file step 6a reads.
6a. **Restore before loosening, as its own dispatch.** For a task-doc set, any target whose Pass 2 moved content out, or any whose reviewer listed a loss, give an agent the pre-Pass-2 file and the reviewer's loss list. It restores any rejected alternative, quoted wording, measured figure or stated reason whose loss changes what a reader would conclude, unless a 📖 pointer's destination holds it, proved by grepping a distinctive phrase there and quoting the hit or the zero (📖 § Incidents behind the restore and sweep rules). Name the facts to restore, not closed-item evidence (📖 § Pass 3 undoing the condense). One prompt asked to restore and loosen does the restoring.
6b. **Reorganize where it changes loading**: plan moves across the whole set yourself, since one file's agent cannot see where another file's rule belongs; each move passes 📖 § Reorganization checks; dispatch, sweep citations, verify destinations. "Nothing would load differently" is valid.

   File organization is in scope with no limit, judged by what it does to loading (the user, 20/11/2026). Split, merge, create a companion or move a rule between levels without asking when the result loads less every session or puts a rule where its moment finds it. Always-loaded files (root `CLAUDE.md`, `CLAUDE.local.md`) keep what every session needs plus 📖 pointers; a rule for one folder goes to that folder's `CLAUDE.md`, which loads only when work touches it; one-moment detail goes to a companion behind a pointer naming the moment. A `.claude/rules/` file is not a lever (📖 § Reorganization checks). A reshuffle that changes nothing about loading is churn. Each move updates its citers, and a standalone folder's pointers still resolve from its own root.

7. **Snapshot again.**

8. **Dispatch Pass 3**, verify, and reject a result that did not loosen: count the absolutes, command marks and passive orders in the pre-Pass-3 snapshot and in the result yourself, and list the literal code spans the snapshot has that the result lacks (📖 `../unhobble-instructions/references/verifying.md`). A report missing a survivor list, a survivor's reason, enforcement or `reason unknown` label, or a lost literal goes back with those lines named. A file with absolutes whose count did not drop goes back once with its survivors named; the count stands only when each survivor has a fate (a to d in 📖 § Deep Pass 3 brief) or a `reason unknown` label, and the labelled go to the user. A manager brief carries this step too. Then a fresh reviewer compares the pass-0 snapshot with the final files, looking for a rule on an act that can't be undone (commit, push, post, send, delete, create in a live system) that now sits only behind a pointer, and each one goes back inline at its step. A change of voice alone (a command turned into its outcome and reason, meaning and trigger intact) stays; only lost force on an irreversible act, a dropped trigger, a changed hedge or figure, or an unsourced added claim is restored. The reviewer reads a split-created file against its source too. This is separate from step 6a's restore, and the between-pass reviewer misses it because a moved rule reads as kept (📖 § Irreversible-act survival).

   After Pass 3, read the body against the frontmatter `description`, which no pass may edit (📖 § Target-set incidents).

8b. **Where the refresh split a file or moved rules between files, walk real reader tasks through the final set before step 9, enough to touch each moved rule**, drawn from symptoms, extensions and recorded incidents, not from the new headings. A fresh agent gets only a task in a reader's words and the file that loads first, and opens a pointer only when its wording names that task's moment. Fix each dead end, walk it again, and list each task's outcome in the report (📖 `../_shared/references/verifying-a-relocation.md#reader-task-walk`).

9. **Re-measure before reporting, after the last write.** Hold each file to its condense skill's limit, measured that skill's way: the command for each file type is in 📖 § Measurement by file type, not estimated. A file that can still shrink without losing facts gets its pass, snapshot and reviewers included. One over for a reason no pass may remove (a verbatim or record file, open backlog, the frontmatter `description`) is left uncut and reported with that reason. A write after the measurement restarts it, and one moving text between files walks step 8b again.

   On a target that makes claims about a codebase (agent memory, task docs), no pass checks whether a surviving claim is still true. Read each relocated open-state claim against the code yourself before reporting (📖 § Incidents behind the restore and sweep rules).

9b. **`git fetch` before committing or reporting.** Where upstream changed a target or added a record about one, keep every line of theirs and re-read your "open" and "blocked" claims against it: 📖 § A push that lands mid-refresh.

10. **Report pass-by-pass**, not net diff: readers need to know what each pass moved. A credential target's snapshots and check file stay until `/done`'s reviewers return, not until this report (📖 § A target that holds credentials).

## Key Principles

Each sits at its step: 1, 4 to 5, 8 and 9, and file organization at 6b.
