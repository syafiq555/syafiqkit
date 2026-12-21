# Task Summary Templates

## LLM-CONTEXT Block

Place at the very top of `current.md`:

```markdown
<!--LLM-CONTEXT
Status: 🔨 In Progress
Domain: [domain name]; not here: [a neighbour's topic] → [its folder]
Gotchas (critical; full list in ## Gotchas below):
  - [Most important gotcha in one line]
  - [Second most important]
Related: [Links to related task docs or "None"]
Last updated: [YYYY-MM-DD]
-->
```

> **Note**: Omit `Key files:` from LLM-CONTEXT when the doc has a `## Files` section in the body — it's redundant. Only add `Key files:` for short docs without a Files section.

### Field Guidelines

| Field | Content | Example |
|-------|---------|---------|
| `Status` | Emoji + ONE short sentence, ≤15 words. A state, not a narrative — "and then... which also..." belongs in Quick Start's "Where we are" instead. | `🚀 Local E2E verified, prod pending` |
| `Domain` | Project domain name, then `not here:` naming what a reader would wrongly expect here and the folder that owns it (the boundary a domain index row repeats) | `invoice; not here: refunds → ../refunds/` |
| `Gotchas` | Bullet list of critical non-obvious gotchas, pointer to full table | See example above |
| `Related` | Other task docs with connections | `tasks/training/jd14/current.md, tasks/shared/gotchas-registry.md` |
| `Last updated` | ISO date of last edit | `2026-02-25` |

### Related Field Syntax

```markdown
Related: tasks/training/participant/current.md, tasks/billing/invoice/current.md
Related: None (standalone feature)
Related: tasks/shared/patterns.md (for shared utilities)
```

## Status Values

| Emoji | Status | Meaning | When to Use |
|-------|--------|---------|-------------|
| 🔨 | In Progress | Currently being worked on | Default for new/resumed work |
| ✅ | Complete | Feature complete, no active work | When shipping/closing |
| 🚀 | Testing/Staging | Verified locally, prod pending | After local E2E passes |
| ⏸️ | Blocked | Waiting on external dependency | Document what's blocking |
| 📋 | Planning | Not yet started | Pre-implementation planning |

## Gotcha Table Format

Ground gotchas in concrete symptoms: a reader holding an error string or a failing test should find the matching row. Include the error message or symptom:

```markdown
## Gotchas

| Symptom | Cause | Fix |
|---------|-------|-----|
| `500 on POST /invoices` | Timezone mismatch in Carbon | `->setTimezone('UTC')` before save |
| `Undefined index: user_id` | Middleware order | Move `auth` before `tenant` |
| Tests pass locally, fail CI | PHP version drift | Sync `composer.lock` from prod |
```

An `ID | Symptom | Cause | Fix` variant (`G1`, `G2`, ...) is the same table with one column added — use it when rows need to cross-reference each other (`see G3`) because one gotcha caused another or repeated the same mistake at a different level. A doc with no cross-row relationships doesn't need the ID column.

### Concrete vs Abstract Gotchas

A gotcha earns a table row only when it grounds in something a reader can check: an error message, a test, a reachable state. An abstract row ("watch out for X") trains no judgment and won't match the problem when it shows up in a different form.

| Vague | Concrete |
|-------|----------|
| "Date handling can be tricky" | "`InvalidArgumentException: month overflow` → use `parse($m . '-01')` not `createFromFormat('Y-m', $m)`" |
| "Watch out for eager loading" | "`N+1 on /participants` → add `->with('enrollments')` to query" |

A row also fails by being *too detailed*: a cell packing a full incident report stops being scannable. Past ~3 sentences it wants its own subsection, or a Key Technical Decisions entry if it explains a choice rather than naming a trap.

## Minimal Template (Auto-Create)

Use when PRIMARY doc is missing (short session, single bug fix):

```markdown
<!--LLM-CONTEXT
Status: 🔨 In Progress
Domain: [domain]; not here: [a neighbour's topic] → [its folder]
Gotchas: [One critical gotcha if any — omit line if none]
Related: None
Last updated: [today]
-->

# [Domain]: [Feature]

## Quick Start (read this first in next session) {#quick-start}

**Next action**: [What to do immediately + exact command]
**Current state**: [One line — committed? pushed? what's in the DB?]
**Success looks like**: [Expected outcome in one sentence]
**Blocked**: [What's waiting, on whom, and what would unblock it, or "nothing blocked"]
**Gotchas**: [One to three constraints that trip a cold reader]

## Overview
[One sentence on what this feature does]

## Gotchas

### [Split axis — whatever actually separates this doc's gotchas]
| Issue | Rule |
|-------|------|
| [the gotcha] | [what to do about it] |

## Next Steps {#next-steps}

- [ ] [Pending work item]
```

Emit only sections that have content. A heading over an empty table is worse than its absence: it reads as "nothing here to know" rather than "nobody has hit this yet", and a reader trusts it.

The split axis is whatever genuinely separates this doc's gotchas: Backend/Frontend suits most application docs, an infra doc separates better on Hosting/Build-Pipeline, and a doc with one stack needs no split at all. Columns follow what the reader is holding: `| Issue | Rule |` when the fix is a rule to apply, `| Symptom | Cause | Fix |` when a reader arrives holding an error string.

Next Steps is grouped by kind of work, not by when items were found — fix an ungrouped or date-grouped list the moment you touch the doc, regardless of length. Canonical headings (use only the ones that have items, so every emitted group is filled):

```markdown
## Next Steps {#next-steps}

### Blocking <the next milestone>
- [ ] 🔴 [Item that stops the release/deploy/handoff]

### Broken or absent recovery paths
- [ ] 🟠 [A failure state the user cannot get out of unaided]

### Missing failure signals
- [ ] 🟠 [Something fails silently — no toast, badge, or aggregate view]

### Blocked on <external dependency>
- [ ] 🟠 [Not buildable here yet; name what must land first]

### Navigation & discoverability gaps
- [ ] 🟠 [The capability exists but the user can't find or reach it]

### Copy & polish
- [ ] 🟡 [Wording, a11y label, hover-vs-click, minor UX]

### Deferred / accepted
- [ ] 🟡 [Decided not-now, with the reason — never silently dropped]
```

Rename a heading to fit the domain (`Blocking the deploy`, `Blocking go-live`, `Blocked on the vendor API`) — the principle is fixed (group by kind of work), the wording isn't. Order groups most-urgent-first, and order items within a group by severity marker. A good test for any heading you invent: will it still be true in three sessions? "This session's findings" fails; "Missing failure signals" passes.

## Full Template

For significant features (use the subscription doc as the gold standard). Any section with a shape (branches, stages, data between systems, handoffs between roles) gets a Mermaid diagram beside its text, not only Architecture; SKILL.md § 3 says when.

**Emit only sections that have content** (same rule as Minimal). The headings below are the set to work from, not a checklist: `Architecture` and `Files` on a proposal that tracks no code, or `Bugs Fixed` before anything broke, are omitted rather than padded or borrowed from another doc. What separates omitting from losing is whether the subject had anything to say, and the gap-check on the next update re-asks that.

```markdown
<!--LLM-CONTEXT
Status: 🔨 In Progress
Domain: [domain]; not here: [a neighbour's topic] → [its folder]
Gotchas (critical; full list in ## Critical Gotchas below):
  - [Most critical gotcha]
  - [Second most critical]
Related: [Related docs or None]
Last updated: [today]
-->

# [Project]: [Feature] Summary

## Quick Start (read this first in next session) {#quick-start}

**Where we are**: [One sentence — current state of the feature]

**Immediate next actions (in order)**:
1. [First thing to do — include exact command if applicable]
2. [Second thing]

**Blocked**: [What's waiting, on whom, and what would unblock it, or "nothing blocked"]

**Key facts for cold start**:
- [Current code state: committed/uncommitted, pushed/local]
- [Exact command to run / file to edit]
- [What "success" looks like — concrete numbers or expected output]

**Gotchas that will trip you**:
- [Most critical non-obvious constraint]
- [Second most critical]

---

## Overview
[What this feature does, why it exists, current status in one paragraph]

---

## Architecture / Data Model

| Field | Value | Notes |
|-------|-------|-------|

---

## Files

**Backend**
- `app/Services/XService.php`: [what it does]
- `app/Models/X.php`: [what it does]

**Frontend**
- `src/pages/XPage.vue`: [what it does]
- `src/api/x.ts`: [what it does]

---

## Task Status

| # | Task | Status |
|---|------|--------|
| 1 | [task] | ✅ |

---

## Key Technical Decisions

[Brief explanation if the section is complex, e.g., "Decisions are recorded as ADRs (below) when they involved rejecting alternatives or resolving tradeoffs. Simple choices that had only one sane path use a quick table row."]

### D-[slug]: [Decision title] [committed | planned | debating] · [YYYY-MM-DD]

A well-formed decision record captures what problem prompted a choice, what was chosen, what alternatives were considered and rejected, what follows from the choice, and its current status. This structure isn't ornament: it is how decisions stay replicable and how tradeoffs survive being revisited.

**Problem**
[What was broken/suboptimal that prompted this?]

**Decision**
Chosen: [the option picked, one line]
- [reason 1]
- [reason 2]

**Rejected**
- Option B: [name]. Why not: [one line]
- Option C: [name]. Why not: [one line]

**Consequences**
[What follows — gotchas, tradeoffs, what it does NOT do]

**Status**: committed | planned | debating · **Reversible**: yes/no · [Supersedes D-[slug] if replacing a prior decision]

---

**Simple decisions** (no meaningful alternatives) use a quick table instead:

| Decision | Rationale |
|----------|-----------|
| [What] | [Why, ≤1 sentence] |

Upgrade to a full ADR block when you are unsure whether Rejected would come up empty; the block forces the alternatives. A decision with genuinely one sane option (the established pattern, a stdlib call) needs no Rejected.

Only the author of a decision being written now upgrades it. **Conforming a decision someone else recorded** into a block takes Problem, Rejected and reasons only from what the source states; a row with none stays a `Decision | Rationale` row. A restructure pass that fills them in invents plausible alternatives in the same register as real ones, so check by diffing added `**Rejected**` lines against the snapshot (17/11/2026: three invented "Option B, why not" entries were found only that way).

**ADR IDs use slug form**: `D-<kebab-slug>` (e.g. `D-gateway-fee-cap`), derived from the topic, so the ID says what it covers at citation. Existing `D-N` blocks stay as-is; both forms are valid.

Check the whole `decisions/` directory for a slug collision before writing a new one — namespace is per-domain, so a collision means two decisions independently named `D-refund-window` in sibling files. If the exact topic is taken, sharpen the slug with a distinguishing detail (`D-gateway-fee-cap-fpx` vs `D-gateway-fee-cap-ewallet`) rather than appending a counter.

**When a doc has several decisions** it becomes a decision log, one ADR per major choice. Move gotchas and bugs into each ADR's Consequences, which removes the cross-section duplication, and keep `## Key Technical Decisions` as the header. At several hundred lines with many decisions, read 📖 `decision-splits.md` before splitting.

---

## Critical Gotchas

Split axis and columns follow the same judgement as Gotchas above (symptom/cause/fix if a reader arrives holding an error; issue/rule if the fix is a principle to apply).

### [Split axis]
| Issue | Rule |
|-------|------|
| [the gotcha] | [what to do about it] |

---

## Bugs Fixed

| ID | Severity | Issue | Fix |
|----|----------|-------|-----|
| B1 | [Critical/High/…] | [what broke] | [what fixed it] |

---

## Last Session

[One line: what the last session left changed and the commit it ended on. Overwritten each session; dated history is git log, lasting facts go to their sections]

---

## Next Steps {#next-steps}

Grouped by KIND of work. Emit only groups that have items. (See Next Steps vocabulary in Minimal Template above.)

### Blocking [the next milestone]
- [ ] 🔴 [Pending work item]

### Missing failure signals
- [ ] 🟠 [Pending work item]

### Deferred / accepted
- [ ] 🟡 [Pending work item + the reason it's deferred]
```

## Decision Theme File (`decisions/<theme>.md`) {#theme-file}

A theme file is not a smaller `current.md`, so the Full Template above is the wrong shape for it. Its job is the record of why: the index answers "where are we and what's next", and the theme file answers "why is it built this way". Shape:

```markdown
<!--LLM-CONTEXT
Status: [one line]
Domain: [domain] ([theme]); not here: [a neighbour's topic] → [its folder]
Gotchas (critical): [1-3 lines]
Related: `../current.md` (index), [sibling theme files]
Last updated: [today] ([what changed])
-->

# [Feature]: [Theme]

[Optional: a few lines of context the ADRs share]

## Key Technical Decisions {#decisions}

### D-[slug]: [title] [status] · [date]
(MADR block: Problem / Decision / Rejected / Consequences / Status)

[Optional: theme-owned gotcha or bug rows routed here from the index, per `decision-splits.md`]
```

Template headings and fields carry no em dash (use a colon or hyphen), since a template that prescribes one puts it in every doc written from it. Existing `D-` headings with dashes stay as written: the `### D-<slug>` prefix is what tools key on.

The sections that belong only to the index (Quick Start, Task Status, Last Session and Next Steps) live in the index.

**A theme file that needs those sections, or its own Overview, Files, API and Bugs Fixed, has become a feature.** Conforming it to the Full Template in place would produce a second `current.md` hidden under `decisions/`, which no reader opens first, so propose graduating it to `tasks/<domain>/<feature>/current.md` instead, with its ADRs in that feature's own `decisions/`. Graduating changes paths other docs cite, so it is the user's call. Once agreed, follow `merge-rename.md`.

## Domain Index (`tasks/<domain>/CLAUDE.md`) {#domain-index}

One row per folder that holds a `current.md`, in this exact shape (`scripts/doc_contract.py` matches the backticked folder name in the first cell):

```markdown
| Folder | Read it when you are asking |
|---|---|
| `<folder>/` | <what it owns, in the reader's words> |

## Where the usual mix-ups belong {#mix-ups}

- **<Topic> against <topic>:** <the one case> is `<folder>/`; <the neighbouring case> is `<other-folder>/`.
```

Each row's wording and the folder's `Domain: ...; not here:` line describe the same boundary from two ends. A domain is a folder under `tasks/` whose child folders each hold a `current.md`; `tasks/` itself is not one.

**Building a missing index** (a domain of three or more folders with none): older docs lack the anchors and the `not here:` line, so `doc_contract.py` errors on each of them; those are legacy, owed only when a doc skill next writes that doc.
Say one line before starting ("No index for N folders in `tasks/<domain>/`; building it"), since a one-doc update can turn into a read of every folder.
1. **Draft per folder.** For each folder, one line on what it owns and the one thing a reader would wrongly look for there, with the folder that owns it. Read the docs yourself when they are few and short; give one `haiku` agent per folder its `current.md` when they are many or long.
2. **Cross-read before writing.** List every topic phrase that appears in two or more folders' drafts or docs (a shared noun such as "clawback" or "refund") with each folder that mentions it, and give each phrase exactly one owner, taken from the docs, not from this template's wording. A row and a mix-up line that name different owners for one phrase is the defect this step exists to catch: each draft saw one folder, and the mix-up column is what routes (05/12/2026: the first marketplace index sent Finance's refund queue to the wrong folder until a judge compared payouts with orders and claims).
3. **Write** the rows and mix-up lines from that list, with a mix-up line for every shared phrase so a reader who lands in the wrong folder is sent on, align the `not here:` of the docs this pass is already writing (the rest stay legacy until a skill next writes them), and run the checker on the domain. The output names the new index and gives the phrase list with each owner, so the user can correct a call without opening the file.

## One Fact, One Home

The same ID in LLM-CONTEXT Status, LLM-CONTEXT Gotchas, Quick Start's "Where we are", a Task Status row and a Bugs Fixed row restates one fact 5+ times with drifting wording; an edit that touches one copy and misses the rest creates silent disagreement.

Pick one section that owns a fact, cross-reference from the rest:
- A bug's full story lives in **Bugs Fixed** — other sections reference it by ID (`see Bugs B13`).
- Current overall state lives in **Quick Start "Where we are"** — LLM-CONTEXT `Status` is a one-line pointer to it.
- A decision's rationale lives in **Key Technical Decisions** — Quick Start notes that a decision was made and points there for why.

## Sentence Style (Bad vs Good)

Rows hold the rule + the single strongest reason. A Key Technical Decisions row stays at two sentences at most (a third means it wants its own `decisions/` entry); a Gotcha row may run to about three, and past that it gets its own subsection (above). Commit hashes live in git log; a doc names at most the one Last Session ends on, plus the deploy SHA a Bugs Fixed fix cell keeps. Cut metrics, verification narratives, and filler words ("basically", "essentially", "in order to", "please note that", "this means that", "it is important to", "as mentioned").

| Bad (bloated) | Good (condensed) |
|---------------|------------------|
| "Restructured serving (slim fetch `id`/`weight`, `serving.candidate_cap` 500) → `Cache::remember` per surface (TTL 15s, env `X_TTL`, 0 disables) → sampling in PHP → hydrate winners. Verified: chi-sq 3.12/1.24, Gini 0.236, k6 p95 718ms (was 1.6s), EXPLAIN no filesort (commit a1b2c3d)." | "Serving samples in PHP over a 15s-cached slim candidate pool — the old per-request `ORDER BY RAND()` forced a filesort and hydrated losers. Only the pool is cached; the lottery stays per-request. Verified by fairness probe + k6." |
| "Fixed gate (9e611d3 + da438a9; team: NO fixed package — CPC-only via `ADS_FLAT_ENABLED` default false) + UX round 2 committed (f1c2134) + harness (bc4d241)..." | "Flat mode is config-gated off (`ADS_FLAT_ENABLED`, default false) — team decided CPC-only. Commits are in git log." |
| "Please note that in order to use this feature, you basically need to ensure that the tenant has an active contract, as this means that the subscription check will pass." | "Requires an active tenant contract — the subscription check reads this directly." |

## Cross-Reference Examples

### Adding to Related Field

When doc A relates to doc B:

**In A's current.md:**
```markdown
Related: tasks/training/participant/current.md
```

**In B's current.md (bidirectional):**
```markdown
Related: tasks/billing/invoice/current.md
```

### Inline Cross-References

Within document body:

```markdown
See [participant enrollment](../participant/current.md) for enrollment flow details.

This uses the [shared timezone helper](../../shared/patterns.md#timezone-helper).
```
