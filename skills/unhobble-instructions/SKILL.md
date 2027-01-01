---
name: unhobble-instructions
description: >
  Rewrite an instruction file (SKILL.md, agent, CLAUDE.md, reference): rules moved to where they
  apply, rigid steps made judgement. Use whenever a file grows rigid, even if it reads like a
  manual. Phrases: "unhobble X", "is this skill overconstrained", "this file has too many rules".
  Plain trimming is condense.
---

# Unhobble Instructions

Fewest tokens that keep the same or better meaning (📖 `../_shared/references/writing-style.md`). A tighter rewrite that loses a rule's guidance, or the evidence that made a self-check observable, is no improvement. Form is free; meaning is conserved by checking it.

The goal is an edited file, reached by reading the target whole and deciding what shape it should have, since findings, a strategy or an estimated cut leave the target unchanged (two live runs stopped at a plan and left the target byte-identical).

## What This Skill Is

This pass judges whether a file trains readers to reason or to reach for instruments: built by accretion, it reads as a manual though every rule was earned by a real incident. Restoring judgement means enumerations collapsed into mechanisms, reference material routed out of resident prose, and rules placed where they apply.

## What This Is Not

- Not a condensing pass (`condense` owns byte reduction and splits). A file you touched stays a condense target, since "already looked at these" is the reasoning that skips them. A target with companions is condensed as a set, the named file and its companions alike.
- Not a correctness review: a correct rule can have the wrong shape, and `code-reviewer` catches what this doesn't.
- Not the default when a rewrite feels large, nor a one-time fix: it is for a file that has accumulated, one patched worst case at a time, enforcement machinery judgement would have covered.

## Reading the File as a Document

An end-to-end read comes before any single rule, since shape defects show in no one rule. It answers six questions:

- **What does this make a reader do, in order?**
- **Where does each rule sit relative to the moment it's needed?**
- **What does it say more than once, and do the copies still agree?**
- **What would a reader who absorbed all of it default to?** Not what any row says but what the balance trains.
- **Which enumerations are standing in for one principle?**
- **What does a reader need every invocation, and what twice a year?**

Reordering and regrouping answer the shape questions while every rule survives. Two moves carry most of the work, rules becoming judgement and hot-path detail moving behind a pointer, and a structural pass silently skips both: if nothing became a principle and nothing left the hot path, the two content questions went unanswered, whatever the structural work looked like. A ban on multi-line comment blocks becoming `match the surrounding code's comment density` is fewer words, the same meaning, and covers cases the enumeration got wrong.

📖 `${CLAUDE_SKILL_DIR}/references/reading-as-a-document.md`: each question against a real file, the sampling-bias trap, grading an outside source against decision records. It matters before a file is called well-shaped, on a large target, or when an outside source motivated the pass.

A new draft has no baseline to diff, so run the six questions on the draft and again on the finished file: 📖 `${CLAUDE_SKILL_DIR}/references/reading-as-a-document.md` § Drafting a new file.

## Special Target Classes

A decision block in a task doc (`### D-…`) is a record, so what it decided stays as it is. The option chosen, the options rejected and the reasons stay; a superseded decision gets a new block saying so, not a quiet restatement. This is the one target class where the licence to rewrite meaning stops. How the record is *phrased* stays fair game: a Consequences list of trip-wires can become the reasoning it stands for. The tell that you have crossed the line is a rewritten block a reader would now act on differently.

A verbatim copy under `decisions/` (a contract, quotation, policy, or captured spec whose header or owning doc says so) is not an instruction file at all. Its wording is the deliverable, and scripts or `git diff` history often read it at its path, so it stays untouched even when the set handed over includes it; report it as skipped.

A task doc's skeleton is also a contract. (A doc the project's `.claude/syafiqkit.json` `taskDocs` names keeps its own skeleton instead: 📖 `../_shared/references/task-doc-setting.md`.) Other skills and sessions find content by its frame: the LLM-CONTEXT block, the template's section headings (`current.md` uses the Full Template; a `decisions/*.md` theme file uses its own shape, `../task-summary/references/templates.md`), and required sections kept as pointer rows. Inside a section, rewriting and regrouping are free, as is moving material to a `decisions/<theme>.md` theme file. Renaming headings, deleting the header block or dropping a required section changes the template, which a single-file pass leaves alone. Where a move looks right but is impossible, report it rather than carrying it out as a deletion, which loses the content (Haiku passes have; target-types.md).

📖 `${CLAUDE_SKILL_DIR}/references/target-types.md`: what counts as a genuine fact per target class, and where the boundary runs through a file. It matters when the target isn't an obvious SKILL.md. A syafiqkit target, SKILL.md included, also owes 📖 `syafiqkit:update-plugin`'s ownership check, version bump and CHANGELOG entry (`target-types.md` § Syafiqkit files).

## Per-Rule Assessment

A rule is a constraint when a reader could derive it from context. A fact is something only the file teaches: a harness quirk, a binary with a silent-failure cost, a structural detail of this repo. The test: a missed fact leaves damage reasoning alone couldn't have prevented; a missed constraint is a mistaken process the reader would have caught anyway. So facts stay, stated plainly (a stated limitation is one even when it reads like hedging: delete "this check does not prove X" and the confident half asserts a guarantee the original withheld), and constraints turn into reasoning. Explaining a well-known tool, or restating what the prose already implies, dilutes the rules that carry weight.

Degrees of freedom stop at fragility. A rigid rule misfires on every neighbour where several approaches are valid, so it reads better as judgement. A fragile operation that has to be identical (an exact command, a literal threshold, a specific sequence) is *low* freedom by design. The test is what happens when the reader is wrong: a misjudged heuristic costs a rethink, a mangled command costs the operation.

Cluster verdicts come before row verdicts: a thirty-row enumeration can pass the per-row test on every row and still be the wrong form for two or three sentences of mechanism. The rows become that mechanism, with value-shaped specifics kept as a shorter reference. A cluster that resists (rows sharing no mechanism) is a real finding only once the abstraction has been attempted and has failed.

The tells of a constraint: a trip-wire naming one specific way to have failed, a bolded imperative, a numeric threshold standing in for "does this feel right", two callouts making the same point, a worked incident sitting in the instructions instead of git history. A row can pass on content and still carry constraint-markers (a warning marker, a bolded lead cell or a trailing Tell line that only restates the row's own condition), a separate question about the same row.

Each absolute (never, must, always, don't, only when) gets one of three fates; the report gives counts before and after and lists each survivor in one line: rule, fate, reason or enforcement. (1) It tells the reader something they cannot see (a harness quirk, a project decision, a silent-failure cost): keep it, once, with its reason. (2) It overrides a judgement the reader would make better with the code in front of them: rewrite it as that judgement and its reason, or, where the rule exists because the reader cannot verify something, hand over the check that settles it. (3) It has to hold with no exceptions (a push to a deploy branch, a printed secret): keep it plain, once, and name the enforcement that would make wording unnecessary (a hook, a deny rule, a script), since no wording makes a rule certain; if none exists, say so in the report and suggest one, because a plain rule with no enforcement named is unfinished. Wording that looks fine as a command has a better form too: the stake first, kept at full strength where the act cannot be undone.

A rewrite stays faithful when it says what the original said. A destination, an exemption or a threshold you add is a rule you invented, so flag it as a bet. A reason is one clause that changes no action, drawn from the file, the repo, or what the named command plainly does, and the report says which; with none of these, keep the rule and list it as "reason unknown". For a file git tracks, that source is tracked too: a line taken from a gitignored file (a `CLAUDE.local.md`) publishes what was kept private, and a push cannot be taken back. A rule table turned into prose keeps every literal it held (an expression, a type, a command with its flags), since "check the session's tenant" cannot be typed and the snippet can.

A marker count only locates candidates; the test between (1) and (2) is whether removing the line would change what the reader does. A caller's count gate on bullets, Tells or pointers guards facts, not rule-form: merging rules that share a mechanism lowers the count by design, so say which survivor carries each.

A rule that reads as absolutist may be the surviving fix to a documented incident, so grep the project's `decisions/*.md` for its keywords before softening it; a Rejected-alternatives entry saying judgement was tried there and failed outranks this pass's lean toward loosening. An exception reconciled into a hard rule is one the file already states, written into the rule's own sentence, not an invented one. A sentence another file quotes stays verbatim, with nothing added beside it (17/11/2026: a reconciling pass wrote a licence into a sentence skills/judgement quotes; reverted by hand).

To a dispatched agent, its prompt's protected-items list is input to this step rather than a boundary round it. A clause protecting a class by its form ("keep every Tell line", "all dated incidents stay") quantifies over a pattern, so it cannot be tested, and both ways of handling it fail silently: obeying leaves the pass a no-op on the rules most likely to need it, and disagreeing quietly produces the report measured 2026-09-11 (story in verifying.md). Such a clause says what the dispatcher values, so each member is judged on its merits and the report names any protected item judged against and why, one line each. A named instance ("the 2026-09-06 chunk-load incident, the only evidence this rule exists") is a genuine constraint and stays; a pattern is a preference to surface. Cross-file contracts hold regardless, since files you cannot see name `{#anchor}`s and `📖` pointers.

## Routing: Where Content Belongs

Content fails routing when it belongs in a reference file, behind a pointer, or deleted outright, rather than staying resident. The question is whether it governs a routine choice (resident, read preemptively) or only arrives once someone holds a failure (pointer, consulted on demand). A catalog (error strings, commands, config paths) usually moves to a reference file. A rule stating derivable information (`ls` would show it, `--help` documents it) gets cut outright.

"A reader could look this up" and "a reader can look this up" are different claims. An obligation the codebase cannot show (a mirror in another repo no CI reaches, a manual step kept out of a deploy path) usually has exactly one home, and a grep across the repo's other docs settles it before a rule is cut as derivable. Where the target is the sole home, the rule stays resident whatever its shape.

Safety-critical prohibitions (editing generated files, pushing to main) stay resident however seldom they apply, since a session that follows no pointer still has to meet them.

📖 `${CLAUDE_SKILL_DIR}/references/routing-content.md`: the four-question routing test, how delivery shape limits moves, and the symptom-index clustering method for multi-tier files, for when content moves to a companion rather than being deleted, or the file reaches its reader with no working directory.

Relocating is not delivering. Nothing loads a reference file, so a pointer is a suggestion the reader may decline, and measured follow-through is poor. Extraction is a trade, not a free win: only the fix procedure moves, while the sentence telling a reader they HAVE a problem belongs inline. Two things raise the odds at no cost: name the trigger where the pointer sits ("when X, read Y because Z"), and write the path as `${CLAUDE_SKILL_DIR}/references/<file>.md`, which expands to an absolute path.

## Rewriting

**A rewrite can destroy a live peer's uncommitted work for good, so settle who wrote a dirty target's lines before the first edit** (unenforced; 📖 `../_shared/references/diff-ownership.md`). A dirty file alone is the baseline, earlier passes of this run included. The stop needs a sign that a live session wrote the lines (the brief says so, or a peer `ListAgents` shows in this checkout is on that work), and the report then names the file.

Verification later checks against two things from before the first edit, so make both then: a copy of the target set aside as the pre-edit original, and a list of the genuine facts, marking the absolute ones. A file whose shape is wrong stays wrong when only its wording changes. There is no approval step: asking costs more than reverting would.

**A loosened order still reads as something the reader does**, so it keeps its duty: "All four classes must be attended" turned into "All four classes are attended" reads as a fact, and a plain imperative with its reason is better than that. Steps that happen in a set order stay a numbered list, since a reader loses their place in a paragraph (01/01/2027: one pass turned 11 numbered steps into 6). Before rewording a file, read 📖 `../refresh-instructions/references/process-details.md#deep-pass-3-brief`, whether or not a refresh sent you.

A list whose lead-in carries the "not" ("You will NOT:", "Never:") holds bullets written as plain verbs, so rewording the lead-in turns each ban into an order. Move the negation into every bullet in the same edit (30/12/2026: "What you will NOT do" became "And the pass stays yours:", leaving "Dispatch another `code-simplifier`" as an instruction, and every text check passed it).

A revert to the last commit also discards whatever uncommitted passes or other sessions left in the file, and `Edit` refuses a stale anchor where a whole-file `Write` silently overwrites, so the rewrite goes in as a series of `Edit`s, even when it touches many rules. A full `Write` suits a file whose uncommitted diff is entirely your own, once copied aside, and a brief that says `Edit` only rules it out (story in verifying.md).

Settle a companion's clustering before writing it, since retrofitting moves every body twice; headings recognisable as the source's section names mean it was not decided. `${CLAUDE_SKILL_DIR}/references/routing-content.md` has the symptom-index shape; `../condense/references/structural-splits.md` (§Location) has the clustering method and the global-`~/.claude` path exception.

A named companion that doesn't exist means the content is deleted, whatever the summary claims, and reads as thorough routing because grep "finds" the pointer. So when moving content to a companion, write the destination first and cut from the source after, since cutting now against a companion "ready to split" later is a deletion.

Deleting because an existing companion "already covers this" is the same deletion with the write step skipped. It is licensed when true, but a sibling holding a section is a memory of having seen that topic, and topic overlap is not the passage. Before the cut, grep the survivor for the section's heading and primary named symbol: a zero means you are about to delete the only copy. A justification that is a claim about a file you have not read this pass is the sign you are there (measured 2026-09-03; story in verifying.md).

A new pointer's depth prefix depends on where the citing file sits: `../_shared/…` is correct from a SKILL.md and the same string one directory down is not. The defect has recurred here, so copy an existing pointer's shape and `ls` it from the citing file's own directory.

When a dispatching prompt forbids one of this skill's core moves, follow it, since the caller may see what you cannot (a concurrent agent mid-restructure in the target directory), and name the constraint and the intended move so the caller can re-dispatch. "No extraction needed" would be a verdict about the target that the prompt supplied, and a silent skip looks identical to a half with nothing to do (measured 2026-09-03). Deleting content whose destination your write scope doesn't reach loses it, even if the report calls it "elsewhere", so leave it in place and name its destination.

## Verifying

Read `${CLAUDE_SKILL_DIR}/references/verifying.md` before trusting any of these checks; it names what each can and cannot see, what delegation changes, and the markup damage that survives every content check.

Verification compares against the pre-edit original, and is the same whole read from the top that opened the pass, asking whether a reader of this file still knows what a reader of the old one knew, and whether it sits right as one document. The worst defects exist in no hunk: two sections that shouldn't coexist, a rule split across two homes hundreds of lines apart, a heading describing the file as something it isn't, an empty heading. Each hunk is locally fine, so a diff review is blind to all of them by construction.

Count the absolutes and command marks in both versions yourself before reporting, since a delegated report can assert nothing was dropped while having dropped it. An unchanged count stands once every survivor is justified or labelled `reason unknown`, and without that the pass is not done. A passive order ("X is asked before Y", "is read", "is checked", "is compared") scores zero absolutes and is still an order, so grep for `(is|are) (asked|read|checked|compared)` after the rewrite and turn each hit into the reason it exists, with the action following from it.

A count, a falling absolute count included, says how much survived and nothing on whether it still works. The check on behaviour is a before/after run, where two fresh agents each read only one version (the snapshot, the rewrite) and answer the same handful of scenarios drawn from the owner's complaint, saying which line decided each and whether they would ask or hedge. Equal answers mean nothing was lost; a differing answer is the finding.

A hedge ("likely", "not proven", "untested") dropped on the way from a recorded fact to a rule states more than the file measured, so check certainty rule by rule, each new one against the fact it came from; a dropped hedge is a defect to fix before reporting. Better prompting gains little here: the check, not the brief, catches it (story and research in verifying.md).

Moving content invalidates pointers at both ends: inside the file every "see the X section below" now aims at nothing, and outside it a fact pulled up leaves its citation stranded. Inlining raises the question of which files this one no longer cites, and whether any absorbed fact had machinery behind it. A reference cited by nothing is either content to fold in and delete or a pointer to restore.

## Report

A useful report shows both halves: what moved, merged or got resequenced, and what stopped being an enumeration or left the hot path. Say so where a half genuinely had nothing to do, tie every claim to an edit that landed, and mark any bet that is not a strict improvement: trading a mechanical check for a judgement call is a real trade-off, since the mechanical one fires regardless of how a read feels.

Finding the file well-shaped is a legitimate outcome and the one case where the report *is* the deliverable. Say so plainly and show the work, since a genuine clean verdict and an unread file otherwise produce the same report: the paragraph tested against the owner's complaint when the invocation carries one ("stop being paranoid", "too rigid", "over-asks"), and one quoted line from each reference file opened. A caller who names the suspect, or protects it verbatim, has already picked that paragraph, so test it anyway and report the finding.
