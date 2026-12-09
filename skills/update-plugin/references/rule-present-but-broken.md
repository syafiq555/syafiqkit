# Rule Present But Broken

Read from `SKILL.md` Step 1a when a rule was in the codebase and the session still broke it, and the CHANGELOG grep for the rule's mechanism did not settle which failure applied. Identify which of the five points below applied this time.

## The five points

**It was never reached.** The rule sits in a `references/` file, below the 5,000-token re-attach boundary, or in a skill never invoked on the path that failed. Fix the route: make the pointer imperative at the moment the act happens, or move the check into the step that performs it. A duplicate copy of an unreached rule creates two unread copies.

**It was reached and read as satisfied.** The work already done *feels* like compliance. Wording is already maximal, so strengthening it does nothing. What helps is a gate at the irreversible act rather than a statement of principle earlier.

**It was read at invocation, decision many turns later.** A skill body enters context once and is never re-read. For dispatch-then-verify shapes, the verdict rules are consulted from memory, not re-consulted from the file: nothing re-attaches the text after a background agent returns. The remedy is a different harness row (`SKILL.md` Step 3), not a different paragraph, so a hook fires on the verdict instead of a principle rule.

**It was contradicted by another skill.** Two files give opposite instructions and the session followed the other one. Find the frame each is right in and scope them; re-wording either leaves the conflict unresolved.

**The remedy was unfalsifiable.** The rule required a check inside a delegated agent's context, leaving the orchestrator with a claim rather than evidence. Move the check to whoever can still verify it after the agent returns.

## Score-loop pass skipped (27/11/2026, 02/12/2026)

The score-loop rule sits in `SKILL.md` Step 5, not in a reference. Missed: `/ship` rules pushed first (27/11/2026); a `/motion-clip` change built until the user asked for "score loop, design skills, research" (02/12/2026).
