# Process Details — Refresh Instructions

## Task doc sets

A task doc's unit is `current.md` **plus its `decisions/*.md` siblings**, one document split across files: a tidy index can hide siblings that have grown unattended.

`ls -lc current.md decisions/*.md` shows density per file. The index gets refreshed by passing sessions and stays tidy; siblings grow unattended and hold the real work (a refresh that only touched `current.md` reported "not done" despite measurable improvement). Sequential passes across siblings are safe, since each dispatch re-reads its own file. Run per file (siblings in parallel), or name the scoped file and why.

The set's total is not a condense budget: `condense-task-doc`'s thresholds apply to the index's line count and each decisions file's ~40 KB. Source captures are exempt from condensing for size; a verbatim copy, or one a script or version diff reads at its path, is exempt from splitting too and gets a generated outline, which no pass edits (regenerate it). A ≤300-line index can sit beside a 408-line, 14-ADR set, so name the threshold (≤300 lines, bytes grown from new ADRs) in the Pass 2 prompt as a number to check, and let the split fire inside the dispatch.

**taskDocs setting.** A doc the project's `.claude/syafiqkit.json` `taskDocs` names is one file in its own shape, refreshed in place, measured with `wc -lc` instead of `doc_contract.py` (📖 `../../_shared/references/task-doc-setting.md`).

## Target-set incidents {#target-set-incidents}

- **Vendored skills** (28/11/2026): `taste` and `emil-design-eng` were left out as "vendored"; the user answered: "outside sources not necessarily written well also right ? It should be fine as long we can somehow reconcile when want to update". Both were then refreshed, with a pristine `upstream/SKILL.upstream.md` kept beside each.
- **CLAUDE.md unit** (20/11/2026): a six-file CLAUDE set left 15 companions out until the user asked "Is the all claude.md includes all companions too or not ?", then answered "all companions treated as claude.md too"; the companions are CLAUDE.md in their own right.
- **Source captures** (16/11/2026): a task doc's twelve capture siblings were dropped and its condense skipped ("it would reword the captures"); condense already handles captures.
- **Provenance churn** (12/11/2026): on a 35-file set, Pass 3 restored provenance notes in most scaffold files that Pass 2 had cut, because the condense prompt never said provenance was evidence.
- **Body against description** (2026-10-27): an unhobble pass made `condense-task-doc`'s body require asking before a split its description calls automatic; no byte, pointer or anchor check saw it.
- **Pre-condense snapshot** (17/11/2026): split files copied into the pre-condense folder overwrote the one baseline Pass 3 needed.
- **Shared snapshot folder** (28/11/2026): two refreshes on one day shared `/tmp/refresh-<date>/`, and an agent read the other session's files as its baseline. Name the folder for the session.
- **Skill unit** (15/11/2026): a bare refresh took two task docs and skipped the skills the session had rewritten; the user asked why, then widened it to "all the design skills". A silent exclusion reads as a missed file.
- **Bare refresh read as the working directory** (15/11/2026): the working-directory reading alone refreshed one CLAUDE.md while a task doc flagged an hour earlier waited. A bare refresh at session end is usually that session's own cleanup; with nothing touched and no CLAUDE.md in the working directory, ask rather than climb to a parent (the parent-tree reading is the one that got reverted).

Silent narrowing: a scope left unstated lets rewording pass for structural work, since bytes fall while the line count hides that nothing moved.

## Splitting before Pass 1 {#split-before-pass-1}

Judge a split from the first read, by the readers each section serves. A 46 KB companion ran three passes down to 41 KB (14/11/2026); the split was knowable from the start, and condense alone could not bring it under the trigger.

Splitting a gitignored file (a `CLAUDE.local.md`) into new files: run `git check-ignore` on the destination path before the pass writes there, and add the folder to `.gitignore` when it prints nothing. An ignore line naming only the source file leaves `.claude-companions/local/` publishable (13/12/2026), credentials or not.

## File-type specifics: When Pass 1 has no owning skill

A README, runbook or design doc has no template of its own, so whichever skill restructures it works to the document's own contract (what a reader opens it to answer), and the prompt says so: `task-summary` keeps its shape and takes only the fact and status rules.

A README reshaped into a task doc is a worse file than the one you started with, and the pass reports success either way. Where the target resembles a PRD or architecture doc, 📖 `../../setup-project-docs/references/standard-shapes.md` is the shape authority (arc42, C4, PR/FAQ, Shape Up); otherwise, the ordering question is the one Pass 3 asks anyway: does each rule sit where the reader is when it applies.

On a task-doc set, each file's shape is settled before its Pass 1 prompt: index or theme file, and a theme file that is really a feature. Hand a `decisions/*.md` agent the conform-to-template brief alone and it applies the `current.md` Full Template, the only template it finds, moving sections into an order the theme file never needed. Name the target shape in the prompt (`templates.md#theme-file` or the Full Template) and say the template's order is the order it should have. A theme file already carrying Overview, Files, Bugs Fixed, or Next Steps gets no Pass 1; report it as a candidate to graduate into its own feature folder and let the user decide. Name the target shape in Pass 2 and Pass 3 prompts too, or `unhobble-instructions` reads restructuring as licence to rename and drop sections.

## Skill unit: upstream copies {#skill-unit-upstream}

Before Pass 1, a skill with no `upstream/SKILL.upstream.md` gets one: upstream's file untouched, taken from the pinned upstream commit. An existing copy is never overwritten. Each move is recorded in the skill's `SOURCE.md` (📖 its § Updating), so a later upstream release merges three-way.

## Vendored skill numbering {#vendored-numbering}

A vendored file whose scripts cite it by step or rule number keeps that numbering. A vendored skill is in scope like any other file in the set.

## Router near its floor {#router-floor}

An always-loaded `CLAUDE.md` that is already a pointer router has little left to condense: its lines are rules, Tell lines and pointers, and a pointer costs 40 to 80 bytes, so moving a short quote saves almost nothing. 08/12/2026: a 36.8 KB global CLAUDE.md, protected list of 14 named facts, condensed by 485 bytes; a second round moving every dated quote saved 57 net, since each quote was barely longer than its new pointer. When the movable mass is small, say so in the scope line and offer the real lever: which sections load where (a section one set of repos uses, loaded in every repo). That is a structural choice for the user, not a pass.

## Decision files that are mostly records {#record-heavy-decisions}

A `decisions/` file under ~40 KB that is mostly decision blocks, verbatim quotes or a meeting record reads dense by bytes per line, yet `condense-task-doc` keeps those whole. Measured 17/11/2026: condense moved under 2% across 30 such files, so run Pass 1 and 3 only and say so in the scope line.

## Why condense-task-doc takes the last row {#condense-task-doc-rows}

`condense-task-doc` on the last row of the target table is deliberate: its keep-test is facts-based, not file-type-based (would losing this make a future session act incorrectly?). It covers spec siblings and docs without templated headings (📖 `../../condense-task-doc/`).

## Measuring table padding {#table-padding}

Measure a padded table before judging its density: the padding is spaces set by the widest cell, and no rewording shrinks it. Measure with `sed -n '<table lines>p' f | wc -c` against the same output piped through `tr -s ' -'`; the difference is padding. Pass 1 then turns the table into bullets and density is checked again (19/11/2026: 11 KB of a 44.5 KB file).

## A target that holds credentials {#credential-targets}

A machine-local companion or `CLAUDE.local.md` often carries passwords, API keys and test logins inline. Every pass reads it whole, and any line you print to check a pass (a `git diff`, a `grep`, a section dump) puts a secret into the transcript. So:

- **Each pass's prompt** says: keep every secret byte-identical and edit around it, never quote one in the report or in tool output, read with the Read tool and never grep for one.
- `../scripts/seccheck.py` does the checking: `save` before Pass 1, `mask` for a copy to read, and `check` after each pass across the file and every gitignored destination it moved text into, listing each tracked file the pass touched after `--tracked`, so a secret that reached a published file fails. A candidate already in a tracked file's committed copy (a backticked CLI flag, a common phrase) is counted, not flagged, so only a new appearance fails (before 21/11/2026 those generic matches swamped the report). Its saved `.json` holds the raw secrets: keep it in a `chmod 700` folder outside every git repo and delete it with the other snapshots (08/12/2026: a baseline saved under `~/.claude/tmp/` sat untracked but not ignored in the `~/.claude` repo, one `git add -A` from published; caught by `git check-ignore`).
- A reorganization never carries a credential out of a gitignored folder. A split or move of a credential file lands in the same gitignored folder (`.claude-companions/local/`), and a moved paragraph is checked for secrets before it goes anywhere tracked.
- Read for meaning from a masked copy. The script masks tokens mixing letter classes and digits, whatever follows `password`/`key`/`secret`/`token`, and every backticked table cell (a login table's password column carries no keyword, and an all-letter passphrase or all-digit PIN mixes no classes). Read that copy, not the target. The over-match (quoted phrases, camel-case names) costs nothing, since it only hides words from you.
- The mask is not proof a copy is safe. A login written in prose, with no keyword or table around it, can pass it, and an agent can quote a password into its report though told not to (04/12/2026: both, in one 15-file set). Each pass and reviewer prompt says to quote no login or password even when the masked copy shows one, and the final report names any that reached agent output.
- Secret survival is checked by token set, not by reading. Every token the mask hid is a candidate. After each pass, print only how many are missing and their line numbers, then inspect each miss with its value hidden (first three characters, length and the words before it; under 12 characters, the words before it only, since a prefix of a short secret is most of it). Measured 17/11/2026: of 150 candidates, 14 went missing after the condense pass, and all 14 were mask false positives (quoted phrases), which the hidden-value view showed without printing a secret. A `missing` or `LEAKED` line names the rule that picked the token (after a credential keyword, credential table cell, letters+digits token, backticked cell), how many source lines hold it and how many tracked files it newly reached. A file a pass creates has no committed copy, so the committed-copy exemption can't clear it: one word "leaking" into every new file, picked as a backticked cell, is a generic match, while a token picked after a credential keyword is a real leak however many files it reached (30/11/2026: a split into 8 new companions flagged one word 8 times).
- The masked reference is evidence until the last writer is done. `/done`'s simplifier and reviewer write after Pass 3, so keep the masked copy and the check script until they return. Then delete every snapshot holding secrets, including any backup an agent made on its own (📖 `../../haiku/references/verifying.md` § Surplus writes). Deleting them at the end of Pass 3 left the post-simplifier state unchecked (17/11/2026), and again on 23/11/2026, when `/done` had to re-save a baseline from the current files; the reminder sits at SKILL.md's Report step.

## Why load Skill(haiku) three times, not once

The skill body loads once per invocation and never re-attaches, so by the third prompt the rule is recalled rather than read, and recall drops the clause that applied.

Measured 2026-09-14: a Pass 2 prompt said "a row-existence and density pass, not demolition" and zero of 57 rows were deleted; Pass 3 said "do not condense". Both used `haiku` from memory. A repeat may answer "already loaded" (2026-10-07), so open `../../haiku/SKILL.md` at `## Writing the prompt` instead.

## Protecting facts when building the list

A protection list separates facts (teachable only by this file) from constraints (derivable from context); the split changes how it is handed to the agent.

Softened rules: a hard rule beside a softer exception reads to an unhobble pass as a contradiction, and the pass softens the rule. Two incidents: on 2026-10-10 "Use `Edit` for all file changes" became "Prefer `Edit`" in a global `CLAUDE.md`; on 17/11/2026 a pass added "(a question with no real choice behind it is not one)" inside the decision-first sentence `judgement` quotes. The repair is to write an exception the file already states into the rule's own sentence, not an invented one.

A fact that only the file teaches, such as "MySQL in Docker uses `DB_HOST=127.0.0.1`, not `localhost`", survives the pass by name with its cost attached: "remove this and future sessions fail on TCP vs socket."

A rule added after a past mistake can still be a constraint when its stated reason lets a reader derive it; a safety-critical one is not (`unhobble-instructions` § Routing). Protect it by that narrative ("the 2026-09-03 auto-generated file re-edit incident").

Cross-file contracts alone earn blanket protection: `{#anchor}`s and `📖` pointers are named by other files, disappear silently if lost, and are machine-checkable, so a loss has a checkable cost. Everything else goes named, since a form-based class ("keep all `⚠️` lines", "keep every `**Tell:**`", "preserve all `⚠️` callouts") protects form, cannot be tested, and `unhobble-instructions` judges whether each rule earns its shape. A named instance with its cost ("the 2026-09-06 chunk-load incident, the only evidence this rule exists") can be tested; for a class, say what it is FOR and let the agent judge members. Measured 2026-09-11: a pass protected `⚠️` callouts and removed the house-style rule for any CLAUDE.md the skill touches, calling it redundant with the file's opening (it was not: that opening is summary prose and a mode table).

## Protected-list incidents {#protected-list-incidents}

- **Locked stories (14/11/2026):** about 20 locked stories held a pass at 41 KB. Only a sentence that nothing else records and no rule line restates is locked in place.
- **A null column read as a fact (23/12/2026):** a brief said a change's two metrics "have no minimum" because the database column was empty; the project's rule gives counts none, so only one was missing. Two passes copied it into the docs. A value read from a record goes on the list with the rule that says what it means.
- **Facts not checked:** a fact listed as "keep as is" without a check was a false write-guard claim that survived three passes, so the list holds facts checked this session.

## Split briefs for over-limit files {#split-brief}

A brief that allows one sibling or in-file cuts only gets back "a split needs your approval" at the limit (28/11/2026: four of five over-limit files did). The brief names the split up front, as many siblings by reader as it takes.

## Prompt-time incidents {#prompt-incidents}

- **Tells and reasons (09/12/2026):** one condense agent dropped 9 of 13 Tells on a default-keep brief, and Pass 3 agents added reasons that changed an action or cited nothing.
- **Line numbers in the doc (16/12/2026):** told to quote file and line for each added reason, three of six unhobble agents wrote "`current.md` line 79" into the doc text; the caller swapped each for a heading. A Pass 1 agent listed a sibling-bound "Money facts" block for the caller and deleted the only copy too.
- **Uncommitted diff (04/11/2026):** a `condense-claude-md` agent stopped on Pass 1's restructure and wrote nothing, because the target's uncommitted diff looked like a peer's. Every condense prompt from Pass 2 on says the diff is the earlier pass's own output, so an agent does not mistake it for a peer's and stop.

## Count gates {#count-gate-incidents}

06/11/2026: a condense folded 20 laws into five paragraphs, dropped about ten, and reported the section intact. Bullets folded into a paragraph lose items while the report says nothing moved, so count the destinations too.

A section protected by name has no count to fail, and the count gate and named list check only what you thought to name, which is why the step 6 reviewer reads the whole section.

20/12/2026, the other side: eleven Pass 3 briefs carried the same gates on bullets, Tells and pointers, and the agents left the files rule-heavy ("the gate has to move"). A gate on rule-form forbids the merging Pass 3 exists to do, so Pass 3 is gated on facts (anchors, pointer targets, named incidents) and the report counts absolutes before and after, with a fate for each survivor.

## Budget figures {#budget-figures}

A byte target derived from the 5,000-token re-attach limit let a skill pass `done` at 5,026 tokens (2026-10-27). Count with a tokenizer after the last pass, not bytes. A figure in the prompt becomes the floor: on 29/11/2026 two skills told "under 5,000" ended at 4,969 and 4,909 tokens, and with no figure they went to 4,597 and 4,230.

## A manager per unit {#manager-per-unit}

A set of a dozen or more units (22/11/2026: 20 docs) is too much for one context to verify pass by pass, so each unit gets one manager agent (`sonnet`, named in the call) that loads this skill and dispatches its own `haiku` passes. The caller keeps one shared brief file on disk and a queue file, so each dispatch prompt is a few lines naming the unit, the brief and the banned git verbs (in the prompt's own text, since a verb list left only in the brief is skipped), and a wave resumes after a slot frees. Cap the managers so managers plus their pass agents stay under the harness's 20, and tell each manager how many pass agents it may run at once.

A manager reads its own judgement as an exit: in that run, 3 of the first 6 hand-edited an over-budget file, called it "already tight" or "risk higher than gain", skipped the passes and the fresh reviewer, and reported done. The brief carries, in so many words:

- a file over budget goes through the passes however tight it looks, and a hand edit does not replace a pass;
- a file under budget still gets a deep Pass 3 agent, so a unit reported with no pass run, or with Pass 3 only swapping commands for "since X" clauses, has failed and is re-dispatched (22/12/2026: three of sixteen managers skipped every pass as "already tight"; round one's other Pass 3 runs only added reasons and files grew);
- if the `Agent` tool is unavailable, say so in the first line and stop, rather than doing the passes by hand;
- while pass agents run, the manager ends its turn and lets their completion notices resume it, since a timer of its own outlives the report and re-notifies the caller with nothing new (22/12/2026: five times after one manager's final report);
- the between-pass reviewer, step 8's final reviewer and, where the unit was split or rules moved between files, step 8b's reader-task walker are fresh agents, not the manager's own read or greps, and the report names each one's dispatch with its finding count; a report missing any of them is incomplete, and the caller runs the missing one before committing that unit (28/11/2026: four managers replaced both reviewers with their own greps; the losses they missed included a deleted "check each sentence against BRS" to-do and a softened "Never");
- both budgets the reader's dashboard checks (for a task doc: about 300 lines for `current.md` and about 40 KB per `decisions/` file), since a unit cut under one can still end over the other (two units ended at 317 and 301 lines);
- the Edit-only rule and the banned git verbs. One manager still rewrote with `head`/`sed`, so for any shell-touched file, check that every removed line is in its destination before accepting it.

Those bullets go into the brief word for word, since a brief written from the step 4 summary alone omits the fresh-reviewer and no-hand-pass rules.

The cross-file citation sweep and every commit stay with the caller. A manager's reader-task walk covers its own unit only, so after the wave the caller runs one more walk from the root `CLAUDE.md` over every unit that moved rules into or out of a shared file, and fixes any dead end that lands in another unit's files.

## Waves under the agent cap {#waves}

The harness runs at most 20 subagents at once and does not retry a rejected dispatch, so a larger set goes out in waves from a queue kept on disk.

## Status lines in restructure prompts {#status-line-incidents}

- **04/11/2026:** a Pass 1 agent called a feature live on production "switched off", because a restructure rewrites status lines too.
- **28/11/2026:** per-row "Now (28/11)" cells took a 28 KB audit to 42 KB. Put re-check results in one grouped status section dated today.

## Destination reads {#destination-reads}

22/11/2026: a `uiux` restructure appended 8 paragraphs to an existing file, 6 of them restating sections already there. Read the destination first; where it already states the rule, delete from the source and point at it.

## Pass 1 that turned rows into decision blocks {#decision-block-pass-1}

Where Pass 1 turned rows into decision blocks, grep the added `**Rejected**` and `**Problem**` lines and find each one in the snapshot. A template-conform pass fills those fields from what a decision usually has, so a field with no source line is invented.

## Verification and patching cycles

Verification re-measures boundaries rather than counting survivors: an identifier survives while the claim around it flipped. A pass claiming changes but not whether anything became principle or left the hot path has only reworded.

**Verifying a pass and patching it are separate acts.** A patch made between verify and dispatch feels verified, but the next agent may have opened the target before it landed and silently revert it while reporting honestly against its own baseline.

So the evidence travels in the next prompt, not in your memory: after any patch, it states the post-patch state for the agent to check before editing: counts for a condense prompt (`"this file has 18 gotcha lines and 8 Related paths; if you see fewer, stop and report rather than proceeding"`), and for Pass 3 the named facts, anchors and pointer targets rather than a line or rule count (§ Count gates).

One protected-fact list, built from a read of the target before Pass 1, serves all three prompts; a fact that survives Pass 1 reworded keeps its protection in Pass 2's.

A condense running on an unverified restructure compounds what restructure dropped, so each pass is verified before the next.

### Incidents behind the restore and sweep rules {#restore-sweep-incidents}

**Codebase claims.** The condense prompt re-checks each open-state claim against the code, not only those being cut. Every parallel agent gets the verified current-state facts, and each new "absent / does not exist / design-only" correction is grepped before the next pass builds on it.

- **Restore without a destination check (04/11/2026):** a frontend `CLAUDE.md` went 38.7 to 41.7 KB when Pass 3 restored relocated text as lost, duplicating its companions.
- **Condense trims inside decision records (2026-10-10):** on two decisions files, Pass 3 restored 12 and 4 passages condense had cut.
- **Restore on a wrong "not there" (23/11/2026):** a Pass 3 agent restored an effort-level bullet into a global `CLAUDE.md` because "the companion did not hold it"; it did, word for word. A grep at the destination shows the hit.
- **Citation sweep (2026-10-15):** an index pass folded Quick Start steps 1 to 7 into 1 to 4, reported its one in-file reference as handled, and left a sibling decisions file citing "step 1.3".
- **An agent's "corrected" citation (23/11/2026):** a condense on a credential companion changed a symptom-router row to a heading that exists only in a sibling file and reported it as a fix; `/done`'s reviewer caught it.
- **Closed destinations (11/11/2026):** a CLAUDE.md condense ran beside its two companions' condenses, listing moved text for the caller to place, and nothing was lost.
- **Empty grep recorded as fact (2026-10-10):** one of five condense agents, given no verified facts, wrote "`party_capacity` is design-only" into a doc whose table and consumers both exist. A search that skipped `vendor/` or used a singular name for a plural table reads as absent.

Words that outlive their fact: "unfixed" or "still missing" survive every pass, since no pass checks a surviving claim against the code; read each relocated open-state claim against the code before reporting.

## Losses past every count {#extract-loss-incidents}

- **23/12/2026:** a condense kept every date, number and code span and reversed a claim: sessions that "missed the venv" and used another Whisper binary by mistake became that binary "is the one used". The agent reported nothing lost. Bullets that name a wrong tool or a failed attempt are the ones to read against the snapshot.
- **18/11/2026:** six unnamed rules vanished past every count.
- **20/11/2026:** about 50 facts were lost between a condense and its reviewer, found only by comparing the pre-condense snapshot section by section.
- **08/12/2026:** both `/done` reviewers found four rules moved behind a pointer, each with the sentence telling the reader they have the problem gone with the detail, that the refresh's own reviewers had passed.

## When to pause between passes — the real case

A failed verification is the one legitimate pause; a clean one is a reason to continue, not to ask "should I continue?". Checkpoints where a reader might choose differently after seeing counts or Pass 1's output are re-litigation (the numbers confirm the decision; they do not reopen it), since the user chose the passes at invocation: a clean result is the moment that choice looks most solid, and asking then hands back a decision already made. Saying "verification failed, I'm patching" is different from asking "should I continue with the next pass?". Extraction follows the same rule: a condense pass may move content to named destinations by default. A per-run prompt names the destinations and the anchors and pointers it will check afterwards rather than banning moves: moving incidents out is `condense-claude-md`'s main lever, and a ban leaves it a floor it reports truthfully.

## Reorganization checks (step 6b) {#reorganization-checks}

A move can make a rule unreachable as easily as it saves bytes, and no prose test catches that, so each move passes these checks before it lands:

1. A rule moves into a folder's `CLAUDE.md` only if every task that applies it touches that folder. One that also fires from the repo root (a push, a test run, a question answered without opening a file) stays where it loads, or leaves a pointer there.
2. A rule leaving an always-loaded file leaves a 📖 pointer that names the moment it applies ("before running or checking anything in the app, or answering where to log in"), so reachability can be grepped and a session asking the question in its own words still finds it.
3. **A `.claude/rules/` file with `paths:` loads in full every session**, so it is not a lever for moving a rule (📖 `../../update-claude-docs/references/structure.md`).

Report each move with its loading effect ("root drops 2 KB; loads when work touches `resources/js`"), which also makes a no-op reorganization visibly empty.

## Irreversible-act survival {#irreversible-act-survival}

Step 8's reviewer is a fresh agent because a moved rule reads as kept to any reviewer who sees only the pointer. 28/11/2026: after twelve refreshes, the rule keeping customer data out of `ship`'s release captures, and the live-provider hold, survived only in references, and the between-pass reviewer had passed them.

A reviewer or fixer pass over a unhobble rewrite needs its policy in the brief (22/12/2026, the references pass: six reviewers told to flag "meaning lost" also listed every conversion that kept its meaning, such as "never an exclamation mark" turned into a positive form, and applying their list as given would have reverted the pass). Name four defects to fix and say the conversion itself stays: a lost condition or named item ("only", "nothing else", a list entry), a weakened hard stop, a reason the file never gave, and a sentence unreadable as an instruction. Diff only the fixers' edits for the last review, because a reviewer who sees restored original wording as new text reports it as an invented fact (a second reviewer on 22/12/2026 did, for 16 of 25 findings).

## Pass 3 undoing the condense {#pass3-restore}

On 19/12/2026 a Pass 3 brief that said "restore any rejected alternative, quoted wording, measured figure or stated reason whose loss changes what a reader would conclude" made haiku agents put back receipt numbers, closed-item times, backup file names and a dead "see the next item" pointer: two dated-record files grew 963 B and 1.5 KB and went back to the pre-Pass-3 snapshot by hand. So the brief names the facts to check (built from the reviewer's Pass 2 loss list) and says dated evidence of a closed item stays cut; after Pass 3, diff each file against the pre-Pass-3 snapshot: growth on a file whose unhobble found nothing to convert is reverted.

## Checking a CLAUDE.local.md {#local-md-check}

`doc_contract.py --companions` flags a shared companion's citations of root anchors when run on a `CLAUDE.local.md`, so step 9 resolves that file's pointers by `ls` and its anchors by grep instead of the script.

## Measurement by file type {#measurement-by-type}

Step 9's commands, by the condense skill that owns each file. Run them after the last write, for the file type the target is. A later write (a release or follow-up fix) gets the same measure on the files it touched, since a longer path can push a `SKILL.md` over.

- A `CLAUDE.md`: lines and bytes, plus `doc_contract.py --companions <that CLAUDE.md>` at 0 errors where it has companions (pointers, anchors, orphans; a `CLAUDE.local.md` is checked by hand, see § Checking a CLAUDE.local.md), with no heading-anchor warning in a file the passes wrote.
- A task doc index: lines without Next Steps (over only by open Next Steps passes, reported with the backlog size, since `/task-docs` still flags the whole file) plus `python3 -I ${CLAUDE_SKILL_DIR}/../task-summary/scripts/doc_contract.py tasks/<domain>` at 0 errors (Quick Start size, both anchors, `not here:` targets, index rows), since readers stop there. A `taskDocs`-named doc takes `wc -lc` instead.
- A skill: `python3 ${CLAUDE_SKILL_DIR}/../ship/scripts/skill-limits.py <SKILL.md>`.

## A push that lands mid-refresh {#mid-run-push}

Step 9b. It applies inside git with an upstream; if the fetch fails, say in the report that upstream was not checked. `U` is the upstream branch (`git rev-parse --abbrev-ref @{u}`). `H` is the commit `HEAD` pointed at when the snapshot was taken (`git reflog --date=iso` against the snapshot folder's time), and `M` is `git merge-base H U`. Today's `HEAD` will not do: another session may have moved it, which empties the diff. `H` alone will not do either: an unpushed commit of yours then reads as a line they removed.

1. `git fetch`, then `git diff --name-status M U`. Nothing listed that is a target or a record about one: done. Otherwise read those with `git show "${U}:<path>"`, since the working tree holds the old copy or none. A new record counts even when no target changed.
2. **A target they changed.** Outside the repo, write `git show "${M}:<file>"` and `git show "${U}:<file>"` (braces and quotes: zsh reads `$M:t` as a modifier). A failed `git show` stops the merge, because an empty base and an empty theirs merge "cleanly" and drop their lines; a renamed or deleted target is handled by hand. Run `git merge-file <copy of the working file> <base> <theirs>`, resolve each overlap (your wording stands, their facts go into it; `--ours` would drop their side without a word) and write the copy back over the working file.
3. Their diff is the checklist. Every added line in `git diff M U -- <targets, and files they changed that you split or merged>` is findable in the final files, or you can say what replaced it. A new file of theirs stays theirs: don't copy it in, and step 4 reads it for what it settles. A line they removed or replaced goes from wherever the refresh moved it. Their change to a file you split or merged away goes to the file that took its content.
4. **Sweep open claims.** For each answer, decision or record that arrived, grep the targets for its ID (old numbering too) and its nouns, and rewrite every "open", "blocked" or "waiting on" line it settles, Quick Start and status header included. A clean merge changes none of these, since the stale line is yours and theirs is in another file.
5. Committing and pushing stay with `commit`. This section changes only the working files. First re-run step 9's measure on what you wrote here, and step 8b if text moved between files. If `commit`'s replay refuses (same or neighbouring lines, or a file you split), stop and report the files, adding that the working copies already hold both sides, so whoever integrates keeps them. Shell variables do not survive between tool calls, so set `H`, `M` and `U` inside each command that uses them: an empty `U` makes `git show ":<path>"` print your own copy without an error.

10/12/2026: a teammate pushed a client meeting record mid-run that touched all four target task docs. The merge kept their lines, but the docs still listed answered questions as open, and only the later wrap-up reviewers caught it.

## Syafiqkit conventions

When editing this skill: read 📖 `../../update-plugin`, which owns ownership checks (edit the source checkout, not a consumer-side install), shared-mechanism searches (a fix may span files), and version bump + CHANGELOG entry. For a third-party file, none of it applies.

Changes to the sequence live here; changes to how `syafiqkit:haiku` works live in its body.

## Deep Pass 3 brief {#deep-pass-3-brief}

Round one on the global `CLAUDE.md` and its 16 companions (22/12/2026) turned imperatives into "since X" clauses, grew most files and left a router at 19 absolutes; Syafiq: "always for this skill". Pass 3's prompt carries this, and a manager's brief carries it word for word. Syafiq, 22/12/2026: "all wording even if seen like maybe it's fine to be hobbled, but it always hv better ways of writing to be unhobbled", then "always for this skill". Lookup tables (symptom to fix, values), code blocks and literal code spans stay.

- Goal: loosen, reaching past sentences to structure. Step lists and "do A, then B, then C" bullets collapse to the goal and its finish line, keeping any step that is a literal command, path or flag. Command bullets (Before X do Y; never Z; always W; must; do not) become the outcome wanted plus the reason, in the file's own words. The result still reads as something to do ("Compare the server's copy first, since another session may have changed it"): an order turned into a description ("a tool already gives a summary", "a copy up waits on comparing") has lost the duty or the reader, and a plain imperative with its reason is better than that.
- A Tell or bold-lead imperative that repeats the rule beside it merges into it; a Tell stays only where it names a symptom the rule beside it doesn't. Lookup tables (symptom to fix, values), code blocks and literal code spans stay.
- Each added reason has a source in the report: the file's own incident, or plain behaviour of the named command. A reason explains a rule without changing what the reader does.
- Each surviving absolute (never, always, must, do not, don't, only, required) gets a fate in the report: (a) an act that cannot be undone or leaves the machine, kept stake first and marked "unenforced" only where the report names the missing enforcement (a hook, a permission rule); (b) a hard rule the file records as Syafiq's decision, kept; (c) a fact, not an order; (d) rewritten. Rewrite wherever the rule is derivable from its reason, except that (a) outranks (d): an irreversible-act rule is never rewritten away. This a to d scheme is the one step 8 counts with; `unhobble-instructions`' fates (1) and (3) are its (a) and (b).
- Passive orders ("is asked before", "is read", "is checked", "is compared") are commands in disguise: grep `(is|are) (asked|read|checked|compared)` and rewrite each hit.
- Untouched: anchors, 📖 pointers, dated incidents, measured figures, quoted decisions with speaker and date, hedges, people's names. Cite headings, never line numbers, in the doc. A removal via `Edit` uses a non-empty replacement.
- The report counts absolutes, command marks, passive orders and bullets before and after, and lists each survivor's fate and each reason's source.
- The final reviewer keeps a change of voice alone and restores only lost force on an irreversible act, a dropped trigger, a changed hedge or figure, or an unsourced added claim; restoring a rule because it is shorter is a defect.

## One file for the set {#one-file-for-the-set}

Syafiq, 25/12/2026: "combine all the files into one file, then work refresh instructions from there following the skill; if it turns up to be 3 files only then let it be as long as it's improved". A first reading gave a map with the files still separate; a second joined them but left the sections stacked, and he said it "wouldnt look like we just combine them".

Join the targets that serve one job (a skill, its references and the docs it works from) into one working file in place, at the path of the file it will become. A file every project loads, one holding credentials, a verbatim or generated copy and a vendored file stay out and are refreshed alone, since a join would carry their content where it must not go. The originals are copied outside the repo first, only to compare the result against, and the joined file is snapshotted too, as the `check_after.py` baseline. Then treat it as any single file and follow the steps unchanged, splitting included. Name the working file as the file it will be (`<skill>/SKILL.md`, `current.md`) and take that row of the type table: a name like `combined.md` reads as glued together and picks the wrong row (26/12/2026: "the file name already wrong"). No split happens before Pass 1, which writes it as one document: a new outline ordered by the reader's job, sections rewritten so one topic reads as one section with one opening, and no heading or sentence that only makes sense as a former file. What a split must keep apart stays apart (a file every project loads takes no one project's detail; a skill keeps its entry file). Run passes 1 and 2 of a joined file on Sonnet. 26/12/2026: on a 150 KB join, Haiku's restructure removed the source markers and left the former files stacked, and its condense only moved text into 14 files. Token and link gates pass both, so measure too: after condense the set's total bytes are below the joined file's and files read at the same moment are one file, or the pass is re-dispatched.

Work on the live files, as a single-file refresh does (26/12/2026: "work in place by default, the original only temporary to somewhere to compare result"). Each file ends at its real path, links to moved paths and anchors are repointed there, and where many old records cite a replaced file a short redirect stays at its path. A joined source file is emptied into the joined one (or left as its redirect) at the join, and a failed gate restores the set from the originals' copy, since in place there is no install step to hold a bad pass back. Only when another session is using those files at that moment (look with `ListAgents` before the join), work on a copy laid out with the real repo paths, since a half-joined set would reach that session as its instructions; then carry across what it changed and `cp` the finished files over yourself.

