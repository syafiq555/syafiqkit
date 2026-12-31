# Exit Gate and Output

For the moment of writing the `/done` Output: each row reports what this session really invoked, so check that first, then shape it.

## When Each Row Is Fillable

| Row | Filled once you actually... | Full-mode expectation |
|-----|----------------------------------|-----------------------|
| Simplify | spawned simplifier agent(s) **and gave them a simplifier prompt** | N simplifiers (N = the per-role count) |
| Review | spawned reviewer agent(s) **and gave them a code-review prompt** (bugs/security; product gaps belong to the Product row) | N reviewers |
| Product | spawned the product-reviewer agent **with a product prompt**, and asked as a question every gap it surfaced that survived triage, ahead of Step 4, or after the Summary for one found later (the row cannot carry the gap text) | exactly 1 |
| Knowledge | invoked `syafiqkit:update-claude-docs`, **confirmed the target CLAUDE.md changed**, **and can say what the machine-local sweep returned** (a team-visible write alone never ran the private half) | 1 skill call, edits landed, private sweep answered (a stated "nothing reached that a fresh session couldn't" counts) |
| Task docs | invoked `syafiqkit:task-summary`, **re-read the doc to confirm its `Last updated` and content changed** (invoking is not updating), **and measured the doc SET, with any overage condensed this turn or stated as skipped in the Output** (measuring is not condensing), **and `doc_contract.py` run on each touched domain with 0 errors left in docs this session wrote** | 1 skill call, doc verified changed, set measured |
| Derived docs | ran `task-summary`'s `derived_docs.py` with the old values **and** the names of what shipped or changed, read the lines it printed, and fixed the wrong ones | The script's `DERIVED DOCS:` line, copied from its output. "no terms given" fits a session where no feature shipped and no date, status or rule changed |
| Plugin | invoked `syafiqkit:update-plugin` | Fires when **any** Step 5 gate does: a real skill signal (Gate A, usually absent), a write to a plugin skill, command or agent file this session (Gate B; a project's own `.claude/agents/` does not count), **or** reusable work built in a project that no skill or plugin tool carries yet (Gate C). The row stays when none fired, reading A/B/C "none" with A naming the invocations and corrections checked, so an unchecked gate cannot pass for a quiet one. A session that is not the owner still runs it; the skill switches to upstream-report mode. |

One agent role spawned is a step half-run, so the missing role goes out before you move on.

### Verifying the Knowledge and Task docs rows

```bash
git -C "$(git rev-parse --show-toplevel)" diff HEAD --stat -- <repo-relative-path>
```

An empty result is inconclusive: three causes return empty with exit 0, and gitignored targets such as `CLAUDE.local.md` stay invisible to git, so a grep of the file is what shows the write (`${CLAUDE_SKILL_DIR}/../_shared/references/verifying-a-write-landed.md`).

In a non-git project the command errors; the reference's substitutes (re-read or grep each target) substantiate the row.

### Failed agents

An agent that returns FAILURE leaves its row unfillable until a re-run succeeds. A spawn or routing fault (an opus-pinned role 400ing with `effort 'max'`/`'xhigh' not supported`) gets past on another model tier, but the cause may be a generated `.claude/agents/<name>.md` that drifted from `skills/agent-setup/templates/<name>.template.md`. So diff the two, and where the template is the correct one, sync the generated file so the workaround does not become permanent.

## Red Suites and Interrupted Turns

⚠️ **A red test suite blocks the exit, whoever caused it.** "Not caused by this diff" is a finding to state beside the fix, not a reason to stop. The fix lands where the fault is: in the code when the code is wrong, in the test when it is stale or its fixture is date- or order-dependent. Where the behaviour is a genuine product call, the test is made deterministic and the question recorded. Measured 2026-09-29: a `/done` proved 7 billing failures pre-existing, filed them as not its concern, and the user had to ask for the fix.

**Before writing Output, is every test covering what changed green on its last run?** That set is the tests whose covered code changed since their last green run (touched folders plus the architecture or guard tests). Tests confirmed on unchanged code need no re-run; CI runs the full suite on push. A change spread across many areas earns a full local run. Any failure is fixed as above, with the Output naming each fix and which side it was on. A subset that omits changed tests does not pass.

⚠️ **On a checkout a live peer shares, a full run tests their unsaved code under their load, so its failures say nothing yet about your diff.** Browser suites are hit hardest: pages time out mid-load and the failing set changes each run. A verdict that is about your diff comes from a built worktree at HEAD holding your files alone (the list your commit will use), with dependencies copied rather than symlinked where tests are path-sensitive, while peers hold their heavy runs at your request (`${CLAUDE_SKILL_DIR}/../_shared/references/cross-session-messaging.md` § Why a reply cannot be a gate, its waiting paragraph). A test still failing there is yours to fix as above. Measured 20/11/2026: five live sessions on one checkout gave 8, 24, 12 and 32 e2e failures on four runs of an unchanged diff, at load 30 to 68 on 10 cores. A red set that changes between runs, with every run in the shared checkout, is this case.

⚠️ **If the user sent new work during this skill, the wrap-up is the step most likely lost**: fixing the interruption yields its own endpoint (tests green, a screenshot) that reads as the turn's conclusion. Measured 2026-09-17: five interrupting reports landed during a `/done`; all five were fixed and verified, and the reply carried no Knowledge, Task-docs or Plugin row and never mentioned `/done`. **So before writing Output, ask whether this turn was interrupted**: an interrupted run picks up at the step it left, with this file read again. 📖 `${CLAUDE_SKILL_DIR}/../_shared/references/one-turn-chain.md` for involuntary-severance cases and why an honest summary of the remaining step still evades every guard.

## Steps a CLAUDE.md Adds to /done

A loaded CLAUDE.md that says `/done` also updates a tracker, huddle or cards binds this run. (28/11/2026: a "checks ClickUp and the huddle" rule was reported as "not updated, say if you want me to"; the user replied "Why u didnt read the huddle ?".)

**The huddle write is a merge, not an append.** Where the rule names a huddle, its reference's write recipe (for the owner's setup, `~/.claude/references/huddle.md#done-write`) comes before any touch of the sheet: it merges the outcome into the project's row for that day, settles the plan rows it touched, sets the fill from the project prefix and reads the day's KPI back. A `/done` that appends one row per change leaves the user to tidy it (16/12/2026: 20 rows on one day, overtaken plan rows kept, a row in the wrong project's colour). Two rows for the day with the same project prefix, or a Huddle row that says "added" and names no row merged, ticked or dropped, is the sign of an append.

## Output Shape

The reader lands at the bottom of the terminal (the owner, 07/12/2026), so what was built comes first and what they have to decide comes last. In between, the diff is split into coherent changes, units the user thinks of as one thing (one feature, bugfix, refactor) rather than one file, agent or skill: files coupled by logic are one change, features that share a file are two, and a single change stays a single block.

### Content order

1. **Per-change summaries:** A cell reports the finding rather than an argument that the work was good, and a gap asked about at the end gets a few words pointing there. A change with ✅/➖ across every row still gets its own heading, so the reader knows it was checked. A row or role with nothing on that change is left out, since "N/A" tells the reader nothing.

2. **Test row:** a concrete command or 1-2 steps the user hasn't seen executed yet. For API/data: a `curl` against the new route, a query for the new column. For UI/workflow: the literal navigation path. Doc-only edits and pure renames leave the row out. If the test suite already ran, linking to it is enough.

3. **Session-level rows** sit together, being shared writes rather than per-change ones, followed by open questions (below).

### Template

```
## /done Summary

### [Change 1 name]
| Step | Result |
|------|--------|
| Review | [issues + fixes, or ✅] |
| Simplify | [changes, or ✅] |
| Product | [✅ or → question] |
| Design | score [before → after, N/M merged] · check-render: [FAIL count before → after, or "not run: <reason>"] · uiux: [screens and widths graded] · words: [strings cut or restructured, consequences kept, or "no copy on screen"] · impeccable: [critique findings + fixes] · taste: [review-path findings, or "not run: <reason>"] · changed: [finding → fix, top items] · before/after shown: [yes, or why not]; omit the row only when nothing a person sees changed |
| Motion | [`ui-motion` motion-review verdict, findings + fixes, or "no motion in diff"]; never omitted, even when Design is not run |
| Cleanup | [removed, or omit] |
| Test | [command/steps, or omit] |

### Session
| Step | Result |
|------|--------|
| Knowledge | [N entries → files] |
| Task docs | [path → summary]; `doc_contract.py`: [0 errors, or legacy docs listed by path] |
| Derived docs | `DERIVED DOCS: …` [the script's last line, copied; one per repo] · terms: [old values and feature names searched] · `doc_contract.py`'s unbuilt list: [N compared] · fixed: [file:line → new value, or "none wrong"]; no terms when nothing moved; never omitted |
| Plugin | A: [signals → update-plugin, or "none" naming the invocations and corrections checked] · B: [plugin tree writes or none] · C: [reusable artifact or none] · [files + bump or issue URL]; never omitted |
| User args | [actions taken] (omit if none) |

## Decisions

1️⃣ [what's true now]
   [the question]

(five or more open questions only, then the AskUserQuestion call; up to four go through that call alone)
```

### Phone-readable tables

- Every table keeps its `|------|--------|` line under the header, or the phone app and Remote Control show raw pipes.
- Those views print a `<br>` literally, so a cell holds plain text: a row with several points gets one short line, and its points go as bullets under the table (28/11/2026: a Summary without the separator line and with `<br>` lists arrived as pipe-and-tag soup).

### Multi-repo sessions and handoff words

- The reader's next act is committing, so each change carries its repo and branch, and says where one repo's work is inert without the other.
- Words the user still has to send (a handoff prompt, a message) appear in full in Output, because an earlier copy ("the message from my earlier reply") has scrolled away and may be stale.

## Open Questions

- A promised line the code does not show built is open: list it by name after the Summary, even when every row reads ✅ (30/12/2026: a plan row read "Done" with "sample picture was not looked at" beside it, so a missing screen layout stayed unsaid until the user asked what else was left out). Building it needs no question; whose call or input it waits on does.
- A product gap that stayed a recommendation, or any call the user owns, goes last. One to four go in one `AskUserQuestion` call rather than a written list, and five or more add a `## Decisions` block directly above that call. See `${CLAUDE_SKILL_DIR}/../_shared/references/decision-first-output.md` for shape, tests, and rationale. Nothing open means no block at all.
- A brief to finish everything means these questions reach the user before the wrap-up, in the session where they can answer, since a line in the task doc finishes nothing.
- A product-behaviour question held for a later round gets its research started now (📖 `${CLAUDE_SKILL_DIR}/../_shared/references/decision-first-output.md` § Earning the decision).

**Then read the message you're about to send, from the top.** Is there anything left for the user to decide, and is it the last thing in the message? A product-reviewer gap that survived triage and that the Output never asks about was dropped, not resolved, and filled rows cannot show that: the Product row reads `✅` on a change with an open question. (2026-08-28: a decision block was written, the sequencing plan stayed in conversation, and the check never ran.)
