# Writing pass prompts and manager briefs

## The protected-fact list {#protected-list}

One list, built from a read of the target before Pass 1, serves all three prompts; a fact that survives Pass 1 reworded keeps its protection in Pass 2's. It separates facts (teachable only by this file) from constraints (derivable from context), and the split changes how each is handed to the agent.

- **Named instances with their costs**, since a form-based class ("keep all `⚠️` lines", "keep every `**Tell:**`") protects form, cannot be tested, and `unhobble-instructions` judges whether each rule earns its shape. A named instance with its cost ("the 2026-09-06 chunk-load incident, the only evidence this rule exists") can be tested, and a class is testable once the agent knows what it is FOR and can judge its members. 11/09/2026: a pass protected `⚠️` callouts and removed the house-style rule for any CLAUDE.md the skill touches, calling it redundant with the file's opening, which was only summary prose and a mode table.
- A fact that only the file teaches, such as "MySQL in Docker uses `DB_HOST=127.0.0.1`, not `localhost`", goes on by name with its cost attached, which gives the agent something to weigh: "remove this and future sessions fail on TCP vs socket."
- A rule added after a past mistake can still be a constraint when its stated reason lets a reader derive it; a safety-critical one is not (`unhobble-instructions` § Routing). Its narrative is what tells the agent which rule it is, so name it by that ("the 2026-09-03 auto-generated file re-edit incident").
- Cross-file contracts alone earn blanket protection: `{#anchor}`s and `📖` pointers are named by other files, disappear silently, and are machine-checkable. Everything else goes on by name.
- A rule the file records as failing from recall goes on the list by name and stays a hard rule; an exception is one the file already states, written into the rule's own sentence, not an invented one. A hard rule beside a softer exception reads to an unhobble pass as a contradiction, and the pass softens the rule: on 10/10/2026 "Use `Edit` for all file changes" became "Prefer `Edit`" in a global `CLAUDE.md`, and on 17/11/2026 a pass added "(a question with no real choice behind it is not one)" inside the decision-first sentence `judgement` quotes.
- A sentence another file quotes goes on the list as "verbatim, with nothing added beside it", since a pass has added beside one (17/11/2026, above).
- On a file over budget, an incident story is protected by its destination, not its location: name where the full story may move; condense keeps the rule plus one figure and a pointer. About 20 locked stories held a pass at 41 KB (14/11/2026), so only a sentence that nothing else records and no rule line restates is locked in place.
- The list holds facts you checked this session; an unverified one goes in as a claim to check against the code, since no pass checks it later (a false write-guard claim listed as "keep as is" survived three passes). A value read from a record goes on the list with the rule that says what it means: on 23/12/2026 a brief said two metrics "have no minimum" because the database column was empty, while the project's rule gives counts none, so only one was missing, and two passes copied it into the docs.
- A task doc's copy of `CLAUDE.md` is not protected.

## Count gates {#count-gate-incidents}

Folded bullets can lose items unreported, so the prompt carries counts as a gate for every list or table a condense pass may touch. A patch between passes changes them, so the next prompt takes fresh ones: `"This file should have 18 gotchas and 8 related paths; if you see fewer, stop and report rather than proceeding."` Where content may move out, the count spans this file plus the named destinations, so a relocated item counts as kept. 06/11/2026: a condense folded 20 laws into five paragraphs, dropped about ten, and reported the section intact.

Pass 3 is gated on facts (named facts, anchors, pointer targets, named incidents, and the facts restored at step 6a), not line or rule counts, since a gate on rule-form forbids the merging Pass 3 exists to do. 20/12/2026: eleven Pass 3 briefs carried the same gates on bullets, Tells and pointers, and the agents left the files rule-heavy ("the gate has to move"). What replaces the count is its report: absolutes before and after, with a fate for each survivor.

## The shape a Pass 1 prompt names {#pass-1-shape}

A README, runbook or design doc has no template of its own: "well-structured" means rules sit where readers need them, and whichever skill restructures it works to the document's own contract (what a reader opens it to answer). The prompt states that contract, and `task-summary` then keeps the file's shape and takes only the fact and status rules. A README reshaped into a task doc is a worse file than the one you started with, and the pass reports success either way. Where the target resembles a PRD or architecture doc, 📖 `../../setup-project-docs/references/standard-shapes.md` is the shape authority (arc42, C4, PR/FAQ, Shape Up); otherwise, the ordering question is Pass 3's: does each rule sit where the reader is when it applies.

On a task-doc set, settle each file's shape before its Pass 1 prompt: index, theme file, or a theme file that is really a feature. A `decisions/*.md` agent given the conform-to-template brief alone applies the `current.md` Full Template, the only template it finds, moving sections into an order the theme file never needed. So name the target shape (`templates.md#theme-file` or the Full Template) and say the template's order is the order it should have. A theme file already carrying Overview, Files, Bugs Fixed, or Next Steps is a feature under a theme file's name: give it no Pass 1, and report it as a candidate to graduate into its own feature folder, which is the user's call. Pass 2 and Pass 3 prompts name the shape too, or `unhobble-instructions` reads restructuring as licence to rename and drop sections.

## Why the every-prompt rules exist {#prompt-incidents}

- Loading `haiku` each time: a Pass 2 prompt written from memory said "a row-existence and density pass, not demolition" and zero of 57 rows were deleted; Pass 3's said "do not condense" (14/09/2026).
- Reading the destination first: a `uiux` restructure appended 8 paragraphs to an existing file, 6 restating sections already there (22/11/2026).
- Dated status section: per-row "Now (28/11)" cells took a 28 KB audit to 42 KB.
- New folder per pass: split files copied into the pre-condense folder overwrote the one baseline Pass 3 needed (17/11/2026).
- Session-named snapshot folder: a shared `/tmp/refresh-<date>/` once fed an agent another session's files as its baseline (28/11/2026).
- Verified facts to every pass: a Pass 1 agent called a live feature "switched off" (04/11/2026).
- Saying the uncommitted diff is the earlier pass's: a `condense-claude-md` agent stopped on Pass 1's restructure and wrote nothing (04/11/2026).

## Pass 2 (condense) prompts {#pass-2}

`condense-task-doc` on the type table's last row ("any other living doc") is deliberate: its keep-test is facts-based, not file-type-based (would losing this make a future session act incorrectly?), so it covers spec siblings and docs without templated headings (📖 `../../condense-task-doc/`).

- A byte target or size figure becomes the floor, so the prompt carries none (§ Budget figures).
- Over its line limit, a file gets its split authorised up front, as many new sibling files by reader as it takes, since a brief that allows one sibling or in-file cuts gets back "a split needs your approval" at the limit (28/11/2026: four of five over-limit files did). A 📖 pointer added beside a body that stays is not a move; the line count decides.
- On a target that makes claims about a codebase, no pass checks a surviving claim by itself, so the prompt asks for each open-state claim to be re-checked against the code, kept ones as well as cut ones.
- Provenance on a claim ("checked on Packagist", "proven by a probe file") can be process detail or evidence, and each prompt says which. Where it records how a claim was verified it is evidence, kept unless another line carries the same check (12/11/2026: on a 35-file set, Pass 3 restored provenance notes Pass 2 had cut in most scaffold files).

## Pass 3 (unhobble) prompts {#pass-3}

- Pass 3 is judgement work, so it takes Sonnet.
- Open the prompt with its goal, to loosen rather than repair, and paste § Deep Pass 3 brief into it in full (a prompt that only cites it has not carried it), however tight the file is (the goal-and-finish-line form follows claude.dev, "Unhobbling agent harnesses", Lance Martin, 08/12/2026). Rules that `unhobble-instructions`' fates (1) or (3) keep, named hard rules on the protected list and any rule on an irreversible act keep full strength, stake first, since an unhobble pass has softened a hard rule before (§ The protected-fact list).
- It asks for a source in the report behind every added reason (the target file, a quoted repo file and line, or "plain behaviour of" the named command) and says a reason explains the rule without changing what the reader does. The doc itself cites a heading or anchor, since a line number stales on the next edit (16/12/2026: told to quote file and line, three of six unhobble agents wrote "`current.md` line 79" into the doc text).
- An `Edit` with an empty `new_string` eats the newline and fuses list items, which every prompt passes on: a removal uses a non-empty replacement.
- A Tell is spare where the rule beside it names the same concrete symptom, and quoting both proves it; any other Tell stays (09/12/2026: one condense agent dropped 9 of 13 Tells on a default-keep brief, and Pass 3 agents added reasons that changed an action or cited nothing).

## Budget figures {#budget-figures}

A figure in a prompt becomes the floor, so each condense prompt says "no byte target, cut until the next cut would remove a fact a future session acts on" and quotes no figure or range. On 29/11/2026 two skills told "under 5,000" ended at 4,969 and 4,909 tokens, and with no figure they went to 4,597 and 4,230. A SKILL.md's budget is the 5,000-token re-attach limit, counted with a tokenizer after the last pass, not bytes. It stays out of pass prompts too: a byte target derived from that limit let a skill pass `done` at 5,026 tokens (27/10/2026).

## A manager per unit {#manager-per-unit}

A single unit goes to one manager too when the user asks for an agent to run the refresh (26/12/2026: "can just ask an agent to do the whole refresh thing"): the caller briefs it with these bullets, checks its result and commits.

The harness runs at most 20 subagents at once and does not retry a rejected dispatch, so a larger set goes out in waves from a queue kept on disk.

A set of a dozen or more units (22/11/2026: 20 docs) is too much for one context to verify pass by pass, so each unit gets one manager agent (`sonnet`, named in the call) that loads this skill and dispatches its own `haiku` passes. The caller keeps one shared brief file on disk and a queue file, so each dispatch prompt is a few lines naming the unit, the brief and the banned git verbs (in the prompt's own text, since a verb list left only in the brief is skipped), and a wave resumes after a slot frees. Managers and their pass agents share the harness's 20, so cap the managers and give each its allowance of pass agents at once.

A manager reads its own judgement as an exit: in that run, 3 of the first 6 hand-edited an over-budget file, called it "already tight" or "risk higher than gain", skipped the passes and the fresh reviewer, and reported done. So these go in the brief, in so many words:

- however tight a file over budget looks, it needs the passes, and a hand edit is not one of them;
- a file under budget still needs a deep Pass 3 agent, and the finish line is a real loosening: a unit reported with no pass run, or with Pass 3 only swapping commands for "since X" clauses, has failed and is re-dispatched (22/12/2026: three of sixteen managers skipped every pass as "already tight"; round one's other Pass 3 runs only added reasons and files grew);
- hand-done passes are the failure all this guards against, so without the `Agent` tool the first line of the report says so and the manager stops there;
- a manager's own timer outlives its report and re-notifies the caller with nothing new (22/12/2026: five times after one manager's final report), so while pass agents run it ends its turn and lets their completion notices resume it;
- a manager's own read and greps miss what fresh eyes catch (28/11/2026: four managers replaced both reviewers with their own greps; the losses they missed included a deleted "check each sentence against BRS" to-do and a softened "Never"), so the between-pass reviewer, step 8's final reviewer and, where the unit was split or rules moved between files, step 8b's reader-task walker are fresh agents. The report is complete when it names each one's dispatch with its finding count; the caller runs any missing one before committing that unit;
- the unit ends under both budgets the reader's dashboard checks (for a task doc: about 300 lines for `current.md` and about 40 KB per `decisions/` file), since a unit cut under one can still end over the other (two units ended at 317 and 301 lines);
- file changes go through `Edit` only, and `commit`, `push`, `stash`, `reset`, `checkout -- .` and `clean` can publish or lose work, so neither the manager nor a pass agent runs them, and every pass prompt bans them by name. A shell rewrite can drop lines with no error (one manager still rewrote with `head`/`sed`), so accept a shell-touched file once every removed line is found in its destination.

Copy those bullets into the brief word for word, since a brief written from SKILL.md's step 4 summary alone omits the fresh-reviewer and no-hand-pass rules. SKILL.md step 8's test for a result that did not loosen goes in too (📖 `verifying.md#did-it-loosen`).

The cross-file citation sweep stays with the caller, and so does every commit, which could capture a half-checked set. A manager's reader-task walk covers its own unit only, so after the wave the caller runs one more walk from the root `CLAUDE.md` over every unit that moved rules into or out of a shared file, and fixes any dead end that lands in another unit's files.

## Deep Pass 3 brief {#deep-pass-3-brief}

Round one on the global `CLAUDE.md` and its 16 companions (22/12/2026) turned imperatives into "since X" clauses, grew most files and left a router at 19 absolutes. Pass 3's prompt carries this, and a manager's brief carries it word for word. Syafiq, 22/12/2026: "all wording even if seen like maybe it's fine to be hobbled, but it always hv better ways of writing to be unhobbled", then "always for this skill".

- The goal is loosening that reaches past sentences to structure, since a file that reads as a manual trains its reader to follow rather than reason. A step list or a "do A, then B, then C" bullet is finished when it reads as the goal and its finish line, with any literal command, path or flag step still there. A command bullet (Before X do Y; never Z; always W; must; do not) is finished when it reads as the outcome wanted plus the reason, in the file's own words. It still reads as something to do ("Compare the server's copy first, since another session may have changed it"): an order turned into a description ("a tool already gives a summary", "a copy up waits on comparing") has lost the duty or the reader, and a plain imperative with its reason is better than that.
- A Tell or bold-lead imperative that repeats the rule beside it adds nothing, so it merges into that rule; a Tell earns its own place by naming a symptom the rule beside it doesn't. Lookup tables (symptom to fix, values), code blocks and literal code spans stay, since prose about a literal cannot be typed.
- Each added reason has a source in the report: the file's own incident, or plain behaviour of the named command. A reason explains a rule without changing what the reader does.
- Each surviving absolute (never, always, must, do not, don't, only, required) gets a fate in the report: (a) an act that cannot be undone or leaves the machine, kept stake first and marked "unenforced" only where the report names the missing enforcement (a hook, a permission rule); (b) a hard rule the file records as Syafiq's decision, kept; (c) a fact, not an order; (d) rewritten. A rule derivable from its reason is rewritten, except that (a) outranks (d): the act it guards cannot be taken back, so an irreversible-act rule stays, stake first and at full strength, even where a reader could derive it. This a to d scheme is the one `verifying.md#did-it-loosen` judges survivors by; `unhobble-instructions`' fates (1) and (3) are its (a) and (b).
- Passive orders ("is asked before", "is read", "is checked", "is compared") are commands in disguise, so the finish line includes a grep for `(is|are) (asked|read|checked|compared)` with each hit rewritten.
- Keep anchors and 📖 pointers, which other files name, and dated incidents, measured figures, quoted decisions with speaker and date, hedges and people's names exactly: loosening changes phrasing, not these. A protected list covers facts, figures and force, so a protected rule is reworded like any other (Syafiq, 26/12/2026: "make sure they are unhobbled ya even if protected"). A line number goes stale on the next edit, so the doc cites headings. An `Edit` removal takes a non-empty replacement, or list items fuse.
- The caller accepts the result on the report, so show the loosening there: counts of absolutes, command marks, passive orders and bullets before and after, each survivor's fate and each reason's source.
- The final reviewer leaves a change of voice alone. What it restores is lost force on an irreversible act or a weakened hard stop, a lost condition or named item, a dropped trigger or hedge, a changed hedge or figure, an unsourced added claim, or a sentence unreadable as an instruction, and nothing else: restoring a rule because the old one was longer or blunter undoes the pass.
