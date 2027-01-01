# Before Pass 1: scope, shape and joining

## Router near its floor {#router-floor}

An always-loaded `CLAUDE.md` that is already a pointer router has little left to condense: its lines are rules, Tell lines and pointers, and a pointer costs 40 to 80 bytes, so moving a short quote saves almost nothing. So byte-count its movable mass (incident stories, quotes, one-moment detail) before anything else. When it is small, say in the scope line that the file is near its floor, and offer the real lever, loading scope (step 6b): which sections load where (a section one set of repos uses, loaded in every repo). That is a structural choice for the user, not a pass. 08/12/2026: a 36.8 KB global CLAUDE.md with 14 protected facts condensed by 485 bytes, and moving every dated quote saved 57 net.

## Decision files that are mostly records {#record-heavy-decisions}

A `decisions/` file under ~40 KB that is mostly decision blocks, verbatim quotes or a meeting record reads dense by bytes per line, yet `condense` only tightens decision sentences and keeps quotes and records whole, so run Pass 1 and 3 only and say so in the scope line. Measured 17/11/2026: condense moved under 2% across 30 such files.

## Measuring table padding {#table-padding}

The padding in a padded table is spaces set by the widest cell, and no rewording shrinks it. `sed -n '<table lines>p' f | wc -c` against the same output piped through `tr -s ' -'` shows it: the difference is padding. Pass 1 then turns the table into bullets, and density wants measuring again (19/11/2026: 11 KB of a 44.5 KB file).

## Splitting before Pass 1 {#split-before-pass-1}

A split is visible from the first read, in the readers each section serves. Where it suits the file, split inside this refresh by `condense`'s split rule. A joined file is the exception: its split waits until after Pass 1 (§ Joining files). A 46 KB companion ran three passes down to 41 KB (14/11/2026); the split was knowable from the start, and condense alone could not bring it under the trigger. For a gitignored file, an ignore line naming only the source leaves `.claude-companions/local/` publishable (13/12/2026), credentials or not.

## Naming the target set {#target-set}

- A bare refresh at session end is usually that session's own cleanup: on 15/11/2026 the working-directory reading alone refreshed one CLAUDE.md while a task doc flagged an hour earlier waited. The parent-tree reading is the one that got reverted.
- A silent exclusion reads as a missed file. On 15/11/2026 a bare refresh took two task docs and skipped the skills the session had rewritten; the user asked why, then widened it to "all the design skills".
- Companions are CLAUDE.md in their own right. On 20/11/2026 a six-file CLAUDE set left 15 companions out until the user asked "Is the all claude.md includes all companions too or not ?", then answered "all companions treated as claude.md too".
- Task-doc siblings grow unattended and hold the real work while passing sessions keep the index tidy: a refresh that only touched `current.md` was reported "not done" despite measurable improvement.
- Source captures: on 16/11/2026 a task doc's twelve capture siblings were dropped and its condense skipped ("it would reword the captures"), though condense already handles captures.
- Vendored skills: on 28/11/2026 `taste` and `emil-design-eng` were left out as "vendored"; the user answered "outside sources not necessarily written well also right ? It should be fine as long we can somehow reconcile when want to update". Both were then refreshed, with a pristine `upstream/SKILL.upstream.md` kept beside each.

## A vendored skill {#vendored-skill}

A vendored skill is in scope like any other file. A later release can only merge three-way against upstream's file as it came, so where `upstream/SKILL.upstream.md` is missing, save it untouched from the pinned upstream commit before Pass 1. Overwriting an existing copy loses that base, so it stays. Each move goes into the skill's `SOURCE.md` (📖 its § Updating) for the same merge. Scripts that cite a vendored file by step or rule number break if it renumbers, so that numbering stays.

## A task-doc set {#task-doc-set}

- Sequential passes across siblings are safe, since each dispatch re-reads its own file.
- The set's total is not a condense budget: `condense`'s thresholds apply to the index's line count and each decisions file's ~40 KB. Source captures are exempt from condensing for size; a verbatim copy, or one a script or version diff reads at its path, is exempt from splitting too and gets a generated outline, which no pass edits (regenerate it). A ≤300-line index can sit beside a 408-line, 14-ADR set, so the Pass 2 prompt names the threshold (≤300 lines, bytes grown from new ADRs) as a number to check, and the split can then fire inside the dispatch.
- A doc the project's `.claude/syafiqkit.json` `taskDocs` names is one file in its own shape, refreshed in place, measured with `wc -lc` instead of `doc_contract.py` (📖 `../../_shared/references/task-doc-setting.md`).
- A pass that adds, renames or removes a task folder puts the domain index (`tasks/<domain>/CLAUDE.md`) in the set for its row; a domain of three or more folders with no index gets one built before Pass 1 by `task-summary`'s recipe (`../../task-summary/references/templates.md` § Building a missing index).

## Agent memory notes {#agent-memory}

Syafiq, 27/12/2026, during a refresh of agent files: "can we first combine the memory then only refresh", then "Yes, always" for every project. The done state is each agent file holding what its notes still teach, the passes run on the combined file, and the folded notes gone. Fold before choosing which passes to run, since the folded text changes what the file measures.

- **Which files may move.** A note or `MEMORY.md` moves only when git tracks it (`git ls-files`) and `git status --porcelain -- <file>` prints nothing, and the agent file it folds into is tracked too: otherwise teammates lose what was shared. An untracked, modified or gitignored one stays as it is, unfolded and named in the report, since its deletion cannot be undone and folding it into a tracked agent file can publish it. Outside git, all of them stay.
- **Delete last.** Remove folded notes with plain `rm` once step 9's checks pass, so a stopped run leaves them in place, and commit them together with the agent file. `git rm` stages the deletion at once, so a peer's plain commit could take it without the folded text.
- **Check each claim against the code before folding.** A note is a guess from a past session, and folding it makes it an instruction. In one run several folded claims were no longer true (27/12/2026).
- **Write it as the agent's instruction, commands with their safe flags**, since a folded line that drops one can act for real.
- **Drop** dated history, notes about retired agents and people's identifiers, and name what was dropped in the report.
- **Close the index.** Where `MEMORY.md` may move, fold its inline facts, remove the rows of folded notes and delete it once empty. One that may not stays untouched. Grep the repo for each removed filename.
- **Keep** each agent's `memory: project` and its read-back line, since new notes land there again. A table that `self-organize-agent-memory` moved into memory folds back too: say so in the report, since it can be moved out again afterwards.
- **Snapshot twice.** The pass-0 copy includes the notes that may move and no others (a reviewer would restore a left-behind note as a lost rule), so the reviewer can check each trap landed, and a second copy taken after folding is Pass 1's baseline, so a pass that drops folded text shows.

## When the way of working itself is changing (step 1) {#content-first}

A refresh improves how a file says what it already says, so a file whose rules are about to change comes out polished and wrong, and drafting from the old rules steers what the new ones become. Settle the content first: research it from sources that have not read the present files, put the agreed way of working on one page the owner corrects, then refresh from that page, with it winning wherever the old text differs. Every pass, restore and reviewer prompt names the page, since each compares with the old files and would otherwise put back a rule the owner dropped on purpose (28/12/2026, an operations skill: the owner stopped a running refresh with "refresh the instructions later i don't want it cloud the jusgement").

## Joining files (step 2a) {#join}

Syafiq, 25/12/2026: "combine all the files into one file, then work refresh instructions from there following the skill; if it turns up to be 3 files only then let it be as long as it's improved". A first reading gave a map with the files still separate; a second joined them but left the sections stacked, and he said it "wouldnt look like we just combine them".

- **What to join.** Join the targets that serve one job, for example a skill, its references and the docs it works from. `../scripts/join_units.py join` stops when only part of a skill is named, since a large skill twice went out in groups and the owner had to ask (27/12 and 28/12/2026). A set named whole is one job (26/12/2026, after files refreshed one by one grew: "combine all to one file first ... only then start w pass 1"). The files SKILL.md step 2a leaves out would carry their content where it must not go. Snapshot the joined file too, since it is the `check_after.py` baseline.
- **Name.** Take the row of the type table for the file it will be (`<skill>/SKILL.md`, `current.md`): a name like `combined.md` reads as glued together and picks the wrong row (26/12/2026: "the file name already wrong").
- **Too large for one agent** (a `haiku` agent given 268 KB made five small edits and reported the rest unprocessed, 01/01/2027). The join still happens, and what gets divided is the joined file, by the new document's sections and never back into the old files (01/01/2027, the owner: "i thought the skill will combine everything first then do full refresh"). One agent reads the whole join and writes the outline: each new section with the source line ranges it takes, every range placed once. One agent per section then builds its own copy file from those ranges, sees the repeats the old files hid, and the caller concatenates them in outline order before checking the result as one file. Passes 2 and 3 run on the same section copies.
- **Pass 1 writes it as one document**, and is done when it no longer reads as files combined: an outline ordered by the reader's job, one section and one opening per topic, no heading or sentence that only makes sense as a former file. Leave any split until after it, with no split before Pass 1. What a split must keep apart stays apart (a file every project loads takes no one project's detail; a skill keeps its entry file).
- **Measure.** 26/12/2026: on a 150 KB join, Haiku's restructure removed the source markers and left the former files stacked, and its condense only moved text into 14 files. Token and link gates pass both, so a condense is finished when the set's total bytes are below the joined file's and files read at the same moment are one file; short of that, re-dispatch the pass on `sonnet`.
- **Splitting back.** In the joined file every pointer is a bare `#anchor`, so do the split with a throwaway script that maps each anchor to its new file and rewrites the pointers from that map, then repoint what outside files cite. An entry file's index is done when each section a reader needs is reached from it: a row naming only a file's opening section hides the later ones (01/01/2027: a run's closing checks became unreachable, and only the product reviewer saw it).
- **Live files.** 26/12/2026: "work in place by default, the original only temporary to somewhere to compare result". Each file ends at its real path, links to moved paths and anchors are repointed there, and where many old records cite a replaced file a short redirect stays at its path. A split turns a same-file `(#x)` or `[y](#x)` into a dead pointer once its heading lands elsewhere, so give each the path and run `doc_contract.py --companions` (26/12/2026: eight such pointers in a router passed a clean check). A joined source file is emptied into the joined one (or left as its redirect) at the join, since in place there is no install step to hold a bad pass back.
- **A peer using the files.** A half-joined set would reach that session as its instructions, so work in a copy laid out with the real repo paths. A `cp` back erases whatever the peer wrote meanwhile, so carry their changes into the copy first, then copy the finished files over yourself. With the join script the copy is `<workdir>`: write each finished file under `out/` at its path relative to the folder `join` printed, run `join_units.py check <workdir>`, read the destinations it lists, then copy them over, emptying (or leaving a redirect in) each source it lists with no output, or its rules exist twice. `CHANGED SINCE JOIN` there means a peer wrote to that source, and still shows once you have carried their change in. An in-place join has no such step, since its sources are already emptied; `check_after.py` compares it with your snapshot of `joined.md`, taken before the move.
