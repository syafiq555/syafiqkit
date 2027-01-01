---
name: update-plugin
description: >
  Patch syafiqkit's skill files from session learnings: a misfire, wrong step, workaround or
  reusable build. Use whenever a skill misfired or syafiqkit is edited, from any repo. Phrases:
  "update plugin", "fix the skill trigger", "capture this for the skill", "make this reusable". A
  brand-new skill goes to skill-creator.
---

# Update Plugin — Capture Session Learnings into Skill Files

After a session that created, used or debugged syafiqkit skills, patches the skill files with what it learned. `update-claude-docs` writes CLAUDE.md (knowledge); this skill writes SKILL.md files, which change what an agent does, so the bar is higher. Invoked directly, or as `/done`'s conditional Step 5.

## Step 0 — Ownership

**Decide the target first: a project's own skill** (the `SKILL.md` or `references/` under the session repo's `.claude/skills/<name>/`) is one too, when the user asks for learnings to go into it. It is their file in their repo, so everything here that releases or files syafiqkit does not apply, wherever it appears below: the ownership check and consumer path, Step 2's table of plugin paths, the version bump, CHANGELOG, registries, the trigger script and its character budget, and the push. The method stays: scan the session for pushbacks and misses in that skill's work, patch the file in that skill that is read at the moment the rule must fire (checking which of its files write, read and verify the same thing), word it as Step 5 says, have it reviewed as Step 6 says before the commit, report as Output says, and commit by the project's own rules. For a syafiqkit skill, whichever project the session is in, carry on below.

`claude plugin update` overwrites an installed copy, so a patch lasts only on the plugin's own dev checkout. This skill is usually invoked from a project, where a bare `git rev-parse` answers for the wrong repo, so ask the plugin dir's own git remote:

```bash
D=~/.claude/plugins/syafiqkit
[ "$(git -C "$D" rev-parse --show-toplevel 2>/dev/null)" = "$(cd "$D" && pwd -P)" ] \
  && git -C "$D" remote get-url origin 2>/dev/null | grep -q 'syafiq555/syafiqkit' && echo OWNER || echo CONSUMER
```

On `CONSUMER` (or a non-git dir) the next update would overwrite any patch, so leave the files and version as they are (unenforced). A defect a real user hit is still worth capturing whoever can commit the fix, so for a syafiqkit skill a consumer's whole path is Step 1, then upstream; Steps 2 through 6 don't apply.

Upstreaming files a GitHub issue under the user's identity, so it speaks for them: get the user's yes before filing (unenforced: no tool or hook gates `gh issue create`, so the rule is the only guard). 📖 **`references/upstream-consumer-finding.md`**: the auth check, drafting, `gh issue create`, and the fenced fallback when `gh` is missing or the user declines. The maintainer works from the issue alone, so give it the skill and version, what happened reproducibly, and the suggested fix.

## Step 1 — Scan: What happened involving the plugin?

The scan is finished when the whole session has been read from its first turn and the inventory (the first table of the report, see Output) holds what it shows. Three kinds of signal slip out:

- **A signal handed in the invocation's arguments** (a pasted rewrite, "fix X") makes the first row, with the rest of the session still to scan.
- **A pushback during work no skill was invoked for** still counts when a skill owns that mechanism; the skill not being invoked may be the defect. So does a user adding a step a skill skipped ("can also use the X reviewer"): it reads as a suggestion and the outcome looks fine, so the signal gets missed, but the skill's rule will skip it again.
- **A skill someone asked for that you answered without invoking**: a prompt naming a skill ("Use the done skill…", a plugin button, a `/name`) followed by a reply written from memory leaves that skill's steps unrun while the reply reads finished, and the transcript shows a summary, not a gap. Grep the session for each skill named in a prompt and check a Skill call followed it; a turn answered "already done earlier" to such a request is the usual sign of the gap.

An invocation with no defect (a session hand-edited a file and nothing misfired, `/done`'s Gate B) has nothing to scan or route, so go straight to Step 4.

The rows worth having are gaps (trigger misfires, wrong steps, missing rules, workarounds), since each asks for a fix and a working skill adds nothing:

| Finding | Belongs in | Fix |
|---------|-----------|-----|
| Trigger misfired (fired wrongly or stayed silent) | `description:` frontmatter | Keyword that captures the miss |
| Workflow step was wrong or corrected mid-execution | Body of that step | The corrected instruction |
| Rule was missing, or a keyword trap has no home | Relevant skill's rules section | The principle, with a concrete example |
| Rule was PRESENT and broke anyway | Step 1a diagnosis | Usually a route or instrument change, not re-wording |
| Reusable work built inside a project that no skill or plugin tool carries (a generic generator or checker, a procedure found by trial and error, an API call hand-rolled with a minted token) | A new skill via `skill-creator`, an existing skill's body, or a new or extended plugin MCP server when the reusable part reaches an outside system (an API, a Google file, a vendor portal) | Recommend one and ask before building; the session that built it is the cheapest time to lift it out |
| New skill created this session | The plugin's `.claude-companions/shared/CLAUDE-skills-registry.md` and `README.md` | Entry with trigger and purpose |
| Existing skill changed meaningfully | CHANGELOG + `Last updated` note | What the change enables |
| Architecture or composition decision | the owning topic under `tasks/plugin-maintenance/` (Step 2 names the index) | Decision and rationale |
| Skill or reference reads bloated | This file (after this session) | Tightening pass — see Step 4 |
| Correction to update-plugin's own logic | This file (update-plugin/SKILL.md) | The step that misfired |

Project-specific findings and general communication preferences with no skill-trigger implication belong in CLAUDE.md, so hand them to `update-claude-docs` (a project gotcha → project CLAUDE.md, a style preference → global `~/.claude/CLAUDE.md`). An observation earns a row when it carries a pattern someone can act on.

### Step 1a — When the rule was already there

Start with a grep of the CHANGELOG (for a project skill, `git log -p` on its folder) for the rule's mechanism, since a pattern of prior failures says more than this incident. For a rule that has recurred, the redundancy is the defect and new wording leaves it standing, so cut back to one statement where it fires and change the *kind* of instrument. Open the file to confirm the diagnosis, because a plausible story about why a rule didn't fire can mirror the session's own failure.

📖 **`references/rule-present-but-broken.md`**: open it for a first-time failure, or when the recurrence pattern does not settle it, to name which of the five failure points applied (never reached, read as satisfied, read at invocation, contradicted by another skill, unfalsifiable remedy).

## Step 2 — Route: Which file needs patching?

| Target | When |
|--------|------|
| `skills/<name>/SKILL.md` → `description:` | Trigger was wrong or missed |
| `skills/<name>/SKILL.md` → body | Workflow step, rule, or gotcha was wrong/missing |
| `tasks/plugin-maintenance/<topic>/` (pick from `tasks/plugin-maintenance/CLAUDE.md`) | Architecture or composition decision; `external-guidance` owns verdicts on outside advice, `project-docs` owns the repo's own `docs/` set |
| `.claude-companions/shared/CLAUDE-skills-registry.md` + `README.md` skill tables | A skill was added, renamed, removed, folded or hidden. All but an addition also strand whatever expected it: a line in another skill naming it (Claude cannot invoke a hidden one, so give the file path), its rows in `skills/skill-creator/references/trigger-cases-sample.tsv`, and the notes and copy counts in vendored `SOURCE.md` files (a rename or removal also breaks scripts in users' projects that call a file under `skills/<name>/`, so search the project folders for that path and name it in the release note, and each `~/.claude/watchers/*/job.env` whose `SKILL=` names it: repoint those once the new version is installed, and agents `/agent-setup` already generated in other projects keep the old name, so when an agent template held it the CHANGELOG entry tells the reader to run `/agent-setup` there). The two registries are both hand-maintained; the registry file splits by how a skill fires, so one that auto-fires needs its proactive row too. A wrong-table filing reads as registered and no sweep surfaces it |
| `CHANGELOG.md` | A skill changed meaningfully |
| `skills/agent-setup/templates/<agent>.template.md` + every generated copy | A behavioral fix to an agent that has a template |

The fix may already be in the target, so read it first. One that is there and did not fire goes to Step 1a, since a duplicate row leaves the cause in place.

The right target owns the fact, wherever the session happened to discover the gap. A defect surfaces in whichever skill ran, but the mechanism is typically *written* by one skill, *read* by another, *maintained* by a third and *verified* by a fourth. Fixing only the discovery site lets the next session repeat the failure through another door, so trace all four before writing. "I checked the other roles" and checking them feel identical, so the roles go in the report's second table (see Output).

The roles come from the artifact's life, because a grep of the fix's words finds the skills that prescribe the defect and misses the one that creates or reads the artifact. The trace is complete when every skill's description (the session's available-skills list, or `README.md`'s table) has answered whether that skill creates, reads, changes or checks the artifact the mechanism governs (a large verbatim copy, a decisions file, a tracker row), and a grep has found the line inside each one that does. A new section in a `references/` file reaches a reader only if a skill step names that section at the moment it is needed; a pointer to the file for another section does not count. The 14/11/2026 incident is in `references/routing-gotchas.md` § Roles built from the fix's words. A roles table whose every row came from a grep hit on words in your own patch is the sign it was built from the fix's words.

📖 **`references/grep-for-sharing.md`**: search strategy and when to route to `_shared/references/` instead of one skill. 📖 **`references/routing-gotchas.md`**: contested files and generated agent copies.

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

A rule that has to survive recall (one governing a verdict reached after a background agent returned) belongs in a different row. Eight prior fixes that moved or reworded a rule all recurred, since both positions in one file are equally unread at decision time; only a hook fires at the verdict.

One more fact with a silent failure: `allowed-tools:` **pre-approves and never restricts**: every tool stays callable whether listed or not, so omitting `Agent` only charges a permission prompt.

📖 **`references/harness-constraints.md`**: the full reference for token ceilings and re-attachment windows, and for placing and testing a gate that runs before any skill (§ A gate that runs before any skill).

## Step 4 — Before writing: Is the file dense already?

The signal is a SKILL.md carrying more constraint than it earns, judged by reading, not a byte ratio. `references/*.md` are cold-path lookups meant to be dense; what matters there is one topic reachable from a pointer that names the symptom.

When a SKILL.md is already dense, a new rule is the moment to ask what it could replace or where it could move, so that appending is what is left once neither works. Room usually hides in two callouts making one point from different angles (the sharper one is enough), in a worked incident (it belongs in git history or the CHANGELOG, leaving the body the rule it produced), and in a rare branch inlined beside a clear default (it can usually move to `references/` with a short pointer, keeping the common path lean). A rule whose trap can't fire anymore (the tool's gone, the format changed) can be deleted outright once the tool is confirmed actually gone.

## Step 5 — Write: Patch the skill files

**A patch that changes what a skill does gets a `score-loop` pass, its stop rule named before the first edit, plan mode or not** (owner `CLAUDE.md` § Testing Changes); a changed look also runs the design skills.

Plan mode writes nothing yet, so after Step 0, put each patch (file, anchor, new wording), for a syafiqkit skill the version bump and CHANGELOG entry, and the `score-loop` item into the plan file as build items, ending with one to run Step 6 once built. Report the scan and roles tables, and say that nothing was written so the plan isn't taken for a patch.

The session's fix is its own guess, and vendors and practitioners have usually written down how they handle the same failure, so research the mechanism before writing a new rule or changing a workflow step. A `haiku` dispatch finds it when the search is wide (📖 `../haiku/SKILL.md`, its "For research" paragraph, sets the brief); a source the session already named needs no search. A citation is a lead until you have seen the line, so open two or three cited pages yourself and find the quoted line. Grade outside advice per `tasks/plugin-maintenance/external-guidance/current.md` (owner checkout; elsewhere, the URL check and the opened pages are the whole check). Moving a trigger word or repositioning an existing rule needs only the adjacent-skill read below. Creating a skill is `skill-creator`, which runs the same step.

📖 **`../_shared/references/consumer-portability.md`**: a consumer's checkout can lack what yours holds, so open it before writing any step that names a plugin path or shell command a consumer would run.

Apply the most targeted edit for the kind of change:

**Trigger description.** The wording rules are in 📖 **`references/trigger-wording.md`**, so open it before writing. The fix is finished when:

- the missed wording leads, in the opening sentence or trigger list, since position is part of the fix (an edit landing in the last sentence is the usual miss);
- the adjacent skills' `description:` lines have been read before adding vocabulary, since a sibling usually claims the category term;
- it is 350 characters or fewer and the plugin-wide total has been re-measured, since all descriptions share one listing budget (📖 `references/harness-constraints.md` § The description is the complete trigger surface);
- before committing, `../skill-creator/scripts/trigger-ab.sh` has scored it higher than the old wording, one arm each, on that skill's rows of `../skill-creator/references/trigger-cases-sample.tsv` plus the request that missed (added to the file); an edit whose total did not rise is dropped. A hand-off a skill body makes (read-summary passing its arguments on) is tested the same way with `--turns 8`. The report carries the `trigger-ab.sh` total, since a trigger called fixed without one is unmeasured.

**Workflow rule.** It goes into the most relevant existing section. State the general principle, written unhobbled: the goal, its reason and the finish line, with a "do not X" turned into the outcome wanted plus why (a prohibition stays only for an act that cannot be undone or leaves the machine, stake first). A marker (`⚠️`, bold, `**Tell:**`) earns its place where the risk is silent or irreversible. Examples generalize to the mechanism's layer, and the paths they name are ones users can run, since a consumer's checkout can lack what yours holds (📖 **`../_shared/references/consumer-portability.md`**). Where output must be identical across contexts (checksums, flag combinations), write the exact specification: a heuristic loses that property, a judgement rule loses it faster (📖 `references/harness-constraints.md` § Match constraint shape to operation fragility).

**A rule moved out of a reference and inlined.** Readers walk numbered steps and do not return to a rules list, so place it where that skill acts rather than where it explains.

**Architecture decision.** Append it to the topic's `decisions/*.md` (its `current.md` where the topic has none) as `Decision | Rationale`, with the rationale explaining why.

Any syafiqkit patch from this step, including a tightening pass from Step 4, bumps the plugin version + CHANGELOG per `CLAUDE.md`'s Version Bumping convention. The invocation might ask to skip one; treat "skip the changelog" as covering the version bump too, since they are one convention.

A patch that withdraws a practice (a step, command or rule removed) reaches every file that prescribed it, so grep for the practice's action beyond the files you edited before writing the CHANGELOG entry. 📖 `references/retracting-a-rule.md`: the measured case and the entry wording.

## Step 6 — Before calling it done

**A patch that adds or changes a script or a workflow step goes to a code reviewer and a product reviewer before the push** (a project skill: before the commit), from whichever repo the session runs in, since pushing this plugin is the release and no later `/done` sees it (28/12/2026: of the releases 1.617.2 to 1.621.0 one had a recorded review, and three of the rest were broken). A wording-only patch says so instead.

Re-read what changed until it holds up: the new text addresses what was missed, a count of how many times the file and its references now assert the idea shows no redundancy, the pattern is likely enough to recur to deserve a permanent rule, an addition to a dense file has been weighed against what it could replace, and the fix embodies the instinct it teaches.

## Output

**Owner.** The report has three parts, in this order, and every report carries the first two, except on the no-defect path (Step 1's Gate B, which skips to Step 4), which reports the patches alone.

1. **Scan inventory** (Step 1): a table of every skill invocation and every pushback, correction or confusion from the first turn, each with its disposition (patched, routed to a project doc, or skipped and why).
2. **Roles** (Step 2): for each mechanism you patched, one row naming the skill file and line that writes it, reads it, maintains it and verifies it, or "n/a" with a reason. The skill where the defect showed up counts as one of the four; it is the one most often left out because it is already open. If the user later names a skill this table missed, the table was not really filled in.
3. **Patches**: which files changed and how, and for a syafiqkit skill whether `CHANGELOG.md` or a `tasks/plugin-maintenance/<topic>/current.md` moved.

A signal you skipped on a judgement call rather than a clear non-issue is theirs to overrule, so ask it as a question after the report, last (`../_shared/references/decision-first-output.md`).

**Consumer** (a syafiqkit skill). No files were touched, so the report follows the upstreaming flow in Step 0.
