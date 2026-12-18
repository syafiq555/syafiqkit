---
name: condense-claude-md
description: >
  Shrink a bloated CLAUDE.md: strip verbose WHY columns, discoverable content and redundant tables. Use
  whenever a CLAUDE file has grown past about 200 lines or 40KB, even if they never say "condense".
  Phrases: "condense", "shrink", "trim", "make CLAUDE.md shorter". Removes excess only; it does not add content.
---

# Condense CLAUDE.md

Fewest tokens for the same or better meaning, never fewer at the cost of meaning (📖 `../_shared/references/writing-style.md`). Maximum information density: every line must earn its place, readable in under two minutes, though density is measured after verifying nothing load-bearing left with the bytes, not instead of that check.

**This skill owns CLAUDE.md size policy: thresholds and split decisions.** No other skill or agent carries its own number. `claude-md-pruner` delegates staleness and duplication here; `condense-task-doc` owns task docs on the same principle.

## First output: the section table {#section-table}

**Before any backup, peer check, draft or cut, on a file over its trigger, print a table: each `##`/`###` section, its bytes (`awk` per section), and the moment a reader opens it, as `section | bytes | moment` with all three columns filled, in your reply text.** Then decide from it. A file whose sections serve three or more different moments, or that word cuts alone will not take clearly under its trigger, is split by moment in this same pass, with no question asked; the table decides, never how few bytes the file is over. A file over its trigger whose sections serve only one or two moments is trimmed by the cut-until-a-fact-would-go rule below, splitting only if that leaves it clearly over. A file under its trigger is left alone and the pass says so, except a layer-named or dense file, which `#split-decision` splits or restructures. 40 KB means 40,960 bytes. A skill's `references/*.md` that a run reads first is a target like any CLAUDE.md. **Tell: you have written a condensed draft and printed no table.**

## When it applies {#trigger}

**Trigger: over 200 lines or 40KB** for root CLAUDE.md and every `CLAUDE.local.md`. The local file is appended to CLAUDE.md and loads every session, so "overage expected" is no reason to skip it: on 2026-10-19 a pass declined a 418-line / 55 KB local file, the user rejected that, and the fix was a router of about 230 lines, still over and due another trim toward 200, with verbatim moves into the gitignored `.claude-companions/local/` (credentials can follow). Subdirectory CLAUDE.md layers have more slack, same logic. **40 KB is the ceiling that triggers a condense. A condense has no landing figure: it cuts until the next cut would remove a fact a future session acts on, then stops wherever that is** (the user, 20/11/2026: "Should always go with no budget"). Write an intake rule into the file (new incidents go to the companion owning the topic; the file takes one principle line and a pointer), never a landing figure: a number written as a target reads as a floor, and a file condensed only to just under its figure is back over within days (a global CLAUDE.md at ~39.5 KB was over 40 KB again on 23/10, 27/10 and 06/11/2026). The same holds for a budget the file declares itself (📖 `../_shared/references/declared-budget.md`). A pre-existing `.claude-companions/<shared|local>/CLAUDE-*.md` is a condense target too: on a bare invocation, `Glob .claude-companions/**/*.md` alongside `**/CLAUDE.md`.

## Before You Start {#ownership-gate}

**Check ownership:** this rewrites whole files. Judge by diff content (📖 `../_shared/references/diff-ownership.md`). A dirty file is a baseline, not a blocker; what stops the rewrite is a **peer's uncommitted work**, which a pass destroys unrecoverably. Identify a live peer before bytes reach disk (📖 `../_shared/references/cross-session-messaging.md`).

Check here, not in the caller: the skill is reached directly, via `haiku` and via `claude-md-pruner`'s handoff, and a caller's check does not cover it.

## Judgment Framework {#judgment}

### Scope: Global vs. Local {#seam-test}

A framework, test-runner or harness row is *true in every project using them*, even when a few local file hits make it look local. Ask: **would this hold if this codebase didn't exist?** If yes, it goes to global `~/.claude/` or a shared companion. The test is where a fact is *used*, not where it is *true*.

### Content: Keep or Cut {#cut-criteria}

Remove content with no checkable consequence if missed:

- **Non-local rules**: restatements of framework or global policy, sections duplicated from global `~/.claude/CLAUDE.md`, generic best practices, discoverable trees (`routes/`, `EventServiceProvider`). A task-doc index (`tasks/<domain>/CLAUDE.md`, one row per folder: what it owns and where mix-ups go) is exempt from the derivability and seam tests, since `ls` gives folder names but not boundaries. Tighten words inside a row only; never delete, fold into prose or move a row, turn the table into bullets, or drop a row because the root doc table also names the folder.
- **Non-concrete content**: changelog entries, empty sections, WHY columns whose pairing is self-evident. Self-evident means a command reconstructs it (`ls`, `grep`, `--help`, the manifest). A reason with no such command (a PHP version quirk, a harness's restore behavior, a rule existing only elsewhere) stays, however short. "A competent reader would know" is the sentence written just before deleting a fact the reader could not have known.

Route feature-scoped or decision-grade rules to task docs via `update-claude-docs` rather than deleting. Keep every rule whose removal would repeat a real past mistake: a wrong path that caused a bug, counter-intuitive behavior (Shopee's `error:""` on success), sharp edges specific to THIS project, non-obvious ordering. A rule at a step that cannot be undone (commit, push, post, send, delete, create in a live system) stays at that step: a pointer there counts as a loss (`unhobble-instructions`: safety-critical prohibitions stay resident).

### Splitting vs. Restructuring {#split-decision}

Size is the first test, not the only one: a file can be under budget yet wrong. Ask: **what must a reader already know to decide this file holds their answer?**

- A subject-named file (`auth`, `media`, `migrations`) answers that from the pointer alone.
- A layer-named file (`backend`, `frontend`, `utils`, `misc`) answers nothing: it is true of everything a reader might be doing, and every gotcha plausibly belongs. Split by subject regardless of line count, matching any sibling already split that way.

A dense file under budget: restructure in place with `{#anchor}` subsections grouped by reader-search axis (where they are when the symptom hits), not subsystem. If a section's entries share no reader (headings would make sensible separate filenames), split. Decide this before compressing, from the section table above (a `refresh-instructions` run decides it before its Pass 1).

A split producing multiple companions is index-based by default: a thin router names which sibling answers which symptom, since a list in the parent is hand-maintained prose that goes stale silently. A split or new companion whose topic overlaps an existing one gives both a `Not here: <topic> → <file>` line under their opening line: the split is the moment both topics are known. 📖 `references/split-decision-tree.md` (lever selection, index-file shape, pointer requirements).

### Compression: In-Place {#compress-in-place}

These conversions are house style and apply everywhere:

- Long multi-sentence rows → one tight sentence
- Nested sub-tables → flat
- "Never X" + "Always Y" + WHY paragraph → single ❌/✅ row
- `Symptom | Cause | Fix` redundancy → state mechanism once
- Incident narrative → mechanism + class-name pointer only
- `⚠️` prefix on a callout → delete the emoji, keep the bolded claim as the lead. Never write `⚠️` into a CLAUDE.md.

Collapsing `Symptom | Cause | Fix` to prose is legitimate when clearer. What *must* survive: Cause cells hold greppable specifics (exception class, exact expression, `See <Class>` pointer). Renaming kept columns breaks positional `awk` checks.

The house-style opinion is what this plugin holds correct (📖 `../_shared/references/adopt-vs-impose.md`). Prefer bullet lists over tables for prose rules. Lead with the rule, not context: "Use `&&` not `||` for idempotency", not "When checking conditions, prefer…".

## Hard Rules

- **Strip tool-output wrapper artifacts.** A `Read` result wraps file content in `<content>` tags; full-file rewrite can carry the wrapper into `Write` as a literal trailing line. Confirm after writing: `tail -c 40 <file>`.
- **Preserve all `{#anchor}` IDs**: other files link to them.
- **Preserve the opening line under H1.** It reads as boilerplate but is what `/init` mandates and grades a re-run against; trimming it makes the next `/init` report non-conforming.
- **Preserve `[TBD]` headings and `[SOURCED]`/`[INFERRED]` tags.** They mark gaps and sourcing decisions; deleting one destroys the record that the gap exists, and something else depends on it though it looks inert.
- **Don't invent content**: only restructure. If unclear, compress rather than rewrite meaning.

## Verification {#verify}

**Before reporting, read 📖 `../_shared/references/two-tier-condense.md` § Verify and run it:** a separate pass of old against new, reading for a rule whose scope or force changed. One dropped word can widen a rule while every heading, anchor and pointer still matches. **Tell: your proof that nothing was lost is a count.**

Report `wc -l` and `wc -c` before and after, both, every run. A line drop with bytes flat means content moved, not deleted. These figures say how much to account for, never when to stop: a byte drop past ~10% means content left (name where it went), and past ~33%, name the rules judged non-essential and why. A cut that crosses either figure carries on while narration or movable stories remain (20/11/2026: two condense runs stopped at 9.6% and 8.4%, citing the ~10% line, on files still at 240 and 342 of 200 lines). If an extraction went to a companion or subdir, that destination should have grown by roughly what the source lost: shrink on both sides means content went nowhere.

After any split, cut or move that touched a pointer, anchor or companion, run `python3 -I ${CLAUDE_SKILL_DIR}/../task-summary/scripts/doc_contract.py --companions <root CLAUDE.md>` and fix its errors before reporting: this is where a pointer loses its file or `{#anchor}`, or a companion loses its last pointer.

A pass that stops while a line still holds narration, repetition or a movable incident story has not finished. Report the stop by its reason ("every remaining line carries a fact"), never by a byte figure reached. If still over 200 lines or 40KB after compressing, split rather than ask what to cut (file organization needs no permission when it improves what loads when, 📖 `../refresh-instructions/SKILL.md` § Key Principles; the split judgement is in `#split-decision`), and check both: a file can clear one budget and miss the other. When growth is the diagnosis, report headroom in days, not bytes: "6KB left, ~4 days at observed rate" (history: `git log --format='%h %ad %s' --date=short -N -- <file>`).

Extract first column of old/new (`awk -F'|' '{print $2}'`), `comm -23` them, confirm each against diff. After a split that moves text verbatim, compare whole lines too (OLD is the pre-split file, NEW_FILES every file the text moved into): `comm -23 <(grep -v '^[[:space:]]*$' OLD | sort -u) <(cat NEW_FILES | grep -v '^[[:space:]]*$' | sort -u)` must list only lines you edited on purpose; run it and `doc_contract.py` before reporting. Confirm the last line is real content (not a `</content>` tag, see Hard rules).

## Traps {#traps}

⚠️ **"Moved to a companion" is the claim most worth disbelieving.** A pass that deleted rows and one that relocated them leave the same shrunken source, and only the destination shows the difference, which nobody re-opens. Measured 2026-09-01: a 46KB condense claimed thirteen rules moved; the companion held zero and they existed nowhere in the tree. Take a distinctive token per row *before* dispatching (a symbol, constant or measured figure, e.g. `CATEGORY_ORDER`, `landed_house`), then sweep the whole tree for that list afterward, since a rule can land in a *different* companion than claimed.

⚠️ **Reordering a numbered list is a renumber, and a renumber owes its own citations a repoint: deleting one as "dead" is the move that looks like tidying.** Every `rule N` / `Step N` citation now names a different item, and the file still reads as a clean sequence; a citation whose number went stale presents as obsolete cruft when the reorder is what made it fixable. Measured 2026-09-15 reordering `hooks/RULESET.md`: one citation was deleted as dead (it named a live pairing between two rules), and a second, in an untouched section, silently pointed at the wrong rule. Sweep for the citation syntax (`rule [0-9]+`, `Step [0-9]`), never for the retired number: the old label is usually gone, so grepping it returns zero and reads as clearance, while the live breakage is a citation whose number still exists and now means something else. Read every hit against what the number names *after* the move. **Tell: you are deleting a cross-reference whose target number stopped matching, in a pass that changed the numbers.** Across files, a rule cited by NAME ("root `CLAUDE.md`'s fabricated-precondition rule") dangles silently, since anchor and 📖 checks cannot see prose citations: grep the whole tree for a rule's lead phrase before deleting it.

⚠️ **Cutting a claim's evidence while keeping the claim leaves an assertion the file cannot support, and it shrinks the byte count like a good cut.** Measured figures and dated incidents look like padding, but "this is the most-failed rule" is only load-bearing because of the numbers under it; without them it is an appeal to authority, and the next pass, finding an unsupported claim, cuts the claim too. Either keep the evidence or cut the claim it supports; never keep the claim alone. **Tell: your diff removes a percentage, a count or a date from a paragraph whose topic sentence still asserts that something was measured.**

⚠️ **After any split, `grep -c` each moved row against both files.** Copy-without-delete leaves orphans that survive invisibly: the pointer looks right and only the byte count disagrees. After a split (not an in-place restructure), read 📖 `../_shared/references/verifying-a-relocation.md` and run every check: a `../` link whose depth stopped resolving, a documented glob that no longer covers, a destination file nothing points at, and the walk of 3 to 5 real reader tasks by a fresh agent, since resolving pointers can still miss a reader's moment (§ Every pointer resolves and no reader's question reaches the rule).

⚠️ **A pointer's CONDITION is content.** Merging a list of `📖`s onto one line deletes every condition and keeps every path, so validity checks pass; consolidating pointers is what shrinking looks like, which is why it happens here, and the rational response to eleven undifferentiated pointers is to open none. Measured 2026-09-11: eleven companions collapsed to one bullet-separated line, four dropped outright, and agents would never read any of them, since a pointer is opened only when its condition says so. **Keep each pointer's trigger.** Where several share a section, use a table keyed on the MOMENT (`before you change a <title> or any JSON-LD → read the SEO companion`), with the deferral fact (the companion is read only when the condition holds) in its lead line, so the next pass reads the shape as deliberate rather than as verbosity to squeeze.

⚠️ **Verify pointer validity after reorg.** A changed `📖 <path>` is not automatically a violation: if a concurrent reorg left the old path dead, reverting to "preserve verbatim" re-breaks it. Check with `git status --short`: old path `D` (deleted) plus new path present means a real reorg. Then run the companion check from § Verification.

⚠️ **A section is a unit of placement, not a unit of genericness: judging it as one verdict deletes whatever minority did not fit the label.** A 145-line `## Transaction & Query Patterns` section was cut whole as "entirely generic". A section-level verdict is the natural shape for a report to take: it reads as decisive, and the mixed case is invisible inside it. About three quarters of it was generic (eager-loading before loops, `DB::raw()` not binding, basic `lockForUpdate`), and cutting that was right; the rest held three project-specific failure modes (a nested transaction that leaves state uncommitted, an empty-output directory check, a silent logger), one with a copy in a task doc and two with no copy anywhere in the tree. **Cut per rule, not per section.** Before cutting a rule that names a project-specific symbol (a class, a method, a column), grep the repo for whether it survives elsewhere: homelessness settles it. The cheap tripwire is anchor loss: diff `{#anchor}` slugs old vs. new before reading the report, since a vanished `{#transactions}`-shaped anchor is what surfaces a whole-section deletion.
