---
name: task-summary
description: >
  Create or update task docs (current.md, decisions/*.md): path, template, Quick Start, splitting
  oversized files. Use whenever a feature's state or decisions need writing down for a stranger,
  even if unnamed. Phrases: "add a Quick Start", "rewrite with proper template", "update the task doc".
---

# Task Summary

A task doc is readable cold: a stranger reads it once and acts correctly. So each fact lives in one section, rules are shaped as judgment rather than trip-wires (readers handle cases the doc didn't list), and sections can be scanned: tables where scanning helps, prose where reasoning matters, numbers or commands where those are the answer. 📖 `references/templates.md` holds the canonical structure, and the rules below and other skills find content by its section headings, table columns and field names, so write them as it spells them.

## Workflow at a glance

The work runs from resolving which docs it belongs in (§1; with no explicit path, a multi-domain scan), through creating or updating each against `references/templates.md` (§2), to a finish where every doc is validated, what refers to it agrees, and its size is within budget (§ After Writing, which also covers a doc already over budget and its delegation to `condense-task-doc`).

## Core principle: facts live once

Within a doc, sections like LLM-CONTEXT and Quick Start are indexes that point into canonical sections. Across files, a decision explained in both a `decisions/<theme>.md` and the index will drift apart, so one home explains it and the other points. A loaded `CLAUDE.md` (project, local or global) is a home too: what a task doc adds is what that file lacks, with a pointer to it where a reader needs the rule.

Derivable state (git's committed/pushed, env config deciding deployed) goes stale as a copy, so it comes out of the doc. Ephemeral input (pasted messages, screenshots, figures, research) is gone unless the doc holds it now, and an external source (spec, PDF, shared link, vendor doc, research report) goes in as content, since a `See <path>` citation leaves a cold reader without it.

A source has its own moment of risk on the way in, so read 📖 `${CLAUDE_SKILL_DIR}/references/capturing-sources.md` first for any of these: a pasted or ephemeral input, a live design source others keep editing (Claude Design, Figma, a shared spec), a large structured spec or transcript (captured section by section, checked against its headings), or a source whose exact wording is the deliverable (terms, a privacy policy, a contract, a quotation: a verbatim `decisions/` copy).

## 1. Resolve Path and Identify Domains

**Contested edits.** Another session may be editing the same docs, a rare case whose signals and handling are in 📖 `../_shared/references/diff-ownership.md` for when it shows.

**The project may name its task docs**, which decides everything else here: `d=$PWD; until [ "$d" = "$HOME" ] || [ "$d" = / ]; do cat "$d/.claude/syafiqkit.json" 2>/dev/null && { echo; echo "$d"; break; }; d=$(dirname "$d"); done` prints the nearest `.claude/syafiqkit.json` and its folder. For the work its patterns cover, that overrides everything below: the task doc is the matching file (a new one goes where the pattern says), kept as one file in its own shape. Of the doc-shape steps, the size check is the one that applies; templates, validation, `doc_contract.py`, `decisions/` splits and a new `tasks/` tree are off, so a `tasks/` or `decisions/` file about to be created for covered work means this lookup was skipped. § Credentials, source capture and the derived-docs check still hold. 📖 `../_shared/references/task-doc-setting.md` for the lookup.

**Otherwise your input resolves to `tasks/<domain>/<feature>/current.md`.** A project with no `tasks/` folder yet may not want one, so the reference's § Before creating a first `tasks/` tree check comes ahead of it: a CLAUDE.md rule against one, or a folder of one `.md` per project, means stop and offer the setting line.

| Input | Action |
|-------|--------|
| Full path | Use as-is |
| Domain/feature | Expand to `tasks/<domain>/<feature>/current.md` |
| Empty / task description | Run multi-domain scan (see 1a below) |
| A request to create an artifact (a capture, a text copy of a document, a log to diff) | It lives under `tasks/<domain>/<feature>/`: the artifact in `decisions/`, a `current.md` routing to it, wherever the request pointed (the repo's `docs/` or another folder it mentioned is not the home). (📖 `references/capturing-sources.md` § Moved incident records) |

### 1a. Multi-Domain Scan (when no path given)

The goal is a table of every domain this conversation owes a task doc, complete before the first write, and then each doc created or updated. Code changes show some; decision records (scope calls, work parked pending someone else) show others; existing docs are matched by content, since a folder name misleads. 📖 `${CLAUDE_SKILL_DIR}/references/resolving-path.md` for the commands, candidate-gathering and the sibling repo to scan in the same pass.

Ephemeral input (pasted messages, screenshots, figures, constraints stated once) is gone with the session, so capture it during this scan: 📖 `${CLAUDE_SKILL_DIR}/references/capturing-sources.md`.

Past two files per domain, readers assemble rather than read, so what the domain already has bears on whether to split at all. Consolidating siblings often loses nothing, since a split's 40% is cross-restatement whose one job is making each file readable alone.

## 2. Read Template, Then Create or Update

`references/templates.md` holds the canonical section structure, so read it before deciding:

| State | Action |
|-------|--------|
| Missing doc | Create using Full Template |
| Existing doc | Update in place; align headings toward the template if drifted |
| Existing `decisions/<theme>.md` | Align toward the **theme-file** shape (`templates.md#theme-file`), not the Full Template. One already carrying Overview/Files/Bugs/Next Steps is a feature: propose graduating it instead of conforming it |

**Template shape follows subject, not borrowed examples.** A proposal with no code has no `Architecture` section. An off-template doc means aligning toward the template rather than preserving its drift, because a template improvement reaches old docs only through such edits.

## 2a. When Merging, Renaming, or Reorganizing

A request for `merge A into B`, a folder rename, or a restructure of the doc set by a new axis has its own procedure in `references/merge-rename.md`. Merging delegates to `syafiqkit:merge-task-docs`; a rename is done when history followed the folder (`git mv`) and every back-reference points at the new path.

## 3. When Creating

**A rule in a task doc is written unhobbled:** the goal, its reason and the finish line, with each "do not X" turned into the outcome wanted plus why. A prohibition stays for an act that cannot be undone or leaves the machine, stake first, and nowhere else.

Minimal fits a single bug fix or short session; anything larger takes the Full Template. 📖 `${CLAUDE_SKILL_DIR}/references/creating-and-updating.md` for the LLM-CONTEXT fields every doc carries, and the wrapper artifacts that slip into a write.

A template section the source cannot fill stays empty or marked as such, because filling it from "what a project usually has" is how a conform pass lists nonexistent paths, promotes "built, unshipped" to "live", or writes examples the source never contained. So a path goes in once `ls` returns it, and a status word comes from the source or the branch, whatever the template's vocabulary offers.

**Draw the parts that have a shape, on create or update.** A section needs a mermaid diagram when prose would make the reader hold its structure in their head: branching steps (approve or reject), a status moving through stages, data moving between systems (what reaches where and what never does), work handed between roles, how components connect. Facts with three or more attributes stay a table; a single fact, figure or rule stays a sentence. The diagram sits beside text that still says everything, added to a section that already reads clearly on its own. A syntax slip reaches the reader as an error box, so the doc is done when each block renders (`npx -y -p @mermaid-js/mermaid-cli mmdc -i block.mmd -o block.png`; a "chrome-headless-shell" error has its fix in `../md-to-pdf/SKILL.md`'s gotchas table) and one image has been opened. The shape of the content is the cue, so draw it unasked (📖 `references/capturing-sources.md` § Moved incident records).

## 4. When Updating

**Unhobble as you update.** A section you are already editing is the chance to bring its hobbled rules and orders (a "do not X", a MUST or NEVER, a Tell, a scripted step) to § 3's standard in the same edit, so every task doc in every project reaches it over time. Dated incidents, decision records, quoted wording, figures and a verbatim copy keep their wording, and a section the session did not touch keeps it too.

Docs describe current state, not session history, so edit in place: an appended block turns the doc into a changelog. A verbatim copy of a source (a quotation, terms, a signed spec) is handled differently, since its exact wording is the deliverable: each revision regenerates it whole from the source (📖 `${CLAUDE_SKILL_DIR}/references/capturing-sources.md`). A touched section that has a shape gets its diagram (§ 3, "Draw the parts that have a shape"). Quick Start and Last Session are overwritten, so a fact in them that describes the system rather than this turn moves to its typed section ahead of the overwrite. In a doc another session is editing, its lines and blocks are its record, so rewrite your own and leave theirs (📖 `${CLAUDE_SKILL_DIR}/../_shared/references/contested-doc-sections.md`).

**Last Session is one line of current state, not an append-only log** (`doc_contract.py` warns past two lines), so the dated blocks already there are counted ahead of adding one. A `[x]` ✅ completed item leaves Next Steps the same way, however detailed: its lasting fact goes to the section that owns it, the rest to git log.

📖 `${CLAUDE_SKILL_DIR}/references/creating-and-updating.md` for gap-checking, fact routing, inherited Last Session stacks and MADR rules.

**`Edit` is the tool here, since computed bounds splice in the wrong place.** A script that finds section bounds by heading match splices from a cross-reference, not the heading (`## Open Questions` appears in Quick Start, `Related:` and Next Steps rows alike). `Edit` refuses a non-unique anchor, which is the guard (📖 `references/capturing-sources.md` § Moved incident records). A structural rewrite is confirmed by its heading count (`grep -c '^## '`), since an exit code says nothing about duplication and a line count with no prior baseline hides it.

## Quick Start Section

It sits immediately after the `# Title` and before `## Overview`, and a cold-start agent reads nothing else, so it is sufficient when that agent can act from it alone: what's happening now (status), what's unblocked (what can start next turn) and what's blocked (waiting on whom/what), in at most 15 non-blank lines under a `{#quick-start}` heading. It describes the present, since prior work is narration. Most readers stop here, so each update ends with `python3 -I ${CLAUDE_SKILL_DIR}/scripts/doc_contract.py tasks/<domain>`.

**Every open item lives under `## Next Steps {#next-steps}`.** Readers (`read-summary`, `unblock`) take the Quick Start and Next Steps and skip the rest unless a question sends them there, so an open item sitting in a decision record, a gotcha or a client-question table is invisible until a Next Steps line points at it. A confirmed-but-unbuilt item stated only in `decisions/` is the case this catches.

**The LLM-CONTEXT `Domain:` line ends with `; not here: <neighbour topic> → <folder>`**: the one thing a reader would wrongly look for here, and where it lives. It is the doc's half of the domain index's boundary. 📖 `${CLAUDE_SKILL_DIR}/references/quick-start-rules.md` for the six questions and environment resource rules.

## Credentials

An API key, merchant key, password or secret written into a task doc is printed the moment it is written, committed or not, so a task doc references `.env` keys by name only. Unenforced by any hook; the post-write re-read is the check.

## After Writing: Validate, Reconcile, and Check Budget

Re-read the whole doc end-to-end: does every section say something true, complete and stated exactly once? Look hardest at the sections that change least (`Quick Start`, `Status:`, opening prose), which go stale first. 📖 `${CLAUDE_SKILL_DIR}/references/validation-checklist.md` for the fact and judgment checks; matching headings is not enough, so the judgment checks run even when nothing was restructured.

**Every domain this pass writes into has an index by the end of the pass.** A domain of three or more folders with no `tasks/<domain>/CLAUDE.md` gets one built now, without asking and however small the pass, by the recipe in `references/templates.md` § Building a missing index; the output names it, since it loads by itself once a session reads a file under that folder. Where an index exists (one row per folder: what it owns, where its mix-ups belong), a folder this pass creates, renames, splits or removes gets its row added, repointed or removed in the same pass. A checker warning "no CLAUDE.md index" on a domain you wrote into, with no new index named in your output, means this step was skipped.

A new doc and its connected domains carry `Related:` refs in both directions, and an updated doc is finished when what refers back to it agrees. 📖 `${CLAUDE_SKILL_DIR}/references/reconciling-references.md` for scanning referencing docs and reconciling four cases: status mirrors, fixed bugs (symptom-grep), moved facts (file/anchor-grep), and a changed fact restated in a project's derived views.

**Every create or update ends with the derived-docs check, so what this session changed also reaches the copies nothing links to `tasks/`**: every `PRD.md` and `ARCHITECTURE*.md` (a sub-project's set too) and the rules written inside `.claude/agents/*.md`. What moved this session counts whoever moved it: a builder's `decisions/` line or shipped feature too, even where its task doc is already right, since that is when the other copies are stale (`git log -- tasks/` back to the session's first commit shows it). With that list, run this once per repo the session touched, `taskDocs` projects included:

`python3 -I ${CLAUDE_SKILL_DIR}/scripts/derived_docs.py "<repo folder>" "<old value>" "<feature name>" ...`

The terms are the old value of each changed date, status or rule, and the plain name of each feature that shipped or whose rule changed. The wrong lines it prints get fixed, and the output quotes the script's last line and names the fixes; with nothing moved, a run with no terms gives the line to quote. Each line `doc_contract.py` lists as unbuilt or undecided also gets compared with its feature's task doc. How to choose terms, how to word a fix and what stays as it is: 📖 `${CLAUDE_SKILL_DIR}/references/reconciling-references.md` § A Changed Project Fact in a Derived View.

**Check doc size, per file.** `wc -lc current.md decisions/*.md` gives lines and bytes, both needed since a dense doc can read fine on lines alone (📖 `../_shared/references/two-tier-condense.md` for measurement). The ~300-line budget is the **index's**, the file every session reads, counted without its Next Steps section (`condense-task-doc` step 8 owns this measure); a doc over by backlog alone needs no condense pass. `decisions/*.md` files are opened on demand and judged one by one: each holds one topic, and one over ~40 KB is too big to open for a single question however legitimate its content, so it gets condensed, split by topic with `current.md` routing to the parts, or both. A verbatim copy stays one file with an outline at any size. The set total tells a split from a deletion and is no budget. Once the index is over 300 lines, or any file is dense (bytes-per-line >120–150, which `doc_contract.py` warns on past 150 for files of 8 KB or more; a line count alone misses wide table rows, 📖 `references/capturing-sources.md` § Moved incident records), delegate to `condense-task-doc` rather than hand-rolling cuts; its row-existence pass is the step most often skipped. The whole-doc MADR split into `decisions/<theme>.md` is its job too, not only the pruning. One decisions file over ~40 KB goes there scoped to that file, to split by topic rather than by pruning rows (📖 `references/decision-splits.md` § When a single `decisions/<theme>.md` itself outgrows budget). A doc the §1 setting names is condensed in place.
