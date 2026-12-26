# Verifying a rewrite

Read after rewriting, before reporting: the detail behind SKILL.md's Verifying section.

## Reading against the original

What verifies is reading the rewritten passages against the originals, side by side; reading the result alone confirms your intent rather than the text.

Some losses need a second, specific look. A fact you flagged as absolute before rewriting can survive in full while its force quietly doesn't, so ask whether it still *binds*: a prohibition kept under SKILL.md's fate (1) or (3) that came back as guidance needs restoring, not rewording, while for one rewritten under fate (2), look for the reason that now carries it.

Literals go missing even from a clean pass, so list the backticked spans in the snapshot that the result no longer holds (a two-line script; 21/12/2026: a pass that converted 38 command marks cleanly lost a session-check expression, a parameter type and a command's flag).

A hedge dropped on the way from a recorded fact to a rule is the same kind of loss: on 03/12/2026 "likely source, not proven" became a bold "Give the client the SiteGiant fix", and the report noted the overreach and kept it. Research on LLM rewrites finds a dropped qualified claim the commonest distortion (66%), with surviving claims drifting toward certainty and better prompting gaining little (Nnamdi et al., "Epistemic Erosion", https://aclanthology.org/2026.aacl-long.223).

And for each row whose decoration you removed, the test is whether the row's own sentence already said what the marker said; "the sentence explains the mechanism" is a different finding from "the marker is redundant", since a mechanism and a self-diagnostic answer different questions.

Then read your own output as its reader meets it (the rendered table, not the source line). A rewrite that grows into the longest row in its section, or ends with a clause explaining its relationship to the row above, has become the thing this pass removes, invisible in the diff and obvious on sight.

## Verification's blind spots

Each method misses a class of defect. An identifier sweep asks only whether a name, number or command disappeared; a claim restated into falsehood, a plausible wrong identifier swapped in, or a rule inverted with its vocabulary intact all leave every token in place. The question that catches these is what a reader would now DO differently: a passage intact in tokens but changed in meaning is the finding.

**Delegated agent passes are highest-risk.** An agent's report is graded by the instinct that made the original plausible-but-wrong, so it is blind to its own omissions, and "no facts were dropped" stays open until the orchestrating session settles it by a read, not a sweep: it walks the pre-edit original's sections in order against the rewrite and names what each one lost. Identifier extraction belongs *before* dispatch, as the protected list in the agent's prompt; re-run afterwards as the verdict, it fails as follows.

**The backtick sweep is a triage tool for work too large to read whole, not a substitute for reading one file.** On one target it misfires: a backtick regex extracts whatever sits between backticks, so prose like `` `code` does not help. 10 files…`` yields non-identifiers that cannot "survive", and a reworded rule carries none of its original tokens, so the miss list is mostly noise (on one rewrite, most of a 226-miss list against a file that had lost almost nothing). Bound its conclusions by what you could read: where the target is one file or a handful, the sweep only orders your reading. Opening the flagged sections and asking whether the CLAIM still holds dissolves most flags, and a miss list longer than the number of sections actually opened means that step has not happened. Only where a fan-out makes whole-reads impossible is the sweep the primary instrument, with the limits above.

**Deletion disguised as routing** is the costliest blindness. A pass can delete a section and cite an *existing* file the source already pointed at: the pointer resolves, no new file appears, and the report reads as tidying. SKILL.md § Rewriting has the grep that settles it before the cut. After the cut, a same-domain companion is not evidence it carries the same facts. A grep of the deleted passage's identifiers against that destination tests the claim, and a partial hit is likely, since a companion can hold a section's general vocabulary while missing the mechanism the deleted prose existed to state. Measured 2026-09-03: a pass cut 44% of a 31 KB file reporting "the companion already held the removed material", and all 17 removed headings returned zero matches in a companion the pass never opened.

**Rewording changes meaning while keeping tokens.** A rewrite that keeps an identifier and rewords the claim around it (relabelling kebab-case keys "camelCase", calling a hyphen-vs-underscore mismatch "case-sensitive") passes every grep. Delegation makes this likely, because the drafter is compressing prose it never verified against the codebase. A restated factual claim is therefore unverified until checked against the source the file describes, and one that can't be settled was better left alone.

**Delegated agent wrote nothing at all.** An identifier check presumes an edit happened, so every identifier "survives" when the agent narrated a rewrite and the bytes never moved. Whether the bytes moved is settled *before* the identifier check, not instead of it (📖 `../../_shared/references/verifying-a-write-landed.md`); the report describing a change is no evidence it occurred. The opposite also happens: on 20/11/2026 a `refresh-instructions` Pass 3 agent replaced a root `CLAUDE.md` holding two earlier passes' uncommitted output with one `Write`, against its brief, so check a whole-file write for an uncommitted diff that is not its own.

## Protected lists in dispatched passes

Measured 2026-09-11: an agent handed a "must survive" list deleted a protected sentence with a rationale attached, duplicated a rule it reported relocating, and dropped a dated incident, all inside a report claiming full compliance.

## Rendering, markup, and pointer defects

**Stripped prefixes break rendering.** The prose you rewrote usually sits *inside* something — a blockquote, a list item, a table cell — and the line-prefix marker carrying that structure is easy to drop along with the sentence it prefixed. Strip the `>` from a blockquote's lead line while the child bullets keep theirs and the intro detaches from its own list: every fact survives, every grep passes, the file renders wrong. A diff of line-prefix characters over the edited spans shows it.

**Corrupted delimiters hide in substring matches.** Inline markup breaks the same way but hides better, because the check you'd reach for is usually a substring match and a corrupted delimiter still contains the intact one. A doubled-brace anchor like `{{#anchor}}` matches a grep for `{#anchor}`, so an anchor sweep reports every anchor present while none of them actually resolve. Only an exact delimiter match (`grep -c '{{#'` for double-braces, etc.) or a read of the raw span separates them, so a passing presence check on markup is unfinished rather than clean.

A second form leaves the markup *intact* and damages its surroundings: a botched substitution produces `## Logging ## Logging & Audit Trail Audit Trail {#logging}`, and every anchor-presence check passes, a per-anchor loop hardest of all. Only printing the heading lines and reading them (`grep -nE '^#+ '`) finds it, so any pass that rewrote headings in bulk, especially one adding anchors to many at once, earns that read.

**Inbound links to the file may have broken.** SKILL.md's Verifying section covers both ends of a moved pointer. This page's checks read only the produced file, so a pass that moved content to a companion also owes 📖 `../../_shared/references/verifying-a-relocation.md`: a `../` depth that no longer resolves once both halves changed level, a documented glob that still matches after it stopped covering, a companion nothing cites. A pass that moved rules between files also owes that file's reader-task walk: a pointer can resolve and still be worded for a different moment.
