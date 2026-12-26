---
name: update-claude-docs
description: >
  Create, rewrite or condense CLAUDE.md files and companions, or capture a reusable gotcha into
  them. Use whenever someone wants a lesson remembered by every future session, even if they say "remember this". Phrases: "capture
  this into CLAUDE.md", "add this gotcha to the docs", "make CLAUDE.md follow best practice". Task
  docs go to task-summary.
---

# Update CLAUDE.md

Across every mode: fewest tokens that keep the same or better meaning (📖 `../_shared/references/writing-style.md`). A capture that duplicates an existing fact, a rewrite that condenses away a caveat, or a restructure that moves content without confirming the new location holds it, is not progress.

Density comes from what a file admits and whether a rule is inline (hot-path) or in `references/`; prose that reads fine stays, and a rule is reworded when it fails the capture filter or sits in the wrong place. This skill manages CLAUDE.md files; `task-summary` does `current.md`.

## Mode selection (decide first)

| Invocation | Mode | What it does |
|-----------|------|--------------|
| Bare (no args), or after a coding session, or from `/done` Step 3 | **Capture** (default) | Scan the session → route learnings to the right CLAUDE.md layer. The rest of this file. |
| `create <dir>` / "write a CLAUDE.md for X" / target file is missing | **Create** | Scaffold a new CLAUDE.md in house style from codebase analysis. |
| `rewrite <file>` / "restructure to best practice" | **Rewrite** | Restructure an existing file to the canonical section layout + formatting. |
| `condense <file>` / "shrink this CLAUDE.md" | **Condense** | Delegate to `condense-claude-md`, which already owns that procedure. |

An unclear invocation reads as Capture, since `/done` depends on it. The three cold-path modes are described after Capture.

## Policy: CLAUDE.md vs Auto Memory and File Ownership

A lesson has to reach teammates and fresh checkouts, so it lands in CLAUDE.md: `~/.claude/projects/*/memory/` is machine-local (though it loads every session). A fact already there is a reason to promote it. A memory file already touched this session stays as it is.

A CLAUDE.md can carry a peer session's uncommitted work (`/done` reaches this skill before `task-summary`, so sessions meet here first), so settle ownership of the target before writing, in every mode. Diff *content* shows who wrote what; the `git status` plane does not (the harness auto-stages your own writes). In a contested file, keep edits additive and scoped, so sections whose lines you didn't write stay as their author left them. Rewrite or Condense would restructure around a peer's in-flight changes and break their anchors, so say so and stop. Mechanics: `../_shared/references/diff-ownership.md`, `../_shared/references/cross-session-messaging.md`.

---

# CAPTURE MODE (default)

Extract reusable patterns from this session into CLAUDE.md files. A caller's arg is additive: it hints at only one signal, so scan the whole conversation for all of them (a code fact still needs a separate pass for corrections and wrong sources).

A compacted session may keep only about the first half of this skill: if the seven Capture steps (scan, route, write, prune, validate, sync, measure) aren't in your context by Step 3, re-read it, since improvising fills the gap with guesses. Most signals earn no entry, and "no capture: corrections were applications of existing rules" is a real report. Tightening an existing line usually beats adding a neighbor, since file health depends on what arrives.

**No scannable session** (right after `/clear`, or a subject never touched this session) but the user names a subject ("make CLAUDE.md aware of X"): there is nothing to scan, so read that subject's source and diff it against what CLAUDE.md claims (a stale count or path is an Undocumented or Violation signal). Say "no session content — reading the codebase directly" so the mode switch is visible.

## 1. Scan — What happened?

Five signal classes to look for:

- **Undocumented facts** — gotchas, environment surprises, discoveries code can't explain.
- **Violated rules** — moments when this session ignored an existing CLAUDE.md rule.
- **Repeating patterns** — same approach 2+ times, or same mistake corrected twice.
- **Rules made FALSE**: work that stales existing instructions. Search CLAUDE.md for what the docs said before the change, and for the name of anything that shipped (a "planned" line holds no old value). Where no `task-summary` follows in this session, run its derived-docs check too (`python3 -I ${CLAUDE_SKILL_DIR}/../task-summary/scripts/derived_docs.py "<repo folder>" "<old value>" "<feature name>"`), since nothing else opens the PRD, architecture docs and agent files; which hits to fix, leave and report: 📖 `${CLAUDE_SKILL_DIR}/../task-summary/references/reconciling-references.md` § A Changed Project Fact in a Derived View. A session that only read (a chat, a sheet, an email) stales docs too: a new yearly sheet, a changed owner or a moved id makes every doc naming the old one false, and "derivable" doesn't cover it, since the doc still states the old value.
- **Machine-local context** — credentials, CLI patterns (3+ reuse), infrastructure handles, routing to `CLAUDE.local.md` rather than CLAUDE.md. The question that finds it is **what did I have to know to reach a system this session, that a fresh session would not know?**, answered by walking the actual commands (every host connected to, database queried, container entered, token or path read), since a recipe that worked first time leaves no narrative trace. 📖 `${CLAUDE_SKILL_DIR}/references/local-md-checklist.md` for the item-by-item list and the extraction patterns worth saving verbatim.

The first four classes ask what went WRONG and feel like a finished scan, while a credential is something that went *right*. So the report names Machine-local even when empty, since an unstated answer looks like a skipped step, above all after touching a live system.

A signal from outside the session (article, vendor guide) may already be graded by a team that met it, so search the project's decision records first.

**A load-bearing finding from your own research (WebFetch, WebSearch, research agent) is an Undocumented fact: capture the fact itself** (a vendor's rate limit, a library's real default, a flag's behavior), with the URL beside it, since a bare `See <url>` or `Per the vendor docs` leaves the next session a paywall, dead link or changed page.

## 2. Route — Apply the three gates

Routing follows what the fact is ABOUT, wherever it was found. A codebase fact routes down the hierarchy; a tool/framework fact belongs at the level it's true everywhere. A rule that applies only under one folder goes into that folder's `CLAUDE.md`, where it loads with the work, not the root.

Feature-specific patterns belong in `tasks/**/current.md`; CLAUDE.md takes the broadly applicable ones.

### The Three Routing Gates {#routing-gates}

Three questions, in this order:

1. **Derivable?** Can the reader reconstruct it by listing a directory, searching the tree, reading source, or looking at the manifest? A yes means cut it, since the reader gets it there.
2. **Safety-critical?** Does the rule need to be in mind before acting (a prohibition: resident), or only once something has gone wrong (details: a companion read on demand)?
3. **Scope?** Is it global, project-wide, layer-specific (app/resources/js/tests), or subdir-specific? Settle *which repo* owns it before *where in a repo*: something installed per-machine (a user-scope MCP server, a CLI, a shared credential store), or needed by another repo's sessions, belongs beside the global `CLAUDE.md`, cited by absolute path, or the sibling repo writes a second copy.

All three → CLAUDE.md. Fail derivability → cut. Fail safety → move to a skill or companion. When a call is close, 📖 `${CLAUDE_SKILL_DIR}/references/derivability-examples.md` lists what to cut and what survives the gate despite looking derivable.

**A task-doc index is exempt from all three.** A `tasks/<domain>/CLAUDE.md` holding one row per folder (what it owns, where its mix-ups belong) is how sessions pick a doc, and listing folders does not give those boundaries. Each folder's row carries that boundary, so it stays a row of its own (cutting it, merging it, or folding it into prose or a companion loses the boundary), a new folder brings a new row, and the seam test does not apply; row wording is yours to tighten.

📖 `${CLAUDE_SKILL_DIR}/references/routing-scope.md`: hierarchy ladder (personal per-machine context goes in `CLAUDE.local.md`), seam test, auto-loading file or companion.

### Does the rule already exist?

A fact the reader couldn't derive is worth a line; restating what surrounding rules imply dilutes them. Classify each signal that clears that:

| What you find | Classification |
|-------------|---------------|
| Doesn't exist | **New** — add entry, check whether it belongs in a companion |
| Only in a `> 📖` pointer | **Not a match** — read the companion, re-classify against its actual text |
| Exists, correct scope/file | **Violation** — refinement steps below |
| Exists, wrong scope/file | **Misplaced** — move to correct scope |
| Exists, now FALSE | **Invalidated** — rewrite or delete; stale is worse than absent |

**Special case: Structural gaps** route to `references/structure.md` §3/§5, not the session capture flow.

## 3. Write — Match Form to Content

**Before writing,** read the target and settle ownership (Policy above), since both decide what the edit may touch. An existing duplicate tends to be worded in the mechanism's or neighbouring section's vocabulary rather than yours, so search in theirs; a concept already covered shrinks to the new instance plus a pointer. Write with `Edit`, since it errors on an absent or non-unique anchor where `Write` would overwrite past it.

**Each entry, and any rule in the section you are editing, comes out unhobbled:** the goal, its reason and the finish line, with each "do not X" turned into the outcome wanted plus why. A prohibition stays only for an act that cannot be undone or leaves the machine, stake first. Hard stops keep their stake, and your reply lists what you reworded.

**The user's words are evidence; the entry is the judgement they stand for.** Write a complaint ("don't be paranoid", "stop asking") as that judgement, since pasted as given it is one more trip-wire, the shape `unhobble-instructions` exists to undo; the user's own words go in the incident line, as the evidence. An entry is the rule plus its single strongest reason, since session storytelling belongs in git history. An exact string (command, error, id) stays a table row. 📖 `${CLAUDE_SKILL_DIR}/references/entry-style.md`.

Replace an existing rule in place, since a second warning dilutes the first. 📖 `${CLAUDE_SKILL_DIR}/references/violations-refinement.md` for escalation.

House style (`references/structure.md` §4) matches form to content: a lookup fix is a `Symptom | Cause | Fix` row, a bare do/don't `❌/✅`, a rule needing reasoning prose. Capture is additive, beside the existing structure (a misshapen file is a Rewrite job). Where the target declares an intake rule or size trigger, the incident goes to its companion and the file gets one principle line plus a `📖` pointer, or it is soon back over its ceiling. A companion you create whose topic overlaps an existing one gets, in both files under their opening line, `Not here: <topic> → <file>` naming where the neighbour's topic lives, so a reader who opened the wrong one is sent on.

A `> 📖` pointer is a load-bearing instruction, and a folder name can land the reader somewhere plausible and wrong, so find its target by content first. 📖 `${CLAUDE_SKILL_DIR}/references/pointer-discipline.md`

A run that writes into a task-doc domain with three or more folders and no index builds one by `task-summary`'s recipe (📖 `${CLAUDE_SKILL_DIR}/../task-summary/references/templates.md` § Building a missing index) and reports it.

## 4. Prune — Delegate to project agent

Where the project has a `claude-md-pruner` agent, spawn it for a file that is uncontested, undecided and over the floor. Settle that just before the spawn, from the file's line count and net delta (floor premise) and a fresh ownership check, since peer edits may have started. 📖 `${CLAUDE_SKILL_DIR}/references/prune-delegation.md`.

## 5. Validate

An entry earns its line when removing it would let Claude repeat the mistake; delete one that fails that test, since it dilutes the rest. 📖 `${CLAUDE_SKILL_DIR}/references/validation-checks.md` for the remaining checks.

## 6. Agent Sync

Agents read CLAUDE.md at runtime via Bootstrap, so a new fact usually needs no agent edit. A reversed one does, wherever an agent file carries the old rule inline, and so does any other signal in the pointer's table. 📖 `${CLAUDE_SKILL_DIR}/references/agent-sync.md`.

## 7. Measure what you wrote (every mode) {#measure}

The reply reports `wc -l -c` counts for every `CLAUDE.md`, `CLAUDE.local.md` and companion this run wrote, taken after what was added, since a small follow-up fix or release adding rules is how a freshly refreshed file goes back over. For one past `condense-claude-md`'s trigger (that skill holds the figures per file kind), it says the file is over, with both figures and `/condense-claude-md <file>` as the next step; a capture leaves the cutting to that skill.

A run that wrote a `📖` pointer, a companion heading or a companion file also runs `python3 -I ${CLAUDE_SKILL_DIR}/../task-summary/scripts/doc_contract.py --companions <root CLAUDE.md>` and fixes its errors (a missing file or `{#anchor}`, a companion nothing points to, a duplicate or malformed anchor), plus its warnings on lines this run wrote: a heading without an anchor, or a relative companion path in the personal `~/.claude/CLAUDE.md` (a session in another project resolves it against its own folder). Older warnings are legacy, listed, not owed.

---

# CREATE / REWRITE / CONDENSE

Cold-path modes. All three read `references/structure.md` (hierarchy, taxonomy, 200-line budget). Create/Rewrite also read `references/other-modes.md`.

- **Create**: scaffold from codebase, <200 lines.
- **Rewrite**: restructure to canonical order, inventory-then-diff for zero rules dropped.
- **Condense**: delegate to `syafiqkit:condense-claude-md`.

House style in `references/structure.md` applies to any CLAUDE.md this skill touches, someone else's repo included, however uniform its existing shape (uniformity shows one pass, not intent). 📖 `../_shared/references/adopt-vs-impose.md`

Finished means an inventory taken before touching is accounted for in the diff afterwards, one line says what you restructured, and the § 7 counts are reported. A capture-filter reason (derivable, linter-enforced, feature-specific) is what licenses removing a rule. "Something else in the repo already contains the string" is no such reason, since the codebase holds the value and the rule holds why it matters.

## Rewrite mode: Delegation safety

A delegated Rewrite's own inventory claim is unfalsifiable once the agent returns, so take your own `cp` before dispatch and diff after. A rewrite legitimately rewords, so a rule can survive carrying none of its original tokens.