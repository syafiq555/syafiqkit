---
name: skill-creator
description: >
  Create a skill: draft SKILL.md, file it, register it in the skill tables and check
  its trigger fires. Use whenever a repeated procedure should become a skill, even if unnamed. Phrases:
  "create a skill", "make a skill for X", "turn this into a skill", "I keep doing X manually". Editing
  one is update-plugin's job.
---

# Skill Creator

Write a new skill that actually fires when it should and earns its place once it does.

## First: should this be a skill at all?

Most "I keep doing X" moments don't need one. A skill earns its existence when the knowledge is procedural (a sequence with real forks), reusable across sessions, and not derivable from the codebase in front of you. Against that, three cheaper homes usually win:

- A **fact about this project** — a schema quirk, a deploy step, a gotcha — belongs in CLAUDE.md via `update-claude-docs`. Skills that are really just facts never trigger reliably, because there's no moment that summons them.
- A **behavior you want on every turn** goes in CLAUDE.md too. A skill is loaded on demand; if it must always apply, it isn't a skill.
- An **existing skill that's close** is the better home, extended in place: two skills covering adjacent ground both trigger weakly, and the user gets whichever matched more keywords. A grep of the skills dir for the concept's vocabulary is the first look. **A clean grep is weak evidence here, because the sibling that overlaps you names the CATEGORY rather than your feature.** You search your own vocabulary; it claims the general word, so nothing matches and the check reads as passed. Measured 2026-09-17: a new `continue-session` skill grepped clean while `tackle`'s description already claimed "continuation" and "let's continue" — caught only by reading sibling descriptions directly, after the skill was written. So the check is reading the `description:` of every skill in adjacent territory before drafting, with grep for your own words as the start; `references/trigger-testing.md` §"Check for hidden overlap" has the rest, but the check itself belongs here, before there is a file to defend.

When one of those fits better, saying so plainly is a good outcome, since talking someone out of a skill still delivers what they needed.

## Where it goes

The plugin (`~/.claude/plugins/syafiqkit/skills/`) is the default — it's git-backed, shared across all projects, and where the existing skills live. A narrower home fits when the request points to one: `<project>/.claude/skills/` for workflows that don't generalize past one repo (project-specific commands, paths, or vocabulary), or `~/.claude/skills/` for personal unversioned experiments. Moving a skill later means rewriting every cross-reference, which makes early the cheap time to ask when the scope is genuinely ambiguous.

## Research before drafting

A skill distils a procedure from one session, and that session's way of doing it is one data point. Before drafting, find out how others solve the same job: the vendor's own guidance on the mechanism (Anthropic's engineering posts and the Claude Code docs for agents, hooks, skills, loops), named patterns from papers and practitioners, and published skills or plugins in the same territory. Dispatch it through `haiku` with a URL against every claim and "not found" allowed, then open two or three cited pages yourself and find the quoted line before anything shapes the skill; in the plugin's own checkout, grade outside advice per `tasks/plugin-maintenance/external-guidance/current.md`, which keeps the method and the sources already graded (elsewhere, the URL-per-claim check and the hand-opened pages are the whole check). What the research changes goes into the draft as the rule it produced, with the source beside it in the CHANGELOG. This pass is part of drafting without the user asking for it: on 2026-10-27 a score-and-iterate skill was about to be drafted from one session's run until the user called `/haiku research` by hand, and the research added the plateau stop, the iteration cap and judge-independence rules the session had not used.

## Writing it

**Write the body unhobbled:** the goal, its reason and the finish line, with each "do not X" turned into the outcome wanted plus why. A prohibition stays only for an act that cannot be undone or leaves the machine, stake first.

**The frontmatter `description` is the whole trigger.** It's matched against what the user actually says, so after one line on what the skill does it names the situations it serves as what the user wants ("whenever someone wants X, even if they don't call it X"), then their distinctive words — vague phrasings, artifact names, and at least one nearby thing it should *not* handle (pointing at the skill that owns it instead). A description that only restates the skill's function, without the vocabulary of a request, is the most common reason a good skill never fires. Keep it to 350 characters or fewer, because all descriptions share one listing budget, and past it the least-used skills lose theirs. Before drafting, run `python3 ../ship/scripts/skill-limits.py --total`: the plugin's commit check refuses a total over 22,000 characters, so find the room first by cutting words from other descriptions that trigger nothing, and retest each one cut (📖 `../update-plugin/references/harness-constraints.md` § The description is the complete trigger surface, for the measure). That vocabulary comes from the user's own past requests (their session transcripts), in the shape of what they say with project, person and team names generalised, since every user of the plugin reads the same listing: a skill whose words the user never types, an outside skill vendored whole included, is reached only if a skill they already invoke calls it, so wire it there (21/11/2026: animation skills keyed on "animate" against 60 days of prompts saying "polish" and "use design skills", so `uiux` and `done` call them).

**The body is reasoning.** An agent reads it already in the moment of doing the task; write principle and let it apply judgment, since a trip-wire per failure mode restates what careful reading concludes. A `⚠️` or bolded imperative pays off when missing it costs silence or irreversibility — a careful read that still walks past the problem. State facts the reader can't derive (exact commands, binaries with silent costs, structural details) flatly.

**A plugin skill distilled from one project's run is written for the general case, with that run as one worked example.** The run is where the procedure was proven, so its product name, platform, file layout and fixtures leak into the description, the scope line and the templates, and each reads as accurate because it was. What varies across the uses the skill's own description promises (other products, platforms, repo shapes) becomes a parameter or a stated limit, and the original run lives on as an example file rather than the default. Measured 2026-10-15: `motion-clip` shipped phone-only with one company's film as its template, the symptom being a description or template that names the product the session was working on.

When a first draft runs much longer than expected, the usual cause is a rare branch inlined beside the common path; it moves to `references/` with a pointer left behind.

## Reading it as a stranger

The writer knows what every line meant, so a rigid or contradictory draft reads fine to them. Before registering, give a fresh agent the file alone and about ten situations drawn from the real run: each option in `argument-hint` used on its own, a case the original run did not have (no existing code, one file instead of two), someone in a hurry, a missing answer. It says what it would do, which sentence decided it, and what was unclear. An answer you did not intend is a line to rewrite, and an order with no reason behind it usually shows up as a guess. On 24/12/2026 a new skill passed its writer's own read and was published with a finish line of "two files" beside an option for one.

## Registering it

A plugin skill isn't done when the file exists. Update the plugin's `.claude-companions/shared/CLAUDE-skills-registry.md` and `README.md` (hand-maintained skill tables), version-bump `.claude-plugin/*.json`, and add a CHANGELOG entry, matching the neighbouring rows' shape.

**The registry file splits skills by *how they fire*, so which tables the skill belongs in is a question to settle, not a filing in one table.** "Direct user invocation" and "Proactive invocation (model auto-fires on symptom match)" are separate tables, and a skill that fires both ways needs a row in each (`read-summary`, `brainstorming` and `uiux` all carry two). A registry-sync check cannot catch this: it verifies a skill appears *somewhere*, so a skill filed under the wrong mode reads as registered and the omission is invisible to every sweep. The cost falls on the skills that most need auto-firing, since a skill listed as direct-only is one the registry tells future readers to wait for a typed command before using. Measured 2026-09-11: `judgement` (written specifically to fire unprompted mid-task, because the rule it carries had already failed when it depended on being recalled) shipped in the direct-invocation table only. A description that argues the skill must fire when the user is not typing means one registry row is the mistake.

The registration files (the skills registry, `README.md`, `CHANGELOG.md`, the version manifests) are exactly the files `update-plugin` writes to, so a peer session mid-plugin-maintenance leaves them `MM` more often than any other path in the repo: measured 2026-09-11, all four plus the two version JSONs already carried a concurrent session's uncommitted work when this step ran. **`git status` on each of them before touching any** shows whose work is already there. Additive edits (appending a table row, prepending a CHANGELOG entry) are safe to layer on top; the result stays uncommitted, since committing would sweep the peer's staged slice in under your message.

**The two version files can disagree with each other in the uncommitted state, not just with `HEAD` — so compare both working copies with each other, since a `HEAD` check alone misses it.** `plugin.json` and `marketplace.json` are bumped as one atomic change, but a session can leave that bump half-done, and `git show HEAD:<path>` only catches the case where the working copy is stale relative to what's committed — it says nothing when both working copies have moved but disagree with each other (measured 2026-09-11: `plugin.json` at `1.257.0`, `marketplace.json` still at `1.250.0`, both ahead of `HEAD`'s `1.243.0`). Read both working copies, take the higher of the two as the real current version, then bump from there.

## Verifying the trigger

The session that wrote the file can't invoke it yet. Skills are registered when the session starts, so a `Skill` call on one you just created returns `Unknown skill` no matter how correct the file is — run `/reload-skills` first, and read the "N skills available (M added)" line to confirm yours is among them. Worth knowing because the error names the skill rather than the registry, which reads as a bad `name:` field or a misplaced file and sends you editing something that was already right.

A skill that never fires fails silently, so this check shows the work paid off. 📖 `references/trigger-testing.md` — how to test whether this description actually wins (`scripts/trigger-ab.sh` compares two wordings on real requests), how to catch overlap with existing skills (where two describe incompatible workflows for one request), and what a baseline eval looks like. After release, the same file says how to count whether real asks reached the skill.

## After

Mention `update-plugin` for the follow-up: it's what patches the skill when a later session reveals the trigger was wrong or a step misfired. This skill creates; that one maintains.
