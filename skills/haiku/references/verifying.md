# Verification Gotchas

The agent's report is a claim about the work, not evidence of it. The verdict on a rewrite comes from reading it against the original section by section (`../SKILL.md` → "Does meaning survive?"); what follows are the failures a careless read misses, and the narrow places a search is the right instrument.

## Agent reports are unreliable metrics

Reports claim work; they don't measure it. A report contradicting itself (lines cut but bytes up, anchors fixed when new ones added) has done arithmetic it never took. A report volunteering *preservation* claims ("preserved all references to X") costs nothing to write whether true.

A condense report naming where deleted bytes went is cheap to claim, since `condense` requires the claim, so every run makes one whether true or not. Re-run `wc -c` on whichever file the report says grew. A set whose members all shrank had no destination, whatever the report names.

Reports also under-claim. An agent that silently did more than it described is a real failure mode. One run updated three `CLAUDE.md` prose passages and reported only the link rewrites; the near-miss was re-doing work already done against a file nobody had checked. Verify before repairing what a report says is missing: diff the target against the snapshot baseline. A report's silence about a file is not evidence the file is untouched.

## Usage lines

A delegated report can describe a method and hide who did the work. Read its usage line before the findings: a tool count an order of magnitude below the work claimed ("24 searches, 13 fetches" against three tool uses) means a child did the retrieval, and your verification clauses reached it only as a paraphrase.

## Repo-wide baseline

A repo-wide check needs a repo-wide BEFORE, or its output cannot be classified. Snapshotting the target establishes nothing about the other files in the tree, so a modified neighbour is equally consistent with agent overreach and with uncommitted work already sitting there. Absent a baseline the natural reading is that the agent did it, which is an accusation about work someone else left behind. Where a suspect file has no baseline, its mtime against the agent's run window settles it. Measured 2026-09-20 on a three-pass CLAUDE.md refresh: three modified files were read as surplus writes from a single-file dispatch and were 2-3 days old, from earlier sessions.

## Surplus writes

An agent given one file sometimes edits neighbours it judged related, and its report describes only the assignment. Measured 2026-09-12: an unhobble-instructions run on a CLAUDE.md also rewrote two .claude/agents/*.md definitions, mtimes inside its run window, none of it mentioned. The edits were coherent and on-topic, which is what makes them easy to wave through. Judge them as unreviewed work that arrived unannounced, and hand the call to the user, since reading well says nothing about whether they were wanted.

`git status` cannot see the other kind of surplus write: a copy the agent makes outside the repo. Rewrite agents back the target up before editing, unasked, to a generic name in `/tmp` (`<file>.before.md`, `<file>.pre-condense-<date>`). That causes two failures. First, a target holding credentials (a `CLAUDE.local.md`, an `.env`-adjacent doc) now sits in a world-readable full copy that outlives the session. Second, a generic name can be the very path you snapshotted to, so your baseline silently becomes the agent's and every later diff compares the agent's work against itself. Measured 2026-10-28: three passes on a gitignored file of production credentials left three full copies in `/tmp`, and the third overwrote the caller's own pre-dispatch snapshot. Snapshot to a path unique to the dispatch (the run id or a `mktemp` name, since `<file>.before` is the generic name an agent may back up to). After the agent returns, list what appeared in `/tmp` and the scratchpad during its run window (`find /tmp -maxdepth 1 -newer <your snapshot>`). Delete copies of a secrets-bearing target, and name them in the report if you keep any.

## Measurement tools

**Byte counts** are a screen for the crude failures and nothing more. A drop contradicting a growth claim is obviously wrong; the reverse direction passes silently, since a rewrite holding `net`, `gross` and every label while inverting the arithmetic loses no bytes at all. When you dispatched a rewrite pass specifically, `../../unhobble-instructions/references/verifying.md` holds failure analysis and control forms.

**There is no keyword form of the verification question**, which is why the token-diff step was removed from the skill rather than qualified. Whether a rewrite kept a file's meaning is settled by reading the original's sections against the rewrite's and naming what each one lost: a search over vocabulary returns a number whose size is set by tokenisation rather than by damage, and every recorded attempt to interpret that number has produced a wrong verdict. 📖 `../../_shared/references/two-tier-condense.md` for value-shaped content (commands, error strings) that must survive verbatim, where an exact-match check before dispatch is the right instrument.

## Measurement history

A `comm`/`grep -o` sweep of backticked spans has driven a wrong verdict on every recorded occasion (ten CHANGELOG entries; the last returned 413 "losses" that were 23 rules). The number reads as a finding and is an artifact of tokenisation. A number an order of magnitude too large makes a patchable run look systemic; one too small makes real loss invisible.

## Pointers and destinations

A pointer resolving is not the same as a pointer verifying. Four patterns cause this to break:

**Destination never written.** A relative pointer resolves against the reader's cwd. Checking from repo root while the file sits a level down reports every companion missing. Either the destination was never written, or it was written where nothing resolves to (a sibling `.claude-companions/` one level up is common). Both leave the source reading as clean extraction with facts gone. Open the destination and look for the content there.

**Destination holds unrelated content.** The pass deleted a section and cited a destination holding something else, so every pointer resolves — "resolves" answers "does the link work," not "does it hold the facts." Grep the deleted passage's identifiers against the destination and expect partial hits from general vocabulary while specific mechanisms are absent.

**Destination was never written because the pass says it already held the content.** The other three patterns assume the pass *wrote* somewhere, so every check above opens a destination the report names as new; this shape produces none. The report instead justifies a deletion as removing duplication: the companion "already has the full content", this was "redundant with" an existing section, the pass "only deleted the duplication". That is a real and licensed move (`condense` calls it cross-file dedup), which is exactly why it passes review — a destination with a clean `git status` reads as *untouched because nothing needed moving*, indistinguishable from *untouched because nothing was moved*. Measured 2026-09-03: an `unhobble-instructions` pass cut a 31KB file by 44%, reporting "the companion file already held the removed material; this pass only deleted the duplication" — the companion was byte-identical to its pre-dispatch snapshot and all 17 deleted headings returned **zero** matches in it. The check is the survivor, not the diff: take each deleted section's heading or primary symbol and grep the named survivor for it, one lookup per unit. A single zero settles it, and a wall of zeros means the justification was invented rather than merely optimistic. Grep that file whenever a report explains a deletion by saying another file already covers it.

**Stale content.** A structural skill preserves outdated facts because preservation is what it optimizes for. A gotcha moved verbatim into a companion, stale claim intact, passes structural checks. Spot-check time-sensitive claims (branch names, dates, counts, status) against the live codebase, not the original file alone.

When the dispatched skill MOVED content rather than only rewriting it, read 📖 `../../_shared/references/verifying-a-relocation.md` before reporting clean. Relocation defects are outside the rewritten file — a link whose `../` depth no longer resolves, a documented glob that still matches after it stopped covering, a destination nothing in the project cites, and a pointer that resolves but is worded for a different moment (found only by that file's reader-task walk).

Measured 2026-09-25: a brief that checked the destination only after the move got 12 deleted narratives reported as moved. Requiring an append, then a `grep -c` of a distinctive phrase at the destination, before the delete got four real moves.

## A rewrite is also a research report

Every loss-focused check reads the rewrite for what left. None of them see what *arrived*. A template-conform pass has sections to fill — Files, Status, Enforcement, an example — and where the source is silent the agent fills them from what a repo like this usually has, in the same confident register as the parts it copied faithfully.

Two passes on one doc set on 2026-09-04 invented, between them, four file paths, two test targets, a worked customer example, a "live" status on a feature that was unshipped, and an "awaiting customer" on a customer with nothing to await. None was flagged, and all of it sat inside prose that was otherwise accurate.

So after walking the original for what left, walk the rewrite for what arrived: every path gets an `ls`, every status word (live, shipped, enforced, blocked) gets read against the source that held it, and every example or figure absent from the original is asked where it came from. The research spot-check rule applies here in full — the difference is that a rewrite's fabrications sit beside real content copied from your own file, which is the most credible place a fabrication can sit.

Suspect this when the rewrite has a Files or Enforcement section fuller than the original's and you have checked only that nothing was lost.

**A column or slot the rewrite added is read cell by cell, separately from the walk for loss.** The SKILL.md's "rewrite is also a research report" check names paths, status words and examples, and a reframed table carries none of those — it carries a *What Happens* or *Cause* column the original never had, which the agent had to fill for every row. Filling from priors produces mechanisms that are wrong in ways only a test exposes (a zsh glob described as silent when it aborts loudly, `git show HEAD:` called the staging area, a positive-control tell inverted), and they sit in the same register as the rows copied faithfully beside them. So when the after-file has a column the before-file lacks, read that column on its own and ask of each cell where it came from; a cell the source can't account for is `—` or a correction, and a row-walking reviewer with the original open will find the ones a grep for dropped rows cannot.

**A causal claim about where a value comes from arrives wearing none of those three markers, and still has to be checked.** `unhobble-instructions` rewrote a verified line — fixed thresholds for a heat-map's bands — into "config-driven thresholds", softening exact percentages to "roughly" on the strength of a mechanism it never traced. No config file held those numbers; grepping `config/*.php` for the feature found nothing, and the only same-named hits in the codebase belonged to an unrelated module. The agent's own report described the edit as routing to config as source of truth — confident and wrong. It passed because a reworded version of a line that was already there is the least suspicious shape available: no new path, no new status word, no new figure, so the arrived-content walk has nothing to catch it on. The global rule "an EXPLANATION is a claim too" already covers this; what this file was missing is the reminder to point it at rewrites specifically: **for every "because", "driven by", or "resolves via" a rewrite adds to a line that was merely reworded, open the thing it names** (the config file, the service method, the table) **before letting the softened wording stand.** The asymmetry is worth carrying alongside the tell: a wrong fix gets caught by the next run; a wrong explanation outlives the bug and sends the next reader to the wrong layer.

**A reshape can damage the document while every fact survives, so a survival check passes it.** Turning wide table rows into entries gives the agent new labels to fill and new line breaks to place. On 2026-11-04 a haiku restructure of a task doc set ran two bullets together onto one line (`…pass.- **…`) and put what the builds did under a `Who decided:` label, while a check that every version, date and hash survived came back clean. After a reshape, grep for bullets fused mid-line (`[.)]- \*\*`) and read each labelled field against its label, since a label asserts something its content may not.

**A claim another file has since overturned survives every per-file pass.** Each agent sees only its file, so a gotcha stating an old measurement as current reads correct to it. On the same set, a decisions file kept "a reload does not swap a running mod" (2026-10-12) after three passes, while a sibling held the 2026-10-16 measurement that overturned it; only a reviewer reading across files caught it. On a multi-file set, give the reviewer the pairs of files that make claims about the same subject.

## A fact leaving the file

A fact leaving this file is only a loss if this file was its home. A rewrite skill's capture filter deletes what a reader can derive (the code holds the value, the doc holds why it matters), so a deleted config key, error code or symbol is usually the pass working. Before counting one as lost, look for it where it lives: the project's CLAUDE.md, a companion reference, the source. What survives that check is content nothing else records: a decision's reasoning, a rejected alternative, what an incident cost.

## Judgement passes and reworded cells

One four-agent run over a task-doc set inverted two statements, wrote a recommendation the doc's own decisions had retired, replaced a status line with an invented one, and reported a 1% no-op. What worked was moving the largest section out verbatim. A pass whose entire deliverable is a judgement about whether each rule earns its shape fails in a way the report hides: the verdict arrives with confident reasoning built on a figure nobody took. Dispatch it anyway, since it often lands, but read its basis rather than its conclusion. Every changed row of a reworded cell that carries reasoning gets read against the snapshot.

## Translated text

A translation passes every automatic check (keys, placeholders, types, tests) while saying the wrong thing, so each line is read beside its source for who acts, on what, by when, how much and on what condition. Fifteen Haiku translators on one shop (01/01/2027) passed theirs with a whole order held where the source held one item, "expected by" for a latest date, a return count for a refund count, and three different words for one thing. A word list shared by every translator, extended as the reading finds new terms, keeps the next batch from repeating them.

## A brief is a range in both directions

Overshoot is the same miss and arrives labelled as a win. An agent briefed to cut to a *range* reads the number as a floor to beat. Rank the returned files by how far each landed from its brief and spend the meaning-read budget on the outlier first, in whichever direction it missed. Overshoot shows when an agent's report states its result as exceeding the target rather than as landing in it.

## Judgement dispatches

A verdict about the world (does X overlap Y, should these merge) has no artifact to diff, and its reasoning reads as thorough because it is fluent. The tell is an agent citing one doc's content as evidence about a second doc: a gotcha that only appears in doc A, offered as proof that A and B overlap. That means it pattern-matched on shared vocabulary rather than confirming the cited fact is present in both files. Before accepting a verdict that changes what you do next (merge, delete, escalate), open the specific files the reasoning rests on and check the quoted evidence is present where it is claimed to be.

## A verifier reading the same scrambled text

When agents summarise a designed PDF (a brochure, textbook or InDesign export) from its text layer, a verifier handed the same text inherits its scrambling: it can miss an error the text hides and overrule a correct claim. Measured 20/12/2026: a verifier lost the word "atas" in a scrambled table and flagged a correct line, and 7 of 7 disputes went with the page image. Settle a disputed claim on the rendered page (`pdftoppm -f N -l N -r 110 -png`), never on the text.

## Coverage verdicts

A coverage verdict ("this sentence answers that requirement") comes back lenient. Haiku maps a requirement to any sentence on the same topic, so "audit log of changes to settings" gets marked as covering "masking changes must be permission-controlled and auditable". At hundreds of rows, run a second strict pass over every row marked covered, with the test in the prompt ("would a reader of only this sentence know this specific requirement is met?") and one real rejected example as calibration. Measured 2026-10-14: a first pass over a 1,352-row requirement register passed two points a reviewer had caught by hand, and the strict pass moved about 70 rows from covered to gap.

## Revert or patch

Enumeration decides this, and it is the first question rather than a qualifier on a symptom. A run whose every defect you can name, locate and restore is contained, however many defects there are; a run you cannot characterise is systemic at one. Write the re-dispatch prompt and read it back — if it is a specific list of facts to preserve, that list is the patch. Reverting discards the structural work the pass delivered, which a patch keeps: a rewrite that fixed section ordering and halved byte count has delivered something a patch preserves and a revert re-earns from a non-deterministic pass that can fail differently.

Symptoms — whole sections gone, a claimed companion never written, numbers contradicting the report — establish that something is wrong and never that the rest is worthless. Reaching one before the enumeration test is how a contained run gets reverted: the symptom reads as authorisation and the test that would overrule it is applied to a case already decided.

A sectioned read hands you the enumeration directly — headings and claims, which is the unit a re-dispatch prompt names. Reverting is for a rewrite you cannot characterise at all, and that is rarer than it feels while holding a list of real losses.

Snapshot the agent's OUTPUT before reverting, not just the pre-dispatch baseline. A revert overwrites what the agent made, and that copy exists nowhere else. It costs one `cp` command and is the difference between a reviewable call and one the user takes on trust.

A second run of the identical prompt is the cheapest control. These passes are non-deterministic, so re-dispatching unchanged produces a different rewrite. Comparing the two tells whether a finding is about this run or the metric you screened with. A metric scoring one read and judged sound worse than the other invalidates itself and its verdict.

When patching, restore the fact, not the bytes. The snapshot holds those bytes in the shape the pass existed to change. Pasting verbatim undoes the dispatch locally while reading as repair because the text is provably original. This bites hardest on rewrite passes: a `❌ NEVER / ✅ ALWAYS` table restored into a file `unhobble-instructions` just converted to prose puts back the exact shape removed. What does this passage tell a reader that nothing else does? What form does the rewritten file use? Carry the first across in the second. Facts a model cannot derive (real identifiers, exact error strings, measured numbers) have to survive somewhere; the enforcement scaffolding around them usually does not.

A snapshot preserves what the file claimed, never what is true. A "restored" fact needs checking against the system, not the baseline. A value the pass dropped because it aged is indistinguishable from careless deletion, and confirming "it came back" is diffing the artifact whose accuracy was never in question. Anything that can change — versions, counts, hostnames, expiries — gets re-measured at its source before patching. Where measurement is out of reach, state what you restored unverified. 📖 `../../read-summary/SKILL.md` § What Task Docs Are and Aren't for the usual direction of doc-vs-reality, which reverses here.

"Systemic" is a verdict reached only after the full read. Symptoms (dead pointers, missing sections, byte contradictions) establish something is wrong, never that the rest is worthless. Only the full read separates a good rewrite with one bad pointer from a genuinely untrustworthy pass. Reverting is irreversible, so every fact in the case for it owes the three costs the meaning-survives check charges: the section you expected it in, the lines you read there, and why the prose you found doesn't cover it. A list you cannot pay them for is a list of searches rather than of losses. Before recommending revert, could you find the claim in the current file's actual text? Grepping for it is not the same as reading it.

## A small gain is not a reason to revert

Measured 2026-10-10: a condense that saved 1.9 KB and dropped six live passages was reverted whole, when patching them was the call.

## Patching: placement, instrument, and scope

**Restoring a fact into the section the agent left it in inherits that placement as correct.** Patching restores the fact in the new file's shape, and for a templated doc type "shape" is a placement question as much as a wording one. Check the destination section against that doc type's own template (`task-summary`'s `references/templates.md`, a SKILL.md's canonical layout) before writing the restoration. Measured 2026-09-11: a `current.md` restructure correctly flagged nine closed items whose detail had been compressed away under "Next Steps", and the patch correctly restored every fact — back into "Next Steps", whose template shows every canonical example as `[ ]` open work. The items were `[x]` ✅-complete and belonged in "Last Session". The loss was caught and fixed; the placement error survived the patch and needed a second pass after the user asked "but it should disappear." A fact that is true, well-worded and in the wrong section is still a defect, and the fact-survival check cannot see it.

**The instrument that produced your loss list decides whether it is a list at all.** A hand-picked `grep -c` over tokens you chose feels categorically unlike a mechanical sweep — you selected each one, so its output reads as deliberate evidence rather than a screen. It is the same instrument: it answers whether a string left a file, never whether the fact left the project, and it cannot see a fact that survived reworded or one you did not think to grep for. Measured 2026-09-03: eight greps produced a confident loss list, five of the eight were in `CLAUDE.md` or derivable from code, and a legitimate restructure was destroyed over what turned out to be one session-log row. Open the rewritten file's sections whenever your evidence for "systemic" is a set of greps you chose.

**Deciding to patch is a different decision from deciding what to restore, and the first one's evidence gets spent on all of it.** Finding two or three real losses proves the pass was worth patching; it does not clear everything the diagnosis swept up alongside them. Once "this needs patching" is settled, the pull toward restoring reads as diligence continuing rather than a new judgement starting, so a paragraph gets pasted back because it sat next to a real loss. Pay each candidate the same three-cost test — what would a future reader fail to conclude or do without it — and where the condensed version already states the rule, restoring the longer one is re-inflating prose, not recovering a loss. Measured 2026-09-10: a `CLAUDE.md` rewrite legitimately needed patching for a dropped dated incident and a superseded-but-load-bearing block, and the same pass also restored a paragraph whose every rule had survived condensed — undone only after the user asked three times what was actually lost. Restore a passage only when you can name what a reader loses without it; reading as more detailed is not a loss.

## Your own write as baseline

Two measured cases behind the pre-dispatch rule that a recent write of your own is as dangerous a baseline as a peer's.

**After a failure (2026-09-01).** A re-dispatch landed while the tree still held a bad write mid-revert. The agent opened the truncated file, worked from it, and reported "no rows dropped" — true against the baseline it actually saw, and worthless as evidence about the file you think you have.

**After a success (2026-09-11).** The recurring shape, and harder to catch because nothing about it feels like a correction. A four-file refresh finished Pass 1, the caller patched one thing the pass got wrong, then dispatched Pass 2. That agent had already opened the target before the patch landed, so it re-gutted a restored `<!--LLM-CONTEXT-->` block and reported honestly against its own pre-patch baseline. The same block needed restoring twice in one run.

The asymmetry is why the second keeps happening: a patch applied minutes ago reads as obviously current, so the re-read feels redundant exactly when it is load-bearing. Stating the rule again does not fix it: put the post-patch counts in the next prompt as numbers the agent must check before editing, which moves the catch to the party that can still see the mismatch.

## If the user has read it, verification is done

Verification exists to tell them whether to trust the result. Auditing after they've looked themselves re-answers a question they answered. If you have a real defect in hand (a dead pointer, a known-wrong fact), state it in one line and leave the call with them rather than acting on it.
