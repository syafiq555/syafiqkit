---
name: update-plugin
description: >
  Patch syafiqkit's skill files from session learnings: a misfire, wrong step, workaround or
  reusable build. Use whenever a skill misfired or syafiqkit is edited, from any repo. Phrases:
  "update plugin", "fix the skill trigger", "capture this for the skill", "make this reusable". A
  brand-new skill goes to skill-creator.
---

# Update Plugin — Capture Session Learnings into Skill Files

After a session that created, used or debugged syafiqkit skills, this workflow extracts what was learned and patches the skill files so future sessions benefit. `update-claude-docs` writes CLAUDE.md (project knowledge); this skill writes SKILL.md files (executable artifacts), so the bar is higher: a change here alters what an agent does, not only what it knows.

Can be invoked directly, or as `/done`'s conditional Step 5.

## Step 0 — Ownership

Patching only makes sense on the plugin's own dev checkout: an installed copy is silently overwritten by `claude plugin update`, so an edit there vanishes and diverges from upstream in the meantime. Check the plugin dir's own git remote, not the working directory (this skill is usually invoked from a project, and a bare `git rev-parse` there answers for the wrong repo):

```bash
D=~/.claude/plugins/syafiqkit
[ "$(git -C "$D" rev-parse --show-toplevel 2>/dev/null)" = "$(cd "$D" && pwd -P)" ] \
  && git -C "$D" remote get-url origin 2>/dev/null | grep -q 'syafiq555/syafiqkit' && echo OWNER || echo CONSUMER
```

`CONSUMER` (or a non-git dir) → don't patch, don't bump the version.

**A consumer's whole path is Step 1, then upstream.** Steps 2 through 6 don't apply to a consumer. A defect a real user hit is worth capturing regardless of who can commit the fix.

Upstreaming files a GitHub issue under the user's own identity, which reaches the maintainer fast. **Ask before filing; never post unprompted under the user's name.** 📖 **`references/upstream-consumer-finding.md`**: the auth check, drafting, `gh issue create`, and the fenced fallback when `gh` is missing or the user declines. Report the skill and version, what happened reproducibly, and the suggested fix.

📖 **`../_shared/references/consumer-portability.md`** — read before writing any step that names a plugin path or shell command a consumer would run.

## Step 1 — Scan: What happened involving the plugin?

Read the whole session, not just the recent turns: one strong signal feels finished. The inventory is the first table of the report (see Output), so build it from the first turn. Three kinds of signal slip out of it. **A signal handed in the invocation's arguments** (a pasted rewrite, "fix X") is the first row, not the scope. **A pushback during work no skill was invoked for** still counts when a skill owns that mechanism; the skill not being invoked may be the defect. So does a user adding a step a skill skipped ("can also use the X reviewer"): it reads as a suggestion, and once the step runs the outcome looks fine, but the skill's rule skipped it and will skip it again. **A skill someone asked for that you answered without invoking**: a prompt naming a skill ("Use the done skill…", a plugin button, a `/name`) followed by a reply written from memory leaves that skill's steps unrun while the reply reads finished, and the transcript shows a summary, not a gap. Grep the session for each skill named in a prompt and check a Skill call followed it. **Tell: a turn answered "already done earlier" to a request that named a skill.** If invoked with no defect (a session hand-edited a file and nothing misfired, `/done`'s Gate B), skip straight to Step 4.

Capture gaps, not working code. Trigger misfires, wrong steps, missing rules and workarounds all ask for fixes; a working skill adds nothing:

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

When a rule was in the codebase and the session still broke it, it failed at one of five points. First, grep the CHANGELOG for the rule's mechanism: the pattern of prior failures says more than this one incident. If the rule recurred, re-wording is not the remedy; the redundancy itself is the defect. Cut back to one statement where it fires, and change the *kind* of instrument, not its wording. Verify your diagnosis by opening the file: a plausible story about why a rule didn't fire mirrors the session's own failure (count-without-reading in disguise).

📖 **`references/rule-present-but-broken.md`**: open it for a first-time failure, or when the recurrence pattern does not settle it, to name the point that applied this time (never reached, read as satisfied, read at invocation, contradicted by another skill, unfalsifiable remedy).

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

The right target is whichever file actually owns the fact, not where the session discovered the gap. **Grep the other skills for the mechanism before writing.** A defect surfaces in whichever skill happened to run, but the mechanism is typically *written* by one skill, *read* by another, *maintained* by a third and *verified* by a fourth. Fixing the discovery site leaves the rest intact, and the next session repeats the failure through another door. One signal, four files; a first report naming one is incomplete.

"I checked the other roles" and checking them feel identical, so the four roles go in the report's second table (see Output), not in your head.

⚠️ **Fill the roles from the artifact's life, not from a grep of the fix's words.** A word search finds the skills that prescribe the defect, never the one that creates the artifact or reads it. Name the artifact the mechanism governs (a large verbatim copy, a decisions file, a tracker row), walk every skill's description (the session's available-skills list, or `README.md`'s table) and ask whether each creates, reads, changes or checks it. Grep only afterwards, for the line inside each skill that answers yes. The 14/11/2026 incident is in `references/routing-gotchas.md` § Roles built from the fix's words. **Tell: every row of your roles table came from a grep hit on words in your own patch.**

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

Whether a file needs tightening is a read, not a formula: a SKILL.md that has accumulated more constraint than it earns is the signal, not a ratio against a fixed number. `references/*.md` files are cold-path lookups meant to be dense. For those, what matters is one topic reachable from a pointer that names the symptom, not byte count.

When a SKILL.md is genuinely dense already, adding a new rule is a moment to ask what it could replace or where it could move, rather than only appending. Candidates for tightening:

- Two callouts making the same point from different angles: say it once, keep the sharper version.
- A worked incident embedded in the instructions: the incident belongs in git history or the CHANGELOG; the skill body keeps only the rule it produced.
- A rule that is dead because its trap can't fire anymore (the tool's gone, the format changed): delete it, don't compress it. Check the tool's actually gone before assuming so.
- A clear default plus a rare branch, both inlined: the rare branch can usually move to `references/` with a short pointer left behind, keeping the common path lean.

⚠️ **Retracting a rule reaches every file that prescribed the practice, not only the files you edit.** Every other site still instructs the retracted thing and reads as correct, so grep for the practice's action, not only the files you edited, before writing the CHANGELOG entry. 📖 `references/retracting-a-rule.md`: the measured case and the entry wording.

If tightening lands during this session, bump the plugin version + CHANGELOG per `CLAUDE.md`'s Version Bumping convention. The invocation might ask to skip one; treat "skip the changelog" as covering the version bump too, since they are one convention.

## Step 5 — Write: Patch the skill files

**A patch that changes what a skill does gets a `score-loop` pass, its stop rule named before the first edit, plan mode or not** (owner `CLAUDE.md` § Testing Changes); a changed look also runs the design skills. Missed: `/ship` rules pushed first (27/11/2026); a `/motion-clip` change built until the user asked for "score loop, design skills, research" (02/12/2026).

In plan mode nothing can be written yet: run Step 0, then put each patch (file, anchor, new wording), the version bump, the CHANGELOG entry and the `score-loop` item into the plan file as build items, with a last item to run Step 6 once built. Report the scan and roles tables, and say nothing was written.

**Research the mechanism before writing a new rule or changing a workflow step.** The session's fix is its own guess; how vendors and practitioners handle the same failure is usually already written down. One `haiku` dispatch finds it (a URL per claim, "not found" allowed). Open two or three cited pages yourself and find the quoted line. Grade outside advice per `tasks/plugin-maintenance/external-guidance/current.md` (owner checkout; elsewhere, the URL check and the opened pages are the whole check). Moving a trigger word or repositioning an existing rule needs only the adjacent-skill read below. Creating a skill is `skill-creator`, which runs the same step.

Apply the most targeted edit for the kind of change:

- **Trigger description**: the wording rules (which words, the boundary clause, the A/B check) are in 📖 **`references/trigger-wording.md`**; open it before writing a description. Keep it at 350 characters or fewer, and re-measure the plugin-wide total after the edit (📖 `references/harness-constraints.md` § The description is the complete trigger surface). **Position is part of the fix:** a missed trigger goes into the opening sentence or trigger list, never a trailing clause. Read the adjacent skills' `description:` lines before adding vocabulary, since a sibling usually claims the category term. **Tell: your description edit lands in its last sentence.**
- **Workflow rule**: goes into the most relevant existing section; don't spin up a new section for one rule. State the general principle, not a retelling. A marker (`⚠️`, bold, `**Tell:**`) belongs only when the risk is silent or irreversible. These files ship publicly, so examples must generalize to the mechanism's layer, not name exact paths users can't run. Per 📖 **`../_shared/references/consumer-portability.md`**.
- **A rule moved out of a reference and inlined**: place it where that skill acts, not where it explains. A skill with both a rules list and numbered steps will have readers walk the steps and never return to the list.
- **Architecture decision**: append to `decisions/*.md` as `Decision | Rationale`, and make the rationale explain why.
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
