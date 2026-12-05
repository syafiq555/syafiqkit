---
name: task-summary
description: >
  Create or update task docs (current.md, decisions/*.md): path, template, Quick Start, splitting
  oversized files. Use whenever a feature's state or decisions need writing down for a stranger,
  even if unnamed. Phrases: "add a Quick Start", "rewrite with proper template", "update the task doc".
  Then run /done.
---

# Task Summary

Living documentation for humans and LLM agents. Always reflects current state — not a changelog.

A task doc's job is to be readable cold — a stranger to the work reads it once and acts correctly. That contract requires three things: each fact lives in exactly one section (so a reader landing on any entry point sees the whole story, not fragments scattered across multiple homes); every rule is shaped as judgment rather than trip-wire machinery (so readers handle cases the doc didn't enumerate); and sections are shaped to let a reader scan — tables where scanning helps, prose where reasoning matters, numbers and commands where those are the answer. 📖 `references/templates.md` holds the canonical structure; every section heading, table column and field name you write must match it verbatim.

## Workflow at a glance

1. **Resolve path** — turn the input (full path / `domain/feature` / empty) into `tasks/<domain>/<feature>/current.md`. No explicit path → run the multi-domain scan first (§1).
2. **Read `references/templates.md`** — then pick Full (multi-session feature) or Minimal (single bug fix or short session). Section headings, table columns and field names come from it verbatim.
3. **Create or update** — missing doc → Full template; existing doc → edit in place, gap-checking for missing sections.
4. **After writing** — validate the doc, reconcile cross-references, and check whether your doc set is over budget.

Doc already over budget (see below)? Delegate to `condense-task-doc` rather than hand-rolling the row-existence pass OR the whole-doc MADR split into `decisions/<theme>.md` — both are its job, not just the pruning half. One `decisions/<theme>.md` over ~40 KB goes there too, with that file named as the whole scope: its per-file rule splits what is live by topic (📖 `references/decision-splits.md` § When a single `decisions/<theme>.md` itself outgrows budget) rather than pruning rows that have nothing to cut. Measured 2026-09-28: a session inside `task-summary`, correcting an earlier bad split, read `decision-splits.md` directly and executed the split by hand rather than delegating — the file's own guidance to "split... without waiting for the user to ask" was followed once reached, but reaching `condense-task-doc` itself never happened, because this line's own wording ("row-existence pass") reads as scoped to pruning only.

## Core principle: facts live once

Each fact has exactly one home. Within a doc, sections like LLM-CONTEXT and Quick Start are indexes into canonical sections, never copies. Across files, a `decisions/<theme>.md` and the index both explaining the same decision is a violation — one must go.

**Derivable state** (git tracking "committed"/"pushed", env config deciding "deployed") goes stale when copied — delete it. **Ephemeral input** (pasted messages, screenshots, one-off figures, extracted research) must be captured into the doc now or it is lost forever — `/clear` discards the source and with it any basis for decisions the doc now rests on. When the source is external (a spec, a PDF, a shared link, a vendor doc, a research-agent report), the instruction is to absorb it into the doc, not cite it — writing `See <path>` or `Per the vendor doc` instead of the actual decision/figure/constraint reads as done because a reference sits where a fact should be, while the doc silently depends on something outside it. Extract the content into the doc the same way you would a pasted message, keeping the citation only as a pointer alongside.

⚠️ **A LIVE source that others keep editing — a Claude Design, Figma prototype, or shared spec** — is not the exception it looks like. "Re-read it at build time" feels like the careful capture while the next session inherits nothing but a file to re-derive from. Capture what the source decides for work ahead: per screen, sections/fields/actions/states/copy/navigation, dated with when you read it. The pointer and line ranges are how to refresh it, not a substitute. Where a research agent extracted the source this session, its report is the capture — move it into a `decisions/` file before the conversation ends, but check each thing it calls missing against the source first, since an absence claim is the likeliest to be wrong and the likeliest to become build work. **Tell: your doc says "re-read the design at build time" and holds none of the design.**

⚠️ **A large structured source — a multi-file spec, a requirements set, an exported doc tree, a meeting transcript — is captured section by section, and coverage is checked against the source's own headings, not against what felt notable.** Extraction from memory keeps what the session judged interesting (conflicts, changes, findings) and silently drops everything that was merely *specified*, and fact-lives-once plus the size budget both push further toward a findings digest. When a revised version arrives, a digest can only record the delta against a baseline it never held, so the gap compounds across drops. Measured 2026-09-25: the third drop of a 13-file, ~3,500-line spec set was captured as findings across three docs; role permissions, agent lifecycle, report lists, sitemap, audit triggers, integration specs and the schema existed nowhere in the repo, and the user asked why. The target is a doc a reader can build from without ever opening the source — compact (tables, one line per rule) but complete. A digest a reader opens by area lands as several `decisions/` files grouped by the source's own sections, with `current.md` as the router. But a source that is a verbatim copy by the next paragraph's test (a signed client spec the team maps its own documents against, among others) is kept whole instead: a hand-split capture has no file to regenerate the next version over. Measured 2026-10-10: a 292-requirement BRS captured as one 185 KB digest was split into twelve module files, after the user said a digest that size is never right. Measured 16/11/2026: that hand-split was moved back to one `doc-to-md` conversion with an outline, like the quotation beside it, once the user saw the two side by side. Before finishing, list the source's headings (`grep '^#'` per file) and name where each one landed or why it was deliberately dropped; a heading with no answer is the gap. A transcript has no headings, so its units are its timestamp blocks: walk them in order and give each a row or a stated drop. A meeting run from a deck or agenda adds its listed questions as units: each gets an outcome, and one left undiscussed is asked of the user, not recorded as "not discussed". Recalling by topic loses the asides, conditional offers ("see if you can pull X into phase 1") and side requests (measured 2026-10-08: a 63-page client transcript missed 12 points across two passes before the user asked for a block-by-block recheck). Then grep your own doc for citations into the source's numbering (`item 7a`, `09-open-items`, `§3.2`): each one sends the reader back to a file they don't have, and sources renumber between revisions, so state the content instead. **Tell: the user hands over a source a second time and your doc update is a list of what changed.**

**When the source's exact wording is itself the deliverable, the capture is a verbatim copy.** That covers terms of service, a privacy policy, a contract, a quotation, and a signed client spec whose requirement IDs and wording the team maps its own documents against, which the team will publish, sign or be held to. A spec only built from, with no such mapping, stays a compact capture: a verbatim copy of one was rejected on 2026-09-25 because the docs should stand alone without it. A legal text is different. Its wording is what gets reviewed, revised and published, so a paraphrase can't be diffed against the next version and can't be checked clause by clause. Run `doc-to-md` on the source into one `decisions/` file whatever the size, with an outline beside it (`condense-task-doc`'s `doc_outline.py`), and regenerate that file over each revision so `git diff` shows what changed, which a split into parts loses. The owning `current.md` records its source, date, the regenerate command and "never edit, replace whole on revision" (a header inside the copy is lost at the next regenerate); run `doc-to-md`'s word check against the source, and keep what the text requires of the system in `current.md`. A gaps table on its own reads like the capture, and it isn't one. Measured 2026-10-21: Terms and Privacy drafts were captured only as a "where the drafts and the app differ" table on another repo's doc, and the user asked "we dont need 1:1 term in task docs??".

## 1. Resolve Path and Identify Domains

**Check for contested edits.** Docs may be contested when another session is actively editing them — see signals and handling in 📖 `../_shared/references/diff-ownership.md` (a rare edge case, consulted only when needed).

**Convert your input to `tasks/<domain>/<feature>/current.md`:**

| Input | Action |
|-------|--------|
| Full path | Use as-is |
| Domain/feature | Expand to `tasks/<domain>/<feature>/current.md` |
| Empty / task description | Run multi-domain scan (see 1a below) |
| A request to create an artifact (a capture, a text copy of a document, a log to diff) | It lives under `tasks/<domain>/<feature>/`: the artifact in `decisions/`, a `current.md` routing to it. Never in the repo's `docs/` or another folder the request happened to mention. Measured 2026-10-14: a git-diffable copy of a quotation asked for through this skill went to `docs/proposals/`, and the user asked why it was not in the task docs |

### 1a. Multi-Domain Scan (when no path given)

Scan the conversation for every domain needing a task doc. Infer from code changes (use `git status --short` or `git diff --name-only <base>..HEAD`), decision records (scope calls, work parked pending someone else, items unactionable without captured reasoning), and existing docs (match by content, not folder name — use `Explore` agent to `Glob tasks/**/*.md` and `Grep` for the concept). Build a table of all domains before writing, then create/update each one. 📖 `${CLAUDE_SKILL_DIR}/references/resolving-path.md` for candidate-gathering and when to split a sibling repo in the same pass.

**Capture ephemeral input during this scan** — pasted messages, screenshots, figures, constraints stated once. Each either gets into a doc now or is lost at the next `/clear`. Paraphrase decisions with who asked; record figures from spreadsheets; capture constraints from screenshots. Material large enough to deserve its own home goes to a separate doc and pointed at; the test is whether a cold session, with the source unavailable, can still act correctly. Personal-machine paths are sources, never homes.

Keep the domain count honest — past two files per domain, readers are assembling rather than reading. Before splitting, count what the domain already has; consolidating siblings often loses nothing because the split's 40% is cross-restatement existing only to make each file alone readable.

## 2. Read Template, Then Create or Update

Read `references/templates.md` first — it holds the canonical section structure. Then decide:

| State | Action |
|-------|--------|
| Missing doc | Create using Full Template |
| Existing doc | Update in place; align headings toward the template if drifted |
| Existing `decisions/<theme>.md` | Align toward the **theme-file** shape (`templates.md#theme-file`), never the Full Template. One already carrying Overview/Files/Bugs/Next Steps is a feature: propose graduating it, don't conform it |

**Template shape follows subject, not borrowed examples.** A proposal with no code has no `Architecture` section. An off-template doc means aligning toward the template rather than preserving its drift, because a template improvement reaches old docs only through such edits.

## 2a. When Merging, Renaming, or Reorganizing

User requests `merge A into B`, a folder rename, or restructuring the doc set by a new axis — read `references/merge-rename.md`. Merging delegates to `syafiqkit:merge-task-docs`; renaming is `git mv` plus reconciling every back-reference.

## 3. When Creating

Use the Full Template from `references/templates.md`; scale down to Minimal only for single bug fixes. Copy section headings, table columns, and field names verbatim — renaming a column breaks the structure every other rule assumes. 📖 `${CLAUDE_SKILL_DIR}/references/creating-and-updating.md` for the creation workflow.

A template section the source cannot fill stays empty or marked as such — never inferred from "what a project usually has". A path goes in only after `ls` returns it; a status word is copied from the source or the branch rather than from the template's vocabulary. That guard prevents a conform pass that lists nonexistent paths, promotes "built, unshipped" to "live", or writes examples the source never contained.

**Draw the parts that have a shape, on create or update.** A section needs a mermaid diagram when prose would make the reader hold its structure in their head: branching steps (approve or reject), a status moving through stages, data moving between systems (what reaches where and what never does), work handed between roles, how components connect. Facts with three or more attributes stay a table; a single fact, figure or rule stays a sentence. The diagram sits beside text that still says everything, never instead of it, and never patches a section that is confusing on its own (GitHub Docs' diagram guidance says both). Render each block before calling the doc done (`npx -y -p @mermaid-js/mermaid-cli mmdc -i block.mmd -o block.png`) and open one image: a syntax slip reaches the reader as an error box. Don't wait to be asked: before this rule, docs got diagrams only when the user named them, and a 2026-10-30 meeting summary drew five only because the request said "along with mermaids".

## 4. When Updating

Docs describe current state, not session history. Edit in place; don't append. A section you touch that has a shape gets its diagram (§ 3, "Draw the parts that have a shape"). When rewriting Last Session, route facts first: read what's there and ask whether each fact describes the session (this turn) or the system (behaviour that shipped). Move system facts to their owning typed sections; discard narration.

**Last Session is one section, not an append-only log.** Writing a dated block above the existing one keeps each block accurate, which passes every check you will run — and that is exactly why nothing registers as wrong when the stack grows to four or five blocks, each one correctly stated, the whole thing a changelog this skill's opening line says it is not. **Count the dated blocks before adding one** — if the answer isn't zero after you write, facts from older blocks either belong in a typed section or belong nowhere. Renaming the old block `## Previous Session` is the same failure from the other side: it duplicates a heading the moment a prior session did the same. When inheriting a stack: blocks a peer wrote are their record (📖 `../_shared/references/contested-doc-sections.md` governs), collapse your own block, leave theirs; where the whole stack is yours and long, delegate to `condense-task-doc`'s row-existence pass, not a hand-rolled cut.

The same routing check runs the other way on Next Steps: every canonical example there (📖 `references/templates.md`) is `[ ]` open work, so a `[x]` ✅ completed item under that heading — however detailed and correct its own prose is — belongs in Last Session instead, not sitting below a "still open" heading. 📖 `${CLAUDE_SKILL_DIR}/references/creating-and-updating.md` for gap-checking and MADR rules.

**Use `Edit`, never computed bounds.** A script that locates section bounds by heading match splices from a cross-reference instead of the heading itself (a heading like `## Open Questions` appears in Quick Start, `Related:`, and Next Steps rows alike) — measured 2026-08-27, a 353-line doc became 610 lines with every section duplicated. `Edit` refuses a non-unique anchor; that's the guard. After any structural rewrite, verify by counting headings (`grep -c '^## '`) rather than trusting the exit code — duplication is invisible in a line count you didn't have a prior baseline for.

## Quick Start Section

Place immediately after the `# Title` and before `## Overview`. A cold-start agent reads only this section — if it can't act from Quick Start alone, it's insufficient. State what's happening now (status), what's unblocked (what can start next turn), and what's blocked (waiting on whom/what), in at most 15 non-blank lines under a `{#quick-start}` heading; every update runs `python3 -I ${CLAUDE_SKILL_DIR}/scripts/doc_contract.py tasks/<domain>`, since it is the part most readers stop at. Never mention prior work or narrate the session that led here.

**Every open item lives under `## Next Steps {#next-steps}`.** Readers (`read-summary`, `unblock`) read the Quick Start and Next Steps and skip the rest unless a question sends them there, so an open item found in a decision record, a gotcha or a client-question table gets a Next Steps line pointing at it. A confirmed-but-unbuilt item stated only in `decisions/` is the case this catches.

**The LLM-CONTEXT `Domain:` line ends with `; not here: <neighbour topic> → <folder>`**: the one thing a reader would wrongly look for here, and where it lives. It is the doc's half of the domain index's boundary. 📖 `${CLAUDE_SKILL_DIR}/references/quick-start-rules.md` for the six questions and environment resource rules.

## Credentials

Never include API keys, merchant keys, passwords, or secrets in task docs. Reference `.env` keys by name only.

## After Writing: Validate, Reconcile, and Check Budget

Re-read the whole doc end-to-end. Does every section say something true, complete, and stated exactly once? Pay closest attention to sections that change least between sessions (`Quick Start`, `Status:`, opening prose) — they are the easiest to leave stale. 📖 `${CLAUDE_SKILL_DIR}/references/validation-checklist.md` for the full fact-check and judgment-check lists. Run the judgment checks even when no restructuring happened: matching headings is necessary, not sufficient — a doc can pass structure while its rows restate each other or read as trip-wire lists ("1. Never X, 2. Always Y" rewritten as one reason-bearing sentence).

**A domain index stays in step with its folders.** Where `tasks/<domain>/CLAUDE.md` exists (one row per folder: what it owns, where its mix-ups belong), a folder this pass creates, renames, splits or removes gets its row added, repointed or removed in the same pass; a domain with three or more folders and no index gets one proposed to the user. The row's boundary wording matches the doc's `Domain: ...; not here:` line.

When creating, add bidirectional `Related:` refs for any connected domains. When updating, close the loop on what refers back to the doc you just updated. 📖 `${CLAUDE_SKILL_DIR}/references/reconciling-references.md` for scanning referencing docs and reconciling four cases: status mirrors, fixed bugs (symptom-grep), moved facts (file/anchor-grep), and a changed fact restated in a project's derived views.

**If this session changed a date, a status or a decision, grep the project's derived views for the OLD value before finishing**, whoever made the change: a decision a builder agent recorded in `decisions/` counts even though this invoke never touched that line, and so does a feature a builder shipped that the hub's Quick Start still lists as not built (read `git log -- tasks/` back to the session's first commit for what moved). (`docs/PRD.md`, `docs/ARCHITECTURE*.md`, or whatever its CLAUDE.md names; never versioned client documents, verbatim captures, archives, or lines that record history). Nothing links those views to `tasks/` and no other step opens them, so this is the only point where a moved date reaches them.

**Check doc size, per file.** Run `wc -lc current.md decisions/*.md` — two numbers, not one. A MADR restructure grows lines while shrinking bytes, so a line count alone can read fine on a doc that's dense (📖 `../_shared/references/two-tier-condense.md` for measurement). The ~300-line budget is the **index's**, the file every session reads, counted without its Next Steps section: open actionables don't count against it (`condense-task-doc` step 8 owns this measure). A plain `wc -l` of `current.md` overstates it by the backlog, and a doc over by backlog alone needs no condense pass. `decisions/*.md` files are opened on demand and are judged one by one: each should hold one topic and stay readable, and one over ~40 KB is too big to open for a single question however legitimate its content, so it gets condensed, split by topic with `current.md` routing to the parts, or both, whichever its content calls for. A verbatim copy is the exception: it stays one file with an outline at any size. A line count misses size on wide table rows (527 lines read fine; the bytes were 185 KB). The set total is for accounting, so a split can be told apart from a deletion; it isn't a budget. Once the index is over 300 lines, or any file is dense (bytes-per-line >120–150), delegate to `condense-task-doc` rather than hand-rolling cuts; its row-existence pass is the step most often skipped.
