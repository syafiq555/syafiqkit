# Checking a pass: what has gone wrong

## After every pass {#after-pass-incidents}

- A patch made between verify and dispatch feels verified, but the next agent may have opened the target before it landed and silently revert it while reporting honestly against its own baseline.
- A condense agent given no verified facts can invent absences. 10/10/2026: one of five, given no verified facts, wrote "`party_capacity` is design-only" into a doc whose table and consumers both exist. A search that skipped `vendor/` or used a singular name for a plural table reads as absent.

## Rows turned into decision blocks (step 4) {#decision-blocks}

A template-conform pass can fill `**Rejected**` and `**Problem**` from what a decision usually has, so grep each added line and find it in the snapshot; one with no source is invented.

## Parallel agents {#parallel-incidents}

- 15/10/2026: an index pass folded Quick Start steps 1 to 7 into 1 to 4, reported its one in-file reference as handled, and left a sibling decisions file citing "step 1.3". 23/11/2026: a condense on a credential companion changed a symptom-router row to a heading that exists only in a sibling file and reported it as a fix; `/done`'s reviewer caught it.
- 11/11/2026: a CLAUDE.md condense ran beside its two companions' condenses, listing moved text for the caller to place, and nothing was lost. A Pass 1 agent once listed a sibling-bound "Money facts" block for the caller and deleted the only copy too (16/12/2026).

## What the between-pass reviewer looks for (step 6) {#loss-review}

- rules deleted rather than moved
- a claim reversed or credited to another source
- a hedge ("likely", "not proven", "untested") that went missing
- each dropped Tell, judged DUPLICATE or DISTINCT
- a rule now only behind a pointer, where the sentence telling the reader they have the problem went with the detail
- each extract's source sentence, where other files extract from this one

A condense that keeps every date, number and code span can still reverse a claim, and the bullets where it shows are those naming a wrong tool or a failed attempt, so compare those with the snapshot (📖 § Losses the between-pass reviewer exists for).

## Losses the between-pass reviewer exists for {#loss-incidents}

- **23/12/2026:** a condense kept every date, number and code span and reversed a claim: sessions that "missed the venv" and used another Whisper binary by mistake became that binary "is the one used". The agent reported nothing lost.
- **18/11/2026:** six unnamed rules vanished past every count.
- **20/11/2026:** about 50 facts were lost between a condense and its reviewer, found only by comparing the pre-condense snapshot section by section.
- **08/12/2026:** both `/done` reviewers found four rules moved behind a pointer, each with the sentence telling the reader they have the problem gone with the detail, that the refresh's own reviewers had passed.

## Restore before loosening (step 6a) {#restore-sweep-incidents}

What comes back is any rejected alternative, quoted wording, measured figure or stated reason whose loss changes what a reader would conclude, unless a 📖 pointer's destination holds it, proved by grepping a distinctive phrase there and quoting the hit or the zero. That rule alone pulls back closed-item detail, so the brief also names the facts to check (built from the reviewer's Pass 2 loss list) and says dated evidence of a closed item stays cut.

- **Destination check.** 04/11/2026: a frontend `CLAUDE.md` went 38.7 to 41.7 KB when Pass 3 restored relocated text as lost, duplicating its companions. 23/11/2026: a Pass 3 agent restored an effort-level bullet into a global `CLAUDE.md` because "the companion did not hold it"; it did, word for word. A grep at the destination shows the hit.
- **Condense does trim inside decision records** (10/10/2026: on two decisions files, Pass 3 restored 12 and 4 passages condense had cut).
- **Named facts, not a rule about losses.** On 19/12/2026 a Pass 3 brief that said "restore any rejected alternative, quoted wording, measured figure or stated reason whose loss changes what a reader would conclude" made haiku agents put back receipt numbers, closed-item times, backup file names and a dead "see the next item" pointer: two dated-record files grew 963 B and 1.5 KB and went back to the pre-Pass-3 snapshot by hand.

## Sending back a Pass 3 result (step 8) {#did-it-loosen}

The literal-span check is 📖 `../../unhobble-instructions/references/verifying.md`. Accept a result when its report lists every survivor with its reason, enforcement or `reason unknown` label, no literal is lost and the count dropped. Where the list or a label is missing or a literal is lost, send it back with those lines named. A count that did not drop goes back once with its survivors named, and then stands when each survivor has a fate (`process-details.md#deep-pass-3-brief`) or a `reason unknown` label. Take the labelled ones to the user. A manager decides the same way, so put this in its brief too.

## Word diff of outward-acting rules (step 8) {#word-diff}

A reword can reverse a rule while every gate passes (31/12/2026: "quote none as settled" became "quote these as open"). So where a file's rules make something leave the machine or act in a way that can't be undone, the caller reads its whole word diff before installing (`git diff --no-index --word-diff`). Each reversed line goes back to its original wording and the diff is read again; a file with many goes back to Pass 3 on `sonnet` from the step 7 copy.

## Body against description (step 8) {#body-against-description}

27/10/2026: a pass made `condense`'s body ask before a split its description calls automatic, and no byte, pointer or anchor check saw it.

## Re-measuring (step 9) {#re-measure}

- A `CLAUDE.md`: lines and bytes, plus `doc_contract.py --companions <that CLAUDE.md>` at 0 errors where it has companions (pointers, anchors, orphans), with no heading-anchor or "names no file" warning in a file the passes wrote. `doc_contract.py --companions` flags a shared companion's citations of root anchors when run on a `CLAUDE.local.md`, so that file takes a hand check: its pointers by `ls`, its anchors by grep.
- A task doc index: lines without Next Steps (over only by open Next Steps passes, reported with the backlog size, since `/task-docs` still flags the whole file) plus `python3 -I ${CLAUDE_SKILL_DIR}/../task-summary/scripts/doc_contract.py tasks/<domain>` at 0 errors (Quick Start size, both anchors, `not here:` targets, index rows), since readers stop there. A `taskDocs`-named doc takes `wc -lc` instead.
- A skill: `python3 ${CLAUDE_SKILL_DIR}/../ship/scripts/skill-limits.py <SKILL.md>`.

`${CLAUDE_SKILL_DIR}` is the `refresh-instructions` folder; it is filled in only in SKILL.md, so put the folder's path in its place.

## Irreversible-act survival {#irreversible-act-survival}

The step 8 reviewer is a fresh agent because a moved rule reads as kept to any reviewer who sees only the pointer, which is why the between-pass reviewer misses it. 28/11/2026: after twelve refreshes, the rule keeping customer data out of `ship`'s release captures, and the live-provider hold, survived only in references, and the between-pass reviewer had passed them.

A reviewer or fixer pass over an unhobble rewrite needs its policy in the brief (22/12/2026, the references pass: six reviewers told to flag "meaning lost" also listed every conversion that kept its meaning, such as "never an exclamation mark" turned into a positive form, and applying their list as given would have reverted the pass). The policy is the last bullet of `process-details.md#deep-pass-3-brief`, copied into the brief, and it says the conversion itself stays. Give the last review a diff of the fixers' edits alone, because a reviewer who sees restored original wording as new text reports it as an invented fact (a second reviewer on 22/12/2026 did, for 16 of 25 findings).
