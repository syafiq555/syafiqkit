# Reading the File as a Document — the six questions expanded

The six questions live in `SKILL.md`; this file gives each one's meaning against a real file, and the sampling-bias trap that makes a whole-file read look thorough.

## Grading an outside source before you adopt it

When an outside source (an article, vendor guidance, an audit report) motivates the pass, search the project's decision records for that source before adopting anything from it: a team that met it before has graded it, and that grading stops a rejected claim returning in new words.

This has happened: a session worked for hours from an article whose verdict already sat in the repo, then wrote a restatement into a skill that *inverted* it.

A prior verdict also records which **lever** was rejected rather than which outcome — "we rejected cutting 80% of the rules" usually means the cut alone doesn't hold, not that a large cut is wrong.

A source the pass leans on gets the same end-to-end read as the target, since a summary from memory is plausible, specific and wrong in the details that decide the rewrite.

## The four shape questions

**What does this make a reader do, in order?** Where the physical order disagrees with the execution order, a reader meets rules before there's anything to apply them to and mostly won't carry them that far.

**Where does each rule sit relative to the moment it's needed?** A correct rule in the wrong place fails as reliably as a wrong one — commonly a warning stacked above the branch it governs, or a mandate in a path most invocations skip.

**What does it say more than once, and do the copies still agree?** A rule in three homes is three sessions patching the same miss without retiring the previous patch, and collapsing them beats sharpening any one. Copies drift as well as duplicate: two statements of the same fact hundreds of lines apart can contradict outright.

**What would a reader who absorbed all of it default to?** Not what any row says — what the balance trains. Twenty mechanical rows beside one judgement sentence produce a reader who reaches for the instrument every time, because the instrumental options carry concrete shape and the judgement is a line they scroll past.

## The two content questions

**Which enumerations are standing in for one principle?** Twenty rows each naming a way to have erred usually encode two or three mechanisms, and the mechanisms cover cases the list never anticipated. An enumeration is raw material, not a finding.

**What does a reader need every invocation, and what twice a year?** A rule governing a routine choice has to be resident and absorbed before it applies; a fact someone reaches for while already holding the failure (an error string, a command, an ID) can move behind a pointer. The first kind deferred is a rule that only fires after someone has violated it.

## Sampling bias

A verdict on a sample is a claim about that sample: "well-shaped" after skimming several tables says nothing about the sections never opened. A large target invites this, and a file announcing its own recent restructure reads as already done. The question then drifts from *are these rules judgement dressed as mandate* (this pass) to *is this file big* (`condense-claude-md`).

A marker count locates candidates and nothing more; the densest file is often the healthiest and the one with no markers can be the badly shaped one. Only reading settles it. On a large file, "there are no clusters" is a guess until a conversion has been attempted on at least one table; a failed attempt is evidence.

## Drafting a new file

Drafting a new file under this lens: there is no baseline to diff, so the six-question read happens while drafting and again on the finished file, judged against the file itself.
