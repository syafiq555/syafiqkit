# syafiqkit — Architecture Essentials {#essentials}

Read this whole before your first edit. Admission test: **can this be violated in a single line, silently?** Everything else is in `ARCHITECTURE.md`. Rules are cited by name, never by number. These are extracts of rules stated in `CLAUDE.md` and the files it points to (the mod's rules in `hooks/CLAUDE.md`); where they differ, the source wins and the extract is fixed.

Each entry names the source section it extracts: a `CLAUDE.md` section unless a file is named, where "Checklist" is `skills/_shared/references/editing-skills-checklist.md` and "Mechanics" is `.claude-companions/shared/CLAUDE-mechanics.md`. Placing a rule by when it must fire is a design judgement and lives in `ARCHITECTURE.md` §8.

## Every change is a bump, and two manifests carry one version {#two-manifests}
*Extracts: Publishing and Versioning; Plugin Mechanics, Design Constraints.* `plugin.json` and `marketplace.json` must carry the same version; re-read both first and take the highest. No bump means consumers' `claude plugin update` sees nothing. Write the bump and its entry as one change; if the entry isn't ready, leave the version alone. Run `git config core.hooksPath .githooks` once per clone; unset, the gate is silently absent.

## The plugin is self-contained {#self-contained}
*Extracts: Authoring Skills and Commands, Conventions.* Reference only what a colleague has, since other users lack `~/.claude/CLAUDE.md` and any author-only path, inside a skill, agent or reference.

## "Already stated elsewhere" must be reachable {#reachable-elsewhere}
*Extracts: Authoring Checklist; Checklist, Retracting or Deleting a Rule.* Deleting a rule because this repo's `CLAUDE.md` states it removes the only copy a consumer would see. Grep the tree for the mechanism's words first.

## `allowed-tools` pre-approves, never restricts {#allowed-tools}
*Extracts: Skill and Command Structure.* Only `disallowed-tools` (skills) or `disallowedTools` (agents, camelCase) removes a tool. Each spelling is inert in the other's file and a misspelling fails silently.

## Do not add `disable-model-invocation` {#no-disable-invocation}
*Extracts: Skill and Command Structure; Checklist, Registry Sync.* Add it on a user request, since it kills auto-suggestion.

## A skill past 5,000 tokens loses its tail after compaction {#reattach-ceiling}
*Extracts: Skill and Command Structure.* Measure with a tokenizer, since bytes÷4 overstates by about 12%. The skill still reports as invoked.

## A pointer defers a rule, it does not deliver one {#pointer-defers}
*Extracts: Authoring Checklist.* Keep the sentence that tells the reader they have a problem inline; only the fix procedure goes behind a `📖`.

## Pointer paths resolve from the citing file {#pointer-depth}
*Extracts: Checklist, Pointer depth and Placing a Rule or Extracting Shared Machinery.* `../` from `skills/<name>/SKILL.md`, `../../` from `skills/<name>/references/*.md`. A wrong depth reads correctly and 404s nowhere. `ls` the target from the citing directory.

## Renumbering steps breaks citations {#renumber-citations}
*Extracts: Authoring Checklist; Checklist, Citations and Renumbering.* After changing a step label, grep for citation syntax (`Step N`, `rule N`) instead of the retired label, since the file still reads as a clean sequence, and read every hit.

## A mid-session reload cannot test a trigger {#reload-no-trigger-test}
*Extracts: Skill and Command Structure.* It registers the skill's name but not its description. Test auto-fire only in a session started after the file was written.

## The hook is one inline shell-form line, with no off-switch {#hook-shape}
*Extracts: The SessionStart Hook; Mechanics, The SessionStart Hook.* No script file, no `node`, and no guard beyond the one inline fallback that prints a restart line when `RULESET.md` is gone. Adding any of them reopens the design. The prompt hook (the "design skills" reminder) is shell form too and silent on no match. Both startup hooks stay in shell form (no `args`): exec form spawns `/bin/sh` by path, which Windows lacks even with Git Bash. `fork` is deliberately unwired. Hook stdout over 10,000 characters is silently replaced by a file path and a 2,000-character preview, so `RULESET.md` must stay under it; measure with `wc -m` before landing any pass on it.

## The mod loads from `hooks/src/mod.js` and its imports {#mod-one-file}
*Extracts: `hooks/CLAUDE.md`, The Mod.* `hooks.json` lists `./src/mod.js`, and the host follows its ES imports; there is no build step. Past an import, `$` is followed only into a `function name($)` declaration, so every top-level function is a declaration, since an arrow `const` is not followed. `$` goes only to a function called by its literal name, in no object and to no callee picked by a ternary or a wrapper, because the host refuses the load otherwise. Every `$` call goes through a `host*` wrapper in `core/api.js`, and each state atom is declared in `types/index.d.ts`. A save that leaves a call to a function not yet written fails the reload and the old version keeps running. Run `claude plugin validate .` and `claude plugin test .` after any edit.

## A named agent's report never returns {#named-agent-reports}
*Extracts: Skill and Command Structure, agent templates.* Passing `name:` to `Agent` turns it into a teammate whose final text does not reach you. Tell it to `SendMessage`, or omit `name:`.

## Agent and template move together {#agent-template-parity}
*Extracts: Agent Definition Parity.* Patch `.claude/agents/<n>.md` and `skills/agent-setup/templates/<n>.template.md` in the same change, deciding per hunk which side is right. Parity proves agreement, not correctness. A read-only agent is verified by its enforcing `disallowedTools` line.

## Git probes use `rev-parse --show-toplevel` {#git-probes}
*Extracts: Checklist, Writing a Skill's Procedure and Self-Diagnosis: Git Probes.* `git -C <plugin-dir>` walks up to an enclosing repo. State what a step does when git errors, not only when it returns empty.

## `tasks/**` writes go through `update-plugin` {#tasks-not-shipped}
*Extracts: Authoring Checklist; Checklist, Naming Plugin-Internal Paths.* `tasks/**` ships with every GitHub install (measured 29/11/2026), but nothing keeps it current, so a consumer step depends on nothing there.

## `claude-md-pruner` keeps its name {#pruner-name}
*Extracts: Plugin Mechanics, Design Constraints.* It prunes task docs too, and renaming it breaks silent gates in `update-claude-docs` and `agent-setup`. Its `description:` carries the real trigger surface.

## Size policy lives in the condense skills only {#size-policy-home}
*Extracts: Plugin Mechanics, Design Constraints.* `condense-claude-md` and `condense-task-doc` own thresholds. A caller may name a number as a trigger and leaves enforcement to those skills.

## `description` plus `when_to_use` share a 1,536-character cap {#description-cap}
*Extracts: Skill and Command Structure; Mechanics, Skill and Command Structure.* The two share one cap, so a long `when_to_use` eats the description's budget. The binding limit is the shared listing budget (1% of the context window): keep each description at 350 characters or fewer and the plugin's total under 22,000 (the pre-commit hook blocks past it), or the least-used skills lose their descriptions and stop auto-firing.

## `.githooks/pre-commit` must be executable {#hook-executable}
*Extracts: CLAUDE.local.md, Git hooks.* Without `chmod +x` git skips it in silence, the same way an unset `core.hooksPath` does.

## Registry lives in two places {#registry}
*Extracts: Skills by Invocation Pattern; Authoring Checklist; Checklist, Registry Sync.* Add, rename or remove a skill in `.claude-companions/shared/CLAUDE-skills-registry.md` and `README.md`; check each against `ls skills` instead of against the other.
