# Emission Shape and Agent Counts

## Agent Count Scaling

Auto-scale by changed-file count; a user arg overrides. Count with the git variants in `git-variants-by-state.md`, then read agents-per-role from this table:

| Changed files | Reviewers | Simplifiers | Product | TOTAL agents |
|---|---|---|---|---|
| ≤30 | 1 | 1 | 1 | **3** |
| 31–80 | 2 | 2 | 1 | **5** |
| 81+ | 3 (cap) | 3 (cap) | 1 | **7** |

The count is **per role**: N reviewers means N reviewers and N simplifiers, plus one product reviewer (never partitioned; it judges the whole feature).

**Band size:** the 81+ band is seven agents, not three, since each agent reviews only what it is handed. Name the band before the batch.

## Partitioning by Write Authority

When count >1 per role, partition the file list across same-role agents by domain/directory, each getting a disjoint slice. Give each same-role agent its own slice, since the full list duplicates review and produces conflicting edits on one file.

⚠️ **Partition write authority, which role membership does not do for you, and do it for a small diff too.** Simplifier and reviewer both carry `Edit`, so the identical list races them on one file, and a diff small enough for one of each is where that looks correct. Reading may overlap; each file has one writer. Give at most one agent write authority over a file per fan-out: split files between the two roles, or tell one role to report findings without editing.

⚠️ **A file partition is necessary, not sufficient: agents also share whatever their commands touch** (test database, dev server port, seeded fixtures, queues). A suite that drops and re-migrates one database destroys a sibling's schema mid-run, and so does you running it while one is still going. Before emitting, ask what each prompt will make its agent *run*, not only write: where two would run the same suite, let all but one write and report, and run the suite yourself once they land.

This failure impersonates your own diff: each contending run dies on a different unrelated fixture (a table, a migration, a seeded row), so it reads as breakage you caused, and you end up "fixing" working code. The sign is a failing thing that **changes between runs** and sits outside the diff. Confirm with `ps`/`pgrep` for an already-running instance, not by reading the error; then reset the shared resource once, uncontended, and re-run alone. A `git rev-parse HEAD` or `git status -sb` re-read after the fan-out cannot see it: the tree is fine.

A concurrent write is hard to diagnose afterwards, so prevent it. It shows as editor diagnostics on a half-written file (an undefined method, unused imports) that pass for real defects and are gone by the time you look, and it breaks hash checks: a hash taken to check whether an agent's reported edit landed says nothing unless you know it predates that edit, and a report claiming a change while the file looks untouched invites the wrong conclusion. If you must overlap, record each file's hash BEFORE emitting, compare after all agents report, and treat any mid-run diagnostic on a shared file as noise until then.

**Dated write and suite incidents:** 27/11/2026: three groups each got a reviewer and a simplifier on one list. 25/11/2026: four agents ran one Pest suite with a shared `Storage::fake()` folder, and photo tests failed at random.

## Prompting Each Agent

**All agents get:**
- The file slice this agent owns (full paths): its partition, not the whole list when split
- For simplifier: focus on duplication, readability and pattern consistency; ask it to report each reworded sentence as before and after. Name the project's dependency check (`deptrac`, arch tests) and tell it to run that after any edit that adds an import: a "use the enum" consistency edit crossed a layer once (26/11/2026: a Ledger class gained an Orders import and the check failed). Prose that carries a rule can invert while every grep word survives, so read the before/after pair (2026-10-30: "a doc's diagrams are the ones the user asked for by name", describing the defect, came back as "draw only the diagrams the user named", an instruction to commit it).
- For reviewer: focus on bugs, security, logic errors, project convention violations
- For product reviewer: name the **feature** built this session and its **task-doc path** (e.g. `tasks/admin/school-accounts/current.md`). It gets the whole journey, unpartitioned. Quote the **user's original report verbatim** where one exists: a summary encodes the scope you chose, so the agent can only re-derive your boundary, while the raw words reveal surfaces the diff never touched. Same for an **artifact under review** outside the diff (a tracker post, a team plan, a drafted reply): paste it verbatim. A reviewer handed your compression reports what the compression dropped as missing, and those false gaps read like real ones (2026-09-25: a timeline briefed as "client delivers technical inputs by Fri 2 Oct" drew five findings on items the posted text named explicitly).

A slice plus a focus area buys a clean-looking pass. Four things make it worth its cost:

1. **The judgement call you are unsure about**, including where your answer conflicts with a project rule, so the agent argues the case instead of restating the rule
2. **What you have already verified**, so a report doesn't hand your own findings back as corroboration
3. **What you did not check and want hunted**, which lives outside the slice (e.g. "this bug class may exist in sibling call sites"). On a re-review, name the **class** the fix belongs to, not only the instance it closed: asking about the key missed a redirect target that still differed for an existing order (2026-11-10, found a round later when the brief asked whether anything differed by order id: body, status, headers, redirect target, timing).
4. **Anything you did check and excluded, with the words you used.** A grep that already ran reads as due diligence, and the exclusion is invisible afterwards. Hand over the instances and your reasoning so the agent can overturn it. Distrust "same bug class, different surface, worth its own pass": it is right when the sibling only shares a mechanism, and wrong when an instance is the user's original symptom on a screen the diff never reached (2026-09-18: four call sites of a deprecated accessor were filed this way; one served a PM their previous company's financial statements, the exact complaint being fixed. Only the product reviewer, holding the user's verbatim words, caught it; the code reviewer was scoped to the diff).

⚠️ **An agent spawned with `name:` must be told to deliver its report via `SendMessage`, or the findings never arrive.** A named subagent is a background teammate, and its plain-text final output never reaches the caller; the completion notification says it finished and nothing it found. The failure is silent: a run that reviewed nothing looks like one that reviewed everything. It is non-deterministic (six identically spawned agents, one reporting unprompted, five not), so a run where reports arrived proves nothing about the clause. Add the clause to every named agent's prompt, or drop `name:` and let results return as tool results. Keep `name:` only when you need mid-flight addressability (correcting an agent, claiming a file back).

> Project agents have a Bootstrap section; they read relevant CLAUDE.md files + the task doc themselves, so the prompt carries the task and leaves project conventions to those files.

A report-only brief also names build and generator scripts as writes: an agent checking whether a generated file is stale will run the generator and rewrite it. Direct it to use the tool's check mode or a scratch path.

## Emission Shape (Non-Negotiable)

All applicable agents go in **one assistant message**. Open with the first `Agent` call and emit the rest back-to-back; a count, a plan or "spawning N agents now" ahead of the calls ends the message early. A serialized batch still completes, but an abandoned one does not.

Where the harness asks for a line of approach before acting (background or status-tracked sessions), put it in the partition message, which is separate from the one carrying the calls. See `${CLAUDE_SKILL_DIR}/../_shared/references/explore-delegation.md`.

## Count Rationale and Dispatch History

⚠️ **The count is inlined because a pointer loses it.** Behind a `📖`, the dispatch paragraph's "dispatch NOW" pulled attention past it, so three agents felt like the whole batch at any diff size. Measured 2026-09-22: a 110-file diff (81+ band, seven agents) got three, and only the user's question surfaced it. Three agents looks correct for a band you never checked, and every report comes back clean because each agent reviewed what it was handed, so a batch emitted without naming the band the file count put you in is the sign this rule failed.

**Now dispatch: this is the message the one-message rule governs.** Your first token is an `Agent` call. Whatever you were about to say, including any sentence about `Agent` calls, goes after the last call, or in the partition message before this one. The dispatch paragraph is last in the skill on purpose. The rule has failed eight recorded times, each a session that read it correctly earlier and composed the dispatch from memory after the partition reasoning (latest 2026-09-18); restating it in the skill made it less followed, not more. A sentence written directly before an `Agent` call is the sign the rule is failing. The eighth failure hid in the carve-out: a sentence about the partition read as the allowed preamble, so that sign never fired. The carve-out is a partition message sent **before** the batch, as its own message apart from the calls.