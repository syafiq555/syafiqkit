# After the Agents Return

Read after every dispatched agent has reported, while reconciling findings and before the `AskUserQuestion` call. Step 2 reads the consumer checks at the end.

## Settling Disagreements

Where a reviewer and a simplifier prescribe opposite remedies, the side that executed code outranks the side that reasoned; if both executed, whose probe was isolated from the subject decides (`../../_shared/references/probe-isolation.md`). Slow re-runs that touch shared state (a test DB, a build dir) run one at a time, since a racing copy corrupts both and reads as a fresh code defect (`../../_shared/references/long-running-commands.md`).

## What the Agents Could Not See

| Blindness Pattern | What Agent Saw | What It Missed | How to Verify |
|---|---|---|---|
| **Cross-partition seam** | Backend written, or response field added | Whether the consumer reads it: a writer-only field, or an old reader silently dropping new keys | Trace each introduced value to its *consuming* site; two clean same-layer reports suggest a seam |
| **New case in shared type** | Enum extended, status or error code added | Existing readers' default branch silently swallowing it | Grep the *type's name* across readers; the shared property they route through (`canRetry`, `isVisible`) is usually the one fix point |
| **Contradictory reports** | Agent A from `git log`, Agent B from the current file | Different baselines, which inverts the conclusion (measured: a section called untouched had lost 192 rows in the working tree) | Check what each measured; `git diff HEAD --stat` settles which baseline matches the work under review |
| **Agent relayed instead of reviewing** | A report in the right shape, on time | Whether it dispatched a copy of itself: all three roles hold `Agent`, and a verification clause reaches the child only as paraphrase | A child whose task restates the parent's, not a retrieval slice, is a relay: re-dispatch (`../../_shared/references/agent-may-not-redelegate.md`) |
| **Finding attributed to the diff on no evidence** | A real defect on a line the session changed | Whether the change *caused* it; the sign is "I did not test whether X predates this" under a recommendation that proceeds as if it had | A control run of the pre-change version, checked to have exercised the thing (an instant exit looks clean). A fix for an undemonstrated cause adds machinery and changes no behaviour. For a failing test the control decides which side to fix; a pre-existing failure still gets fixed (Exit Gate) |
| **Simplifier raced the review** | Reviewer found a defect; simplifier may have fixed it | Whether the fix is right; it can fix a wrong diagnosis or add defects | Read the current file against the diagnosis; if real, reproduce cheaply (a request, one resolver read) before patching, then re-run the failing thing; a fix whose command never re-ran is unverified |
| **Product gap is correctness** | Product reviewer surfaced a missing journey | Whether a sibling call site outside the diff needs the same rule | Grep the feature for sibling call sites; a second place is a correctness bug, not a scope recommendation |
| **Two judgement calls, same evidence, opposite verdict** | Reviewer flags a near-duplicate as a violation; product-reviewer reads it as deliberate (an early-loading host) | Both are pure reasoning, so the tie-breakers above don't apply | Name the governing criterion (this repo's 3+-skill DRY threshold beats "deliberate duplication") and re-read the files; usually a canonical copy plus a local pointer |
| **Your own exclusion is the finding** | Product reviewer reports something you set aside | Whether "same class, separate pass" was a misread | Re-read the user's own words against each excluded instance; one reproducing the reported symptom was never out of scope |

## Verifying What Came After the Agents

The agents saw the code before any fix or follow-on build, so what came after still needs verifying.

- **Simplifier changes:** see that they landed (a linter may have auto-formatted on top) and that nothing load-bearing collapsed with the duplication. Re-run `php -l`/`tsc` after its completion notification, since mid-run diagnostics fire on every save; "declared but not used" is a half-done refactor. With a restricted mandate (comments only, docs only, named files), filter the diff to what was allowed and see an empty remainder.
- **"Already handled":** open the file and see the mechanism running where it matters, checking in both directions.
- **A widened predicate with passing tests:** ask what each existing test would still fail on, since a test where the answer is "nothing" has lost its discrimination; restore it.

Messaging a still-running agent reads as out of brief, and a well-built agent refuses it (2026-09-05).

## Reviewer Questions

- **What counts:** the product reviewer's list, and any code reviewer line saying "a decision to confirm" or "the user's call" (21/11/2026: a refund-timing decision under LOW notes missed the batch).
- **Screen-state questions** belong to the Design step's `uiux` call, so leave them out of the batch unless the answer changes who can do or see something or what a customer is promised.
- **Behaviour questions:** research them before they reach the user (`../../_shared/references/decision-first-output.md` § Earning the decision has the trigger, pass and skip cases). 17/11/2026: three unresearched order-screen questions came back as "/haiku research" and "did u check brs or how other platform handle this?".
- **Each premise:** open the code it rests on before it goes into an option (2026-10-23: an option about pushes on older Android was unchecked; that permission screen never appears there, so the question was asked again).
- **Later rounds:** a finding surfacing after the first batch is researched in the run that found it.
- **A genuine missing journey** is a reviewer question like the rest, so it goes in that one call ahead of Step 4 (build now, or defer to the task doc's Next Steps) and the task doc records the answer.

## Step 2 Consumer Checks

- **Stopping a seeder, fixture builder or setup routine:** its data may still be in use, so open what renders it, usually a page or job, first (2026-09-17: a test-mode seeder was stopped because its entry point navigated elsewhere; five sub-pages still fetched its rows).
- **Mirrored components** (Claude Design, a Storybook deploy, a released package) keep serving the old build with no error. Publishing reaches other people, so it is the user's call (unenforced: the plugin ships no hook for it; 2026-09-16: eleven mirrored files across four components were committed while the prior build was served).
