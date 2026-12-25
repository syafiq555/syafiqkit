<!--LLM-CONTEXT
Status: ✅ Built 1.524.0 to 1.524.2 (05/12/2026), companion check 1.533.0 to 1.536.0 and auto-built index 1.537.0, overlap warning 1.538.0 (06/12/2026); one reader behaviour still open (whole read of the named doc)
Domain: plugin-maintenance/doc-routing (how sessions find and read task docs and CLAUDE.md companions, and the contract writers keep for them); not here: shrinking docs → ../doc-condensation/
Gotchas (critical; full list in ## Critical Gotchas below):
  - A whole `Read` of a 20 to 40 KB doc costs the session nothing visible, so wording alone does not stop it
  - `doc_contract.py` errors on every doc written before 1.524.0: those are legacy, owed only when a skill next writes the doc
Related: ../doc-condensation/current.md, ../skill-authoring/current.md, skills/read-summary, skills/task-summary, skills/unblock; score-loop records: decisions/score-loop-companions.md (companion check), decisions/score-loop-auto-index.md (auto-built index)
Last updated: 2026-12-07 (D-task-doc-setting, 1.541.0)
-->

# Plugin maintenance: doc routing

## Quick Start (read this first in next session) {#quick-start}

**Where we are**: sessions route through `tasks/<domain>/CLAUDE.md` and read a doc as outline, context block, Quick Start, then the sections a question needs; a skill writing into a domain of 3+ folders with no index builds one (D-index-first Consequence); writers keep the shape and `task-summary/scripts/doc_contract.py` checks it, erroring when run on one doc of a domain that has no index.
**26/12/2026**: `read-summary` was refreshed (1.610.11 and the follow-up: about 30% less text, incidents moved to `references/branches.md`); "let's continue" with no topic starts from the newest task doc and recent commits, after checking no live session holds that work.
**Next action**: none required; the open items under Next Steps wait for a session that shows them costing real context.
**Check a project**: `python3 -I skills/task-summary/scripts/doc_contract.py <repo>/tasks/<domain>` (0 errors expected in a migrated domain); for a CLAUDE.md and its companions, `doc_contract.py --companions <CLAUDE.md>` (D-companions).
**Test a change**: four headless runs with the user's own `/read-summary` wording, `--plugin-dir` this checkout, `--model sonnet --permission-mode plan`; read each run's tool calls (§ Key Technical Decisions, D-headless-gate).
**Blocked**: nothing blocked.
**Gotchas**: § Critical Gotchas.

## Overview

A project with many task folders (the measured case: 20 folders, 535 KB of `current.md`) cost a session 127 KB typical and up to 600 KB per lookup when read-summary searched, read hits whole and followed every pointer. The fix is staged loading, the pattern Anthropic's Agent Skills, llms.txt and Cursor rules share: a one-line description per doc first, one doc's summary next, the rest only on need.

## Key Technical Decisions

### D-index-first · 2026-12-05
**Problem**: folder names rarely match a user's words, so a content search ran first and then read its hits whole.
**Decision**: a hand-written `tasks/<domain>/CLAUDE.md` with one row per folder (what it owns, where its mix-ups go) is read first; search runs only when no row fits. Claude Code loads a subfolder CLAUDE.md on the first read of any file under it, so the index costs one read.
**Rejected**: embeddings (Anthropic chose grep over pre-indexing for Claude Code because indexes go stale; at this size grep is fine); a generated index (it can only repeat the Domain line, and the "where mix-ups go" text is what routes; MkDocs' omitted-file check is the model taken instead: the rows are written by a session that has compared the folders, and checked). Writing it is a skill's job since 06/12 (Consequence below); copying Domain lines into rows still is not.
**Consequence**: a domain of three or more folders with no index gets one built (task-summary, refresh-instructions, update-claude-docs; 06/12/2026, Syafiq: "automatically do the index one when applicable"), per-folder drafts plus a side-by-side cross-read of the mix-up column, never a generated copy of Domain lines; it relies on Claude Code loading a subfolder CLAUDE.md once a file under it is read, with no root-file line (Syafiq's call, though 8 of 21 measured sessions loaded the marketplace index after their first doc). task-summary maintains rows on create, rename, split and remove; merge-task-docs and refresh-instructions keep it in step; update-claude-docs and condense-claude-md exempt it from their cut rules.

### D-layered-reading · 2026-12-05
**Problem**: a matched doc was read whole, and "follow every pointer" had no stop.
**Decision**: read-summary reads any task doc, however reached and however short, as `grep -n '^## '`, then a ranged read of the context block and Quick Start, then only the sections the question needs; whole only to build there or when the Quick Start contradicts what was seen. A pointer is followed when its trigger names the question; a skipped one is named with why.
**Consequence**: unblock reads Quick Start, Next Steps and the section around each open marker when both anchors exist, and briefs plain haiku agents with that rule (Explore runs read-summary on every call and nests agents: one run cost US$6.94 against US$1.72).

### D-reader-contract · 2026-12-05
**Decision**: writers keep a Quick Start of at most 15 non-blank lines (about 4 KB) under `{#quick-start}`, every open item under `## Next Steps {#next-steps}` (an item found in `decisions/` gets a line pointing at it), and a `Domain: ...; not here: <topic> → <folder>` line. The contested-doc rule became "rewrite only your own Quick Start lines" (additive-only had grown two Quick Starts to 16 and 17 KB).
**Consequence**: `doc_contract.py` checks it (Quick Start size outside fences, both anchors, `not here:`, every relative link in `current.md`, `decisions/` and the index, one row per folder, 40,960 bytes per index); done, quick-done, merge-task-docs and refresh-instructions run it. Size errors go to condense-task-doc, the rest to task-summary.

### D-headless-gate · 2026-12-05
**Decision**: a change to how skills read docs is scored by two fresh judges on a frozen 20-point rubric plus fresh headless sessions running the user's own past `/read-summary` lines, judged from their tool calls. Judges alone missed that the layered rule never fired when the folder was named outright; only a headless run showed it. The 1.524.0 loop ran four rounds: judges 18 and 18 in round 4, headless gate 3 of 4 at best, and unblock's read of a 20-folder domain fell from 582 KB to section reads.

### D-companions · 2026-12-06
**Problem**: an audit of the user's global `~/.claude/CLAUDE.md` against this mechanism found the root already acting as the index (each `📖` names its moment), but 28 of 98 pointers opened whole 11 to 37 KB files, five trap companions overlapped with no boundary, one companion was an orphan, and 58 pointers used a short relative path that resolves against the reader's project (`~/herd/autorentic` has its own `.claude-companions/shared/`).
**Decision**: the task-doc contract carries over without a Quick Start (companions are symptom lookups, not status docs): pointers name a section where one fits, an unanchored pointer means "list the headings, read the matching sections", overlapping companions open with a `Not here:` line (written by update-claude-docs and condense-claude-md whenever they create or split a companion that overlaps another; Syafiq 06/12: "Yes, on split or create"), every heading carries `{#anchor}`, global pointers are `~/`-absolute. `doc_contract.py --companions <CLAUDE.md> [dirs]` checks pointers resolve, anchors exist, no orphan, headings anchored, and warns on relative companion paths; dirs default to `.claude-companions/shared` and `references` beside the root. update-claude-docs runs it after writing a pointer or companion; refresh-instructions holds a CLAUDE.md with companions to 0 errors.
**Rejected**: a Quick Start per companion (no status to summarise); checking every backticked `.md` mention (names in other repos and skill-relative `its references/x.md` are not pointers, so only `~/`, absolute and companion-dir paths are checked for existence).

### D-task-doc-setting · 2026-12-07
**Problem**: issue #40's workspace keeps one task doc per project as `Knowledge/projects/<slug>.md` and forbids a `tasks/` tree; the mod learned to list them from `.claude/syafiqkit.json` `taskDocs` (1.540.0), but every skill still assumed `tasks/<domain>/<feature>/current.md`, so `task-summary` or `done` would grow a `tasks/` tree or split the doc into `decisions/`.
**Decision**: one shared reference, `skills/_shared/references/task-doc-setting.md` (lookup: nearest `.claude/syafiqkit.json` from the session folder up, below home; the named files are task docs, one file each in their own shape, new ones where a pattern says, size check only, no `doc_contract.py`), and one sentence at the acting step of each skill that reads or writes task docs (13 skills plus the `claude-md-pruner` template, listed in the reference). `read-summary`'s sentence is phrased as the first command (`cat` the nearest file): worded as "check for it first" it fired in 0 of 2 headless runs, as the first command in 2 of 2 (`decisions/score-loop-task-doc-setting.md`, met in round 2: retained 24/24, fresh 23/24, then fixed).
**Rejected**: a CLAUDE.md line naming the location (the mod would have to parse prose); `doc_contract.py` learning the setting (its contract is the `current.md` shape, which named docs never follow).

## Critical Gotchas

| Issue | Rule |
|-------|------|
| A whole read of a 20 to 40 KB doc returns in one call with no warning | Expect wording to work most of the time, not every time (Anthropic's own phrasing); the reliable stop would be a hook, which the user declined for edits on 19/11 |
| `wc -l` then a `Read` whose range spans the file | Counts as a whole read; the Tell in read-summary names it |
| Unblock agents briefed only "find the open items" | Read whole; the section rule must be pasted into each brief |
| Moving text into `decisions/` keeps its relative links as written | They now resolve one level too shallow; the checker scans `decisions/` for this |
| Running the checker on a legacy domain | Every untouched doc errors; list them as legacy, never as owed |

## Next Steps {#next-steps}

- [ ] 🟡 Sessions still read the one doc a question names in full in about half of test runs (refund and tracker questions, rounds 3 and 4). Options if it matters: a short outline with line ranges at the top of each doc (Anthropic's advice for files over 100 lines), or a hook, which needs the user's call.
- [ ] 🟡 A `--since <git ref>` flag on `doc_contract.py`, so a legacy project sees errors only for docs touched since a ref.
- [ ] 🟡 Task doc setting leftovers (D-task-doc-setting): a check that fails when a skill names `tasks/**` without the setting; `ship`'s release-note step and `continue-session`'s template line still name `tasks/` (both reach docs through `read-summary`).

## Last Session

07/12/2026: the skills read the `taskDocs` setting (1.541.0, D-task-doc-setting), issue #40's bonus ask, built beside the mod reading the same file from parent folders. Same release: `read-summary` hands to `unblock` only when no one feature or doc is named ("this one" names one); one-project status questions had gone to `unblock` in 2 of 7 runs, 0 of 9 after (`decisions/score-loop-task-doc-setting.md` § Follow-up loop).

06/12/2026: built the companion check (1.533.0 to 1.536.0, D-companions; loop in `decisions/score-loop-companions.md`) and the auto-built index plus Not-here lines (1.537.0; loop in `decisions/score-loop-auto-index.md`, 19 and 20 of 20). A headless `/task-summary` on this repo's own docs missed the index twice while the build rule was only prose, because the session checked one folder and the domain warning never showed; the checker's one-folder error fixed it, and the run built `tasks/plugin-maintenance/CLAUDE.md` (13 rows, 11 mix-ups after review), now adopted here. Then closed both leftovers (1.538.0): `--companions` warns when two companions share three or more heading topics found in no other companion and neither names the other (0 new warnings on `~/.claude` and autorentic, which already link every real overlap; a planted pair is caught and clears once linked); and the headless `/read-summary` re-run with Syafiq's own line opened `d993b994` and compared `~/.claude/CLAUDE.md` itself (score-loop criterion 8 now passes), though its answer wrongly said no trap companion had a `Not here:` line (five do).
