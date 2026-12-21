---
name: update-plugin
description: >
  Patch syafiqkit's skill files from session learnings: a misfire, wrong step, workaround or
  reusable build. Use whenever a skill misfired or syafiqkit is edited, from any repo. Phrases:
  "update plugin", "fix the skill trigger", "capture this for the skill", "make this reusable". A
  brand-new skill goes to skill-creator.
---

# Update Plugin — Capture Session Learnings into Skill Files

After a session that created, used or debugged syafiqkit skills, this workflow extracts what was learned and patches the skill files. `update-claude-docs` writes CLAUDE.md (knowledge); this skill writes SKILL.md files (executable artifacts), so a change here alters what an agent does, and the bar is higher. Invoked directly, or as `/done`'s conditional Step 5.

## Step 0 — Ownership

An installed copy is overwritten by `claude plugin update`, so an edit there vanishes and a patch lasts only on the plugin's own dev checkout. Check the plugin dir's own git remote, not the working directory (this skill is usually invoked from a project, where a bare `git rev-parse` answers for the wrong repo):

```bash
D=~/.claude/plugins/syafiqkit
[ "$(git -C "$D" rev-parse --show-toplevel 2>/dev/null)" = "$(cd "$D" && pwd -P)" ] \
  && git -C "$D" remote get-url origin 2>/dev/null | grep -q 'syafiq555/syafiqkit' && echo OWNER || echo CONSUMER
```

`CONSUMER` (or a non-git dir) → a patch or bump here vanishes on the next update, so make neither (unenforced).

**A consumer's whole path is Step 1, then upstream.** Steps 2 through 6 don't apply. A defect a real user hit is worth capturing whoever can commit the fix.

Upstreaming files a GitHub issue under the user's identity, so it speaks for them: get the user's yes before filing, since nothing is posted unprompted (unenforced: no tool or hook gates `gh issue create`, so the rule is the only guard). 📖 **`references/upstream-consumer-finding.md`**: the auth check, drafting, `gh issue create`, and the fenced fallback when `gh` is missing or the user declines. Report the skill and version, what happened reproducibly, and the suggested fix.

📖 **`../_shared/references/consumer-portability.md`** — read before writing any step that names a plugin path or shell command a consumer would run.

## Step 1 — Scan: What happened involving the plugin?

Read the whole session from the first turn, since the inventory (the first table of the report, see Output) is built from it. Three kinds of signal slip out:

- **A signal handed in the invocation's arguments** (a pasted rewrite, "fix X") is the first row, not the scope.
- **A pushback during work no skill was invoked for** still counts when a skill owns that mechanism; the skill not being invoked may be the defect. So does a user adding a step a skill skipped ("can also use the X reviewer"): it reads as a suggestion, the outcome looks fine, but the skill's rule skipped it and will again.
- **A skill someone asked for that you answered without invoking**: a prompt naming a skill ("Use the done skill…", a plugin button, a `/name`) followed by a reply written from memory leaves that skill's steps unrun while the reply reads finished, and the transcript shows a summary, not a gap. Grep the session for each skill named in a prompt and check a Skill call followed it; a turn answered "already done earlier" to such a request is the usual sign of the gap.

If invoked with no defect (a session hand-edited a file and nothing misfired, `/done`'s Gate B), skip straight to Step 4.

Capture gaps, not working code. Trigger misfires, wrong steps, missing rules and workarounds all ask for fixes; a working skill adds nothing:

| Finding | Belongs in | Fix |
|---------|-----------|-----|
| Trigger misfired (fired wrongly or stayed silent) | `description:` frontmatter | Keyword that captures the miss |
| Workflow step was wrong or corrected mid-execution | Body of that step | The corrected instruction |
| Rule was missing, or a keyword trap has no home | Relevant skill's rules section | The principle, with a concrete example |
| Rule was PRESENT and broke anyway | Step 1a diagnosis | Usually a route or instrument change, not re-wording |
| Reusable work built inside a project that no skill or plugin tool carries (a generic generator or checker, a procedure found by trial and error, an API call hand-rolled with a minted token) | A new skill via `skill-creator`, an existing skill's body, or a new or extended plugin MCP server when the reusable part reaches an outside system (an API, a Google file, a vendor portal) | Recommend one and ask before building; the session that built it is the cheapest time to lift it out |
| New skill created this session | The plugin's `.claude-companions/shared/CLAUDE-skills-registry.md` and `README.md` | Entry with trigger and purpose |
| Existing skill changed meaningfully | CHANGELOG + `Last updated` note | What the change enables |
| Architecture or composition decision | the owning `tasks/plugin-maintenance/<topic>/current.md` (Step 2 lists the topics) | Decision and rationale |
| Skill or reference reads bloated | This file (after this session) | Tightening pass — see Step 4 |
| Correction to update-plugin's own logic | This file (update-plugin/SKILL.md) | The step that misfired |

Send project-specific findings and general communication preferences with no skill-trigger implication to `update-claude-docs` (a project gotcha → project CLAUDE.md, a style preference → global `~/.claude/CLAUDE.md`). Observations with an actionable pattern are the ones worth a row.

### Step 1a — When the rule was already there

When a rule was present and the session still broke it, it failed at one of five points. First grep the CHANGELOG for the rule's mechanism: a pattern of prior failures says more than this incident. If the rule recurred, re-wording is not the remedy; the redundancy is the defect. Cut back to one statement where it fires, and change the *kind* of instrument, not its wording. Verify the diagnosis by opening the file: a plausible story about why a rule didn't fire can mirror the session's own failure.

📖 **`references/rule-present-but-broken.md`**: open it for a first-time failure, or when the recurrence pattern does not settle it, to name the point that applied this time (never reached, read as satisfied, read at invocation, contradicted by another skill, unfalsifiable remedy).

## Step 2 — Route: Which file needs patching?

| Target | When |
|--------|------|
| `skills/<name>/SKILL.md` → `description:` | Trigger was wrong or missed |
| `skills/<name>/SKILL.md` → body | Workflow step, rule, or gotcha was wrong/missing |
| `tasks/plugin-maintenance/{agent-architecture,doc-condensation,doc-routing,external-guidance,madr-structure,output-style-hook,skill-authoring,project-docs}/current.md` | Architecture or composition decision; `external-guidance` owns verdicts on outside advice, `project-docs` owns the repo's own `docs/` set |
| `.claude-companions/shared/CLAUDE-skills-registry.md` + `README.md` skill tables | A skill was added, renamed or removed (a rename or removal also breaks each `~/.claude/watchers/*/job.env` whose `SKILL=` names it: repoint those once the new version is installed): both hand-maintained; the registry file splits by how a skill fires, so one that auto-fires needs its proactive row too |
| `CHANGELOG.md` | A skill changed meaningfully |
| `skills/agent-setup/templates/<agent>.template.md` + every generated copy | A behavioral fix to an agent that has a template |

Read the target before writing, and check whether the fix already exists; if it does, diagnose why it did not fire under Step 1a rather than adding a duplicate row.

The right target owns the fact, not where the session discovered the gap. **Grep the other skills for the mechanism before writing.** A defect surfaces in whichever skill ran, but the mechanism is typically *written* by one skill, *read* by another, *maintained* by a third and *verified* by a fourth. Fixing the discovery site leaves the rest, and the next session repeats the failure through another door. One signal, four files; a first report naming one is incomplete. "I checked the other roles" and checking them feel identical, so the roles belong in the report's second table (see Output).

Fill the roles from the artifact's life, not from a grep of the fix's words: a word search finds the skills that prescribe the defect and misses the one that creates or reads the artifact. Name the artifact the mechanism governs (a large verbatim copy, a decisions file, a tracker row), walk every skill's description (the session's available-skills list, or `README.md`'s table) and ask whether each creates, reads, changes or checks it. Grep only afterwards, for the line inside each skill that answers yes. A new section in a `references/` file is read only if a skill step names that section at the moment it is needed; a pointer to the file for another section does not count. The 14/11/2026 incident is in `references/routing-gotchas.md` § Roles built from the fix's words. A roles table whose every row came from a grep hit on words in your own patch is the sign it was built from the fix's words.

📖 **`references/grep-for-sharing.md`** — search strategy and when to route to `_shared/references/` instead of one skill. 📖 **`references/routing-gotchas.md`** — contested files and generated agent copies.

## Step 3 — Harness Constraints

A patch is scheduled, not just filed, so the mechanism follows WHEN the rule must fire. Each row below loads at a different moment, and a rule in the wrong one is correct, present and inert (verified against `code.claude.com/docs`, 2026-09-10):

| Must fire | Mechanism | Loads |
|---|---|---|
| Every turn | `UserPromptSubmit` hook stdout | Once per turn, harness-injected |
| Every session, past compaction | `hooks/RULESET.md` (SessionStart, **under 10,000 chars** or only a 2,000-char preview loads), project-root `CLAUDE.md` | Start + re-fires on `compact` |
| Before the first tool call of any session, in any repo (a gate on what to look up, a rule for a topic no skill is open yet) | The user's global `~/.claude/CLAUDE.md`, as its own top section, via `update-claude-docs`; a skill cannot fire here because nothing has invoked it, and a hook is the user's call, not a default | Every session |
| On touching matching files | `.claude/rules/*.md` with `paths:` | On read of a match |
| When a task starts | Skill body, first **5,000 tokens** (25,000 shared, most-recent first) | On invoke |
| Only if chosen | A `📖` reference | Never, unless opened |

A rule that must survive recall (one governing a verdict reached after a background agent returned) needs a different harness row from this table, not reworded prose. Eight prior fixes that moved or reworded a rule all recurred; both positions in one file are equally unread at decision time. A hook is the only mechanism that fires at the verdict rather than leaving it to the model's memory.

One more fact with a silent failure: `allowed-tools:` **pre-approves and never restricts** — every tool stays callable whether listed or not, so omitting `Agent` only charges a permission prompt.

📖 **`references/harness-constraints.md`** — the full reference for token ceilings and re-attachment windows.

## Step 4 — Before writing: Is the file dense already?

Whether a file needs tightening is a read, not a formula: a SKILL.md carrying more constraint than it earns is the signal, not a byte ratio. `references/*.md` files are cold-path lookups meant to be dense; what matters there is one topic reachable from a pointer that names the symptom.

When a SKILL.md is already dense, a new rule is the moment to ask what it could replace or where it could move, not only append. Candidates:

- Two callouts making one point from different angles: keep the sharper one.
- A worked incident in the instructions: it belongs in git history or the CHANGELOG; the body keeps only the rule it produced.
- A rule whose trap can't fire anymore (the tool's gone, the format changed): once the tool is confirmed actually gone, delete it outright.
- A clear default plus a rare branch, both inlined: the branch can usually move to `references/` with a short pointer, keeping the common path lean.

Retracting a rule reaches every file that prescribed the practice, so grep for the practice's action beyond the files you edited before writing the CHANGELOG entry. 📖 `references/retracting-a-rule.md`: the measured case and the entry wording.

## Step 5 — Write: Patch the skill files

**A patch that changes what a skill does gets a `score-loop` pass, its stop rule named before the first edit, plan mode or not** (owner `CLAUDE.md` § Testing Changes); a changed look also runs the design skills.

In plan mode nothing can be written yet: run Step 0, then put each patch (file, anchor, new wording), the version bump, the CHANGELOG entry and the `score-loop` item into the plan file as build items, with a last item to run Step 6 once built. Report the scan and roles tables, and say nothing was written.

The session's fix is its own guess, and vendors and practitioners have usually written down how they handle the same failure, so research the mechanism before writing a new rule or changing a workflow step. A `haiku` dispatch finds it when the search is wide (📖 `../haiku/SKILL.md`, its "For research" paragraph, sets the brief); a source the session already named needs no search. Open two or three cited pages yourself and find the quoted line. Grade outside advice per `tasks/plugin-maintenance/external-guidance/current.md` (owner checkout; elsewhere, the URL check and the opened pages are the whole check). Moving a trigger word or repositioning an existing rule needs only the adjacent-skill read below. Creating a skill is `skill-creator`, which runs the same step.

Apply the most targeted edit for the kind of change:

- **Trigger description**: the wording rules are in 📖 **`references/trigger-wording.md`**; open it before writing. Stay at 350 characters or fewer, and re-measure the plugin-wide total after the edit (📖 `references/harness-constraints.md` § The description is the complete trigger surface). **Position is part of the fix:** a missed trigger goes into the opening sentence or trigger list, so it leads (an edit landing in the last sentence is the usual miss). Read the adjacent skills' `description:` lines before adding vocabulary, since a sibling usually claims the category term. Before committing, run `../skill-creator/scripts/trigger-ab.sh` with the old wording as one arm and yours as the other, on that skill's rows of `../skill-creator/references/trigger-cases-sample.tsv` plus the request that missed (added to the file), and keep the edit only if its total rose; a hand-off a skill body makes (read-summary passing its arguments on) is tested the same way with `--turns 8`. The report carries the `trigger-ab.sh` total, since a trigger called fixed without one is unmeasured.
- **Workflow rule**: goes into the most relevant existing section. State the general principle, written unhobbled: the goal, its reason and the finish line, with a "do not X" turned into the outcome wanted plus why (a prohibition stays only for an act that cannot be undone or leaves the machine, stake first). A marker (`⚠️`, bold, `**Tell:**`) earns its place where the risk is silent or irreversible. Examples generalize to the mechanism's layer and name only paths users can run (📖 **`../_shared/references/consumer-portability.md`**). Where output must be identical across contexts (checksums, flag combinations), write the exact specification: a heuristic loses that property, a judgement rule loses it faster.
- **A rule moved out of a reference and inlined**: place it where that skill acts rather than where it explains, since readers walk numbered steps and do not return to a rules list.
- **Architecture decision**: append to `decisions/*.md` as `Decision | Rationale`, with the rationale explaining why.
- **New skill in the registries**: `README.md` and the invocation tables in `.claude-companions/shared/CLAUDE-skills-registry.md`. A wrong-table filing reads as registered and no sweep surfaces it.

Any patch from this step, including a tightening pass from Step 4, bumps the plugin version + CHANGELOG per `CLAUDE.md`'s Version Bumping convention. The invocation might ask to skip one; treat "skip the changelog" as covering the version bump too, since they are one convention.

## Step 6 — Before calling it done

Re-read what changed. Does the new text address what was missed? Count how many times the file and its references now assert the idea (redundancy). Is the pattern likely to recur, or a one-off not worth a permanent rule? In a dense file, did the change replace something or only add? Does the fix embody the instinct it teaches?

## Output

**Owner.** The report has three parts, in this order, and the first two are required. The one exception is the no-defect path (Step 1's Gate B, which skips to Step 4): it reports the patches alone.

1. **Scan inventory** (Step 1): a table of every skill invocation and every pushback, correction or confusion from the first turn, each with its disposition (patched, routed to a project doc, or skipped and why).
2. **Roles** (Step 2): for each mechanism you patched, one row naming the skill file and line that writes it, reads it, maintains it and verifies it, or "n/a" with a reason. The skill where the defect showed up counts as one of the four; it is the one most often left out because it is already open. If the user later names a skill this table missed, the table was not really filled in.
3. **Patches**: which files changed and how, and whether `CHANGELOG.md` or a `tasks/plugin-maintenance/<topic>/current.md` moved.

A signal you skipped on a judgement call rather than a clear non-issue is theirs to overrule, so ask it as a question after the report, last (`../_shared/references/decision-first-output.md`).

**Consumer** — no files touched; report per the upstreaming flow in Step 0.
