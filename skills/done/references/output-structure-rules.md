# Output Structure and Reporting Rules

## Key Principles

- **End with what the user has to decide**: report what was built first; the reader lands at the bottom of the terminal (the owner, 07/12/2026)
- **Group by feature, not by workflow step** — findings per feature/change, not per agent/skill
- **Partition the diff into coherent changes** — units the user thinks of as one thing (one feature, bugfix, refactor), not one file. Files coupled by logic are one change; features that share a file are two.

## Content Order

1. **Per-change summaries:** For each change, report what Simplify/Review/Product found. A cell reports the finding rather than an argument that the work was good; a gap asked about at the end is pointed at in a few words. A change with only ✅/➖ across every row still gets its own heading, so the reader knows it was checked.

2. **Add Test row for changes with one:** Concrete command or 1-2 steps the user hasn't seen executed yet. For API/data: a `curl` against the new route, a query for the new column. For UI/workflow: the literal navigation path a user follows to see it. Doc-only edits and pure renames leave the row out. If the test suite already ran, linking to it is enough.

3. **Session-level rows stay together:** Knowledge, Task docs, Derived docs, Plugin are shared writes, not per-change.

4. **Close with open questions:** A product gap that stayed a recommendation, or any call the user owns, after everything above. One to four go in one `AskUserQuestion` call, never a written list; five or more add a `## Decisions` block directly above that call. See `${CLAUDE_SKILL_DIR}/../_shared/references/decision-first-output.md` for shape, tests, and rationale. Nothing open means no block at all.

## What Not to Include

- Omit a row for changes with nothing on it, so every row shown carries a finding rather than "N/A"
- Omit roles that produced nothing on that change
- A session with exactly one change collapses to one `### [Change]` block plus `### Session` — the grouping follows the real changes, so a second one is not made up

## Template

```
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
| Task docs | [path → summary]; `doc_contract.py`: [0 errors, or legacy docs listed by path] |
| Derived docs | `DERIVED DOCS: …` [the script's last line, copied; one per repo] · terms: [old values and feature names searched] · `doc_contract.py`'s unbuilt list: [N compared] · fixed: [file:line → new value, or "none wrong"]; no terms when nothing moved; never omitted |
| Plugin | A: [signals → update-plugin, or "none" naming the invocations and corrections checked] · B: [plugin tree writes or none] · C: [reusable artifact or none] · [files + bump or issue URL]; never omitted |
| User args | [actions taken] (omit if none) |

## Decisions

1️⃣ [what's true now]
   [the question]

(five or more open questions only, then the AskUserQuestion call; up to four go through that call alone)
```

## Phone-readable Tables

- Every table keeps its `|------|--------|` line under the header. Without it, the phone app and Remote Control show raw pipes instead of a table.
- A cell holds plain text, since those views print a `<br>` literally. A row with several points gets one short line, and its points go as bullets under the table (28/11/2026: a Summary without the separator line and with `<br>` lists arrived as pipe-and-tag soup).

## Handoff Words

- Words the user still has to send (a handoff prompt, a message) are restated in full in Output rather than pointed at ("the message from my earlier reply"). The earlier copy has scrolled away and may be stale.

## Open Questions

- If the brief was to finish everything, ask before wrapping up, in the session where the user can answer them rather than in the task doc.
- A product-behaviour question held for a later round has its research started now (📖 `../../_shared/references/decision-first-output.md` § Earning the decision).

## Multi-repo Sessions

- Name the repo and branch per change (the reader's next act is committing), and where one repo's work is inert without the other.
