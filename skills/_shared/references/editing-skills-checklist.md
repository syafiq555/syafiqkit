# Editing Skills Checklist

This guide covers the specific checks and failure modes to watch for when modifying skills, commands, or SKILL.md files. Read this when you're actively editing, not as standing reference — it's organized by edit type rather than daily concerns.

> Read this when modifying commands/skills. See CLAUDE.md for everyday conventions and structural facts.

## Before You Edit: Use the Editing Tool

Change these files with `Edit`, which a `sed` or `python` rewrite cannot match. The reason is a guarantee rather than a preference: `Edit` refuses an anchor that is absent *or* non-unique, so it cannot silently hit the wrong occurrence. A script can, and does — `.index()` on a heading or phrase that appears twice finds the first, so a "replacement" inserts a second copy of a section rather than replacing anything. The file grows instead of shrinking, which no did-the-diff-land check looks for, and every section still reads correct on its own because what's wrong is the *set*. Later edits then anchor into whichever copy they reach first and compound it.

A structural inventory is what catches it — list every `## ` heading and confirm each appears exactly once. Content greps will not: they come back healthy when a fact is present twice.

The escape hatch ("a pass too repetitive to anchor by hand") is narrower than it reads, because *awkward* and *uniform* feel the same mid-flow and the second is the only one that qualifies. Where a script is genuinely right, assert the anchor appears exactly once before slicing, and take any baseline snapshot **before** the first suspect write — a snapshot taken afterwards reproduces the corruption on restore, turning a recoverable mistake into an unrecoverable one.

## Before You Edit: Tree State

Run `git status --short` before measuring anything. A ratio computed against a dirty tree describes files carrying another session's unshipped edits; the baseline appears clean when it isn't. A dirty target also invalidates `git diff HEAD` as a verification baseline — the other writer's lines appear as `-`, and "restoring" them destroys their work. Commit or snapshot first.

Quote every before/after figure from `git show HEAD:<path> | wc -lc`. On a dirty file the working copy is someone else's starting point plus yours, so a byte count reports their bytes as your growth.

## When Running Code Simplifier

Code-simplifier targets <100 lines per command; 47%+ reduction signals genuine bloat. When evaluating results:

- Dense tables can exceed target line count while individual cells run 800+ characters. Use `wc -c` alongside `wc -l` before ranking files by size. Compute bytes/line ratio (`echo "scale=1; $(wc -c < f)/$(wc -l < f)" | bc`) with a tool, so every figure is measured.
- Any size figure that reaches a reader (a CHANGELOG note, a release statement) gets `wc` run on it first, as condense-trigger decisions do. A comparative figure like "~76KB vs ~28KB" disguises estimation if only one side is verified. A skill's real cost is the sum of what it loads, not derivable from the SKILL.md you have open.

## Review Checklist for Skill Edits

When modifying a skill, before landing the change, verify:

- **Tool parameters**: Missing `path` param on Glob/Grep instructions
- **Consistency**: Behavior vs related commands/skills; define vague terms ("related", "connection")
- **Edge cases**: Archived docs, Status: Done records, any boundary condition
- **Skill references**: Non-existent terminal skills (verify they exist in `skills/*/SKILL.md`)
- **Redundancy**: Same flow described in 4+ places (checklist + diagram + prose + after-section) — one `## Steps` section is enough
- **Reachability analysis**: A clean code review of changed lines doesn't clear rules whose defect is reachability — whether any code path evaluates their condition lives between sections, invisible to file-scoped review. Product reviewer finds this; code reviewer doesn't.
- **Pointer citations**: for every `📖 <file>` line added or touched, apply `unhobble-instructions`' fact-vs-constraint test to the cited file's content — does it hold a fact with a checkable, silent-failure consequence at a specific moment in THIS skill's own workflow (not just background depth)? If yes, that fact must be restated in this skill's own prose at the point it applies, with the pointer left for mechanics/depth only. A pointer whose surrounding prose only describes what the companion *contains*, never what it *requires*, is a bibliographic citation, not an instruction — the reader never descends into it until after already having violated it once. Model: `read-summary`/`merge-task-docs`/`haiku`/`task-summary`/`sweep-doc-overlaps`'s citations of `explore-delegation.md` state the constraint inline first, then point for depth. The reason this is a rule and not a preference: nothing makes a cited file load. `allowed-tools` governs permissions rather than loading and a SKILL.md has no `@import`, so every hop past the body is the reading model's judgement and lands well under half the time — a pointer defers a rule, it never delivers one. What raises follow-through is naming the trigger and the consequence where the citation sits (*when a pass moves content out of a file, read X, because both phases above are blind to what a move breaks*); a bare `📖 X for <topic>` does not, stating a penalty for skipping does not, and a pointer trailing at a section's end does worse than one at the moment of decision. **A reference file citing another reference file is the shape to check** — reaching the second costs two hops and is unreachable in practice, while reading as ordinary citation hygiene at both ends.

  **Write the path as `${CLAUDE_SKILL_DIR}/references/<file>.md` when the target is bundled with the skill.** That variable substitutes in a SKILL.md body (and a skill's arguments), not in a `references/*.md` file opened with Read, where a command carrying it reaches the shell with the variable empty (26/11/2026: caught by a judge in a store-presets command; verified live 2026-08-20, after [#9354](https://github.com/anthropics/claude-code/issues/9354) closed), so the reader gets an absolute path that is correct on any machine at any install version, instead of a relative one they must resolve against a working directory nobody stated. `${CLAUDE_PLUGIN_ROOT}` reaches anything else that ships. Neither reaches `tasks/`; a consumer step depends only on what ships beside the skill. Measured before this rule existed: of 125 pointers in this corpus, 11 named a trigger condition and **none** used an absolute path: the two cheapest levers on follow-through, both unused.

  ⚠️ **Auditing pointers needs a positive control, because the `📖` is inside the backticks and is not part of the path.** An extraction that keeps it tests a path starting with an emoji, which cannot exist, so *every* pointer reports broken and the run reads as a catastrophic finding rather than a broken checker. This has now happened to three separate agents on this corpus, one of which reported 38 of 127 broken when the real number was 2. Strip a leading `📖`, `> ` and `See `, exclude glob patterns and illustrative examples, and resolve one pointer you know is good first, if the checker can't confirm that one, its output is about itself. A universal failure is as suspicious as a universal miss. Expand `${CLAUDE_SKILL_DIR}` to the citing skill's folder, and test only relative paths (bare skill names and prose about pointers fall out), since only those work with `[ -e ]`. Resolve one known-bad pointer as well as a known-good one, print the extracted paths rather than only verdicts, and classify each hit by kind: a "broken" target that is not path-shaped means you are reading the classifier (2026-09-11).
- **Pointer depth**: resolve every `📖` path as a path — `ls` its target from the citing file's own directory — rather than reading it for plausibility. Depth is the failure that reading cannot catch, because the correct prefix differs by where the citing file sits (`../_shared/…` from a `SKILL.md`, `../../_shared/…` one level down in `references/*.md`) and the two are the same string. A wrong-depth pointer is dead on arrival while every other check passes: the target file genuinely exists, the citing prose is complete, nothing is orphaned, and no resolve-check keyed on the citation graph looks at the path. It also survives indefinitely once landed, so sweep the pattern rather than fixing only the instance in your diff.

## Specific Edit Types

### Skill Feels Bloated

Run `update-plugin`'s Step 4 density checklist before a from-scratch audit. Look for stacked warnings, worked anecdotes, cold-path extraction. If a skill was condensed before, check whether this is an arrival-rate problem rather than raw density: re-condensing has regressed both times it was tried. Extract cold paths to `references/` and ask that step's question of each new rule (what could it replace, or where could it move); a B/L ratio barely moving after extraction means rules are irreducible, not under-cut.

### Adding a New Skill with Routing

A skill that routes to N owners needs a receiving branch in every one of them. The target's entry step scans for a session signal, but a handoff arrives with verdict already decided and no narrative to scan — it reads as "no signal, nothing to do" and the finding dies. Enumerate every owner the routing table names and open each one's entry step. A new skill with an unfinished routing table has more hand-off rows than actual targets edited.

Conversely, a new skill needs its existing callers re-pointed. A caller's `description:` cannot tell you whether it invokes something. A skill body ends in hardcoded `invoke <name>`, so the decision was made at authoring and never re-evaluates — adding a cheaper sibling leaves every caller locked to the original. Grep the old skill's name across `skills/*/SKILL.md` bodies and open each hit.

### Adding a Conditional Step or Branch

A gate is only real if some step computes its inputs. A new condition ("skip when under the floor", "only if over budget") reads as enforced while nothing instructs the executor to compute it; an unmeasured condition resolves to default (usually permissive), so the gate passes by doing nothing. A sibling step that does measure is not cover — if Step 5 owns measurement but Step 4 needs it, Step 4's measurement line was missing.

A branch whose condition only one code path evaluates is dead on every invocation skipping that step. Example: a rule keyed off a guard ("before scanning") while the reporter's repro passed an explicit path — the branches are unreachable exactly where the bug was filed. State the condition run-wide and trace it from every entry point, not just the one you were editing.

### Changing What a Skill Prints

A skill with an `## Output` template has two places its shape can live, and only one of them gets copied. A rule added as prose ("ask it above this table", "put X before the summary") tells the reader where something goes and leaves them nothing to reproduce, while the template beside it still shows the old shape — so the template wins, because that's what gets followed. Worse, prose describing a position can contradict its own location: a sentence inside the operator-commentary slot saying "above this table" sits below the table it names.

Render the change in the template. Where several skills share the shape, each one's template carries it and a single reference owns the reasoning, so the rendered blocks stay identical while the argument for them is stated once. Check by reading only the fenced template of each skill you touched: if the new element isn't visible there, a session copying the template won't produce it.

### Editing Agent Files

Agent template/generated file parity is required: editing `.claude/agents/<name>.md` requires patching `skills/agent-setup/templates/<name>.template.md` in the same change. Otherwise the next `/agent-setup` regenerates the old behavior. Before fixing, grep the literal line across both `.claude/agents/` and `templates/`; fix every hit. Drift happens silently — a spawn 400ing with `effort` not supported might be a template mismatch, not an environment fault.

**When they have already diverged, which side is stale is a finding rather than a given.** The template is the regeneration source, which makes "the template is canonical" sound like it settles the question, and it doesn't: the two files are edited by different passes — a prose or unhobbling sweep rewrites the template, a session fixing live agent behaviour edits the generated copy — so each can be ahead of the other on a different axis at the same time. Restoring wholesale in either direction then discards a real improvement, and copying *toward* the template additionally ships project-specific text upstream into a file meant to stay generic. Read the diff and decide per hunk; changes that cluster into distinct topics rather than one contiguous block are the tell that both sides were edited independently.

### Touching Any Skill: Registry Sync

The skill registry lives in two hand-maintained places: the tables in this plugin's `.claude-companions/shared/CLAUDE-skills-registry.md` and `README.md`'s. Adding to one without the other is the common miss, and the worse failure is silent rot in tables nobody edited: three skills were absent from the plugin's `CLAUDE.md` table, where the registry then lived, for months while present in README. The directories under `skills/` are the only source of truth, so build the list from disk and check each name appears in both tables, ignoring `_shared` which is a reference folder rather than a skill.

Whatever way you extract the registered names, **confirm the extraction found roughly the number of skills this plugin has** before believing a clean result. Any approach that keys on the registry file's section headings or table shape stops matching the moment someone splits a table or renames a heading, and what it then reports is zero rows missing, which is indistinguishable from a healthy registry. That has already happened here once. A near-empty extraction on a thirty-skill plugin means the extraction broke, not that the registry is clean.

Scope and naming: a name that stops matching its scope is renamed in the same change, since a stale name under-fires forever. A command whose body becomes "run skill X" migrates to a skill. Add `disable-model-invocation` only on a user request, since it kills auto-suggestion.

### Naming Plugin-Internal Paths

Two different things get written as `tasks/…`. A **generic** path (`tasks/<domain>/<feature>/current.md`) describes the convention this plugin teaches a project to adopt, and resolves in whatever repo the skill is running in; that is fine anywhere. A path naming **this plugin's own docs** (`tasks/plugin-maintenance/…`) resolves only on this checkout, and the commonest way it appears is not as a step but as a *citation*: a decision id offered as provenance for a rule. Those are the ones that survive review, because a citation looks like scholarship rather than an instruction and nobody asks whether the reader can open it. A consumer gets a rule whose stated evidence is a file they do not have. Carry the finding in the sentence instead: *this was measured: two skills hand-condensed for clarity came out denser two weeks later* teaches what the decision id was standing in for, and costs one clause. Keep the id only where the audience is this checkout.

A skill step naming `tasks/**` as something to READ or WRITE is wrong on every project except this checkout. A GitHub install does ship `tasks/` (measured 29/11/2026 from a clean config: the whole repo copies, `tasks/` included, 52 MB with no `tools/*/node_modules`, which git does not carry), but nothing keeps those docs current for a consumer's project, so a step that depends on one reads stale or stops. A `directory`-source cache shows the working tree, uncommitted files included, so check against a git-sourced install. Marketplace installs are version-scoped so literal paths go stale on update; `~` doesn't resolve on native Windows; WSL-shared `~/.claude` stores paths broken on the other side. A read-target degrades quietly; a write-target stops and asks mid-skill. Route writes through `update-plugin` (the only skill with an ownership gate). State paths only this checkout holds as "source-checkout-only" rather than hunting for a safe default. A colleague's `tools/` link resolves to their marketplace clone, never the cache.

### Inserting into Markdown Structure

Inserting a new warning/callout between existing table rows splits one Markdown table into two; the second half loses its header separator and fails to render. Move the callout to a table boundary (before the first row or after the last).

Inserting a step into a numbered list with markers like `6b.` is invalid GFM and renders as a paragraph, terminating the list so following items restart at 1. Renumber the tail instead, then re-check any cross-references at or below insertion.

### Writing a Skill's Procedure

- **Write it unhobbled**: the goal, its reason and the finish line, with each "do not X" turned into the outcome wanted plus why. A prohibition stays only for an act that cannot be undone or leaves the machine, stake first, marked "unenforced" when nothing enforces it.
- **State what to establish, not which command establishes it**: colleagues run these skills on their own setups. The exception is a step that hands work to a sibling skill: name a command it runs rather than a `Skill` call to make.
- **A guard belongs at the step that acts.** Re-derive it where the write, spawn or delete happens; a caller-side gate does not cover its callee. Sibling sweeps key on the destructive act (`rm -rf`, whole-file rewrites, `Edit`), not `subagent_type`, which misses direct `Skill()` calls.
- **A git step says what happens when git errors**: `rev-parse --git-dir` asks whether a repo exists, `rev-parse HEAD` whether a commit does.
- **A shell snippet in a SKILL.md is untested code**: its failure is a wrong number, not an error. Where a flag inverts a result, check one file on each side.

### Writing a Shell Snippet Into a Skill Body

Invoking a skill with an argument (`/syafiqkit:foo some/path`) makes the harness replace every bare dollar-zero token in that skill's body with the argument text, before the agent reads it. Fenced blocks and inline code spans get no protection, and it reaches a sentence *describing* the token as readily as a command using it. Only dollar-zero is affected; `$1`, `$2`, `$9` and friends pass through intact (verified 2026-08-14 against issue #22, which hit it in `condense-task-doc`).

It fails silently: an `awk` whole-line capture becomes `awk '{s=some/path}'`, which awk accepts as a bare regex, so a size or line-count verdict comes back plausible and wrong rather than erroring. Capture a whole line through a shell variable instead — `grep -n` for line numbers, then `sed -n "${var}p"` to read the text back.

Audit with `grep -rn '[$][0]' skills/ commands/` before landing a new snippet; it should stay at zero hits (that bracketed form matches the same thing without putting a literal token in this file). `references/` files are read on demand rather than rendered as a skill body, so they aren't exposed, but write them the same way anyway.

### Adding an ADR

New decisions get a topic slug (`D-<kebab-slug>`) in place of the next chronological integer. See `skills/task-summary/references/templates.md`'s MADR section for the convention and collision-check. Existing `D-N` blocks stay as-is, keeping their numbers.

### Placing a Rule or Extracting Shared Machinery

A rule in 3+ skills moves to `skills/_shared/references/`. Paths resolve against the citing file, so `ls` the target from the citing file's own directory (see Pointer depth above). Extracting a rule defers it; it does not deliver it. The sentence telling a reader they *have* the problem stays inline, and only the fix goes behind the citation. A rule governing every turn needs a host read early (`read-summary` reaches most sessions), and nothing re-injects a standing rule mid-session, so say where it is best-effort.

### Citations and Renumbering

Cite a named heading or bullet, since a line number goes stale on the next edit. A citation that resolves can still misdescribe its target: widen the cited heading at the source. Renumbering a file's own steps breaks every citation to them. Sweep the citation syntax (`rule [0-9]+`, `Step [0-9]`), not the retired label, and read each hit against what its number now names; a decision record's mention is history, a live pointer is a fix. A renumber check that grepped for the old number and found nothing is how a miss hides (2026-09-15). Inlining breaks the citation graph at both ends: ask which files this one stopped citing and which absorbed facts had machinery behind them, and fold in or re-point them.

### Retracting or Deleting a Rule

Grep the corpus for the practice in its own vocabulary before deleting. A surviving prescription is in scope even if it predates the fix. **A changelog entry that enumerates the files a step was removed from** is the cue to re-run that grep over the whole corpus (2026-09-03). "Already stated elsewhere" justifies deletion only if that elsewhere is reachable from the reader. This repo's `CLAUDE.md` is not, since consumers load their own, so the skill is what travels (2026-09-11). Before accepting a deletion as dedup, grep the whole tree for the mechanism and name the surviving copy: a fact with one home is a loss, and the diff looks the same (2026-09-11).

## Self-Diagnosis: Git Probes

`git -C <dir>` walks up to an enclosing repo. An ownership/identity probe pointed at a plugin directory can answer about `~/.claude` itself and report a confident, wrong remote. Under dotfiles management, the parent is a real repo with real origin, so the probe succeeds and misattributes rather than erroring. A grep that happens to miss then yields the right verdict for the wrong reason and inverts the moment someone forks the settings repo. Ask the question of CWD (`git rev-parse --show-toplevel`), which is the tree you'd edit and has no path to go stale.

## Growth Measurement

`git log --since` growth measurements count files CREATED in the window as having grown by their entire length, so a brand-new file ranks #1 on its first audit and routes into the action queue, crowding out real signal. Disqualify in-window creations (`git log --diff-filter=A`) before ranking; a file with no baseline has no arrival reading.

## Writing Prose Under a Style Rule

A skill step writing prose under a stated formatting/style rule is a candidate to violate that same rule in its own wording. A fix for "don't write flat imperatives" can itself land as bolded imperatives, and nothing else catches it because every other check reviews target file content, not text you just wrote. When you write formatted output under a style rule, re-read your new text against the rule it's applying.

## Thinking Blocks (Retired)

The `<thinking>` block pattern was retired 2026-07-16 after zero uptake across 18 skills. Reasoning scaffolds belong to the harness/output-style layer — a skill that hardcodes one fights whatever output style is active, so skills carry none.

## Prompting Techniques: When to Skip

A Validation-Loop (a numbered check after each file write) earns its place on skills that write files, where order matters; a simple command with under 3 decision branches, or a read-only one, needs none. Routing decisions state the outcome for each case with its reason, in place of a `❌ Never / ✅ Always` table: a prohibition stays only for an act that cannot be undone or leaves the machine, stake first, marked "unenforced" when nothing enforces it (the unhobbled standard, 22/12/2026).

## Verifying Edits After Writing

After rewriting a skill or command:

1. **Grep for facts**: Extract every critical fact identified before editing. Grep for each one and confirm it survived somewhere in the rewrite. A survival that's unverified by re-reading is unverified.

2. **Sectioned read, not an identifier sweep**: Read the pre-edit original's sections against the rewrite's and name what each one lost. Extracting the original's backticked identifiers and grepping them against the rewrite returns a count set by tokenisation rather than by damage, and it has produced a wrong verdict on every recorded occasion. The extraction is still right *before* an edit is delegated, as the protected-content list in the agent's prompt. 📖 `../../haiku/references/verifying.md`

3. **Verify factual claims**: Any claim the rewrite states in new words (relabeling keys, reframing a relationship) is unverified. Settle it against the source it describes. A claim you can't settle is one you should have left alone.

4. **Check line-prefix characters**: Restructuring drops markdown delimiters easily — a lost `>` detaches blockquote lead lines, or a corrupted `{{#` still contains the intact ID so an anchor grep passes while the anchor doesn't resolve. Match delimiters exactly (`grep -c '{{#'`) or read the raw span.

5. **Reconcile inbound references**: A `grep -rn "<basename>"` across the docs tree finds pointers to the file. Check each against what it now says. A merged section leaves old anchors landing nowhere, and nothing 404s — the reader arrives at something plausible and concludes the fact isn't there.

6. **Re-read your own new prose**: A rewrite arguing against rigid imperatives while opening with bolded ALL-CAPS has undercut its own point. Apply the same test you ran on the target.

7. **Test a routing change in a fresh headless session, and read its tool calls**: `claude -p "<the user's own words>" --model sonnet --output-format stream-json --verbose` in a throwaway worktree, then list its `Skill` calls and plugin `Read`s from the stream; the reply text describes intent. **`--allowedTools` restricts nothing**: a run inherits the user's permission mode, so under `bypassPermissions` it can write sheets, post messages and message peer sessions. For a skill that reaches an outside system or a store on this machine it may correct (`read-summary` marked a real knowledge note and another run opened a server, 11/12/2026), add `--permission-mode dontAsk` and name the write tools in `--disallowedTools` (10/12/2026: a watch test given a read-only allow list still ran `Bash` and `SendMessage`). Phrase the prompt as the user actually asks (their transcripts), not with the skill's trigger word. Take it from what they typed into the skill they start sessions with (its `<command-args>` in `~/.claude/projects/*/*.jsonl`), not a grep of transcripts for the topic's words, which returns agent reports and pasted briefs; and if they enter through a router skill such as `read-summary`, test through it, since a skill whose own description matches can still go unrouted there (27/11/2026: a bare "screenshot tests fail randomly" never reached `setup-playwright`, and neither did the owner's real `/read-summary can check why ...` line, until `read-summary`'s routing examples named it). A wrap-up skill under test must make its change in the same session: `/done` wraps up only the session's own work, so on a diff prepared beforehand it reports nothing to wrap up and tests nothing (21/11/2026). Load the edited checkout with `--plugin-dir <checkout>` rather than trusting the installed copy, which can sit several versions behind the source (23/11/2026: installed 1.466.8 against a 1.466.14 checkout), and confirm from the stream that the skill's files were read from the checkout's path. A skill whose run edits the plugin itself (one that merges into a reference, as `learn-designer` does into `uiux`'s recipe) loads from a throwaway copy, since loading from the checkout makes the test write into the real working tree: `rsync -a --exclude node_modules --exclude .git` the whole checkout to a `/tmp` folder, `git init` and commit it there so the run's diff is readable, run from that folder with `--plugin-dir` pointing at it, and delete it after (09/12/2026: edits to the copy landed without refusal under `--dangerously-skip-permissions`; 80 turns, US$3.37 with `--max-budget-usd 10`). Add `--add-dir <checkout>` beside it: without it a headless session is refused every `Read` of a skill reference outside its folder, and the run looks like the skill ignoring its reference (03/12/2026: a `uiux` redesign test improvised its own direction lines until `--add-dir` let it read `ai-look-tells.md`). Pass `--allowedTools Skill` too, and check the stream for a refused `Skill` call before reading the result: `--permission-mode acceptEdits` does not pre-approve it, and a refused skill leaves the bare model answering in its place (same day: a `taste` run judged "has no stop" had never run `taste`). A control arm is a copy of the checkout with every changed skill restored from `git show HEAD:`, not only the one under test, and the stream's `Skill` calls show which skills a turn actually ran: a follow-up turn often routes elsewhere (03/12/2026: a "release added rules" follow-up to a `refresh-instructions` run went through `update-claude-docs` in all six runs, so the refresh's new step never fired there). Put the prompt straight after `-p`, or after a bare `--` that ends the flags: a variadic flag such as `--disallowedTools` before it swallows the prompt as one more value, and the run stops before doing anything. Run each case with `< /dev/null` from an empty folder: inside a shell `while read` loop, `claude -p` reads the loop's stdin into its prompt, and a session started beside the case list reads that too and answers about the test (29/11/2026: three of 16 trigger cases spoiled both ways). Pass `--settings '{"skillListingBudgetFraction":0.01}'` so the run sees the default skill listing a colleague gets, not the author's own wider budget. A change to descriptions alone is also tested with bare prompts, no router: a router's own routing examples carry most cases and hide the description's effect (29/11/2026: old and new descriptions both fired 7 of 8 through `/read-summary`; bare prompts showed the old ones sending a scheduled-check request to the wrong skill). A change meant to catch defects an earlier run let through is tested by replay: a worktree at the commit where those defects are already known, the session told to resume at the new step, and the known defects counted against what it finds; a judge reading the text can only guess at that (08/12/2026: `refresh-instructions`' reader-task walk, resumed at the commit a `/done` review had found five dead ends in, found four of them plus new ones, for about US$3.70). A headless run under `--permission-mode acceptEdits` is refused writes into `.claude/`, so a skill that writes agent files leaves drafts elsewhere and the test judges those (22/12/2026, `agent-setup`). A headless session has no `AskUserQuestion` tool at all (absent from the stream's `init` tool list, 26/11/2026), so a skill told to ask writes its options as prose there; a judge scoring the run takes that as expected, and the asking itself needs an interactive check. A rule that fires on an outside failure (a red CI run, a refused API) is tested in a fixture the session cannot see through: keep any fake CLI outside the repo on `PATH`, give the remote a real-looking URL, and plant the failure where the session's own review will not fix it before the step under test runs (27/11/2026: a fake `gh` inside the repo was read and called out, `/done`'s review added the missing extension before the push, and the CI-failure rule never ran; with the fake outside the repo and the failure in a lock file, the session read `--log-failed` and fixed it). A skill that looks beyond its repo (sibling repos, the parent folder, "look beside this repo") finds the real checkout from a worktree or a copy placed beside it, and reads the answer there: build a separate root holding the fixture and only the siblings it should see (symlinks), and have the judges confirm from the stream that no read touched the real checkout (28/11/2026: an `unblock` fixture beside the live repo read that repo's newer docs, and both judges marked the round contaminated). A routing test needs only the first few calls, so cap it (`--max-turns 6` and a `timeout`), lifting the cap when the check is about a later step: given the user's own words, a build skill runs its whole build (24/11/2026: a `taste` trigger test read its target file at call 4, then built a page for 34 minutes until the user asked whether it was stuck).

## Why the rules are shaped this way {#authoring-checklist-incidents}

The measured cases behind the authoring rules, one subsection per topic: what went wrong, how it was found, and what it cost.

### Writing a skill's procedure {#incidents-writing}

- **State what to establish, not the command.** `stat -f '%Sm'` works on macOS and fails on Linux, and the failures are quiet: a BSD flag meaning something else, or an unmatched glob reporting `0`. Keep the literal form only where the invocation is itself the knowledge, such as a `mysqldump` flag set that took debugging.
- **Guard at the step that acts.** Issue #24 had two siblings (an ungated folder delete, an unguarded whole-file condense) that a dispatch-shaped grep for `subagent_type` reported clean: it misses direct `Skill()` calls and prose telling the reader to delete a file. A caller-side gate does not cover its callee, since a peer can edit between the two writes.
- **Shell snippet tested on a real doc.** `grep -Ll` means `-l` on BSD (the later flag wins), so a coverage sweep listed every compliant file as non-compliant, while a file matching neither pattern vanished from both lists. Issue #22 restored a size check that undercounted every doc whose `## Next Steps` wasn't last.
- **Git errors.** An unversioned project makes `git status` succeed while every `git diff HEAD` fails, so a git-reading step must name the error path. `rev-parse --git-dir` asks whether a repo exists; `rev-parse HEAD` asks whether a commit does, and a repo with no first commit has the first but not the second. Substitutes: `skills/_shared/references/verifying-a-write-landed.md`.
- **Sibling hand-off by name.** Measured 22/11/2026 in headless runs of `uiux`: its script commands ran every time, while "also invoke `impeccable` and `taste`" was skipped twice even with the rule in the procedure, and `taste` had been skipped five times before. So a hand-off step names a command it runs, not a `Skill` call to make (`tasks/plugin-maintenance/external-guidance/decisions/source-13-ui-handling.md`).

### Placing a rule or extracting shared machinery {#incidents-placement}

- **Delivery.** "Cite the owner rather than duplicating" is right about duplication and wrong about delivery. That a hop past the skill body lands well under half the time is a judgement, not a dated measurement (see Pointer citations in the Review Checklist above, which also names the two-hop shape to avoid: a reference citing another reference).
- **Host read.** `read-summary` runs at the start of most sessions and ships to consumers, the furthest-reaching host. A wrap-up skill reaches only sessions that invoke it, and this repo's `CLAUDE.md` never loads in a consumer's session. Nothing re-injects a standing rule mid-session, so say where it is best-effort.

### Registering and publishing a skill {#incidents-registry}

- **Marketplace clone.** A colleague's GitHub install keeps a shallow clone at `~/.claude/plugins/marketplaces/syafiqkit`, refreshed on update (measured on `superpowers-marketplace`: `.git` updated 15/10), beside the per-version cache. The official Anthropic marketplace is re-downloaded from GCS, not cloned. The folder name comes from `marketplace.json`'s `name`, unconfirmed while name and repo match.

### Editing steps, citations or a restructure {#incidents-citations}

- **Inlining a reference.** Pulling a fact up strands the file it pointed at, which keeps collecting edits. Dropping a citation to shared machinery leaves prose that reads complete while the reader is never routed to the machinery. Neither end shows in a resolve-check, a diff or a self-report.
- **Renumber incident.** Measured 2026-09-15 on `hooks/RULESET.md`: rule 10 moved to position 1, `grep "rule 10"` returned zero, and two `rule N` citations pointed at the wrong rule, one a cross-reference the pass had just rewritten.
- **Scope of a cited claim.** "X is already the rule" claims the target's *scope*: if the sentence lives under a narrower heading than the claim, widen the heading at the source rather than editing the citation to match.

### Retracting or deleting a rule {#incidents-retraction}

- **Retraction miss.** Measured 2026-09-03: 1.225.0 removed a token-diff step and patched the four files it named, while `unhobble-instructions/references/target-types.md` and `_shared/references/editing-skills-checklist.md` still prescribed it. A reviewer swept the four named files and found nothing else, so the changelog entry certified the wrong scope.
- **Repo-only copy.** Measured 2026-09-11: an `unhobble-instructions` pass removed the house-style rule from this repo's `CLAUDE.md` as redundant with the file's opening, which holds a one-line summary and a mode table, not the rule.
- **Dedup that stayed.** Measured 2026-09-11: `setup-playwright` shed its stale-bundle warning correctly, since `uiux` states the mechanism in full. The next `uiux` pass cut 24% and kept the warning only because its prompt named it as the last callout standing.

### Verifying a sweep or a probe {#incidents-verification}

- **Checker failure rate.** The 38-of-127 sweep and its `📖`-inside-the-path cause are under Auditing pointers in the Review Checklist above. Its other cause: stripping `${CLAUDE_SKILL_DIR}` instead of expanding it turns a valid absolute path into a bogus relative one.
- **Both controls passing.** Both passing still does not clear a sweep, since a hand-rolled extractor feeds both cases through the same flaw. Print the extracted values and read a few against the file.
- **Classifier hits.** Measured 2026-09-11: `[ -e ]` reported seven hits, one real. The others were a repo-root path, a bare skill name and CHANGELOG prose.
- **Asking the session.** A model that judges a rule irrelevant answers "there is no such rule" just as one that never received it, so an absence established by asking is unmeasured. Load-state comes from outside the model: the harness's `Loaded <path>` report or `/context`. Asking cost four agreeing probes and a near-shipped wrong finding about `.claude/rules/` loading.
