# Output Structure and Reporting Rules

## Key Principles

- **Lead with what the user has to decide** — report what was built underneath it
- **Group by feature, not by workflow step** — findings per feature/change, not per agent/skill
- **Partition the diff into coherent changes** — units the user thinks of as one thing (one feature, bugfix, refactor), not one file. Files coupled by logic are one change; features that share a file are two.

## Content Order

1. **Open with open questions** — A product gap that stayed a recommendation, or any call the user owns. One to four go in one `AskUserQuestion` call; five or more add a `## Decisions` block. See `${CLAUDE_SKILL_DIR}/../_shared/references/decision-first-output.md` for shape, tests, and rationale. Nothing open means no block at all.

2. **Per-change summaries** — For each change, report what Simplify/Review/Product found. Omit roles that produced nothing on that change. A cell reports the finding; it isn't where you argue the work was good, and a gap already asked about above gets pointed at rather than restated.

3. **Add Test row for changes with one** — Concrete command or 1-2 steps the user hasn't seen executed yet. For API/data: a `curl` against the new route, a query for the new column. For UI/workflow: the literal navigation path a user follows to see it. Skip for doc-only edits or pure renames. If the test suite already ran, linking to it is enough.

4. **Session-level rows stay together** — Knowledge, Task docs, Plugin are shared writes, not per-change.

## What Not to Include

- Omit a row for changes with nothing on it; never fill it with "N/A"
- Omit roles that produced nothing on that change
- A change with only ✅/➖ across every row (nothing found, nothing to test) still gets its own heading — the value is telling the reader "here's everything about X"
- A session with exactly one change collapses to one `### [Change]` block plus `### Session` — don't invent a second change to justify the grouping

## Template

```
## Decisions

1️⃣ [what's true now]
   [the question]

(five or more open questions only; up to four go through one AskUserQuestion call)

## /done Summary

### [Change 1 name]
| Step | Result |
|------|--------|
| Review | [issues + fixes, or ✅] |
| Simplify | [changes, or ✅] |
| Product | [✅ or → question] |
| Design | score [before → after, N/M merged] · check-render: [FAIL count before → after, or "not run: <reason>"] · uiux: [screens and widths graded] · words: [strings cut or restructured, consequences kept, or "no copy on screen"] · impeccable: [critique findings + fixes] · taste: [review-path findings, or "not run: <reason>"] · changed: [finding → fix, top items] · before/after shown: [yes, or why not]; omit the row only when nothing a person sees changed |
| Motion | [`emil-review-animations` verdict, findings + fixes, or "no motion in diff"]; never omitted, even when Design is not run |
| Cleanup | [removed, or omit] |
| Test | [command/steps, or omit] |

### Session
| Step | Result |
|------|--------|
| Knowledge | [N entries → files] |
| Task docs | [path → summary] |
| Plugin | A: [signals → update-plugin, or "none" naming the invocations and corrections checked] · B: [plugin tree writes or none] · C: [reusable artifact or none] · [files + bump or issue URL]; never omitted |
| User args | [actions taken] (omit if none) |
```

## Handoff Words

- Words the user still has to send (a handoff prompt, a message) are restated in full in Output, never pointed at ("the message from my earlier reply"). The earlier copy has scrolled away, and if what it points at was revised since, it's stale too.

## Open Questions

- If the brief was to finish everything, ask before wrapping up. Don't park questions in the task doc.
- A product-behaviour question held for a later round has its research started now (📖 `../../_shared/references/decision-first-output.md` § Earning the decision).

## Multi-repo Sessions

- Name the repo and branch per change (the reader's next act is committing), and where one repo's work is inert without the other.

## Phone-readable Tables

- Every table keeps its `|------|--------|` line under the header. Without it, the phone app and Remote Control show raw pipes instead of a table.
- A cell holds plain text with no `<br>`, which those views print literally. A row with several points gets one short line in its cell, and the points go as bullets under that table (28/11/2026: a Summary with no separator line and `<br>` lists arrived on the phone as pipe-and-tag soup).
