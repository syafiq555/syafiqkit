---
name: update-plugin
description: >
  Patch syafiqkit's skill files from session learnings: a misfire, wrong step, workaround or
  reusable build. Use whenever a skill misfired or syafiqkit is edited, from any repo. Phrases:
  "update plugin", "fix the skill trigger", "capture this for the skill", "make this reusable". A
  brand-new skill goes to skill-creator.
---

# Update Plugin — Capture Session Learnings into Skill Files

After a session that involved creating, using, or debugging syafiqkit skills, this workflow extracts what was learned and patches the actual skill files so future sessions benefit automatically. `update-claude-docs` writes to CLAUDE.md (project knowledge); this skill writes to SKILL.md files (executable skill artifacts) — the bar for a change here is higher, since it alters what an agent actually does, not just what it knows.

Can be invoked directly, or as `/done`'s conditional Step 5.

## Step 0 — Ownership

Patching only makes sense on the plugin's own dev checkout — an installed copy gets silently overwritten by `claude plugin update`, so an edit there vanishes and diverges from upstream in the meantime. Check the plugin dir's own git remote, not the working directory (this skill is usually invoked from a project, and a bare `git rev-parse` there answers for the wrong repo):

```bash
D=~/.claude/plugins/syafiqkit
[ "$(git -C "$D" rev-parse --show-toplevel 2>/dev/null)" = "$(cd "$D" && pwd -P)" ] \
  && git -C "$D" remote get-url origin 2>/dev/null | grep -q 'syafiq555/syafiqkit' && echo OWNER || echo CONSUMER
```

`CONSUMER` (or a non-git dir) → don't patch, don't bump the version.

**A consumer's whole path is Step 1 then upstream** — the patching steps below (2 through 6) don't apply, so read Step 1, then read the upstreaming flow below. A defect a real user hit is worth capturing regardless of who can commit the fix.

Upstreaming means filing a GitHub issue under the user's own identity, which reaches the maintainer fast. **Ask before filing; never post unprompted under the user's name.** 📖 **`references/upstream-consumer-finding.md`** — `gh auth status`, drafting the report, `gh issue create`, and the fenced fallback when `gh` isn't available or the user declines. Report the skill + version, what happened reproducibly, and the suggested fix.

📖 **`../_shared/references/consumer-portability.md`** — read before writing any step that names a plugin path or shell command a consumer would run.

## Step 1 — Scan: What happened involving the plugin?

Read the whole session, not just the recent turns: a scan that finds one strong signal feels finished. The inventory this produces is the first table of the report (see Output), so build it from the first turn. Three kinds of signal slip out of it. **A signal handed in the invocation's arguments** (a pasted rewrite, "fix X") is the first row, not the scope. **A pushback during work no skill was invoked for** still counts when a skill owns that mechanism; the skill not being invoked may be the defect. So does a user adding a step a skill skipped ("can also use the X reviewer"): it reads as a suggestion, and once the step runs the outcome looks fine, but the skill's rule skipped it and will skip it next time. **A skill someone asked for that you answered without invoking** is the third: a prompt naming a skill ("Use the done skill…", a plugin button, a `/name`) followed by a reply written from memory leaves that skill's steps unrun while the reply reads finished, and your own transcript shows it as a summary, not a gap. Grep the session for each skill named in a prompt and check a Skill call followed it. **Tell: a turn answered "already done earlier" to a request that named a skill.** If invoked with no defect (a session hand-edited a file and nothing misfired, `/done`'s Gate B), skip straight to Step 4.

Capture gaps, not presence of working code. Trigger misfires, wrong steps, missing rules, and workarounds all ask for fixes. A working skill adds nothing. Specifically:

| Finding | Belongs in | Fix |
|---------|-----------|-----|
| Trigger misfired (fired wrongly or stayed silent) | `description:` frontmatter | Keyword that captures the miss |
| Workflow step was wrong or corrected mid-execution | Body of that step | The corrected instruction |
| Rule was missing, or a keyword trap has no home | Relevant skill's rules section | The principle, with a concrete example |
| Rule was PRESENT and broke anyway | Step 1a diagnosis | Usually a route or instrument change, not re-wording |
| Reusable work built inside a project that no skill or plugin tool carries (a generic generator or checker, a procedure found by trial and error, an API call hand-rolled with a minted token) | A new skill via `skill-creator`, an existing skill's body, or a new or extended plugin MCP server (when the reusable part is reaching an outside system: an API, a Google file, a vendor portal) | Recommend one and ask before building; the session that built it is the cheapest time to lift it out |
| New skill created this session | The plugin's `.claude-companions/shared/CLAUDE-skills-registry.md` and `README.md` | Entry with trigger and purpose |
| Existing skill changed meaningfully | CHANGELOG + `Last updated` note | What the change enables |
| Architecture or composition decision | `plugin-maintenance/current.md` decisions | Decision and rationale |
| Skill or reference reads bloated | This file (after this session) | Tightening pass — see Step 4 |
| Correction to update-plugin's own logic | This file (update-plugin/SKILL.md) | The step that misfired |

Skip anything project-specific or a general communication preference with no skill-trigger implication — those belong in `update-claude-docs` (a project gotcha → project CLAUDE.md, a style preference → global `~/.claude/CLAUDE.md`).

### Step 1a — When the rule was already there

When you find a rule present in the codebase and the session still broke it, the rule failed at one of distinct points. First, grep the CHANGELOG for the rule's mechanism — the pattern of prior failures tells you more than this one incident. If the rule recurred, re-wording is not the remedy; the redundancy itself has become the defect. Cut back to one statement where it actually fires, and change the *kind* of instrument rather than its wording. Only for a first-time failure, or if the recurrence pattern doesn't settle it, ask which of these four points applied *this* time:

**It was never reached.** The rule sits in a `references/` file, below the 5,000-token re-attach boundary, or in a skill never invoked on the path that failed. Fix the route: make the pointer imperative at the moment the act happens, or move the check into the step that performs it. A duplicate copy of an unreached rule creates two unread copies.

**It was reached and read as satisfied.** The work already done *feels* like compliance. Wording is already maximal, so strengthening it does nothing. What helps is a gate at the irreversible act rather than a statement of principle earlier.

**It was read at invocation, decision many turns later.** A skill body enters context once and is never re-read. For dispatch-then-verify shapes, the verdict rules are consulted from memory, not re-consulted from the file: nothing re-attaches the text after a background agent returns. The remedy is a different harness row (Step 3), not a different paragraph, so a hook fires on the verdict instead of a principle rule.

**It was contradicted by another skill.** Two files give opposite instructions and the session followed the other one. Find the frame each is right in and scope them — re-wording either leaves the conflict unresolved.

**The remedy was unfalsifiable.** The rule required a check inside a delegated agent's context, leaving the orchestrator with a claim rather than evidence. Move the check to whoever can still verify it after the agent returns.

Verify your diagnosis by opening the file: a plausible story about why a rule didn't fire mirrors the session's own failure (count-without-reading in disguise).

## Step 2 — Route: Which file needs patching?

| Target | When |
|--------|------|
| `skills/<name>/SKILL.md` → `description:` | Trigger was wrong or missed |
| `skills/<name>/SKILL.md` → body | Workflow step, rule, or gotcha was wrong/missing |
| `tasks/plugin-maintenance/{agent-architecture,doc-condensation,external-guidance,madr-structure,output-style-hook,skill-authoring,project-docs}/current.md` | Architecture or composition decision; `external-guidance` owns verdicts on outside advice, `project-docs` owns the repo's own `docs/` set |
| `.claude-companions/shared/CLAUDE-skills-registry.md` + `README.md` skill tables | A skill was added, renamed or removed: both hand-maintained; the registry file splits by how a skill fires, so one that auto-fires needs its proactive row too |
| `CHANGELOG.md` | A skill changed meaningfully |
| `skills/agent-setup/templates/<agent>.template.md` + every generated copy | A behavioral fix to an agent that has a template |

Read the target before writing, and check whether the fix already exists.

The right target is whichever file actually owns the fact, not where the session discovered the gap. **Grep the other skills for the mechanism before writing** — a defect surfaces in whichever skill happened to run, but the same mechanism is typically *written* by one skill, *read* by another, *maintained* by a third and *verified* by a fourth. Fixing the discovery site leaves the others intact and the next session repeats the failure through a different door. One signal, four files; a first report naming one is incomplete.

Thinking "I checked the other roles" and actually checking them feel identical, so the four roles are written out as the report's second table (see Output), never answered in your head.

⚠️ **Fill the roles from the artifact's life, not from a grep of the fix's words.** A word search finds skills that already say what you are about to say (the ones prescribing the defect), never the skill that creates the artifact or the one that reads it, since neither uses the vocabulary of the rule. Name the artifact the mechanism governs (a large verbatim copy, a decisions file, a tracker row), then walk the whole skill list's descriptions (the session's available-skills list, or `README.md`'s table) and ask of each: does it create this, read it, change it, or check it? Grep only afterwards, to find the line inside each skill that answers yes. (14/11/2026: a "don't split a verbatim copy read by scripts" fix built its roles from grepping "split", "verbatim" and "40 KB"; it patched five prescribing files and missed `doc-to-md`, which creates such copies, and `read-summary`, the reader an outline exists for, until the user asked "are u sure there are no skills needed left?") **Tell: every row of your roles table came from a grep hit on words in your own patch.**

📖 **`references/grep-for-sharing.md`** — search strategy and when to route to `_shared/references/` instead of one skill. 📖 **`references/routing-gotchas.md`** — contested files and generated agent copies.

## Step 3 — Harness Constraints

**A patch is scheduled, not just filed — pick the mechanism by WHEN the rule must fire.** Each row below loads at a different moment, and a rule in the wrong one is correct, present and inert (verified against `code.claude.com/docs`, 2026-09-10):

| Must fire | Mechanism | Loads |
|---|---|---|
| Every turn | `UserPromptSubmit` hook stdout | Once per turn, harness-injected |
| Every session, past compaction | `hooks/RULESET.md` (SessionStart, **under 10,000 chars** or only a 2,000-char preview loads), project-root `CLAUDE.md` | Start + re-fires on `compact` |
| On touching matching files | `.claude/rules/*.md` with `paths:` | On read of a match |
| When a task starts | Skill body, first **5,000 tokens** (25,000 shared, most-recent first) | On invoke |
| Only if chosen | A `📖` reference | Never, unless opened |

⚠️ **A rule that must survive recall — one governing a verdict reached after a background agent returned — needs a different harness row (Step 3), not reworded prose.** Eight prior fixes that moved or reworded a rule all recurred; both positions in one file are equally unread at decision time. A hook is the only mechanism that fires at the verdict rather than leaving it to the model's memory.

Two more facts with silent failures: `allowed-tools:` **pre-approves and never restricts** — every tool stays callable whether listed or not, so omitting `Agent` only charges a permission prompt. And an operation whose output must be identical across contexts (checksums, flag combinations) needs exact specification; a heuristic loses that property and a judgement rule loses it faster.

📖 **`references/harness-constraints.md`** — the full reference for token ceilings and re-attachment windows.

## Step 4 — Before writing: Is the file dense already?

Whether a file needs tightening is a read, not a formula — if a SKILL.md feels like it's accumulated more constraint than it's earning, that's the signal, not a computed ratio against a fixed number. `references/*.md` files are a different case: they're cold-path lookups meant to be dense, so the same instinct doesn't apply there — what matters for a reference is staying on one topic and being reachable from a pointer that names the actual symptom, not its byte count.

When a SKILL.md is genuinely dense already, adding a new rule is a moment to ask what it could replace or where it could move, rather than only appending. Candidates for tightening:

- Two callouts making the same point from different angles — say it once, keep the sharper version.
- A worked incident embedded in the instructions themselves — the incident belongs in git history/CHANGELOG; the skill body keeps only the rule it produced.
- A rule that's dead because its trap can't fire anymore (the tool's gone, the format changed) — delete it, don't compress it. Check the tool's actually gone before assuming so.
- A clear default plus a rare branch, both inlined — the rare branch can usually move to `references/` with a short pointer left behind, keeping the common path lean.

⚠️ **Retracting a rule reaches every file that prescribed the practice, which is more than the files you edit.** Every other site still instructs the reader to do the retracted thing, and reads correct because it *was* correct until now. Grep the practice rather than just the file list before writing the CHANGELOG. 📖 `references/retracting-a-rule.md`.

If tightening lands during this session, bump the plugin version + CHANGELOG per `CLAUDE.md`'s Version Bumping convention. The invocation might ask to skip one; treat "skip the changelog" as covering the version bump too — they're one convention.

## Step 5 — Write: Patch the skill files

**A patch that changes what a skill does gets a `score-loop` pass, its stop rule named before the first edit, plan mode or not** (owner `CLAUDE.md` § Testing Changes); a changed look also runs the design skills. Missed: `/ship` rules pushed first (27/11/2026); a `/motion-clip` change built until the user asked for "score loop, design skills, research" (02/12/2026).

In plan mode nothing can be written yet: run Step 0, then put each patch (file, anchor, new wording), the version bump, the CHANGELOG entry and the `score-loop` item into the plan file as build items, with a last item to run Step 6 once built. Report the scan and roles tables, and say nothing was written.

**Research the mechanism before writing a new rule or changing a workflow step.** A session's fix is its own guess at the mechanism; how vendors and practitioners handle the same failure is usually already written down, and finding it costs one `haiku` dispatch (URL per claim, "not found" allowed). Open two or three of the cited pages yourself and find the quoted line, and grade outside advice per `tasks/plugin-maintenance/external-guidance/current.md` (owner checkout; elsewhere, the URL check and the opened pages are the whole check). Moving a trigger word or repositioning an existing rule needs only the adjacent-skill read below, not this pass. Creating a skill is `skill-creator`, which runs the same research step.

Apply the most targeted edit for the kind of change:

- **Trigger description** — name the words users say, artifacts they mention, edge cases. **Every description in the plugin shares one listing budget** (1% of the context window by default): past it, Claude Code drops the descriptions of the least-used skills and those stop auto-firing. So keep each at 350 characters or fewer: what the skill does first, then the situations it serves as what the user wants ("whenever someone wants X, even if they don't say Y"), so a paraphrase with none of its words still matches (keep the concrete things it acts on, such as "a reply on a team thread", beside that clause: an A/B run on 01/12/2026 lost cases where they were cut), then one to three distinctive phrases the user really types, written as any user of the plugin would type them (no project, person or team names: "check the latest chat on this project", never one owner's project chat), and pay for any words you add by cutting elsewhere; re-measure the total after the edit (📖 `references/harness-constraints.md` § The description is the complete trigger surface), and compare old and new wording on real requests with `../skill-creator/scripts/trigger-ab.sh` (recipe: `../skill-creator/references/trigger-testing.md`). It carries routing vocabulary: a boundary clause sends a near-miss to the right skill. Widening one is a claim about every other trigger, so read the `description:` of the adjacent skills before adding vocabulary rather than grepping for your own words — a sibling that overlaps usually claims the *category* term, which your grep never searches (`tackle` owning "continuation" against a new `continue-session`, 2026-09-17). Where the ground is genuinely shared, the boundary clause belongs in **both** descriptions; one side deferring leaves the other still claiming it. **Position is part of the fix.** A missed trigger goes into the description's opening sentence or trigger list, never appended as a trailing "Also fires when…". Check first whether the miss's vocabulary is already in the description's tail. If it is, the tail is where it got missed, so move it up rather than adding to it. Measured twice: `Explore`'s carve-out (fixed by repositioning) and `uiux`'s research trigger (2026-10-07, first patched by extending the same trailing clause, then moved to the front after the user flagged it). **Tell: your description edit lands in its last sentence.**
- **Workflow rule** — goes into the most relevant existing section; don't spin up a new section for one rule. State the general principle, not a retelling. A marker (`⚠️`, bold, `**Tell:**`) belongs only when the risk is silent or irreversible. These files ship publicly, so examples must generalize to the mechanism's layer, not name exact paths users can't run. Per 📖 **`../_shared/references/consumer-portability.md`**.
- **A rule moved out of a reference and inlined** — place it where that skill acts, not where it explains. A skill with both a rules list and numbered steps will have readers walk the steps and never return to the list.
- **Architecture decision** — append to `decisions/*.md` as `Decision | Rationale`, and make the rationale explain why.
- **New skill in the registries**: `README.md` and the invocation tables in `.claude-companions/shared/CLAUDE-skills-registry.md`. A wrong-table filing reads as registered and no sweep surfaces it.

## Step 6 — Before calling it done

Re-read what changed. Does the new text address what was missed? Count how many times the file and its references now assert the idea (is the concept redundant). Is it a pattern likely to recur, or a one-off not worth a permanent rule? For a file that was already dense, did the change replace something or is it pure addition? Does the fix embody the instinct it's trying to teach?

## What NOT to capture here

Project-specific gotchas belong in `update-claude-docs`, not here. Vague observations with no actionable pattern are worth skipping. Before adding a rule, check whether it's already there but just forgotten — if so, diagnose why it didn't fire (Step 1) rather than duplicating the row.

## Output

**Owner.** The report has three parts, in this order, and is not done without the first two. The one exception is the no-defect path (Step 1's Gate B case, which skips to Step 4): it reports the patches alone. Both checks below kept being skipped while they lived only in Steps 1 and 2, because the report was written from this section, which named only the patches.

1. **Scan inventory** (Step 1): a table of every skill invocation and every pushback, correction or confusion from the first turn, each with its disposition (patched, routed to a project doc, or skipped and why).
2. **Roles** (Step 2): for each mechanism you patched, one row naming the skill file and line that writes it, reads it, maintains it and verifies it, or "n/a" with a reason. The skill where the defect showed up counts as one of the four; it is the one most often left out because it is already open. If the user later names a skill this table missed, the table was not really filled in.
3. **Patches**: which files changed and how, and whether `CHANGELOG.md` or `plugin-maintenance/current.md` moved.

A signal you skipped on a judgement call rather than a clear non-issue is theirs to overrule, so ask it as a question above the report (`../_shared/references/decision-first-output.md`).

**Consumer** — no files touched; report per the upstreaming flow in Step 0.
