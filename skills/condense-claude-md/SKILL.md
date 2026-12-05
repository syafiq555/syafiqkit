---
name: condense-claude-md
description: >
  Shrink a bloated CLAUDE.md: strip verbose WHY columns, discoverable content and redundant tables. Use
  whenever a CLAUDE file has grown past about 200 lines or 40KB, even if they never say "condense".
  Phrases: "condense", "shrink", "trim", "make CLAUDE.md shorter". Removes excess only; it does not add content.
---

# Condense CLAUDE.md

Fewest tokens for the same or better meaning, never fewer at the cost of meaning (📖 `../_shared/references/writing-style.md`). Maximum information density: every line must earn its place, readable in under two minutes — but density is measured after verifying nothing load-bearing left with the bytes, not instead of that check.

**This skill owns CLAUDE.md size policy — thresholds and split decisions.** No other skill or agent carries its own number. `claude-md-pruner` delegates here for staleness/duplication; `condense-task-doc` owns task docs by the same principle.

**Trigger: over 200 lines or 40KB** for root CLAUDE.md, and for every `CLAUDE.local.md` too: it is appended to CLAUDE.md and loads every session, so "local memory file, overage expected" is the reading that leaves a 55 KB file untouched (measured 2026-10-19: a pass declined at 418 lines / 55 KB, the user rejected it, and the fix was a router of about 230 lines, still over and due another trim toward 200, with a "when you are about to X, open Y" table plus verbatim moves into the gitignored `.claude-companions/local/`, where credentials can follow). Subdirectory CLAUDE.md layers have more slack but same logic. **40 KB is the ceiling that triggers a condense. A condense has no landing figure: it cuts until the next cut would remove a fact a future session acts on, then stops wherever that is** (the user, 20/11/2026: "Should always go with no budget"). Write an intake rule into the file (new incidents go to the companion owning the topic; the file takes one principle line and a pointer), never a landing figure: any number written as a target reads as a floor, and a file condensed only to just under its figure is back over within days (a global CLAUDE.md refreshed to ~39.5 KB on 23/10, 27/10 and 06/11/2026 was over 40 KB again each time). The same holds for a budget the file declares itself (📖 `../_shared/references/declared-budget.md`). A pre-existing `.claude-companions/<shared|local>/CLAUDE-*.md` is a condense target in its own right: on a bare invocation, `Glob .claude-companions/**/*.md` alongside `**/CLAUDE.md`.

## Before You Start {#ownership-gate}

**Check ownership:** This rewrites whole files. Judge by diff content (📖 `../_shared/references/diff-ownership.md`); a dirty file is a baseline, not a blocker. What stops the rewrite is a **peer's uncommitted work**, which a pass destroys unrecoverably. A live peer can be identified before bytes reach disk (📖 `../_shared/references/cross-session-messaging.md`).

Check here, not in the caller — this skill is reached multiple ways (direct invocation, `haiku`, `claude-md-pruner`'s handoff), and a caller's ownership check doesn't cover yours.

## Judgment Framework {#judgment}

### Scope: Global vs. Local {#seam-test}

A row about a framework, test runner, or harness is *true in every project using them* yet may pass locally on a handful of file hits. Ask: **would this hold if this codebase didn't exist?** If yes → global `~/.claude/` or shared companion. This tests where a fact is *used*, not where it's *true*.

### Content: Keep or Cut {#cut-criteria}

Remove content with no checkable consequence if missed:

- **Non-local rules** — restatements of framework/global policy, sections duplicated from global `~/.claude/CLAUDE.md`, generic best practices, discoverable trees (`routes/`, `EventServiceProvider`). A task-doc index (`tasks/<domain>/CLAUDE.md`, one row per folder with what it owns and where mix-ups go) is not a discoverable tree: `ls` returns the folder names but not the boundaries. Tighten words inside a row; never delete a row, turn the table into bullets, or drop a row because the root doc table also names the folder.
- **Non-concrete content** — changelog entries, empty sections, WHY/reason columns when the pairing is self-evident. "Self-evident" means: can you name the command that reconstructs it? (`ls`, `grep`, `--help`, the manifest?). A reason with no such command (a PHP version quirk, a harness's restore behavior, a rule existing only elsewhere) stays, however short. "A competent reader would know" is the sentence written just before deleting the fact the reader couldn't have known.

Route feature-scoped or decision-grade rules to task docs via `update-claude-docs` rather than deleting. Keep every rule that, if removed, would cause Claude to repeat a real past mistake: concrete examples where the wrong path caused a bug, counter-intuitive behavior (Shopee's `error:""` on success), sharp edges specific to THIS project, non-obvious ordering constraints. A rule at a step that can't be undone (commit, push, post, send, delete, create in a live system) keeps its place at that step: a move that leaves only a pointer there counts as a loss (`unhobble-instructions`: safety-critical prohibitions stay resident).

### Compression: In-Place {#compress-in-place}

These conversions are house style and apply everywhere:

- Long multi-sentence rows → one tight sentence
- Nested sub-tables → flat
- "Never X" + "Always Y" + WHY paragraph → single ❌/✅ row
- `Symptom | Cause | Fix` redundancy → state mechanism once
- Incident narrative → mechanism + class-name pointer only
- `⚠️` prefix on a callout → delete the emoji, keep the bolded claim as the lead — never write `⚠️` into a CLAUDE.md

Collapsing `Symptom | Cause | Fix` to prose is legitimate when clearer. What *must* survive: Cause cells hold greppable specifics (exception class, exact expression, `See <Class>` pointer). Renaming kept columns breaks positional `awk` checks.

The house-style opinion is what this plugin holds correct (📖 `../_shared/references/adopt-vs-impose.md`). Prefer bullet lists over tables for prose rules. Lead with the rule, not context — "Use `&&` not `||` for idempotency" not "When checking conditions, prefer…".

### Splitting vs. Restructuring {#split-decision}

Size is the first test, not the only one. A file can be under budget yet wrong. Ask: **what must a reader already know to decide this file holds their answer?**

- A subject-named file (`auth`, `media`, `migrations`) answers that from the pointer alone.
- A layer-named file (`backend`, `frontend`, `utils`, `misc`) answers nothing — the only thing true of everything a reader might be doing. No natural eviction pressure: every gotcha plausibly belongs. Split by subject regardless of line count, and match any sibling already split that way.

A dense file under budget: restructure in-place with `{#anchor}` subsections grouped by reader-search axis (where they are when the symptom hits), not subsystem. If a section list's entries share no reader (headings would make sensible separate filenames), split. Make this call before compressing, not after: a file whose sections serve different readers, or that compression alone won't bring under its trigger, is split first (a `refresh-instructions` run decides it before its Pass 1).

A split producing multiple companions is index-based by default: a thin router file naming which sibling answers which symptom. Enumerating them in the parent is hand-maintained prose that goes stale silently. 📖 `references/split-decision-tree.md` — lever selection, index-file shape, pointer requirements.

## Verification {#verify}

Report `wc -l` and `wc -c` before and after — both, every run. A line drop with bytes flat means content moved, not deleted. These figures say how much to account for, never when to stop: a byte drop past ~10% means content left (name where it went), and past ~33%, name the rules judged non-essential and why, not just the total. A cut that crosses either figure carries on if narration or movable stories remain (20/11/2026: two condense runs stopped at 9.6% and 8.4% on files still at 240 and 342 of 200 lines, citing the ~10% line). If an extraction went to a companion/subdir, that destination should have grown by roughly what the source lost — shrink on both sides means content went nowhere.

A pass that stops while a line still holds narration, repetition or a movable incident story has not finished: report the stop by its reason ("every remaining line carries a fact"), never by a byte figure reached. If still >200 lines or >40KB after compressing, split rather than ask what to cut (file organization needs no permission when it improves what loads when, 📖 `../refresh-instructions/SKILL.md` § Key Principles), and check both, since a file can clear one budget and miss the other. (The earlier split judgement is in `#split-decision`.) When growth is the diagnosis, report headroom in days, not bytes: "6KB left, ~4 days at observed rate" (check history: `git log --format='%h %ad %s' --date=short -N -- <file>`).

Extract first column of old/new (`awk -F'|' '{print $2}'`), `comm -23` them, confirm each against diff. Confirm the last line is real content (not a `</content>` tag — see Hard rules).

## Hard Rules

- **Strip tool-output wrapper artifacts.** A `Read` result wraps file content in `<content>` tags; full-file rewrite can carry the wrapper into `Write` as a literal trailing line. Confirm after writing: `tail -c 40 <file>`.
- **Preserve all `{#anchor}` IDs** — other files link to them.
- **Preserve the opening line under H1.** It reads as boilerplate but is what `/init` mandates and grades a re-run against; trimming it makes the next `/init` report non-conforming.
- **Preserve `[TBD]` headings and `[SOURCED]`/`[INFERRED]` tags.** They mark gaps and sourcing decisions; deleting them destroys the record that the gap exists. It looks inert and something else depends on it.
- **Don't invent content** — only restructure. If unclear, compress rather than rewrite meaning.

## Traps {#traps}

⚠️ **"Moved to a companion" is the claim most worth disbelieving.** A pass that deleted rows and one that relocated them produce the same shrunken source. The difference is only visible at the destination, which nobody re-opens — so "everything moved to X" is an intent claim that costs one command to falsify. Measured 2026-09-01: a 46KB condense claimed thirteen rules moved; the companion held zero and they existed nowhere in the tree. Take a distinctive token per row *before* dispatching (a symbol, constant, measured figure — `CATEGORY_ORDER`, `POPULAR_AREAS`, `landed_house`), then sweep that list against the whole tree afterward — a rule can also land in a *different* companion than claimed.

⚠️ **Reordering a numbered list is a renumber, and a renumber owes its own citations a repoint — deleting one as "dead" is the move that looks like tidying.** Every `rule N` / `Step N` citation in the file now names a different item, and the file still reads as a clean sequence, so nothing in the prose flags it. The condense instinct makes it worse: a cross-reference whose number went stale presents as obsolete cruft, when the reorder you just performed is precisely what made it fixable. Measured 2026-09-15 reordering `hooks/RULESET.md` so its most-failed rule led — one citation was deleted as dead (it named a live pairing between two rules), and a second, in a section untouched by the diff, silently came to point at the wrong rule. **Sweep for the citation syntax (`rule [0-9]+`, `Step [0-9]`), never for the retired number**: the old label is usually gone, so grepping it returns zero and reads as clearance, while the live breakage is a citation carrying a number that still exists and now means something else. Read every hit against what the number names *after* the move. **Tell: you are deleting a cross-reference whose target number stopped matching, in a pass that changed the numbers.** The same break happens across files when you delete a rule another file cites by NAME ("root `CLAUDE.md`'s fabricated-precondition rule"): anchor and `📖` checks can't see a prose citation, so it dangles silently. Before deleting a rule outright, grep the whole tree for its lead phrase.

⚠️ **Cutting a claim's evidence while keeping the claim leaves an assertion the file can no longer support, and it shrinks the byte count exactly like a good cut.** Measured figures and dated incidents are the densest-looking prose in any rule, so they surface first as padding — but a sentence like "the failure is measurable" or "this is the most-failed rule" is *only* load-bearing because of the numbers underneath it. Removing them converts a grounded rule into an appeal to authority, and the next pass, finding an unsupported claim, cuts the claim too. Either keep the evidence or cut the claim it supports; never keep the claim alone. **Tell: your diff removes a percentage, a count or a date from a paragraph whose topic sentence still asserts that something was measured.**

⚠️ **After any split, `grep -c` each moved row against both files.** Copy-without-delete leaves the main file paying for relocated content — orphans survive invisibly, pointer looks right, only byte count disagrees. After a split specifically (not in-place restructure), read 📖 `../_shared/references/verifying-a-relocation.md` and run every check: a link whose `../` depth stopped resolving once both halves changed level, a documented glob still matching after it stops covering, a destination file nothing pointed at (how to find a half-landed split in the same directory).

⚠️ **A pointer's CONDITION is content.** Merging a list of `📖`s onto one line deletes every condition while keeping every path — so validity checks pass completely. Consolidating pointers is what shrinking looks like, which is why it happens here: result reads tidy, leaving a bibliography of equally-weighted paths, and the rational response to eleven undifferentiated pointers is to open none. A rule behind `📖` is read only when someone chooses to open it; the condition is the whole mechanism by which they choose. Measured 2026-09-11: eleven companions collapsed to one bullet-separated line, four dropped outright, and agents would now never read any of them. **Keep each pointer's trigger.** Where several share a section, use a table keyed on the MOMENT (`before you change a <title> or any JSON-LD → read the SEO companion`) with the deferral fact stated above, so the next pass reads the shape as deliberate rather than as verbosity to squeeze.

⚠️ **Verify pointer validity after reorg.** A changed `📖 <path>` isn't automatically a violation; if concurrent reorg left the old path dead, reverting to "preserve verbatim" re-breaks what was already broken. Check with `git status --short` — old path `D` (deleted) + new path present = real reorg, not hallucination.

⚠️ **A section is a unit of placement, not a unit of genericness — judging it as one verdict deletes whatever minority didn't fit the majority's label.** A 145-line `## Transaction & Query Patterns` section was cut whole, reported as "entirely generic Laravel patterns… the project doesn't have project-specific transaction patterns." True of roughly three quarters of it (eager-loading before loops, `DB::raw()` not binding, basic `lockForUpdate`) — cutting those is this skill working correctly. But the same section also named this project's own services and failure modes: a service method that opens its own transaction, so nesting it inside an outer one leaves state uncommitted on failure; a filesystem check that passes for a directory built from a nullable column and ships an empty output; a logging call that never throws and has no error column to read after, so the obvious debugging path returns null. A section-level verdict is the natural shape for a report to take — it reads as decisive — and the mixed case is invisible inside it. **Cut per rule, not per section**, and before cutting any rule that names a project-specific symbol (a class, a method, a column), grep the repo for whether that rule survives anywhere else; homelessness is what settles it; one instance here matched a task doc's content and was fine to cut, two others returned zero matches anywhere in the tree and would have been unrecoverable loss. The cheap tripwire is anchor loss: diff `{#anchor}` slugs old vs. new before reading the report — a `{#transactions}`-shaped anchor disappearing is what surfaces a whole-section deletion that reading the prose would not.
