# syafiqkit — Architecture {#architecture}

Frame: arc42 sections, with a C4-style context diagram. Written by adoption on 2026-10-07. Tags: `[SOURCED]` traces to a recorded statement, `[INFERRED]` is derived, `[TBD]` is undecided. Tags are content: keep them: they show how each statement is grounded. The rules most easily broken in one line are in `ARCHITECTURE-ESSENTIALS.md`.

## 1. Introduction & goals {#goals}

A Claude Code plugin made of markdown. No build step for the skills, and the only runtime code is three small shell hooks (print the ruleset, prune old copies, remind about the design skills) plus the mod in `hooks/src/` (entry `mod.js`, loaded as ES modules with no build step): [SOURCED] "markdown files are interpreted directly". Its product is instructions a model reads, so the architecture is about *when* each instruction reaches the reader.

Quality goals, ranked [INFERRED]:

1. **A rule reaches the reader at the moment it applies.** Most of the repo's decision history is about this.
2. **Safe for readers who are not the author.** Skills ship to colleagues' machines and repos.
3. **A fact has one home.** Duplication drifts silently.
4. **Cheap to change.** No build, one version bump per change.

## 2. Constraints {#constraints}

- [SOURCED] Skills and agents are plain files the harness loads. [INFERRED] The plugin therefore runs no code of its own except through its hook and mod.
- [SOURCED] After a compaction only the first 5,000 tokens of each skill are re-attached (25,000 shared).
- [SOURCED] A mid-session reload registers a new skill's name but not its description.
- [SOURCED] Claude Code is a native binary with no bundled Node; a hook cannot assume an interpreter.
- [SOURCED] Consumers install without repo access and run in their own repos, OSes and shells.
- [SOURCED] No CI, no staging; push to `master` is the release.

## 3. Context & scope {#context}

```
 author / colleague
        │  types /skill or a phrase
        ▼
 ┌───────────────── Claude Code (harness) ─────────────────┐
 │  loads CLAUDE.md hierarchy ◄── project + global + local │
 │  SessionStart hook ──► sh: cat RULESET.md   ──► context │
 │  skill match ──► SKILL.md body ──► references/ (📖)     │
 │  Agent tool ──► .claude/agents/*.md (project agents)    │
 └───────────┬─────────────────────────────┬───────────────┘
             │ installed from              │ acts on
             ▼                             ▼
   GitHub: syafiq555/syafiqkit      consumer repo: tasks/**, CLAUDE.md,
   (marketplace add + plugin update)   docs/, git, remote servers, Chat, PDFs
```

External partners: GitHub (distribution); optional plugins `code-simplifier`, `feature-dev`, `claude-md-management` (each has a manual fallback); the user's project agents; `remote` CLI, Docker MySQL, Google Chat and Chrome tooling used by individual skills.

## 4. Solution strategy {#strategy}

- **Instructions are placed by when they must fire, not by topic.** [SOURCED] Hook for every turn, `RULESET.md` or root CLAUDE.md for every session, path-scoped rules for matching files, skill body for a named task, a `📖` reference only if the reader chooses to look.
- **Skills orchestrate; agents execute.** [SOURCED] Bootstrap pattern: agents read the project's CLAUDE.md at runtime and keep only essential rules inline.
- **Judgement over prescription, facts kept.** [SOURCED] Rigid rules are folded into reasoning unless the exact command or flag is the knowledge.
- **Verify the artifact, not the report.** [SOURCED] A delegated agent's summary describes its method; diffs, greps and re-runs are ground truth.
- **Task docs carry memory between sessions.** [SOURCED] Decision records (MADR) in `tasks/<domain>/<feature>/current.md` plus `decisions/*.md`.

## 5. Building block view {#building-blocks}

| Block | Path | Owns |
|---|---|---|
| Manifests | `.claude-plugin/plugin.json`, `marketplace.json` | Identity and version (must match) |
| Skills | `skills/<name>/SKILL.md` and `references/` | Task procedures |
| Shared references | `skills/_shared/references/` | Rules cited by three or more skills |
| Commands | `commands/*.md` | Invocation prompts (journal read/update) |
| Hook | `hooks/hooks.json`, `hooks/RULESET.md` | Output-style injection |
| Mod | `hooks/src/**/*.js` (entry `mod.js`), `hooks/render/` (vendored Typst template), `types/index.d.ts`, `hooks/register.test.ts` | Band above the prompt, /task-docs reader, /changes view, pictures under answers (Read rows are left to Claude Code's own previews) |
| Agent templates | `skills/agent-setup/templates/*.template.md` | Source for generated project agents |
| Generated agents | `.claude/agents/*.md` | This repo's own agents; must stay in parity with templates |
| Task docs | `tasks/plugin-maintenance/<feature>/` | The plugin's own decision history; ships with the repo, read by no skill |
| Release gate | `.githooks/pre-commit` | Version drift, ruleset size, staged `.DS_Store`, duplicate decision ids; armed per clone |
| Release log | `CHANGELOG.md` | One entry per version, written with the bump |

Skill families and which skills spawn which are in `.claude-companions/shared/CLAUDE-skills-registry.md` (invocation-pattern tables and Sub-skills). `ls skills` is the authoritative list.

## 6. Runtime view {#runtime}

**Session start.** Harness fires `SessionStart` on `startup|resume|clear|compact` → an inline shell-form command (`sh -c`, Git Bash on Windows) that `cat`s `hooks/RULESET.md` → stdout becomes context, up to 10,000 characters (past that, a file path and a 2,000-character preview). `fork` is unwired. A missing file prints a restart line and exits 0 (tested from `env -i`; [TBD] not yet seen in a live session).

**Each prompt.** A `UserPromptSubmit` shell line greps the message for "design skills" and prints a reminder to call `uiux`, `impeccable` and `taste`, else nothing.

**Wrap-up and release.** `/done` fans out simplifier, reviewer and product-reviewer agents, cleans temp code, captures knowledge via `update-claude-docs`, updates task docs via `task-summary`, and gates a plugin-learnings pass via `update-plugin`. `/ship` includes its own commit, then changelog, push, CI verify and release note. Consumers pick the release up with `claude plugin update syafiqkit@syafiqkit`.

**A long session compacts.** Anything past each skill's re-attach ceiling silently stops existing while the skill still reports as invoked. Hook output re-fires on `compact`, but a long session that never fills its window never re-fires it.

**A skill spawns agents.** Results return as ordinary tool results; passing `name:` changes that (see essentials: a named agent's report never returns).

## 7. Deployment view {#deployment}

[SOURCED] GitHub remote `git@github-personal:syafiq555/syafiqkit.git`; marketplace source `./`. Consumers: `claude plugin marketplace add https://github.com/syafiq555/syafiqkit`, then `claude plugin install syafiqkit@syafiqkit`. No servers, no CI.

## 8. Crosscutting concepts {#crosscutting}

- **Portable instructions.** State what to establish; give a literal command only where the invocation is the knowledge.
- **Self-contained, bump-per-change, two-place registry, pointer depth.** Stated once, in `ARCHITECTURE-ESSENTIALS.md`.
- **Place a rule by when it must fire.** [SOURCED] Every turn is a hook; every session is `RULESET.md` or a root CLAUDE.md; a named task is a skill body. A rule that has failed twice moves to a different one of those homes, since rewording it in place failed again (§13). `CLAUDE.md` §Where a rule goes, by when it must fire.
- **A mid-session reload cannot test a trigger.** [SOURCED] It registers a skill's name but not its description, so auto-fire is testable only in a session started after the file was written. `CLAUDE.md` §Skill and Command Structure.
- **Renumbering steps breaks citations.** [SOURCED] After changing a step label, grep for citation syntax (`Step N`, `rule N`), since a renumber can leave a citation pointing at a different item, and read every hit including your own. `CLAUDE.md` §Authoring Checklist.
- **The mod's host API fails silently or at the first press.** [MEASURED 2026-10-10] `$.clock.every` returns a `{ cancel }` object, not a function. An `Input` needs `onSubmit` as well as `onInput`, or the whole render is skipped. `$.ui.close` rejects when the pane is not open. A command named like a skill (`/docs`) is refused, and that throw skips the rest of `session.start`. `$.fs.list` is not recursive. The module refuses to load, with every test failing at once, when `$` is put in an object, spread or returned, or when `$.env.get` is given a variable instead of a literal name. `$.fs` can only read, write, list and stat: `write` creates missing folders, `read(path, { as: 'bytes' })` returns base64, and there is no move, delete or chmod, so the picture cache marks state with `<key>.ok` files. In tests, `prompt.submit` is an event whose stub must return `{ text }`, a `turn.start` stub must return `{ turnId }`, and only one `AbovePrompt` band can be mounted at a time. `Markdown` draws wide tables badly in a narrow pane, so the mod rewrites each table row as a bullet. [MEASURED 2026-10-10] The module also refuses to load when `$` goes to a callee chosen by a ternary or a wrapper (`(cond ? a : b)($, x)`), so each branch calls its function by name. The kit validates a tree (an `Image` `{ png }` must carry a real IHDR header) but did not reproduce the terminal draw: the Changes pane showed for a moment and went blank with real data, and the fix landed as two changes at once (a cap on drawn rows, and unique keys where the tree and diff column shared `staged-gap`), so which one mattered was not separated. A `Box` with a `width` inside a row shrank to about 29 of 42 columns until `flexShrink: 0`. `$.tool.register` puts the tool behind tool search unless the spec sets `isDeferred: false` (SOURCED from the plugin-authoring reference). `$.process.run` takes `{ cwd, env }`, which is how git gets `GIT_LITERAL_PATHSPECS`. [MEASURED 2026-10-10] In tests `pane.input` fires only `onSubmit` with the text, never `onInput`, and a `Text` cannot be found by key (its key is dropped; find the enclosing `Box` by key and match its `text`, which joins every child's), so a test cannot reproduce a real terminal clearing an `Input` on Enter: the handoff Message was reported "cleared on Enter, form stayed" and a first fix passed every test while changing nothing. Treat an input's submit handler as receiving an empty or missing value, keep the typed text in state from `onInput`, and echo it in a `Text` so a cleared box does not look like lost text. [MEASURED 2026-10-12] The kit cannot simulate a scroll. A test's own `$.ui.scroll({ in, to: 'end' | { key } })` reaches the mod's `ui.scroll` hook with no usable offset ("offset that is not a whole row number"). A press whose handler calls `$.ui.scroll` fails with "no implementation for ui.scroll" even with a test `on('ui.scroll')` stub, and an `on()` placed after the test's first `$` call throws. A test reaches a scrolled state by mounting with `props.scroll: { offset, bodyRows }`, which is why the Top button reads its offset from `e.props.scroll`, not from `state.allScroll`. `windowedRows` does the same since the Top press blanked a long Desktop page (2026-10-12): the jump left `state.allScroll` at the old offset, so the rows drawn were for where the user had been. The host has no sticky element: the Top button is a `position: 'absolute'` Box placed at `offset + bodyRows - 3`, redrawn on every scroll while it shows. Pinned bars (1.392.0, Desktop only) are the same trick at `top: offset` (`withFloats`, `views/pane.js`): a page registers its top row through `stickyTop`, and `windowedRows` items carrying `sticky` set the pinned section (`sticky: null` clears it). The copies take a `stk-` key prefix and drop hotkeys and `autoFocus`, since a repeated key makes Desktop refuse the page. An action marked `unpinned` (Add repo, whose form opens at the top) is left out of the copy. The terminal is excluded because the host theme has no page background colour (`background` is an accent), so an overlay there would let text show through.
- **A `ui.close` hook passes the close on before it touches the pane's view.** [MEASURED 2026-10-12] Resetting `state.view` to `'list'` and invalidating before `next(e)` redrew the still-open pane with the task-docs list (about 240k characters on this machine, past what Desktop draws). With the pane expanded, the host's own close mark left it blank, and the restore button finished the close. `ui.close` and `closePane` now await the close first and reset after. The kit stubs `ui.close`, so no test reproduces the ordering. **A redraw after the close is for the band, and it did not cause the blank frame** [MEASURED 2026-10-12]: the band was hidden while a pane was open, so once the pane closed something had to invalidate `ui.render` or the band stayed gone (a build with no post-close redraw lost it). Since 2026-10-16 the band stays beside an open pane with its hotkeys dropped, because the pane uses the same letters; the post-close redraw now restores the hotkeys. `redrawBandAfterClose` does that once, 400 ms after the close and only if the pane is still closed. A blank expanded Desktop frame after `< Close` was first blamed on that redraw, but it stayed blank in a clean restart with no redraw at all and one module copy logging a single `person` close, so its cause is unknown and may be Desktop's own. `paneView` answers `next(e)` once `state.isOpen` is false, and `mod.log` records `pane drawn while closed` when the host still asks. Async work that redraws only the pane (diff loads, doc refresh, diagram renders, `redraw` from a press) goes through `invalidatePane`, which skips when the pane is closed. Redraws that exist to refresh the band (the Changes count, the Images button) stay unguarded because the band is drawn whether or not the pane is open (`countChanges` skips only while a Changes view is open, since that view keeps the count itself); `$.ui.invalidate` cannot target one component.
- **The gallery outlives a reload through a per-session list on disk.** [MEASURED 2026-10-12] `/reload-plugins --force` reruns `register`, so module `state.images` started empty and the pane said "No images yet" after two `show_image` calls. `doc-pane-cache/gallery-<session id>.json` now holds each picture's path and caption, written on add and clear. The first band draw after a load, and any `show_image` call, re-reads the pictures from their paths. A picture deleted from `/tmp` since is skipped.
- **Doc set shape** for this repo's own docs: this `docs/` set plus `tasks/`.

## 9. Architecture decisions {#decisions}

[SOURCED] Held as MADR logs in `tasks/plugin-maintenance/`: `agent-architecture` (agent definitions, delegation, parity), `doc-condensation` (one fact, one home; size policy), `external-guidance` (grading outside advice against local measurement), `mod` (the doc-pane mod), `madr-structure`, `output-style-hook`, `skill-authoring`. Read the matching Quick Start before changing that subsystem.

## 10. Quality requirements {#quality}

| Goal | How verified today |
|---|---|
| Rule reaches the reader | Ruleset adherence hand-measured across transcripts (those from 2026-09-17 to 2026-10-08 saw only a truncated payload, so they test rule 1 alone); skill ceiling measured with a tokenizer. [TBD] no routine |
| Safe for non-authors | Review against the portability references; consumer issues |
| One home per fact | Greps for the mechanism's own words; `merge-task-docs`' cross-domain scan |
| Version integrity | `.githooks/pre-commit`, if armed |

## 11. Risks & technical debt {#risks}

- Several skills exceeded the re-attach ceiling when last measured (2026-09-29; `uiux` since fixed). Re-measure, since a recorded list dates from its last measurement.
- Ruleset adherence was measured at 70% (ten transcripts, 2026-09-14) and 84% (one long transcript, 2026-09-15), before the fifth and sixth wording passes; later passes are unmeasured. Wording may not be the lever.
- `agent-architecture` task docs are structurally over the 300-line budget by decision.
- The version gate and agent/template parity depend on per-clone setup and per-hunk judgement, not on enforcement.

## 12. Glossary {#glossary}

| Term | Meaning here |
|---|---|
| Ruleset | `hooks/RULESET.md`, the output-style payload injected at session start |
| Re-attach ceiling | 5,000 tokens of a skill kept after a compaction |
| Bootstrap pattern | Agents read CLAUDE.md at runtime instead of inlining rules |
| Task doc | `tasks/<domain>/<feature>/current.md`, a session-to-session memory file |
| MADR | Decision-record format used in task docs (`D-<slug>` entries) |
| 📖 pointer | A reference the reader may choose to open; defers a rule, never delivers it |
| Parity | A generated agent and its template agree; says nothing about either being right |
| Consumer | Anyone running the plugin outside this checkout |
| Doc set | Index file plus its `decisions/*.md` siblings, treated as one document |

## 13. Plugin design history {#plugin-history}

The repo's `CLAUDE.md` states each plugin rule as a rule. This section keeps the incident and mechanism behind it, so a reader who doubts a rule can find why it is shaped that way. Pointers in `CLAUDE.md` and `.claude-companions/shared/CLAUDE-mechanics.md` lead here.

### Design Constraints {#history-design-constraints}

- **Outward tools.** MCP elicitation, the first choice, rendered only in the Mac terminal and hung over Remote Control, so the `_meta` flag replaced it. `gchat-mcp` went code gate, then elicitation, then `_meta`, all on 13/11/2026. The permission prompt is the one confirmation: Syafiq asked on 17/11/2026 for no `AskUserQuestion` before it, and on 15/12/2026 for no typed "send" either: the full draft and the send call share one turn.

### Skill and Command Structure {#history-skill-structure}

- **Mid-session reload.** The rule is under Crosscutting concepts. After `/reload-skills` the listing shows an empty description, yet the reload output reads like confirmation (measured 2026-09-17 on two skills created in-session).
- **Token divisor.** The first fix corrected the figures and left the method: 1.261.0 patched the numbers while `skills/update-plugin/references/harness-constraints.md` kept prescribing `bytes ÷ 4` for ten more versions.
- **Passing `name:` to `Agent`.** Six identical spawns gave one report and five silent completions (#27), so a run whose reports arrived proved nothing.

### Where a rule goes, by when it must fire {#history-rule-placement}

- **Eight failed rewordings.** A rule that failed in a read-once file was reworded and failed again at least eight times before 2026-09-10 (`grep -i "never reached\|re-attach" CHANGELOG.md`): each reword restated the rule or moved it nearer the act, and the next session failed through another door. Moving it within an equally unread file changes nothing.

### The SessionStart Hook {#history-session-start}

- **Fork matcher.** Its behaviour was never verified, and an unverified matcher was the worse trade against a bounded gap. Adding it is a one-token change once someone confirms what a forked session does with hook output; then drop the "every session" carve-out from `README.md` and the changelog.
- **No script file.** `${CLAUDE_PLUGIN_ROOT}` expands in `hooks.json` but not in a script body, and a frontmatter-bearing ruleset would need strip logic. The inline shell-form line reads the path from the `$CLAUDE_PLUGIN_ROOT` environment variable Claude Code exports to every hook, so it needs neither. Its one branch (24/11/2026) prints a restart line when the file is gone: a version folder deleted under an open session by `prune-caches.sh` used to leave it without rules after `/clear`, silently. It can't be a script file, since that file would be deleted along with the folder.
- **Hook cap incident.** `RULESET.md` sat over the 10,000-character cap from 2026-09-17 to 2026-10-08, so every rule past the first was missing for three weeks.
- **Windows.** Until 27/11/2026 both hooks were exec form (`/bin/sh` plus `args`), which Windows cannot spawn even with Git Bash, so every Windows session started without the ruleset (issue #37). Shell form runs them in Git Bash; without Git Bash Claude Code uses PowerShell and both fail. `prune-caches.sh` turns backslashes in its path argument into `/` so its cache-folder check matches a Windows path. `.gitattributes` pins `*.sh` to LF, since a CRLF checkout (Git for Windows' `core.autocrlf` default) makes `sh` choke on `done\r`; whether Claude Code's plugin clone applies autocrlf at all is unknown. Not yet seen on a real Windows machine.
- **Missing ruleset.** Since 24/11/2026 the hook prints a restart line and exits 0 when the file is gone (run from `env -i PATH=/usr/bin:/bin`). Before, it rested on `cat` exiting 1 and the docs saying only exit 2 blocks. Not yet seen in a live session.
- **Prune-caches count cap (24/11/2026).** The 7-day rule worked as written and still let 105 copies build up: 142 releases in 7 days, each copy 287 MB because four `tools/*/node_modules` now ride along. `du` read 22 GB, while deleting them freed 12 GB on `df`, since copies share blocks. The script now also deletes a version whose marker is over 24 hours old once 10 newer markers exist (owner's choice over a size cap or a 2-day window), so the cache holds the 10 newest retired copies plus whatever retired in the last 24 hours (about 30 copies at 20 releases a day, against 105 before).
- **Prune-caches incident.** Claude Code's own orphan sweep left versions 14 days old in place on 2026-10-23: 79 copies, 2.9 GB, each carrying the gitignored `tools/remote-cli/node_modules`, because a `directory` marketplace copies the working tree regardless of `.gitignore`. The 7-day window keeps a version a long-running session still has loaded, since deleting it breaks that session's hooks, skills and Typst templates until restart; 3 days was rejected as too short for a session left open over a weekend. The script runs for colleagues too. A typeset `.png` or `.json` is deleted only once no `<key>.ok` remains, because `typeset.js` writes pages before the marker and a blanket age cut could leave a fresh marker over deleted pages. The version-folder delete runs only inside a folder ending in `plugins/cache/syafiqkit/syafiqkit`, never a source checkout's own parent. Until 1.578.79 that folder had to be the plugin root's parent, so a run from a source checkout pruned nothing; on a directory-source install every session runs from the checkout, and on 12/12/2026 the cache held 252 copies (100 GB of `du`, about 52 GB freed on `df` once 242 were deleted) with both prune logs showing only `run syafiqkit`. Since then a run from anywhere else prunes the cache under `$CLAUDE_CONFIG_DIR` or `~/.claude` with the same rules. On 30/11/2026, 53 copies retired over a day earlier were still cached (17 GB of `du`) although the count cap should have taken them: deleting in the foreground at about 2.5 s a copy could not clear a backlog within the hook's 30 s timeout, and no record showed whether the hook ran. Since then copies are renamed to `.pruning-<version>`, deleted by a detached `rm`, and each run is logged to `$CLAUDE_PLUGIN_DATA/prune.log`.

### Agent Definition Parity {#history-agent-parity}

- **Reviewer verdict.** A reviewer's "word-for-word identical" verdict was once contradicted by a three-line comparison, so run the comparison yourself.
- **YAML comment grant.** A comment is not a second statement of a grant: `- Agent  # lets this agent spawn Explore agents` reaches the agent as nothing. `grep '^  - Agent'` also misses `task-builder`, which omits `tools:` to receive the full set.
- **Drift example.** An unhobbling run rewrites the template's prose while a live fix moves a guard in the generated file, so a wholesale copy either way discards the other's improvement.
- **Guard stripped as prohibition.** A density or `unhobble-instructions` pass reads a YAML guard as prohibition-shaped and strips it with the sentence explaining it.
- **Effort error.** A spawn error `effort 'xhigh'/'max' not supported` is worth diffing against the template before blaming the environment.

### Version Bumping {#history-version-bumping}

- **Stale entry under a newer release.** 2026-10-20: a 1.406.3 CHANGELOG entry sat under a pushed 1.406.4, and since `ship` scopes its release note from the last shipped version, the range would have skipped it. Re-number an uncommitted entry that a later commit overtook.
- **Remembered number.** 01/12/2026: a parallel release took 1.510.32, and a second commit went out under it with no CHANGELOG entry. A `sed` on the remembered old number found nothing, and a read-back of the new number passed on the peer's bump.
- **Drift recurrence.** The two manifests drifted ten times, each caught by a reader, before `.githooks/pre-commit` blocked it.
- **Decision-id collisions.** Two duplicate `### D12`-style ids under `tasks/` were renumbered by hand before the pre-commit gate checked for duplicates.
