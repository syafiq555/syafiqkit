---
name: task-summary
description: >
  Create or update task docs (current.md, decisions/*.md): path, template, Quick Start, splitting
  oversized files. Use whenever a feature's state or decisions need writing down for a stranger,
  even if unnamed. Phrases: "add a Quick Start", "rewrite with proper template", "update the task doc".
---

# Task Summary

Living documentation for humans and LLM agents.

A task doc is readable cold: a stranger reads it once and acts correctly. That needs three things: each fact lives in exactly one section (a reader landing on any entry point sees the whole story, not fragments); every rule is shaped as judgment rather than trip-wire machinery (readers handle cases the doc didn't enumerate); and sections let a reader scan, with tables where scanning helps, prose where reasoning matters, and numbers or commands where those are the answer. 📖 `references/templates.md` holds the canonical structure; every section heading, table column and field name you write must match it verbatim, since the rules below and other skills find content by those names.

## Workflow at a glance

1. **Resolve path**: turn the input (full path / `domain/feature` / empty) into `tasks/<domain>/<feature>/current.md`, or into the file a project's `.claude/syafiqkit.json` `taskDocs` names (§1), which keeps its own shape: steps 2 to 4's templates, validation and `decisions/` splits do not apply to it, only the size check. No explicit path → run the multi-domain scan first (§1).
2. **Read `references/templates.md`**, then pick Full (multi-session feature) or Minimal (single bug fix or short session).
3. **Create or update** per the table in §2, gap-checking for missing sections.
4. **After writing**: validate the doc, reconcile cross-references, and check whether your doc set is over budget.

Doc already over budget (see below)? Delegate to `condense-task-doc` (a doc the setting in §1 names keeps its own shape, so it is condensed in place), both for the row-existence pass and for the whole-doc MADR split into `decisions/<theme>.md`; that is its job, not just the pruning half (a line that read as pruning-only once got the split done by hand). One `decisions/<theme>.md` over ~40 KB goes there too, scoped to that file: it splits by topic (📖 `references/decision-splits.md` § When a single `decisions/<theme>.md` itself outgrows budget), not by pruning rows. (📖 `references/capturing-sources.md` § Moved incident records)

## Core principle: facts live once

Each fact has exactly one home. Within a doc, sections like LLM-CONTEXT and Quick Start are indexes that point into canonical sections. Across files, a `decisions/<theme>.md` and the index both explaining the same decision is a violation: one must go. A loaded `CLAUDE.md` (project, local or global) is a home too: a fact it states already has its home there, so a task doc adds only what that file lacks and points at it where a reader needs the rule.

Derivable state (git's committed/pushed, env config deciding deployed) is deleted rather than copied, since it goes stale. Ephemeral input (pasted messages, screenshots, figures, research) is captured into the doc now, and an external source (spec, PDF, shared link, vendor doc, research report) is absorbed into the doc, since a `See <path>` citation leaves a cold reader without the content.

📖 `${CLAUDE_SKILL_DIR}/references/capturing-sources.md` before a source enters a doc: a pasted or ephemeral input, a live design source others keep editing (Claude Design, Figma, a shared spec), a large structured spec or transcript (captured section by section, checked against its headings), or a source whose exact wording is the deliverable (terms, a privacy policy, a contract, a quotation: a verbatim `decisions/` copy). Each moment's rule and its Tell line are in that file.

## 1. Resolve Path and Identify Domains

**Check for contested edits.** Docs may be contested when another session is actively editing them: see signals and handling in 📖 `../_shared/references/diff-ownership.md` (a rare edge case, consulted only when needed).

**First check whether the project names its task docs**: `d=$PWD; until [ "$d" = "$HOME" ] || [ "$d" = / ]; do cat "$d/.claude/syafiqkit.json" 2>/dev/null && { echo; echo "$d"; break; }; d=$(dirname "$d"); done` prints the nearest `.claude/syafiqkit.json` and its folder. For the work its patterns cover, that overrides everything below: the task doc is the matching file (a new one goes where the pattern says), kept as one file in its own shape: the work is covered by only the size marks, because `decisions/` splits, a new `tasks/` tree, `doc_contract.py` and the templates belong to projects without the setting (a `tasks/` or `decisions/` file about to be created for covered work is the sign this check was skipped). 📖 `../_shared/references/task-doc-setting.md` for the lookup.

**Otherwise convert your input to `tasks/<domain>/<feature>/current.md`**, except that a project with no `tasks/` folder yet gets the reference's § Before creating a first `tasks/` tree check first (a CLAUDE.md rule against one, or a folder of one `.md` per project, means stop and offer the setting line):

| Input | Action |
|-------|--------|
| Full path | Use as-is |
| Domain/feature | Expand to `tasks/<domain>/<feature>/current.md` |
| Empty / task description | Run multi-domain scan (see 1a below) |
| A request to create an artifact (a capture, a text copy of a document, a log to diff) | It lives under `tasks/<domain>/<feature>/`: the artifact in `decisions/`, a `current.md` routing to it, wherever the request pointed (the repo's `docs/` or another folder it mentioned is not the home). (📖 `references/capturing-sources.md` § Moved incident records) |

### 1a. Multi-Domain Scan (when no path given)

Scan the conversation for every domain needing a task doc. Infer from code changes (`git status --short` or `git diff --name-only <base>..HEAD`), decision records (scope calls, work parked pending someone else, items unactionable without captured reasoning), and existing docs matched by content, not folder name (`Glob tasks/**/*.md` plus any `taskDocs` patterns from the setting above, then `Grep` for the concept; the `Explore` agent for a wide search). Build a table of all domains before writing, then create or update each. 📖 `${CLAUDE_SKILL_DIR}/references/resolving-path.md` for candidate-gathering and when to split a sibling repo in the same pass.

**Capture ephemeral input during this scan**: pasted messages, screenshots, figures, constraints stated once. Paraphrase decisions with who asked; record spreadsheet figures; capture constraints from screenshots. Material big enough for its own home goes to a separate doc, pointed at. The test: can a cold session, with the source unavailable, still act correctly? A path only one machine can open is a source, so the content goes into the doc: the path alone fails the cold-read test above.

Keep the domain count honest: past two files per domain, readers assemble rather than read. Before splitting, count what the domain has; consolidating siblings often loses nothing, because a split's 40% is cross-restatement that exists only to make each file readable alone.

## 2. Read Template, Then Create or Update

Read `references/templates.md` first: it holds the canonical section structure. Then decide:

| State | Action |
|-------|--------|
| Missing doc | Create using Full Template |
| Existing doc | Update in place; align headings toward the template if drifted |
| Existing `decisions/<theme>.md` | Align toward the **theme-file** shape (`templates.md#theme-file`), not the Full Template. One already carrying Overview/Files/Bugs/Next Steps is a feature: propose graduating it instead of conforming it |

**Template shape follows subject, not borrowed examples.** A proposal with no code has no `Architecture` section. An off-template doc means aligning toward the template rather than preserving its drift, because a template improvement reaches old docs only through such edits.

## 2a. When Merging, Renaming, or Reorganizing

User requests `merge A into B`, a folder rename, or restructuring the doc set by a new axis: read `references/merge-rename.md`. Merging delegates to `syafiqkit:merge-task-docs`; renaming is `git mv` plus reconciling every back-reference.

## 3. When Creating

**Write a rule in a task doc unhobbled:** the goal, its reason and the finish line, with each "do not X" turned into the outcome wanted plus why. A prohibition stays only for an act that cannot be undone or leaves the machine, stake first.

Use the Full Template from `references/templates.md`; Minimal fits a single bug fix, and anything larger takes the Full Template. Copy section headings, table columns, and field names verbatim; renaming a column breaks the structure every other rule assumes. 📖 `${CLAUDE_SKILL_DIR}/references/creating-and-updating.md` for the creation workflow.

A template section the source cannot fill stays empty or marked as such: inferring it from "what a project usually has" is how a conform pass lists nonexistent paths, promotes "built, unshipped" to "live", or writes examples the source never contained. A path goes in once `ls` returns it; a status word is copied from the source or the branch rather than from the template's vocabulary.

**Draw the parts that have a shape, on create or update.** A section needs a mermaid diagram when prose would make the reader hold its structure in their head: branching steps (approve or reject), a status moving through stages, data moving between systems (what reaches where and what never does), work handed between roles, how components connect. Facts with three or more attributes stay a table; a single fact, figure or rule stays a sentence. The diagram sits beside text that still says everything and is added to a section that already reads clearly on its own. Render each block before calling the doc done (`npx -y -p @mermaid-js/mermaid-cli mmdc -i block.mmd -o block.png`; a "chrome-headless-shell" error has its fix in `../md-to-pdf/SKILL.md`'s gotchas table) and open one image: a syntax slip reaches the reader as an error box. Draw without waiting to be asked (📖 `references/capturing-sources.md` § Moved incident records).

## 4. When Updating

**Unhobble as you update.** A rule or order in a section you are already editing that reads hobbled (a "do not X", a MUST or NEVER, a Tell, a scripted step) is rewritten in the same edit as the goal, its reason and the finish line, so every task doc in every project reaches that standard over time. Dated incidents, decision records, quoted wording, figures and a verbatim copy keep their wording, and a section the session did not touch keeps it too.

Docs describe current state, not session history, so edit in place: an appended block turns the doc into a changelog (Last Session, below). The exception is a verbatim copy of a source (a quotation, terms, a signed spec): its exact wording is the deliverable, so each revision regenerates it whole from the source (📖 `${CLAUDE_SKILL_DIR}/references/capturing-sources.md`). A section you touch that has a shape gets its diagram (§ 3, "Draw the parts that have a shape"). When rewriting Last Session, route facts first: read what's there and ask whether each fact describes the session (this turn) or the system (behaviour that shipped). Move system facts to their owning typed sections; discard narration.

**Last Session is one line of current state, not an append-only log** (`doc_contract.py` warns past two lines, so the checker `/done` runs catches a diary). A dated block above the existing one stays accurate, so nothing looks wrong as the stack grows to four or five blocks: the result is a changelog, which this doc is not. **Count the dated blocks before adding one**: if any exist, facts from older blocks belong in a typed section or nowhere. Renaming the old block `## Previous Session` is the same failure, since it duplicates a heading the moment a prior session did the same. When inheriting a stack: blocks a peer wrote are their record (📖 `../_shared/references/contested-doc-sections.md` governs); collapse your own block, leave theirs; where the whole stack is yours and long, delegate to `condense-task-doc`'s row-existence pass, not a hand-rolled cut.

The same check runs the other way on Next Steps: every canonical example there (📖 `references/templates.md`) is `[ ]` open work, so a `[x]` ✅ completed item leaves Next Steps: its lasting fact goes to the typed section that owns it and the rest to git log, not below a "still open" heading, however detailed and correct its prose is. 📖 `${CLAUDE_SKILL_DIR}/references/creating-and-updating.md` for gap-checking and MADR rules.

**`Edit` is the tool here, since computed bounds splice in the wrong place.** A script that finds section bounds by heading match splices from a cross-reference, not the heading (`## Open Questions` appears in Quick Start, `Related:` and Next Steps rows alike). `Edit` refuses a non-unique anchor, which is the guard (📖 `references/capturing-sources.md` § Moved incident records). After any structural rewrite, count headings (`grep -c '^## '`) rather than trusting the exit code: duplication hides in a line count with no prior baseline.

## Quick Start Section

Place immediately after the `# Title` and before `## Overview`. A cold-start agent reads only this section: if it can't act from Quick Start alone, it's insufficient. State what's happening now (status), what's unblocked (what can start next turn), and what's blocked (waiting on whom/what), in at most 15 non-blank lines under a `{#quick-start}` heading; every update runs `python3 -I ${CLAUDE_SKILL_DIR}/scripts/doc_contract.py tasks/<domain>`, since it is the part most readers stop at. It states the present only: prior work is narration.

**Every open item lives under `## Next Steps {#next-steps}`.** Readers (`read-summary`, `unblock`) read the Quick Start and Next Steps and skip the rest unless a question sends them there, so an open item found in a decision record, a gotcha or a client-question table gets a Next Steps line pointing at it. A confirmed-but-unbuilt item stated only in `decisions/` is the case this catches.

**The LLM-CONTEXT `Domain:` line ends with `; not here: <neighbour topic> → <folder>`**: the one thing a reader would wrongly look for here, and where it lives. It is the doc's half of the domain index's boundary. 📖 `${CLAUDE_SKILL_DIR}/references/quick-start-rules.md` for the six questions and environment resource rules.

## Credentials

An API key, merchant key, password or secret written into a task doc is a printed secret, so a task doc references `.env` keys by name only. Unenforced by any hook; the post-write re-read is the check.

## After Writing: Validate, Reconcile, and Check Budget

Re-read the whole doc end-to-end. Does every section say something true, complete, and stated exactly once? Pay closest attention to sections that change least between sessions (`Quick Start`, `Status:`, opening prose): they are the easiest to leave stale. 📖 `${CLAUDE_SKILL_DIR}/references/validation-checklist.md` for the full fact-check and judgment-check lists. Run the judgment checks even when no restructuring happened: matching headings is necessary, not sufficient: a doc can pass structure while its rows restate each other or read as trip-wire lists ("1. Never X, 2. Always Y" rewritten as one reason-bearing sentence).

**Every domain this pass writes into has an index by the end of the pass.** A domain of three or more folders with no `tasks/<domain>/CLAUDE.md` gets one built now, whatever else the pass changed (one doc's status line is enough), by the recipe in `references/templates.md` § Building a missing index; the output names it and builds without asking, since it loads by itself once a session reads a file under that folder. Older docs the checker flags are legacy and do not stop the build. Where an index exists (one row per folder: what it owns, where its mix-ups belong), a folder this pass creates, renames, splits or removes gets its row added, repointed or removed in the same pass. The row's boundary wording matches the doc's `Domain: ...; not here:` line. A checker warning "no CLAUDE.md index" on a domain you wrote into, with no new index named in your output, means this step was skipped.

When creating, add bidirectional `Related:` refs for any connected domains. When updating, close the loop on what refers back to the doc you just updated. 📖 `${CLAUDE_SKILL_DIR}/references/reconciling-references.md` for scanning referencing docs and reconciling four cases: status mirrors, fixed bugs (symptom-grep), moved facts (file/anchor-grep), and a changed fact restated in a project's derived views.

**Every create or update ends with the derived-docs check, so what this session changed also reaches the copies nothing links to `tasks/`**: every `PRD.md` and `ARCHITECTURE*.md` (a sub-project's set too) and the rules written inside `.claude/agents/*.md`. List what moved this session, whoever moved it (a builder's `decisions/` line or shipped feature counts, and so does one whose task doc is already right, since that is when the other copies are stale; read `git log -- tasks/` back to the session's first commit), then run, once per repo the session touched and in a `taskDocs` project too:

`python3 -I ${CLAUDE_SKILL_DIR}/scripts/derived_docs.py "<repo folder>" "<old value>" "<feature name>" ...`

Give it both kinds of term: the old value of each changed date, status or rule, and the plain name of each feature that shipped or whose rule changed, since a line saying "planned" holds no old value to find. Keep each term to one or two words, and for a reversed rule add its bare noun ("guest" beside "guest checkout"), because other docs word the rule their own way. Read the lines it prints, fix the wrong ones, and re-read the whole paragraph around each fix, because the next sentence often repeats the old rule. The output quotes the script's last line and names the fixes. When nothing moved, run it with no terms and quote that line. Then compare each line `doc_contract.py` lists as unbuilt or undecided with its feature's task doc. What stays as it is, and how to word a fix: 📖 `${CLAUDE_SKILL_DIR}/references/reconciling-references.md` § A Changed Project Fact in a Derived View.

**Check doc size, per file.** Run `wc -lc current.md decisions/*.md`: two numbers, not one. A MADR restructure grows lines while shrinking bytes, so a line count alone can read fine on a doc that's dense (📖 `../_shared/references/two-tier-condense.md` for measurement). The ~300-line budget is the **index's**, the file every session reads, counted without its Next Steps section (`condense-task-doc` step 8 owns this measure). A plain `wc -l` of `current.md` overstates it by the backlog, and a doc over by backlog alone needs no condense pass. `decisions/*.md` files are opened on demand and are judged one by one: each holds one topic and stays readable, and one over ~40 KB is too big to open for a single question however legitimate its content, so it gets condensed, split by topic with `current.md` routing to the parts, or both, whichever its content calls for. A verbatim copy is the exception: it stays one file with an outline at any size. The set total is for accounting, so a split can be told apart from a deletion; it isn't a budget. Once the index is over 300 lines, or any file is dense (bytes-per-line >120–150, which `doc_contract.py` warns on past 150 for files of 8 KB or more; a line count alone misses wide table rows, 📖 `references/capturing-sources.md` § Moved incident records), delegate to `condense-task-doc` rather than hand-rolling cuts; its row-existence pass is the step most often skipped.
