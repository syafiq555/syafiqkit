---
name: unhobble-instructions
description: >
  Rewrite an instruction file (SKILL.md, agent, CLAUDE.md, reference): rules moved to where they
  apply, rigid steps made judgement. Use whenever a file grows rigid, even if it reads like a
  manual. Phrases: "unhobble X", "is this skill overconstrained", "this file has too many rules".
  Plain trimming is condense-claude-md.
---

# Unhobble Instructions

Fewest tokens that keep the same or better meaning (📖 `../_shared/references/writing-style.md`). A tighter rewrite that reversed a rule's guidance, or trimmed the evidence that made a self-check observable, is not an improvement. Form is free; meaning is conserved by checking it, not by assuming it.

The work is to read the target whole, decide what shape it should have, and rewrite it, so the deliverable is the edited file. Findings, a strategy or an estimated cut is not it: two live runs stopped at a plan and left the target byte-identical, so a plan in hand at the end is work still to execute.

## What This Is Not

- Not a condensing pass (`condense-claude-md`/`condense-task-doc` own byte reduction and splits). Every file you touched stays a condense target; "already looked at these" is the reasoning that skips them. A target with companions is condensed as a set, not only the file someone named.
- Not a correctness review: a correct rule can have the wrong shape, and `code-reviewer` catches what this doesn't.
- Not a one-time fix: overconstraint accumulates one patched worst-case at a time.
- Not the default when a rewrite feels large: it is the pass you run when a file has accumulated enforcement machinery that judgement would have covered.

## Reading the File as a Document

An end-to-end read comes before any single rule, since shape defects show in no one rule. It answers six questions:

- **What does this make a reader do, in order?**
- **Where does each rule sit relative to the moment it's needed?**
- **What does it say more than once, and do the copies still agree?**
- **What would a reader who absorbed all of it default to?** Not what any row says but what the balance trains.
- **Which enumerations are standing in for one principle?**
- **What does a reader need every invocation, and what twice a year?**

Shape questions can pass for a thorough read: reordering and regrouping answer them completely while every rule survives. If nothing became a principle and nothing left the hot path, the two content questions went unanswered, whatever the structural work looked like.

📖 `${CLAUDE_SKILL_DIR}/references/reading-as-a-document.md`: each question against a real file, the sampling-bias trap, grading an outside source against decision records. It matters before a file is called well-shaped, on a large target, or when an outside source motivated the pass.

A new draft has no baseline to diff, so the six questions run on the draft and again on the finished file (📖 `${CLAUDE_SKILL_DIR}/references/reading-as-a-document.md` § Drafting a new file).

## What This Skill Is

This pass judges whether a file trains readers to reason or to reach for instruments. Built by accretion, a file reads as a manual rather than guidance, though every rule in it was earned by a real incident. Restoring the judgement means enumerations collapsed into mechanisms, reference material routed away from resident prose, and content reordered so rules meet readers when they apply, not before.

A rule is a constraint when a reader could derive it from context. A fact is something only the file teaches: a harness quirk, a binary with a silent-failure cost, a structural detail of this repo. The test is checkable: a missed fact leaves damage a reader couldn't have prevented by reasoning alone; a missed constraint is a mistaken process the reader would have caught anyway. So facts stay, stated plainly (a stated limitation is one even when it reads like hedging: delete "this check does not prove X" and the confident half asserts a guarantee the original withheld), and constraints turn into reasoning.

Two moves carry most of the work, rules becoming judgement and hot-path detail moving behind a pointer, and a structural pass silently skips both because neither shows up as a section in the wrong place. A ban on multi-line comment blocks becoming `match the surrounding code's comment density` is fewer words, the same meaning, and covers cases the enumeration got wrong.

Degrees of freedom stop at fragility. A rigid rule misfires on every neighbour where several approaches are valid, so it reads better as judgement. A fragile operation that has to be identical (an exact command, a literal threshold, a specific sequence) is *low* freedom by design, and judgement prose would be the same error inverted. The test is what happens when the reader is wrong: a misjudged heuristic costs a rethink, a mangled command costs the operation.

## Per-Rule Assessment

The companion test: does a line tell the reader something they couldn't derive? Explaining a well-known tool, or restating what the prose already implies, spends context and dilutes the rules that carry weight. The ones a reader couldn't have derived earn their place, however plainly they read.

Its tells: a trip-wire naming one specific way to have failed, a bolded imperative, a numeric threshold standing in for "does this feel right", two callouts making the same point, a worked incident sitting in the instructions instead of git history.

To a dispatched agent, its prompt's protected-items list is input to this step rather than a boundary round it. A clause protecting a class by its form ("keep every Tell line", "all dated incidents stay") quantifies over a pattern, so it cannot be tested, and both ways of handling it fail silently: obeying leaves the pass a no-op on the rules most likely to need it, and disagreeing quietly produces the report measured 2026-09-11 (story in verifying.md). Such a clause says what the dispatcher values, so each member is judged on its merits and the report names any protected item judged against and why, one line each. A named instance ("the 2026-09-06 chunk-load incident, the only evidence this rule exists") is a genuine constraint and stays; a pattern is a preference to surface. Cross-file contracts hold regardless, since files you cannot see name `{#anchor}`s and `📖` pointers.

Cluster verdicts come before row verdicts, because a thirty-row enumeration can pass the per-row test on every row and still be the wrong form for two or three sentences of mechanism. The rows become that mechanism, with the value-shaped specifics kept as a shorter reference. That a cluster resists (rows sharing no mechanism) is a real finding only once the abstraction has been attempted and has failed.

Each absolute (never, must, always, don't, only when) gets one of three fates; the report gives counts before and after and lists each survivor in one line: rule, fate, reason or enforcement. (1) It tells the reader something they cannot see (a harness quirk, a project decision, a silent-failure cost): keep it, once, with its reason. (2) It overrides a judgement the reader would make better with the code in front of them: rewrite it as that judgement and its reason, or, where the rule exists because the reader cannot verify something, hand over the check that settles it. (3) It has to hold with no exceptions (a push to a deploy branch, a printed secret): keep it plain, once, and name the enforcement that would make wording unnecessary (a hook, a deny rule, a script), since no wording makes a rule certain; if none exists, the report says so and suggests one, because a plain rule with no enforcement named is unfinished. A rewrite carries only what the original stated: a destination, an exemption or a threshold you add is a rule you invented, so leave it out or flag it as a bet. A reason is one clause and changes no action: it comes from the file, the repo, or what the named command plainly does, and the report says which; with none of these, keep the rule and list it as "reason unknown". A rule table turned into prose keeps every literal it held (an expression, a type, a command with its flags), since "check the session's tenant" cannot be typed and the snippet can. A marker count only locates candidates; the test between (1) and (2) is whether removing the line would change what the reader does. A caller's count gate on bullets, Tells or pointers guards facts, not rule-form: merging rules that share a mechanism lowers the count by design, so say which survivor carries each.

A rule that reads as absolutist may be the surviving fix to a documented incident, so the project's `decisions/*.md` get a grep for its keywords before it is softened; a Rejected-alternatives entry saying judgement was tried there and failed outranks this pass's lean toward loosening. An exception reconciled into a hard rule is one the file already states, written into the rule's own sentence, not an invented one. A sentence another file quotes stays verbatim, with nothing added beside it (17/11/2026: a reconciling pass wrote a licence into a sentence skills/judgement quotes; reverted by hand).

A row can pass on content and still carry constraint-markers (a warning marker or a trailing Tell line that only restates the row's own condition), a separate question about the same row.

## Special Target Classes

A decision block in a task doc (`### D-…`) is a record, so what it decided stays as it is. The option chosen, the options rejected and the reasons stay; a superseded decision gets a new block saying so, not a quiet restatement. This is the one target class where the licence to rewrite meaning stops. How the record is *phrased* stays fair game: a Consequences list of trip-wires can become the reasoning it stands for. The tell that you have crossed the line is a rewritten block a reader would now act on differently.

A verbatim copy under `decisions/` (a contract, quotation, policy, or captured spec whose header or owning doc says so) is not an instruction file at all. It stays untouched even when the set handed over includes it, and is reported as skipped: its wording is the deliverable, and scripts or `git diff` history often read it at its path.

A task doc's skeleton is also a contract. (A doc the project's `.claude/syafiqkit.json` `taskDocs` names keeps its own skeleton instead: 📖 `../_shared/references/task-doc-setting.md`.) Other skills and sessions find content by its frame: the LLM-CONTEXT block, the template's section headings (`current.md` uses the Full Template; a `decisions/*.md` theme file uses its own shape, `task-summary/references/templates.md`), and required sections kept as pointer rows. Inside a section, rewriting and regrouping are free, as is moving material to a `decisions/<theme>.md` theme file. Renaming headings, deleting the header block or dropping a required section changes the template, which a single-file pass leaves alone; a move judged right but impossible is reported, not carried out as a deletion. Haiku passes have done exactly that (story in target-types.md).

📖 `${CLAUDE_SKILL_DIR}/references/target-types.md`: what counts as a genuine fact per target class, and where the boundary runs through a file. It matters when the target isn't an obvious SKILL.md. A syafiqkit target, SKILL.md included, also owes 📖 `syafiqkit:update-plugin`'s ownership check, version bump and CHANGELOG entry (§ Syafiqkit files there).

## Routing: Where Content Belongs

Content fails routing when it belongs in a reference file, behind a pointer, or deleted outright, rather than staying resident. The question is whether it governs a routine choice (resident, read preemptively) or only arrives once someone holds a failure (pointer, consulted on demand). A catalog (error strings, commands, config paths) usually moves to a reference file. A rule stating derivable information (`ls` would show it, `--help` documents it) gets cut outright.

Safety-critical prohibitions (editing generated files, pushing to main) stay resident on every invocation; their cost is fixed and their value irreplaceable.

📖 `${CLAUDE_SKILL_DIR}/references/routing-content.md`: the four-question routing test, how delivery shape limits moves, and the symptom-index clustering method for multi-tier files, for when content moves to a companion rather than being deleted.

Relocating is not delivering. Nothing loads a reference file, so a pointer is a suggestion the reading model may decline, and measured follow-through is poor. Extraction is a trade, not a free win: the sentence telling a reader they HAVE a problem belongs inline, and only the fix procedure moves. Two things raise the odds at no cost: name the trigger where the pointer sits ("when X, read Y because Z"), and write the path as `${CLAUDE_SKILL_DIR}/references/<file>.md`, which expands to an absolute path.

"A reader could look this up" and "a reader can look this up" are different claims. An obligation the codebase cannot show (a mirror in another repo no CI reaches, a manual step kept out of a deploy path) usually has exactly one home, and a grep across the repo's other docs settles it before a rule is cut as derivable. Where the target is the sole home, the rule stays resident whatever its shape.

## Rewriting

A list of the genuine facts, marking the absolute ones, comes before the writing, since verification checks against it later. A file whose shape is wrong stays wrong when only its wording changes.

There is no approval step: asking costs more than reverting would.

Make the rewrite as a series of `Edit`s, even when it touches many rules: a revert to the last commit also discards whatever earlier, uncommitted passes or other sessions left in the file, and `Edit` refuses a stale anchor where a whole-file `Write` silently overwrites. A full `Write` is for a file whose uncommitted diff is entirely your own, after copying it aside, and not when your brief says `Edit` only (story in verifying.md).

A move to a companion writes the destination first and cuts from the source after, not a deletion now against a companion "ready to split" later. A named companion that doesn't exist means the content is deleted, whatever the summary claims, and reads as thorough routing because grep "finds" the pointer.

Deleting because an existing companion "already covers this" is the same deletion with the write step skipped, and feels safer precisely because no new file was needed. It is licensed when true, but a sibling holding a section is a memory of having seen that topic, and topic overlap is not the passage. Before cutting, grep the survivor for the section's heading and primary named symbol; a zero means you are about to delete the only copy. A justification that is a claim about a file you have not read this pass is the sign you are there. Measured 2026-09-03: 17 of 17 removed headings absent from an unopened companion (story in verifying.md).

A new pointer's depth prefix depends on where the citing file sits: `../_shared/…` is correct from a SKILL.md and the same string one directory down is not. The defect reads as correct at both ends and has recurred here, so copying an existing pointer's shape and then `ls`-ing it from the citing file's own directory is what settles it.

A companion clustered by the source's own headings has rebuilt the same wall one file over, and nothing in the result shows it: the pointers resolve and the resident file really is smaller. Clustering is settled before the destination is written, since retrofitting moves every body twice; headings recognisable as the source's section names mean it was not decided. `${CLAUDE_SKILL_DIR}/references/routing-content.md` has the symptom-index shape; `../condense-claude-md/references/structural-splits.md` (§Location) has the clustering method and the global-`~/.claude` path exception.

A dispatching prompt that forbids one of this skill's core moves is named in the report, so the constraint does not pass as a finding about the file. A caller may see what you cannot (a concurrent agent mid-restructure in the target directory), and following the scope is right. Reporting "no extraction needed" is not: that is a verdict about the target that the prompt supplied. With the constraint and the intended move named, the caller can re-dispatch; a silent skip looks identical to a half that had nothing to do. Measured 2026-09-03. Content whose destination your write scope doesn't reach stays in place, named by its destination; deleting it loses it, and a report that calls something "elsewhere" after you deleted it is the same loss.

## Verifying

Copy the target aside before the first edit. Before reporting, count absolutes and command marks in both yourself: an unchanged count stands only when every survivor is justified or labelled `reason unknown`, otherwise the pass is not done.

Verification is the same whole read from the top that opened the pass, asking whether a reader of this file still knows what a reader of the old one knew, and whether it sits right as one document. The worst defects exist in no hunk: two sections that shouldn't coexist, a rule split across two homes hundreds of lines apart, a heading describing the file as something it isn't. Each hunk is locally fine, so a diff review is blind to all of them by construction.

A count answers "how many survived" and says nothing on "does this still work". Identifiers, anchors, rows and bytes all survive a rewrite that reversed the claim around them, and a search for a dropped fact returns zero just as readily when the fact was merely reworded. A file's absolute count falling is the same kind of number: the check on behaviour is a before/after run, where two fresh agents each read only one version (the snapshot, the rewrite) and answer the same handful of scenarios drawn from the owner's complaint, saying which line decided each and whether they would ask or hedge. Equal answers mean nothing was lost; a differing answer is the finding. Empty headings are the same defect in miniature: the heading is exactly what a structural pass preserves.

Certainty is checked rule by rule, each new one against the fact it came from. A hedge ("likely", "not proven", "untested") dropped on the way from a recorded fact to a rule states more than the file measured, and it is a defect to fix before reporting, not a judgement call to flag and keep (story in verifying.md). Research on LLM rewrites finds a dropped qualified claim the commonest distortion (66%), with surviving claims drifting toward certainty, and better prompting gaining little: the check, not the brief, catches it (Nnamdi et al., "Epistemic Erosion", https://aclanthology.org/2026.aacl-long.223).

Moving content invalidates pointers at both ends. Inside the file, every "see the X section below" now aims at nothing. Outside it, a fact pulled up leaves its citation stranded, so inlining raises the question of which files this one no longer cites, and whether any absorbed fact had machinery behind it. A reference cited by nothing is either content to fold in and delete or a pointer to restore.

None of these checks is trustworthy without `${CLAUDE_SKILL_DIR}/references/verifying.md`, which names what each can and cannot see, what delegation changes, and the markup damage that survives every content check.

## Report

The report covers both halves: what moved, merged or got resequenced, and what stopped being an enumeration or left the hot path. A half that genuinely had nothing to do is stated as such rather than omitted. Every claim names an edit that landed; a strategy, a proposal or an estimated cut belongs to a pass that didn't run. It also marks any bet that is not a strict improvement: trading a mechanical check for a judgement call is a real trade-off, since the mechanical one fires regardless of how a read feels.

Finding the file well-shaped is a legitimate outcome and the one case where the report *is* the deliverable. It says so plainly and shows the work, since a genuine clean verdict and an unread file otherwise produce the same report: the paragraph tested against the owner's complaint when the invocation carries one ("stop being paranoid", "too rigid", "over-asks"), and one quoted line from each reference file opened. A caller who names the suspect, or protects it verbatim, has already picked that paragraph: it is tested anyway and the finding reported.
