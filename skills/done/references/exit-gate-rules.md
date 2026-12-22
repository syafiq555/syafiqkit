# Exit Gate: Verification Rules

Every row of the Output table is a claim that a step ran. Before writing it, verify each claim against what you actually invoked this session.

## When Each Row Is Fillable

| Row | Only fillable if you actually... | Full-mode expectation |
|-----|----------------------------------|-----------------------|
| Simplify | spawned simplifier agent(s) **and gave them a simplifier prompt** | N simplifiers (N = the per-role count) |
| Review | spawned reviewer agent(s) **and gave them a code-review prompt** (bugs/security; product gaps belong to the Product row) | N reviewers |
| Product | spawned the product-reviewer agent **with a product prompt**, and asked as a question, after the Summary, every gap it surfaced that survived triage (the row cannot carry the gap text) | exactly 1 |
| Knowledge | invoked `syafiqkit:update-claude-docs`, **confirmed the target CLAUDE.md changed**, **and can say what the machine-local sweep returned** (a team-visible write alone never ran the private half) | 1 skill call, edits landed, private sweep answered (a stated "nothing reached that a fresh session couldn't" counts) |
| Task docs | invoked `syafiqkit:task-summary`, **re-read the doc to confirm its `Last updated` and content changed** (invoking is not updating), **and measured the doc SET, with any overage condensed this turn or stated as skipped in the Output** (measuring is not condensing), **and `doc_contract.py` run on each touched domain with 0 errors left in docs this session wrote** | 1 skill call, doc verified changed, set measured |
| Derived docs | ran `task-summary`'s `derived_docs.py` with the old values **and** the names of what shipped or changed, read the lines it printed, and fixed the wrong ones | The script's `DERIVED DOCS:` line, copied from its output. "no terms given" is right only when no feature shipped and no date, status or rule changed |
| Plugin | invoked `syafiqkit:update-plugin` | Fires when **any** Step 5 gate does: a real skill signal (Gate A, usually absent), a write to a plugin skill, command or agent file this session (Gate B; a project's own `.claude/agents/` does not count), **or** reusable work built in a project that no skill or plugin tool carries yet (Gate C). Never omitted: when none fired, it reads A/B/C "none", with A naming the invocations and corrections checked. A session that is not the owner still runs it; the skill switches to upstream-report mode. |

A row you cannot substantiate is a step you skipped; go run it before writing `✅`. If you spawned only one agent role, the step is half-run: spawn the missing role before proceeding.

## Verification Methods

**For Knowledge/Task docs rows:**

```bash
git -C "$(git rev-parse --show-toplevel)" diff HEAD --stat -- <repo-relative-path>
```

An empty result is inconclusive: three causes return empty with exit 0, and gitignored targets such as `CLAUDE.local.md` never appear in git output, so grep them (`${CLAUDE_SKILL_DIR}/../_shared/references/verifying-a-write-landed.md`).

In a non-git project the command errors; the reference's substitutes are the verification (re-read or grep each target), and that substantiates the row.

## Failed Agents

An agent that returns FAILURE leaves its row unfillable: re-run it. On a spawn or routing fault (an opus-pinned role 400ing with `effort 'max'`/`'xhigh' not supported`), re-dispatch on another model tier, then diff the generated `.claude/agents/<name>.md` against `skills/agent-setup/templates/<name>.template.md`. The fault is sometimes the generated file having silently drifted from an already-correct template rather than an inherent tier limitation; sync it rather than keeping the workaround.

## Red Suites and Interrupted Turns

⚠️ **A red test suite blocks the exit, whoever caused it.** A failure proved pre-existing is still a failure, and fixing it is part of `/done`. A baseline run at HEAD says what to fix, and the fix happens either way. "Not caused by this diff" is a finding to state beside the fix, not a reason to stop. Fix the code when it is wrong; fix the test when it is stale or its fixture is date- or order-dependent; where the behaviour is a genuine product call, fix the test's determinism and record the question. Measured 2026-09-29: a `/done` proved 7 billing failures pre-existing, filed them as not its concern, and the user had to ask for the fix. Keep the full runner output rather than a `tail`, since the failure names are what a fix needs. An Output that says a test fails "on master too" while no row says it was fixed is the sign of this miss.

⚠️ **On a checkout a live peer shares, a full run tests their unsaved code under their load, so its failures say nothing yet about your diff.** Browser suites are hit hardest: pages time out mid-load and the failing set changes each run. Get the verdict in a worktree at HEAD with only your files copied in (the list your commit will use), dependencies copied rather than symlinked where tests are path-sensitive, built, and peers asked to pause heavy runs (`cross-session-messaging.md` § waiting). A test still failing there is yours to fix as above. Measured 20/11/2026: five live sessions on one checkout gave 8, 24, 12 and 32 e2e failures on four runs of an unchanged diff, at load 30 to 68 on 10 cores. A red set that changes between runs, with every run in the shared checkout, is this case.

⚠️ **If the user sent new work during this skill, the wrap-up is the step most likely lost, and nothing reminds you.** Attending to the interruption is right, but fixing it yields its own endpoint (tests green, a screenshot) that reads as the turn's conclusion, while the owed steps have simply dropped out of view. Measured 2026-09-17: five interrupting reports landed during a `/done`; all five were fixed and verified, and the reply carried no Knowledge, Task-docs or Plugin row and never mentioned `/done`. **Before writing Output, ask whether this turn was interrupted; if so, resume at the step you left and re-read this file rather than recalling it.** 📖 `${CLAUDE_SKILL_DIR}/../_shared/references/one-turn-chain.md` for involuntary-severance cases and why an honest summary of the remaining step still evades every guard.

## Before Writing Output

**Is every test covering what changed green on its last run?** That set is the tests whose covered code changed since their last green run (touched folders plus the architecture or guard tests). Tests confirmed on unchanged code need no re-run; CI runs the full suite on push. A change spread across many areas earns a full local run. Any failure left means fixing it under § Red Suites and Interrupted Turns, and the Output names each fix and which side it was on. A subset that omits changed tests, or a failure explained as "fails on master too", does not pass.

**Then read the message you're about to send, from the top.** Is there anything the user must decide, and is it the last thing in the message (an `AskUserQuestion` call for one to four, in place of a written list)? A product-reviewer gap that survived triage and that the Output never asks about was dropped, not resolved; the Product row reads `✅` on a change with an open question, which this gate cannot infer from the rows above.

Measured 2026-08-28: a decision block was written and the sequencing plan stayed in conversation, so the check never ran before Output.

A full set of filled rows reads as thorough, which makes skipping this check likelier: structure that looks complete is not evidence a check ran.

## Steps a CLAUDE.md Adds to /done

A loaded CLAUDE.md that says `/done` also updates a tracker, huddle or cards binds this run as much as SKILL.md's steps, and SKILL.md never names them. Grep the loaded instructions for `/done` before writing Output. (28/11/2026: a "checks ClickUp and the huddle" rule was reported as "not updated, say if you want me to"; the user replied "Why u didnt read the huddle ?".)

**The huddle write is a merge, not an append.** When the rule names a huddle, open its reference's write recipe (for the owner's setup, `~/.claude/references/huddle.md#done-write`) before touching the sheet: it merges the outcome into the project's row for that day, settles the plan rows it touched, sets the fill from the project prefix and reads the day's KPI back. A `/done` that appends one row per change leaves the user to tidy it (16/12/2026: 20 rows on one day, overtaken plan rows kept, a row in the wrong project's colour). Two rows for the day with the same project prefix, or a Huddle row that says "added" and names no row merged, ticked or dropped, is the sign of an append.
