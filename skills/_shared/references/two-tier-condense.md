# Draft + Verify — Shared Execution Model

Referenced by skills that condense/densify existing files (update-plugin's Step 4, condense). Defines HOW to execute a condensation once you know WHAT to cut — each skill's own checklist stays skill-specific; this governs the draft/verify split.

## Why draft/verify split

Sentence-level condensation ("is this restatement or a distinct rule?") is a judgment call, and the read that produced the prose also "confirms" it: a rewrite can drop bullets from a section meant to stay untouched and still read as plausible. Only a line-by-line diff against the original surfaces that, so even inline, write the full rewrite first, then diff it as a separate pass.

**Drafting may be delegated to a `haiku` agent; verifying stays with the orchestrating session.** Haiku handles this restructuring well (measured on a 375-line CLAUDE.md, it cut 35% of bytes with the rules intact). An agent's closing report on its own rewrite is an artifact to check, never evidence. Drafting inline stays fine when the file is small or you're already holding its context.

## Draft

Rewrite the file (inline, or via a delegated `haiku` agent):
- Delegating → `Skill(skill: "syafiqkit:haiku")`, naming the target file and which checklist governs the cut (`condense`'s `references/claude-md.md` or `references/task-doc.md`, or the calling skill's own) in the prompt.
- What to remove or compress comes from the skill's own cut/keep checklist
- Hard constraint: what the doc/skill does (a policy, a default, a table's meaning) stays fixed and only how densely it's stated changes, so the draft's moves are reword/collapse/relocate/delete-per-checklist only
- Every number, count, version, and named quantity goes across verbatim, as written, because a recomputed, rounded or "helpfully" continued sequence still looks right while being wrong.
- Write mode depends on how much actually changes, per the calling skill's own rules: `Write` the whole file when most of it goes or its structure changes, and only when its uncommitted diff is all yours (copied aside first) and no brief says `Edit` only; `Edit` part by part when most of it survives, since a `Write`-rewrite just to preserve a file re-emits unchanged bytes, which is waste, and each retyped line is a line you can silently corrupt.

When delegating, the agent's prompt carries the content it must not lose, so extract every backtick-quoted identifier and bare number from the pre-draft original **before dispatch** and list them there. The list stays a prompt input rather than a post-hoc check: a token diff over a rewritten file returns a count set by tokenisation rather than by damage, and it has produced a wrong verdict on every recorded occasion. Verification is a sectioned read of the original against the rewrite — 📖 `../../haiku/references/verifying.md`.

## Verify — mandatory, never skip

A separate pass over your own draft, not a re-read of it — re-reading confirms it sounds plausible; diffing against the source confirms it's still true.

Confirm the bytes moved before judging anything (📖 `verifying-a-write-landed.md`), since a pass that wrote nothing loses no identifiers either. And a rewrite can keep every token while restating a fact into falsehood — relabelling kebab-case keys "camelCase", calling a hyphen-vs-underscore mismatch "case-sensitive" — so settle any factual claim the rewrite introduces in new words against the actual code, which is a question about the codebase rather than about the diff.

Verify against your pre-draft original:
- Diff with `git diff HEAD -- <file>` only if it was clean when you started. If the file is dirty, snapshot it first (`cp`) or diff against `git show :<file>` (staged) / `git show HEAD:<file>` (committed) — a dirty file makes HEAD the wrong baseline, and the failure is asymmetric: someone else's uncommitted edits appear as `-` lines, reading exactly like your rewrite touched a protected block. A `-` line whose text you recognize as an edit made earlier in this session is the wrong baseline, not a real regression.
- Read every `-` line, since that is where a loss shows: for each rule, warning, table row, or behavioral instruction it carried, confirm the same fact — not just similar words — survives somewhere in the `+` lines.
- A similar-looking pair reads as "reworded" and a "did the fact survive" scan misses a changed digit, so for every `-`/`+` pair that contains a number, count, version, or named quantity, diff the numbers character-by-character.
- When merging per-phase/dated tables into one living map, treat every merged row as a claim to re-verify, not a fact to carry forward. A per-phase table row is a snapshot frozen at its phase's date — a later phase changing that behavior does not retro-edit the earlier table. Where two sections disagree, the later-dated one wins; verify the surviving claim against current code before writing it.
- Scan the finished file for two surviving statements that contradict each other. A fact can survive the diff verbatim and still be false if later-dated content contradicts it. The older-dated statement is usually the stale snapshot.
- Scope creep, a "condensation" that changes what the file does (a policy, a default, a decision) rather than how densely it says it, is a correctness bug, not a style nit, so look for it.
- A surviving rule does not mean its load-bearing appendage survived — a `📖` cross-reference, a "this already happened" precedent example, or an exact command/value — because the sentence reads complete without these short trailing clauses, so check each surviving rule for one it used to carry.
- A dropped rule, changed number, stale-but-surviving fact, dropped pointer/example/exact-value, or scope creep gets fixed directly, in this pass.
- The finish line is a report of `wc -lc` deltas, where the ratio should drop or hold flat.

## When the pass redistributes rather than condenses

The identifier grep above answers "did this string leave this file", not "did this fact leave the project". Where the skill's job is to move detail elsewhere (`task-summary` pushing specifics from an index into its owning `decisions/*.md`, a split into a new sibling), a correct delegation reads as mass deletion.

So before treating a batch of missing identifiers as loss, ask where each one *should* live now, and grep the sibling files, not just the one that was rewritten. A term that moved to its owning file is a success; only a term absent from the whole set is a finding. Worth checking the same way: content that was session narrative in a header or `Last updated:` block, whose identifiers legitimately disperse into the rows that now own them.

A broad backtick-span regex also sweeps in commit SHAs, ticket ids and ordinary words, so resolve what a large missing count is made of before reporting it: a loss figure that dissolves on inspection costs more trust than the drop it was meant to catch.
