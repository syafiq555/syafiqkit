---
name: update-claude-docs
description: >
  Create, rewrite or condense CLAUDE.md files and companions, or capture a reusable gotcha into
  them. Use whenever someone wants a lesson remembered by every future session, even if they say "remember this". Phrases: "capture
  this into CLAUDE.md", "add this gotcha to the docs", "make CLAUDE.md follow best practice". Task
  docs go to task-summary.
---

# Update CLAUDE.md

Across every mode: fewest tokens for the same or better meaning, never fewer at the cost of meaning (📖 `../_shared/references/writing-style.md`). A capture that duplicates an existing fact, a rewrite that condenses away a caveat, or a restructure that moves content without confirming the new location actually holds it, is not progress.

Density comes from what a file admits and whether a rule is hot-path (inline) or cold-path (`references/`), not from restyling prose that reads fine. Leave a rule's wording alone unless it fails the capture filter or sits in the wrong place. This governs every mode, Capture included.

Manager for CLAUDE.md files (`task-summary` does the same for `current.md`). Four modes; pick the one matching the invocation.

## Mode selection (decide first)

| Invocation | Mode | What it does |
|-----------|------|--------------|
| Bare (no args), or after a coding session, or from `/done` Step 3 | **Capture** (default) | Scan the session → route learnings to the right CLAUDE.md layer. The rest of this file. |
| `create <dir>` / "write a CLAUDE.md for X" / target file is missing | **Create** | Scaffold a new CLAUDE.md in house style from codebase analysis. |
| `rewrite <file>` / "restructure to best practice" | **Rewrite** | Restructure an existing file to the canonical section layout + formatting. |
| `condense <file>` / "shrink this CLAUDE.md" | **Condense** | Delegate to `condense-claude-md` (don't reimplement). |

When in doubt, Capture: `/done` depends on it. Its gates and triggers are inline below; procedures sit in `references/`. The three cold-path modes follow Capture.

## Policy: CLAUDE.md vs Auto Memory and File Ownership

Route everything this skill produces to CLAUDE.md, not `~/.claude/projects/*/memory/`. The reason is audience, not mechanism: auto memory is machine-local, so a rule there reaches one person while teammates and fresh checkouts never get it, even though auto memory loads every session. Exception: a memory file already touched this session stays as it is.

Auto memory and CLAUDE.md complement each other (Claude writes auto memory from its own corrections; CLAUDE.md is what the team shares), so a fact already in auto memory is a reason to promote it here, not to skip it.

Settle who owns the target file before writing, in every mode. A CLAUDE.md can carry a peer session's uncommitted work, and `/done` reaches this skill before `task-summary`, so concurrent sessions meet here first. Judge by diff *content*, not the `git status` plane (the harness auto-stages your own writes). For a contested file, make additive, scoped edits only; don't delete or restructure sections whose lines you didn't write. In Rewrite or Condense mode, say so and stop rather than restructuring around a peer's in-flight changes. Mechanics: `../_shared/references/diff-ownership.md`, `../_shared/references/cross-session-messaging.md`.

## The Three Routing Gates {#routing-gates}

Every signal routes by asking three questions in order:

1. **Derivable?** Can the reader reconstruct it by listing a directory, searching the tree, reading source, or looking at the manifest? If yes, cut it.
2. **Safety-critical?** Must the rule fire before action, or only during failure? (Prohibitions always resident; details of-use-only stay lazy-load.)
3. **Scope?** Is it global, project-wide, layer-specific (app/resources/js/tests), or subdir-specific? Settle *which repo* owns it before *where in a repo* it goes — content describing something installed per-machine rather than per-project (a user-scope MCP server, a CLI, a shared credential store) belongs beside the global `CLAUDE.md`, cited by absolute path from each repo. Writing it into the repo you happen to be in reads as correct and leaves the sibling repo's session to write a second copy. **Tell: you can name another repo whose sessions would need this.**

All three → CLAUDE.md. Fail derivability → cut. Fail safety → move to a skill or companion. Check derivability first (fastest); it's the gating question. When a call is close, 📖 `${CLAUDE_SKILL_DIR}/references/derivability-examples.md` lists what to cut and what survives the gate despite looking derivable.

**A task-doc index is exempt from all three.** A `tasks/<domain>/CLAUDE.md` holding one row per folder (what it owns, where its mix-ups belong) is how sessions pick a doc. Its folder names look derivable, but the boundary column is not: a cut or merged row sends readers to the wrong folder. Keep exactly one row per folder, add a row when a folder appears, never fold rows into prose or move them to a companion, and do not run the seam test on it. Only a row's wording is yours to tighten. A run that writes into a domain with three or more folders and no index builds one by `task-summary`'s recipe (📖 `${CLAUDE_SKILL_DIR}/../task-summary/references/templates.md` § Building a missing index) and reports it.

A `> 📖` pointer in a CLAUDE.md is a load-bearing instruction rather than a citation, and writing one against a folder name lands the reader somewhere plausible and wrong — find the target by content first. 📖 `${CLAUDE_SKILL_DIR}/references/pointer-discipline.md`

📖 `${CLAUDE_SKILL_DIR}/references/routing-scope.md` — hierarchy ladder, seam test, file privacy check.

---

# CAPTURE MODE (default)

Extract reusable patterns from this session into CLAUDE.md files. A caller's arg is additive context, not a scope limiter: scan the whole conversation for every signal below, since an arg hints at only one (a code fact still needs a separate pass for corrections and wrong sources).

This skill is long enough that a compacted session may keep only roughly its first half. If the seven Capture steps (scan, route, write, prune, validate, sync, measure) aren't in your context by Step 3, re-read this skill rather than improvising. Most signals shouldn't become entries. Writing nothing is a legitimate outcome — "no capture: corrections were applications of existing rules" is a real report. Prefer tightening an existing line over adding a neighbor, because the file's health depends on what arrives, not on how well each arrival is worded.

**No scannable session** (right after `/clear`, or a subject never touched this session) and the user still names a subject ("make CLAUDE.md aware of X"): skip the scan, read that subject's source and diff it against what CLAUDE.md claims. A stale count or a path that no longer matches is the same Undocumented or Violation signal. Say so ("no session content — reading the codebase directly") rather than silently switching modes.

## 1. Scan — What happened?

Scan for five signal classes:

- **Undocumented facts** — gotchas, environment surprises, discoveries code can't explain.
- **Violated rules** — moments when this session ignored an existing CLAUDE.md rule.
- **Repeating patterns** — same approach 2+ times, or same mistake corrected twice.
- **Rules made FALSE**: work that stales existing instructions. Ask what the docs previously said before the change, then search using those old terms, in the project's derived views (`docs/PRD.md`, `docs/ARCHITECTURE*.md`) as well as CLAUDE.md: a date or status moved only in CLAUDE.md reaches no other step that opens them. A session that only read (a chat, a sheet, an email) stales docs too: a new yearly sheet, a changed owner or a moved id makes every doc naming the old one false, and "derivable" doesn't cover it, since the doc still states the old value.
- **Machine-local context** — credentials, CLI patterns (3+ reuse), infrastructure handles, routing to `CLAUDE.local.md` rather than CLAUDE.md. Ask **what did I have to know to reach a system this session, that a fresh session would not know?** and answer it by walking the session's actual commands — every host connected to, database queried, container entered, token or path read — since a recipe that worked first time leaves no narrative trace and reads as common knowledge. 📖 `${CLAUDE_SKILL_DIR}/references/local-md-checklist.md` for the item-by-item list and the extraction patterns worth saving verbatim.

⚠️ **The four classes above ask what went WRONG, so working them to exhaustion feels like a finished scan and the fifth never runs.** A credential is something that went *right*, so this class sits last, after the list reads as closable. Report it explicitly even when empty ("no new machine context: nothing was reached this session that a fresh one couldn't"); an unstated answer looks identical to a skipped step. If the session touched a live system (host, database, container, token or path), the omission matters.

When a signal arrives from outside the session (article, vendor guide), search the project's decision records first — a team that met it before will have graded it.

**A finding from your own research is an Undocumented fact too: capture it, don't cite it.** A load-bearing WebFetch, WebSearch or research-agent result (a vendor's rate limit, a library's real default, a flag's actual behavior) goes into CLAUDE.md as the fact itself. `See <url>` or `Per the vendor docs` reads as captured while leaving the next session a paywall, a dead link or a changed page. Keep the URL only as a pointer beside the fact, never in place of it.

Before grepping, ask what the reader gains: a fact they couldn't derive is worth a line; restating what surrounding rules imply dilutes them. For each signal that clears that, classify whether the rule exists:

| What you find | Classification |
|-------------|---------------|
| Doesn't exist | **New** — add entry, check whether it belongs in a companion |
| Only in a `> 📖` pointer | **Not a match** — read the companion, re-classify against its actual text |
| Exists, correct scope/file | **Violation** — refinement steps below |
| Exists, wrong scope/file | **Misplaced** — move to correct scope |
| Exists, now FALSE | **Invalidated** — rewrite or delete; stale is worse than absent |

**Special case: Structural gaps** route to `references/structure.md` §3/§5, not the session capture flow.

## 2. Route — Apply the three gates

Ask what the fact is ABOUT, not where it was found. A codebase fact routes down the hierarchy; a tool/framework fact belongs at the level it's true everywhere.

Apply the three gates in order (derivability gates everything, then safety-critical, then scope). Feature-specific patterns stay in `tasks/**/current.md`; only broadly-applicable ones go in CLAUDE.md.

## 3. Write — Match Form to Content

**Before writing:** read the target for its structure and existing entries, and settle ownership (Policy above). Check for duplicates using the mechanism's and neighbouring section's vocabulary, not your phrasing; a concept already covered shrinks to the new instance plus a pointer. Use `Edit`, never `Write`: `Edit` guards against absent or non-unique anchors.

**The user's words are evidence of what they want, never the text to paste.** A complaint or instruction ("don't be paranoid", "stop asking") is reworded into the judgement it stands for, with its reason, before it is written; pasted as given it becomes one more trip-wire, the shape `unhobble-instructions` exists to undo. Quote the user only in the incident line. Keep an entry to the rule plus its single strongest reason — session storytelling belongs in git history. Let the answer pick the form: a mechanism becomes prose; an exact string (command, error, id) stays a table row. 📖 `${CLAUDE_SKILL_DIR}/references/entry-style.md`.

When replacing an existing rule, replace old text rather than appending — a second warning dilutes what came first. 📖 `${CLAUDE_SKILL_DIR}/references/violations-refinement.md` for escalation guidance.

Write in house style (`references/structure.md` §4). A gotcha whose fix is a lookup becomes a `Symptom | Cause | Fix` row; a bare do/don't becomes `❌/✅`; a rule needing reasoning becomes prose. Capture is additive: add entries without restructuring their surroundings (a file whose shape is off is a Rewrite job). A rule that applies only under one folder goes into that folder's `CLAUDE.md`, where it loads with the work, not the root. Where the target declares an intake rule or size trigger, the incident goes to its companion and the file gets one principle line plus a `📖` pointer; full incident paragraphs push a freshly condensed file back over its ceiling within days. A companion you create whose topic overlaps an existing one gets, in both files under their opening line, `Not here: <topic> → <file>` naming where the neighbour's topic lives, so a reader who opened the wrong one is sent on.

## 4. Prune — Delegate to project agent

Check whether the project has a `claude-md-pruner` agent. Before spawning: measure the file's line count and net delta (floor premise), and re-check ownership (peer edits may have started). Skip if contested, already decided, or under floor. 📖 `${CLAUDE_SKILL_DIR}/references/prune-delegation.md`.

## 5. Validate

Ask whether removing the entry would let Claude repeat the mistake — if not, delete it. Re-read it against the section you wrote into, not just your own keyword search: a grep tests your phrasing, so an existing rule worded differently appears empty and reads as clearance to add a second copy. 📖 `${CLAUDE_SKILL_DIR}/references/validation-checks.md` for the remaining checks.

## 6. Agent Sync

Default: skip. Agents read CLAUDE.md at runtime via Bootstrap. Only edit an agent when a false-positive repeats, a guard collapses repeatedly, a mistake happens at zero latency, the agent misbehaves, or a sibling repo entry applies. 📖 `${CLAUDE_SKILL_DIR}/references/agent-sync.md`.

## 7. Measure what you wrote (every mode) {#measure}

Before the reply, `wc -l -c` every `CLAUDE.md`, `CLAUDE.local.md` and companion this run wrote. One past `condense-claude-md`'s trigger (200 lines or 40 KB for a root or local file; 40 KB alone for a companion; a subfolder layer gets that skill's slack) goes in the reply as over, with both figures and `/condense-claude-md <file>` as the next step. A capture never cuts to get under and never omits the overage: a follow-up fix or release adding rules is how a freshly refreshed file goes back over. **Tell: your reply says what you added, and no line count follows it.**

A run that wrote a `📖` pointer, a companion heading or a companion file also runs `python3 -I ${CLAUDE_SKILL_DIR}/../task-summary/scripts/doc_contract.py --companions <root CLAUDE.md>` and fixes its errors (a missing file or `{#anchor}`, a companion nothing points to, a duplicate or malformed anchor), plus its warnings on lines this run wrote: a heading without an anchor, or a relative companion path in the personal `~/.claude/CLAUDE.md` (a session in another project resolves it against its own folder). Older warnings are legacy, listed, not owed.

---

# CREATE / REWRITE / CONDENSE

Cold-path modes. All three read `references/structure.md` (hierarchy, taxonomy, 200-line budget). Create/Rewrite also read `references/other-modes.md`.

- **Create**: scaffold from codebase, <200 lines.
- **Rewrite**: restructure to canonical order, inventory-then-diff for zero rules dropped.
- **Condense**: delegate to `syafiqkit:condense-claude-md`.

House style in `references/structure.md` applies to any CLAUDE.md this skill touches, including in someone else's repo: a pass that defers to how the file was already written delivers nothing. An existing file's uniformity is not evidence anyone chose it; it is what one pass produces.

Inventory before touching and diff after; say in one line what you restructured, then measure per § 7. Rules only disappear via the capture filter (derivable, linter-enforced, feature-specific), never because they didn't fit the shape. Before deleting, ask: is my justification that something else in the repo already contains the string? If yes, stop — the codebase holds the value, the rule holds why it matters. 📖 `../_shared/references/adopt-vs-impose.md`

## Rewrite mode: Delegation safety

When a Rewrite is delegated, the inventory claim is the only claim its self-assessment cannot be trusted for. Take your own `cp` BEFORE dispatch and diff after — an inventory existing only inside the agent's context is unfalsifiable once the agent returns. A rewrite legitimately rewords, so a rule can survive carrying none of its original tokens.