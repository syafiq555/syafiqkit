# Editing Skills Checklist

Checks and failure modes by edit type, for when you are actively modifying skills, commands or SKILL.md files.

> Read this when modifying commands/skills. See CLAUDE.md for everyday conventions and structural facts.

## Before You Edit: Use the Editing Tool

A scripted rewrite can silently corrupt one of these files, so change them with `Edit`, not a `sed` or `python` rewrite. `Edit` refuses an anchor that is absent *or* non-unique, so it cannot silently hit the wrong occurrence. A script can — `.index()` on a heading or phrase that appears twice finds the first, so a "replacement" inserts a second copy of a section. The file grows, every section still reads correct on its own because what's wrong is the *set*, and later edits anchor into whichever copy they reach first.

Content greps come back healthy when a fact is present twice, so what shows the duplicate is a list of the `## ` headings with each appearing exactly once.

The escape hatch ("a pass too repetitive to anchor by hand") covers *uniform* passes only, not merely *awkward* ones, which feel the same mid-flow. Where a script is genuinely right, a snapshot taken after a bad write reproduces the corruption on restore, turning a recoverable mistake into an unrecoverable one. So take any baseline snapshot **before** the first suspect write, and have the script assert the anchor appears exactly once before slicing.

## Before You Edit: Tree State

A dirty tree distorts both measuring and verifying, so run `git status --short` before any figure: a ratio computed against a dirty tree includes another session's unshipped edits. On a dirty target `git diff HEAD` stops working as a baseline too, because the other writer's lines appear as `-` and "restoring" them destroys their work. Commit or snapshot first.

On a dirty file the working copy is someone else's starting point plus yours, so a byte count reports their bytes as your growth. Before/after figures therefore come from `git show HEAD:<path> | wc -lc`.

## When Running Code Simplifier

Code-simplifier targets <100 lines per command; 47%+ reduction signals genuine bloat. Two things skew a reading of its results:

- Dense tables can exceed target line count while individual cells run 800+ characters, so a size ranking needs `wc -c` beside `wc -l`, with the bytes/line ratio measured by a tool (`echo "scale=1; $(wc -c < f)/$(wc -l < f)" | bc`).
- A size figure that reaches a reader (a CHANGELOG note, a release statement) is relied on as measured, so run `wc` on it first, as for a condense-trigger decision, and on both sides of a comparison such as "~76KB vs ~28KB". A skill's real cost is the sum of what it loads, not just the SKILL.md you have open.

## Review Checklist for Skill Edits

A skill change is ready to land when none of these gaps is left in it:

- **Tool parameters**: Missing `path` param on Glob/Grep instructions
- **Consistency**: Behavior that disagrees with related commands/skills, or vague terms ("related", "connection") left undefined
- **Edge cases**: Archived docs, Status: Done records, any boundary condition
- **Skill references**: Terminal skills that don't exist in `skills/*/SKILL.md`
- **Redundancy**: Same flow described in 4+ places (checklist + diagram + prose + after-section), where one `## Steps` section is enough
- **Reachability analysis**: whether any code path evaluates a rule's condition lives between sections, so a clean code review of the changed lines doesn't clear it. Product reviewer finds this; code reviewer doesn't.
- **Pointer citations**: a `📖 <file>` line added or touched raises `unhobble-instructions`' fact-vs-constraint question about the cited file's content: does it hold a fact with a checkable, silent-failure consequence at a specific moment in THIS skill's own workflow (not just background depth)? Such a fact belongs in this skill's own prose at the point it applies, because the reader may never open the pointer, which is left for mechanics/depth. Prose that only describes what the companion *contains*, never what it *requires*, is a bibliographic citation the reader opens only after violating the rule. Model: `read-summary`/`merge-task-docs`/`haiku`/`task-summary`'s citations of `explore-delegation.md` state the constraint inline first, then point for depth. Nothing makes a cited file load: `allowed-tools` governs permissions rather than loading and a SKILL.md has no `@import`, so every hop past the body is the reading model's judgement and lands well under half the time — a pointer defers a rule, it never delivers one. What raises follow-through is naming the trigger and the consequence where the citation sits (*when a pass moves content out of a file, read X, because both phases above are blind to what a move breaks*); a bare `📖 X for <topic>` does not, stating a penalty for skipping does not, and a pointer trailing at a section's end does worse than one at the moment of decision. **A reference file citing another reference file is the shape to check**: the two hops are unreachable in practice, while reading as ordinary citation hygiene at both ends.

  **Write the path as `${CLAUDE_SKILL_DIR}/references/<file>.md` when the target is bundled with the skill.** The reason is that the variable substitutes in a SKILL.md body (and a skill's arguments), not in a `references/*.md` file opened with Read, where a command carrying it reaches the shell with the variable empty (26/11/2026: caught by a judge in a store-presets command; verified live 2026-08-20, after [#9354](https://github.com/anthropics/claude-code/issues/9354) closed), so the reader gets an absolute path, correct on any machine and install version, not a relative one resolved against an unstated working directory. `${CLAUDE_PLUGIN_ROOT}` reaches anything else that ships. Neither reaches `tasks/`; a consumer step depends only on what ships beside the skill. Measured before this rule existed: of 125 pointers in this corpus, 11 named a trigger condition and **none** used an absolute path: the two cheapest levers on follow-through, both unused.

  **Auditing pointers needs a positive control, because the `📖` is inside the backticks and is not part of the path.** An extraction that keeps it tests a path starting with an emoji, so *every* pointer reports broken. This has happened to three separate agents on this corpus, one of which reported 38 of 127 broken when the real number was 2. A checker worth believing strips a leading `📖`, `> ` and `See `, leaves out glob patterns and illustrative examples, expands `${CLAUDE_SKILL_DIR}` to the citing skill's folder, and tests only relative paths (bare skill names and prose about pointers fall out), since only those work with `[ -e ]`. Try it first on one pointer you know is good and one you know is bad: if it can't confirm the good one, its output is about itself, and a universal failure is as suspicious as a universal miss. Both controls passing still does not clear a sweep, since a hand-rolled extractor feeds both cases through the same flaw. So the finish line is the extracted paths printed rather than only verdicts, a few read against the file, and each hit classified by kind: a "broken" target that is not path-shaped means you are reading the classifier (2026-09-11).
- **Load-state claims**: a model that judges a rule irrelevant answers "there is no such rule" just as one that never received it, so an absence established by asking is unmeasured. Load-state comes from outside the model: the harness's `Loaded <path>` report or `/context`.
- **Pointer depth**: a `📖` path that reads as plausible can still miss, so `ls` its target from the citing file's own directory. The correct prefix differs by where the citing file sits (`../_shared/…` from a `SKILL.md`, `../../_shared/…` one level down in `references/*.md`), and a wrong-depth pointer passes every other check: the target exists, nothing is orphaned, and no resolve-check keyed on the citation graph looks at the path. It survives indefinitely once landed, so a sweep of the pattern catches what the instance in your diff does not.

## Specific Edit Types

### Skill Feels Bloated

`update-plugin`'s Step 4 density checklist is cheaper than a from-scratch audit, so it goes first; the usual finds are stacked warnings, worked anecdotes and cold paths to extract. A skill condensed before may have an arrival-rate problem rather than raw density, and re-condensing has regressed both times it was tried. There the gain comes from moving cold paths to `references/` and asking that step's question of each new rule (what could it replace, or where could it move). A B/L ratio barely moving after extraction means rules are irreducible, not under-cut.

### Adding a New Skill with Routing

A skill that routes to N owners needs a receiving branch in every one of them. The target's entry step scans for a session signal, but a handoff arrives with verdict already decided and no narrative to scan — it reads as "no signal, nothing to do" and the finding dies. The routing is done when each owner the routing table names has been opened at its entry step and can receive that handoff.

Conversely, a new skill needs its existing callers re-pointed. A caller's `description:` cannot tell you whether it invokes something. A skill body ends in hardcoded `invoke <name>`, so the decision was made at authoring and never re-evaluates — adding a cheaper sibling leaves every caller locked to the original. To find them, grep the old skill's name across `skills/*/SKILL.md` bodies and open each hit.

### Adding a Conditional Step or Branch

A gate is only real if some step computes its inputs. An uncomputed condition ("skip when under the floor", "only if over budget") resolves to default (usually permissive), so the gate passes by doing nothing. A sibling step that does measure is not cover — if Step 5 owns measurement but Step 4 needs it, Step 4's measurement line was missing.

A branch whose condition only one code path evaluates is dead on every invocation skipping that step. Example: a rule keyed off a guard ("before scanning") while the reporter's repro passed an explicit path — the branches are unreachable exactly where the bug was filed. A condition stated run-wide and traced from every entry point, not just the one you were editing, avoids that.

### Changing What a Skill Prints

In a skill with an `## Output` template, the template is what gets copied: a rule added as prose ("ask it above this table", "put X before the summary") loses to a template still showing the old shape. Prose can also contradict its own location: a sentence inside the operator-commentary slot saying "above this table" sits below the table it names.

So the change belongs in the template itself. Where several skills share the shape, each one's template carries it and a single reference owns the reasoning, so the rendered blocks stay identical while the argument for them is stated once. The test is to read the fenced template of each skill you touched by itself: a session copying the template won't produce an element that isn't visible there.

### Editing Agent Files

The next `/agent-setup` regenerates the old behavior unless an edit to `.claude/agents/<name>.md` also patches `skills/agent-setup/templates/<name>.template.md` in the same change. The fix is complete when the literal line, grepped across both `.claude/agents/` and `templates/`, is corrected at every hit. Drift happens silently — a spawn 400ing with `effort` not supported might be a template mismatch, not an environment fault.

**When they have already diverged, which side is stale is a finding rather than a given**, even though the template is the regeneration source: a prose or unhobbling sweep rewrites the template while a session fixing live agent behaviour edits the generated copy, so each can be ahead on a different axis at once. Restoring wholesale in either direction then discards a real improvement, and copying *toward* the template additionally ships project-specific text upstream into a file meant to stay generic. That makes it a per-hunk decision from the diff; changes that cluster into distinct topics rather than one contiguous block are the tell that both sides were edited independently.

### Touching Any Skill: Registry Sync

The skill registry lives in two hand-maintained places: the tables in this plugin's `.claude-companions/shared/CLAUDE-skills-registry.md` and `README.md`'s. Adding to one without the other is the common miss, and the worse failure is silent rot in tables nobody edited: three skills were absent from the plugin's `CLAUDE.md` table, where the registry then lived, for months while present in README. The directories under `skills/` are the only source of truth, so the tables are in sync when each name listed from disk appears in both, `_shared` aside as a reference folder rather than a skill.

A clean result means something once you **confirm the extraction found roughly the number of skills this plugin has**, however the registered names were extracted. An extraction keyed on the registry's headings or table shape breaks when someone splits a table or renames a heading, and then reports zero rows missing, the same as a healthy registry. That has happened here once. A near-empty extraction on a thirty-skill plugin means the extraction broke.

Scope and naming: a stale name under-fires forever, so a name that stops matching its scope is renamed in the same change. A command whose body becomes "run skill X" migrates to a skill. `disable-model-invocation` kills auto-suggestion, so it waits for a user request.

### Naming Plugin-Internal Paths

Two different things get written as `tasks/…`. A **generic** path (`tasks/<domain>/<feature>/current.md`) describes the convention this plugin teaches a project to adopt, and resolves in whatever repo the skill is running in; that is fine anywhere. A path naming **this plugin's own docs** (`tasks/plugin-maintenance/…`) resolves only on this checkout, and it most often appears as a *citation*, a decision id offered as provenance, which survives review because nobody asks whether the reader can open it. Carry the finding in the sentence instead (*this was measured: two skills hand-condensed for clarity came out denser two weeks later*) and keep the id only where the audience is this checkout.

A skill step naming `tasks/**` as something to READ or WRITE works on this checkout and on no other project. A GitHub install does ship `tasks/` (measured 29/11/2026 from a clean config: the whole repo copies, `tasks/` included, 52 MB with no `tools/*/node_modules`, which git does not carry), but nothing keeps those docs current for a consumer's project, so a step that depends on one reads stale or stops. A `directory`-source cache shows the working tree, uncommitted files included, so check against a git-sourced install. Marketplace installs are version-scoped so literal paths go stale on update; `~` doesn't resolve on native Windows; WSL-shared `~/.claude` stores paths broken on the other side. A read-target degrades quietly; a write-target stops and asks mid-skill. So a write goes through `update-plugin` (the only skill with an ownership gate), and a path only this checkout holds is stated as "source-checkout-only", since there is no safe default to hunt for. A colleague's `tools/` link resolves to their marketplace clone, never the cache.

### Inserting into Markdown Structure

Inserting a new warning/callout between existing table rows splits one Markdown table into two; the second half loses its header separator and fails to render. A callout therefore sits at a table boundary (before the first row or after the last).

Inserting a step into a numbered list with markers like `6b.` is invalid GFM and renders as a paragraph, terminating the list so following items restart at 1. Renumber the tail instead; that moves every number at or after the insertion, so re-check the cross-references to them.

### Writing a Skill's Procedure

- **Write it unhobbled**: a reader gets the goal, its reason and the finish line, and each "do not X" reads as the outcome wanted plus why. A prohibition stays for an act that cannot be undone or leaves the machine, stake first, marked "unenforced" when nothing enforces it (the unhobbled standard, 22/12/2026).
- **State what to establish, not which command establishes it**: colleagues run these skills on their own setups. A step that hands work to a sibling skill is the exception, and names a command it runs rather than a `Skill` call to make.
- **A guard belongs at the step that acts.** A peer can edit between the caller's check and the callee's write, so a caller-side gate does not cover its callee and the guard is re-derived where the write, spawn or delete happens. Sibling sweeps key on the destructive act (`rm -rf`, whole-file rewrites, `Edit`), not `subagent_type`, which misses direct `Skill()` calls.
- **A git step says what happens when git errors**: `rev-parse --git-dir` asks whether a repo exists, `rev-parse HEAD` whether a commit does, and a repo with no first commit has the first but not the second.
- **A shell snippet in a SKILL.md is untested code**: its failure is a wrong number, not an error. Where a flag inverts a result, one file on each side shows which way it went.

### Writing a Shell Snippet Into a Skill Body

Invoking a skill with an argument (`/syafiqkit:foo some/path`) makes the harness replace every bare dollar-zero token in that skill's body with the argument text, before the agent reads it. Fenced blocks and inline code spans get no protection, and it reaches a sentence *describing* the token as readily as a command using it. Only dollar-zero is affected; `$1`, `$2`, `$9` and friends pass through intact (verified 2026-08-14 against issue #22, which hit it in `condense`).

It fails silently: an `awk` whole-line capture becomes `awk '{s=some/path}'`, which awk accepts as a bare regex, so a size or line-count verdict comes back plausible and wrong rather than erroring. A shell variable captures a whole line safely — `grep -n` for line numbers, then `sed -n "${var}p"` to read the text back.

A new snippet is ready to land when `grep -rn '[$][0]' skills/ commands/` still returns zero hits (that bracketed form matches the same thing without putting a literal token in this file). `references/` files are read on demand rather than rendered as a skill body, so they aren't exposed, but write them the same way anyway.

### Adding an ADR

New decisions get a topic slug (`D-<kebab-slug>`) in place of the next chronological integer; the convention and collision-check are in the MADR section of `skills/task-summary/references/templates.md`. Existing `D-N` blocks stay as-is, keeping their numbers.

### Placing a Rule or Extracting Shared Machinery

A rule in 3+ skills moves to `skills/_shared/references/`. Paths resolve against the citing file, so the proof of one is an `ls` of the target from the citing file's own directory (see Pointer depth above). Extracting a rule defers it; it does not deliver it. The sentence telling a reader they *have* the problem stays inline, and only the fix goes behind the citation. A rule governing every turn needs a host read early (`read-summary` reaches most sessions), and nothing re-injects a standing rule mid-session, so say where it is best-effort.

### Citations and Renumbering

A line number goes stale on the next edit, so a citation names a heading or bullet. "X is already the rule" claims the target's *scope*: if the sentence lives under a narrower heading than the claim, widen the heading at the source rather than editing the citation to match. Renumbering a file's own steps breaks every citation to them. The sweep that finds them searches the citation syntax (`rule [0-9]+`, `Step [0-9]`), not the retired label, with each hit read against what its number now names; a decision record's mention is history, a live pointer is a fix. A renumber check that grepped for the old number and found nothing is how a miss hides (2026-09-15). Inlining breaks the citation graph at both ends: pulling a fact up strands the file it pointed at, which keeps collecting edits, and dropping a citation to shared machinery leaves prose that reads complete while the reader is never routed to the machinery. Neither end shows in a resolve-check, a diff or a self-report. It shows when you work out which files this one stopped citing and which absorbed facts had machinery behind them, and those get folded in or re-pointed.

### Retracting or Deleting a Rule

A deletion can remove the only copy or leave a twin still prescribing the practice, and the diff shows neither, so grep the corpus for the practice in its own vocabulary before deleting. A surviving prescription is in scope even if it predates the fix. **A changelog entry that enumerates the files a step was removed from** is the cue to re-run that grep over the whole corpus (2026-09-03). "Already stated elsewhere" justifies deletion where that elsewhere is reachable from the reader, and not otherwise. This repo's `CLAUDE.md` is not, since consumers load their own, so the skill is what travels (2026-09-11). Before accepting a deletion as dedup, grep the whole tree for the mechanism and name the surviving copy: a fact with one home is a loss, and the diff looks the same (2026-09-11).

## Self-Diagnosis: Git Probes

`git -C <dir>` walks up to an enclosing repo. An ownership/identity probe pointed at a plugin directory can answer about `~/.claude` itself and report a confident, wrong remote. Under dotfiles management, the parent is a real repo with real origin, so the probe succeeds and misattributes rather than erroring. A grep that happens to miss then yields the right verdict for the wrong reason and inverts the moment someone forks the settings repo. The reliable question is about CWD (`git rev-parse --show-toplevel`), which is the tree you'd edit and has no path to go stale.

## Growth Measurement

`git log --since` growth measurements count files CREATED in the window as having grown by their entire length, so a brand-new file ranks #1 on its first audit and routes into the action queue, crowding out real signal. A file with no baseline has no arrival reading, so in-window creations (`git log --diff-filter=A`) come out before ranking.

## Writing Prose Under a Style Rule

Text written under a style rule can violate that rule (a fix for "don't write flat imperatives" lands as bolded imperatives), and every other check reviews the target file, not what you just wrote. Only a re-read of your new text against the rule it applies catches it.

## Thinking Blocks (Retired)

The `<thinking>` block pattern was retired 2026-07-16 after zero uptake across 18 skills. Reasoning scaffolds belong to the harness/output-style layer — a skill that hardcodes one fights whatever output style is active, so skills carry none.

## Prompting Techniques: When to Skip

A Validation-Loop (a numbered check after each file write) earns its place on skills that write files, where order matters; a simple command with under 3 decision branches, or a read-only one, needs none. Routing decisions state the outcome for each case with its reason, in place of a `❌ Never / ✅ Always` table; when a prohibition stays is under Writing a Skill's Procedure above.

## Verifying Edits After Writing

A rewritten skill or command is verified when each of these holds:

1. **Grep for facts**: each critical fact identified before editing is grepped for and survives somewhere in the rewrite. A survival that's unverified by re-reading is unverified.

2. **Sectioned read, not an identifier sweep**: what each section lost is named from reading the pre-edit original's sections against the rewrite's. A grep of the original's backticked identifiers returns a count set by tokenisation rather than by damage, and has produced a wrong verdict on every recorded occasion; their use is *before* delegating an edit, as the protected-content list in the agent's prompt. 📖 `../../haiku/references/verifying.md`

3. **Verify factual claims**: Any claim the rewrite states in new words (relabeling keys, reframing a relationship) is unverified until settled against the source it describes. A claim you can't settle is one you should have left alone.

4. **Check line-prefix characters**: Restructuring drops markdown delimiters easily — a lost `>` detaches blockquote lead lines, or a corrupted `{{#` still contains the intact ID so an anchor grep passes while the anchor doesn't resolve. An exact delimiter match (`grep -c '{{#'`) or a read of the raw span shows it.

5. **Reconcile inbound references**: A `grep -rn "<basename>"` across the docs tree finds pointers to the file, and each is reconciled when it still matches what the file now says. A merged section leaves old anchors landing nowhere, and nothing 404s — the reader arrives at something plausible and concludes the fact isn't there.

6. **Re-read your own new prose** with the same test you ran on the target (see Writing Prose Under a Style Rule above).

7. **Test a routing change in a fresh headless session, and read its tool calls**: the reply text describes intent, so the evidence is the `Skill` calls and plugin `Read`s listed from the stream of `claude -p "<the user's own words>" --model sonnet --output-format stream-json --verbose`, run in a throwaway worktree. A skill that did not load counts as a miss once the run could have loaded it and the old version does: give it turns to spare and the file or account the words mention, and run the same prompt against a worktree of the old version (26/12/2026: a four-turn cap, a placeholder account and a missing file read as four broken triggers, and the old skills behaved the same).

   *Contain the run.* **`--allowedTools` restricts nothing**: a run inherits the user's permission mode, so under `bypassPermissions` it can write sheets, post messages and message peer sessions. For a skill that reaches an outside system, or a store on this machine it may correct (`read-summary` marked a real knowledge note and another run opened a server, 11/12/2026), add `--permission-mode dontAsk` and name the write tools in `--disallowedTools` (10/12/2026: a watch test given a read-only allow list still ran `Bash` and `SendMessage`).

   *Ask as the user asks.* A prompt carrying the skill's trigger word tests a path they don't take, so take it from what they typed into the skill they start sessions with (its `<command-args>` in `~/.claude*/projects/*/*.jsonl`), not a grep for the topic's words, which returns agent reports and pasted briefs. A router skill they enter through, such as `read-summary`, belongs in the test, since a skill whose description matches can still go unrouted there (27/11/2026: a bare "screenshot tests fail randomly" never reached `setup-playwright`, and neither did the owner's real `/read-summary can check why ...` line, until `read-summary`'s routing examples named it). `/done` wraps up only the session's own work and on a prepared diff tests nothing (21/11/2026), so a wrap-up skill under test makes its change in the same session.

   *Run the edited files.* Load the edited checkout with `--plugin-dir <checkout>`, as the installed copy can sit versions behind (23/11/2026: installed 1.466.8 against a 1.466.14 checkout), and confirm from the stream that the skill's files were read from the checkout's path. A skill whose run edits the plugin itself (as `learn` merges a designer's moves into `uiux`'s recipe) loads from a throwaway copy, or the test writes into the real working tree: `rsync -a --exclude node_modules --exclude .git` the whole checkout to a `/tmp` folder, `git init` and commit it there so the run's diff is readable, run from that folder with `--plugin-dir` pointing at it, and delete it after (09/12/2026: edits to the copy landed without refusal under `--dangerously-skip-permissions`; 80 turns, US$3.37 with `--max-budget-usd 10`). Pair it with `--add-dir <checkout>`: without that a headless session is refused every `Read` of a skill reference outside its folder, and the run looks like the skill ignoring its reference (03/12/2026: a `uiux` redesign test improvised its own direction lines until `--add-dir` let it read `ai-look-tells.md`). `--permission-mode acceptEdits` does not pre-approve `Skill`, and a refused skill leaves the bare model answering in its place (same day: a `taste` run judged "has no stop" had never run `taste`), so pass `--allowedTools Skill` too and check the stream for a refused `Skill` call before reading the result. A control arm is a copy of the checkout with every changed skill, not only the one under test, restored from `git show HEAD:`. The stream's `Skill` calls show which skills a turn ran: a follow-up often routes elsewhere (03/12/2026: a "release added rules" follow-up to a `refresh-instructions` run went through `update-claude-docs` in all six runs, so the refresh's new step never fired there).

   *Feed it cleanly.* A variadic flag such as `--disallowedTools` before the prompt swallows it, and the run stops before doing anything, so the prompt goes straight after `-p` or after a bare `--` that ends the flags. Each case runs with `< /dev/null` from an empty folder: inside a shell `while read` loop, `claude -p` reads the loop's stdin into its prompt, and a session started beside the case list reads that too and answers about the test (29/11/2026: three of 16 trigger cases spoiled both ways). `--settings '{"skillListingBudgetFraction":0.01}'` gives the run a colleague's default skill listing, not the author's wider budget. A router's own examples hide a description's effect, so a change to descriptions alone is also tested with bare prompts, no router (29/11/2026: old and new descriptions both fired 7 of 8 through `/read-summary`; bare prompts showed the old ones sending a scheduled-check request to the wrong skill).

   *Build the fixture to the claim.* A change meant to catch defects an earlier run let through is tested by replay, since a judge reading the text can only guess: a worktree at the commit with the known defects, the session told to resume at the new step, and those defects counted against what it finds (08/12/2026: `refresh-instructions`' reader-task walk, resumed at the commit a `/done` review had found five dead ends in, found four of them plus new ones, for about US$3.70). A headless run under `--permission-mode acceptEdits` is refused writes into `.claude/`, so a skill that writes agent files leaves drafts elsewhere and the test judges those (22/12/2026, `agent-setup`). A headless session has no `AskUserQuestion` tool (absent from the stream's `init` tool list, 26/11/2026), so a skill told to ask writes its options as prose, which a judge takes as expected; the asking itself needs an interactive check. A rule that fires on an outside failure (a red CI run, a refused API) is tested in a fixture the session cannot see through: any fake CLI sits outside the repo on `PATH`, the remote has a real-looking URL, and the failure is planted where the session's own review will not fix it before the step under test runs (27/11/2026: a fake `gh` inside the repo was read and called out, `/done`'s review added the missing extension before the push, and the CI-failure rule never ran; with the fake outside the repo and the failure in a lock file, the session read `--log-failed` and fixed it). A skill that looks beyond its repo (sibling repos, the parent folder, "look beside this repo") reads the answer from the real checkout when the fixture sits beside it, so it needs a separate root holding the fixture and only the siblings it should see (symlinks), with the judges confirming from the stream that no read touched the real checkout (28/11/2026: an `unblock` fixture beside the live repo read that repo's newer docs, and both judges marked the round contaminated).

   *Stop when the question is answered.* A routing test needs only the first few calls, so cap it (`--max-turns 6` and a `timeout`), lifting the cap when the check is about a later step: given the user's own words, a build skill runs its whole build (24/11/2026: a `taste` trigger test read its target file at call 4, then built a page for 34 minutes until the user asked whether it was stuck).

## Why the rules are shaped this way {#authoring-checklist-incidents}

The measured cases behind the authoring rules, one subsection per topic.

### Writing a skill's procedure {#incidents-writing}

- **State what to establish, not the command.** `stat -f '%Sm'` works on macOS and fails on Linux, and the failures are quiet: a BSD flag meaning something else, or an unmatched glob reporting `0`. The literal form earns its place where the invocation is itself the knowledge, such as a `mysqldump` flag set that took debugging.
- **Guard at the step that acts.** Issue #24 had two siblings (an ungated folder delete, an unguarded whole-file condense) that a dispatch-shaped grep for `subagent_type` reported clean: it misses direct `Skill()` calls and prose telling the reader to delete a file.
- **Shell snippet tested on a real doc.** `grep -Ll` means `-l` on BSD (the later flag wins), so a coverage sweep listed every compliant file as non-compliant, while a file matching neither pattern vanished from both lists. Issue #22 restored a size check that undercounted every doc whose `## Next Steps` wasn't last.
- **Git errors.** An unversioned project makes `git status` succeed while every `git diff HEAD` fails, so a git-reading step must name the error path. Substitutes: `skills/_shared/references/verifying-a-write-landed.md`.
- **Sibling hand-off by name.** Measured 22/11/2026 in headless runs of `uiux`: its script commands ran every time, while "also invoke `impeccable` and `taste`" was skipped twice even with the rule in the procedure, and `taste` had been skipped five times before. So a hand-off step names a command it runs, not a `Skill` call to make (`tasks/plugin-maintenance/external-guidance/decisions/source-13-ui-handling.md`).

### Placing a rule or extracting shared machinery {#incidents-placement}

- **Delivery.** "Cite the owner rather than duplicating" is right about duplication and wrong about delivery. The "well under half the time" figure under Pointer citations in the Review Checklist is a judgement, not a dated measurement.
- **Host read.** `read-summary` runs at the start of most sessions and ships to consumers, so it is the furthest-reaching host. A wrap-up skill reaches only sessions that invoke it, and this repo's `CLAUDE.md` never loads in a consumer's session.

### Registering and publishing a skill {#incidents-registry}

- **Marketplace clone.** A colleague's GitHub install keeps a shallow clone at `~/.claude/plugins/marketplaces/syafiqkit`, refreshed on update (measured on `superpowers-marketplace`: `.git` updated 15/10), beside the per-version cache. The official Anthropic marketplace is re-downloaded from GCS, not cloned. The folder name comes from `marketplace.json`'s `name`, unconfirmed while name and repo match.

### Editing steps, citations or a restructure {#incidents-citations}

- **Renumber incident.** Measured 2026-09-15 on `hooks/RULESET.md`: rule 10 moved to position 1, `grep "rule 10"` returned zero, and two `rule N` citations pointed at the wrong rule, one a cross-reference the pass had just rewritten.

### Retracting or deleting a rule {#incidents-retraction}

- **Retraction miss.** Measured 2026-09-03: 1.225.0 removed a token-diff step and patched the four files it named, while `unhobble-instructions/references/target-types.md` and `_shared/references/editing-skills-checklist.md` still prescribed it. A reviewer swept the four named files and found nothing else, so the changelog entry certified the wrong scope.
- **Repo-only copy.** Measured 2026-09-11: an `unhobble-instructions` pass removed the house-style rule from this repo's `CLAUDE.md` as redundant with the file's opening, which holds a one-line summary and a mode table, not the rule.
- **Dedup that stayed.** Measured 2026-09-11: `setup-playwright` shed its stale-bundle warning correctly, since `uiux` states the mechanism in full. The next `uiux` pass cut 24% and kept the warning only because its prompt named it as the last callout standing.

### Verifying a sweep or a probe {#incidents-verification}

- **Checker failure rate.** The 38-of-127 sweep and its `📖`-inside-the-path cause are under Auditing pointers in the Review Checklist above. Its other cause: stripping `${CLAUDE_SKILL_DIR}` instead of expanding it turns a valid absolute path into a bogus relative one.
- **Classifier hits.** Measured 2026-09-11: `[ -e ]` reported seven hits, one real. The others were a repo-root path, a bare skill name and CHANGELOG prose.
- **Asking the session.** Behind Load-state claims in the Review Checklist above: asking cost four agreeing probes and a near-shipped wrong finding about `.claude/rules/` loading.
