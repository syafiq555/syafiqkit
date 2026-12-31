# Condense CLAUDE.md files

The procedure for a `CLAUDE.md`, a `CLAUDE.local.md`, a companion, a skill or its references, or an agent or rules file. Reached from 📖 `../SKILL.md`.

Fewest tokens that keep the same or better meaning (📖 `../../_shared/references/writing-style.md`). Aim for a two-minute read, judged once nothing load-bearing left with the bytes.

**This file owns CLAUDE.md size policy, thresholds and split decisions alike,** so no other skill or agent carries its own number. `claude-md-pruner` delegates staleness and duplication here; `task-doc.md` owns task docs on the same principle.

## When it applies {#trigger}

**Trigger: over 200 lines or 40KB** (40,960 bytes) for root CLAUDE.md and every `CLAUDE.local.md`. The local file is appended to CLAUDE.md and loads every session, so "overage expected" is no reason to skip it: on 2026-10-19 a pass declined a 418-line / 55 KB local file, the user rejected that, and the fix was a router of about 230 lines, still over and due another trim toward 200, with verbatim moves into the gitignored `.claude-companions/local/` (credentials can follow). Subdirectory CLAUDE.md layers have more slack, same logic. A pre-existing `.claude-companions/<shared|local>/CLAUDE-*.md` is a condense target too, so a bare invocation runs `Glob .claude-companions/**/*.md` alongside `**/CLAUDE.md`. A skill's `references/*.md` that a run reads first is a target like any CLAUDE.md.

**40 KB is a trigger and no more. A condense has no landing figure: it cuts until the next cut would remove a fact a future session acts on, then stops wherever that is** (the user, 20/11/2026: "Should always go with no budget"). What keeps the file small afterwards is an intake rule written into it (new incidents go to the companion owning the topic; the file takes one principle line and a pointer): a target number reads as a floor, and a file condensed to just under it is back over within days (a global CLAUDE.md at ~39.5 KB was over 40 KB again on 23/10, 27/10 and 06/11/2026). The same holds for a budget the file declares itself (📖 `../../_shared/references/declared-budget.md`).

**A `SKILL.md` has its own trigger: over 5,000 tokens** (`python3 -I ${CLAUDE_SKILL_DIR}/../ship/scripts/skill-limits.py <SKILL.md>` counts them), since only the first 5,000 come back after a compaction and anything below that line is silently gone. A skill over it splits into `references/`: rare branches and incident stories move behind a `📖` pointer that names when to open them, while the rules every run needs stay in the body.

## First output: the section table {#section-table}

**On a file over its trigger, the section table goes in your reply before any backup, peer check, draft or cut**: each `##`/`###` section, its bytes (`awk` per section) and the moment a reader opens it, as `section | bytes | moment` with all three columns filled. It comes first because a draft written before it has never made the split decision from the sections, so the table is what settles that decision:

- Three or more moments, or a file word cuts alone will not take clearly under its trigger: split by moment in this same pass, without asking the user, even when barely over.
- One or two moments: trim by the cut-until-a-fact-would-go rule above, splitting if that leaves it clearly over.
- Under its trigger: it stays as is and the reply says so, unless layer-named or dense, which `#split-decision` splits or restructures.

## Before You Start {#ownership-gate}

**This rewrites whole files, and a pass destroys a peer's uncommitted work unrecoverably, so check ownership before bytes reach disk** (unenforced). Identify any live peer first (📖 `../../_shared/references/cross-session-messaging.md`), then judge by diff content (📖 `../../_shared/references/diff-ownership.md`): a dirty file is a baseline, not a blocker, and a live peer's uncommitted work is what stops the rewrite. Check here: this skill is reached directly, via `haiku` and via `claude-md-pruner`'s handoff, so no caller's check covers it.

## Judgment Framework {#judgment}

### Scope: Global vs. Local {#seam-test}

A framework, test-runner or harness row is *true in every project using them*, even when a few local file hits make it look local. Ask: **would this hold if this codebase didn't exist?** If yes, it goes to global `~/.claude/` or a shared companion. The test is where a fact is *used*, not where it is *true*.

### Content: Keep or Cut {#cut-criteria}

Content with no checkable consequence if missed goes:

- **Non-local rules**: restatements of framework or global policy, sections duplicated from global `~/.claude/CLAUDE.md`, generic best practices, discoverable trees (`routes/`, `EventServiceProvider`). A task-doc index (`tasks/<domain>/CLAUDE.md`, one row per folder: what it owns and where mix-ups go) is exempt from the derivability and seam tests: its words can tighten inside a row, while every row stays in place as a table row, even when the root doc table also names the folder, since `ls` gives folder names but not boundaries.
- **Non-concrete content**: changelog entries, empty sections, WHY columns whose pairing is self-evident. Self-evident means a command reconstructs it (`ls`, `grep`, `--help`, the manifest). A reason with no such command (a PHP version quirk, a harness's restore behavior, a rule existing only elsewhere) stays, however short. "A competent reader would know" is the sentence written just before deleting a fact the reader could not have known.

Feature-scoped or decision-grade rules move to task docs via `update-claude-docs`, since deleting them loses the decision. Every rule whose removal would repeat a real past mistake stays: a wrong path that caused a bug, counter-intuitive behavior (Shopee's `error:""` on success), sharp edges specific to THIS project, non-obvious ordering. A rule at a step that cannot be undone (commit, push, post, send, delete, create in a live system) stays at that step: a pointer there counts as a loss (`unhobble-instructions`: safety-critical prohibitions stay resident).

### Splitting vs. Restructuring {#split-decision}

Size is the first test, not the only one: a file can be under budget yet wrong. Ask: **what must a reader already know to decide this file holds their answer?**

- A subject-named file (`auth`, `media`, `migrations`) answers that from the pointer alone.
- A layer-named file (`backend`, `frontend`, `utils`, `misc`) answers nothing: it is true of everything a reader might be doing, and every gotcha plausibly belongs. It splits by subject regardless of line count, matching any sibling already split that way.

A dense file under budget restructures in place, with `{#anchor}` subsections grouped by reader-search axis (where they are when the symptom hits), not subsystem. A section whose entries share no reader (headings would make sensible separate filenames) splits. The section table above settles this ahead of compressing (a `refresh-instructions` run settles it before its Pass 1).

A split into several companions is index-based by default: a thin router names which sibling answers which symptom. When a split or new companion overlaps an existing topic, both get a `Not here: <topic> → <file>` line under their opening line, since the split is the moment both topics are known. 📖 `split-decision-tree.md` (lever selection, index-file shape, pointer requirements).

### Compression: In-Place {#compress-in-place}

These conversions are house style and apply everywhere:

- Long multi-sentence rows → one tight sentence
- Nested sub-tables → flat
- "Never X" + "Always Y" + WHY paragraph → one sentence: the outcome wanted plus its reason
- `Symptom | Cause | Fix` redundancy → state mechanism once
- Incident narrative → mechanism + class-name pointer only
- `⚠️` prefix on a callout whose miss costs little → the bolded claim alone as the lead; the mark stays, rarely, where a miss costs a lot (📖 `../../update-claude-docs/references/structure.md` §4, Emphasis)

Collapsing `Symptom | Cause | Fix` to prose is legitimate when clearer, provided the greppable specifics in Cause cells survive (exception class, exact expression, `See <Class>` pointer). Kept columns hold their names, since a rename breaks positional `awk` checks.

The house-style opinion is what this plugin holds correct (📖 `../../_shared/references/adopt-vs-impose.md`). Prose rules read better as bullet lists than as tables, with the rule leading and context after: "Use `&&` not `||` for idempotency", not "When checking conditions, prefer…".

## Hard Rules

- **No tool-output wrapper in the file.** A full-file `Write` can carry a `Read` result's `<content>` wrapper in as a literal trailing line, so after writing, `tail -c 40 <file>` should show real content, not a `</content>` tag.
- **Every `{#anchor}` ID survives**, because other files link to them.
- **The opening line under H1 stays.** It reads as boilerplate, but `/init` mandates it and reports a file without it as non-conforming.
- **`[TBD]` headings and `[SOURCED]`/`[INFERRED]` tags stay.** They look inert but are the only record of a gap or sourcing decision, and other things depend on them.
- **Restructure only**: where a line is unclear, compress it and leave its meaning as it was.

## Verification {#verify}

**The report rests on 📖 `../../_shared/references/two-tier-condense.md` § Verify, read and run first:** a separate pass of old against new, reading for a rule whose scope or force changed, because one dropped word can widen a rule while every heading, anchor and pointer still matches. A count is not proof that nothing was lost.

Each run's report carries both `wc -l` and `wc -c`, before and after, since a line drop with bytes flat means content moved, not deleted. The figures say how much to account for, the content when to stop: a byte drop past ~10% means content left (name where it went), and past ~33%, name the rules judged non-essential and why. A cut that crosses either figure carries on while narration or movable stories remain (20/11/2026: two condense runs stopped at 9.6% and 8.4%, citing the ~10% line, on files still at 240 and 342 of 200 lines). If an extraction went to a companion or subdir, that destination should have grown by roughly what the source lost: shrink on both sides means content went nowhere.

For table rows, `comm -23` the first columns of old and new (`awk -F'|' '{print $2}'`) and account for each hit in the diff. A verbatim split is verified on whole lines too (OLD is the pre-split file, NEW_FILES every file the text moved into): run `comm -23 <(grep -v '^[[:space:]]*$' OLD | sort -u) <(cat NEW_FILES | grep -v '^[[:space:]]*$' | sort -u)` and keep going until every line it lists is one you edited on purpose, since any other is content that did not arrive.

A split, cut or move touching a pointer, anchor or companion can cost a pointer its file or `{#anchor}`, or a companion its last pointer, so the companion check in `../SKILL.md` § Commands runs clean ahead of the report.

A pass is finished when no line still holds narration, repetition or a movable incident story, and the report names the stop by its reason ("every remaining line carries a fact"). A file still over 200 lines or 40KB after compressing splits, with no question to the user about what to cut (file organization needs no permission when it improves what loads when, 📖 `../../refresh-instructions/references/reorganize.md#reorganize`; the split judgement is in `#split-decision`); look at both budgets, since a file can clear one and miss the other. When growth is the diagnosis, give headroom in days rather than bytes, since days say how soon the file is over again: "6KB left, ~4 days at observed rate" (history: `git log --format='%h %ad %s' --date=short -N -- <file>`).

## Traps {#traps}

⚠️ **"Moved to a companion" is the claim most worth disbelieving.** Deleted and relocated rows leave the same shrunken source; only the destination, which nobody re-opens, shows the difference. Measured 2026-09-01: a 46KB condense claimed thirteen rules moved; the companion held zero and they existed nowhere in the tree. What settles it is a distinctive token per row, taken *before* dispatching (a symbol, constant or measured figure, e.g. `CATEGORY_ORDER`, `landed_house`), and a sweep of the whole tree for that list afterward, since a rule can land in a *different* companion than claimed.

⚠️ **After a split, `grep -c` each moved row against both files.** Copy-without-delete leaves orphans that survive invisibly: the pointer looks right and only the byte count disagrees. A split (not an in-place restructure) also owes every check in 📖 `../../_shared/references/verifying-a-relocation.md`: a `../` link whose depth stopped resolving, a documented glob that no longer covers, a destination file nothing points at, and the walk of 3 to 5 real reader tasks by a fresh agent, since resolving pointers can still miss a reader's moment (§ Every pointer resolves and no reader's question reaches the rule).

⚠️ **A pointer's CONDITION is content.** Merging a list of `📖`s onto one line looks like good shrinking: it deletes every condition and keeps every path, so validity checks pass. A pointer is opened only when its condition says so. Measured 2026-09-11: eleven companions collapsed to one bullet-separated line, four dropped outright, and agents would never read any of them. So each pointer keeps its trigger. Several sharing a section fit a table keyed on the MOMENT (`before you change a <title> or any JSON-LD → read the SEO companion`), whose lead line states the deferral fact (the companion waits for its condition), so the next pass reads the shape as deliberate rather than as verbosity to squeeze.

⚠️ **A pointer changed by a reorg may be the right one.** A changed `📖 <path>` is not automatically a violation: if a concurrent reorg left the old path dead, reverting to "preserve verbatim" re-breaks it. In `git status --short`, an old path `D` (deleted) with the new path present is a real reorg, which the companion check from § Verification confirms.

⚠️ **A section is a unit of placement, not a unit of genericness: judging it as one verdict deletes whatever minority did not fit the label.** A 145-line `## Transaction & Query Patterns` section was cut whole as "entirely generic", a verdict that reads as decisive and hides the mixed case. About three quarters of it was generic (eager-loading before loops, `DB::raw()` not binding, basic `lockForUpdate`), and cutting that was right; the rest held three project-specific failure modes (a nested transaction that leaves state uncommitted, an empty-output directory check, a silent logger), one with a copy in a task doc and two with no copy anywhere in the tree. **So the cut is judged per rule, not per section.** A rule naming a project-specific symbol (a class, a method, a column) earns a grep of the repo for another home before it goes, and homelessness settles it. The cheap tripwire is anchor loss: a diff of `{#anchor}` slugs old vs. new, ahead of reading the report, since a vanished `{#transactions}`-shaped anchor is what surfaces a whole-section deletion.

⚠️ **Cutting a claim's evidence while keeping the claim leaves an assertion the file cannot support, and it shrinks the byte count like a good cut.** Measured figures and dated incidents look like padding, but "this is the most-failed rule" holds only because of the numbers under it; without them the next pass cuts the claim too. Evidence and claim therefore stay or go together: a diff removing a percentage, count or date from a paragraph that still asserts something was measured is this failure.

⚠️ **Reordering a numbered list is a renumber, so its citations need repointing.** One that looks "dead" may only have a broken number. `rule N` / `Step N` citations now name different items while the file still reads as a clean sequence. Measured 2026-09-15 reordering `hooks/RULESET.md`: one citation was deleted as dead (it named a live pairing between two rules), and a second, in an untouched section, silently pointed at the wrong rule. Sweep for the citation syntax (`rule [0-9]+`, `Step [0-9]`) and read each hit against what the number names *after* the move; the old label is usually gone, so its zero hits reads as clearance while a surviving number now means something else. Across files, a rule cited by NAME ("root `CLAUDE.md`'s fabricated-precondition rule") dangles silently, since anchor and 📖 checks cannot see prose citations: grep the whole tree for a rule's lead phrase before deleting it.
