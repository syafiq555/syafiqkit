---
name: notes-summary
description: >
  Keep a private journal of non-code talks (boss or client feedback, career, vendor calls) under ~/.claude/notes/. Use whenever someone recounts a talk or decision that is theirs alone, even if they never say "journal". Phrases: "log this", "save this convo", "what did we decide about X". Not for feature work.
---

# Notes Summary

A personal session journal for the things that don't belong in code. Task docs (`tasks/**/current.md`) capture *feature work* for the team; auto-memory captures *facts*. This captures the third thing: **conversations, decisions, and dynamics that are yours alone** — what your boss actually meant, what you decided to do about it, what to watch next time. Living documentation, always reflecting current understanding — not a transcript dump.

⚠️ **Privacy: These logs stay out of every project repo, shared doc and auto-memory.** Journal content is personal/sensitive (boss feedback, career thinking, relationship dynamics), and a private talk written into a shared place cannot be unwritten. Never write a journal entry into `tasks/`, the repo, or shared docs — the whole point is that only the user reads them. The one git home allowed is the user's own private backup of `~/.claude`, where they keep one: an entry is committed there like their other settings, with a commit message that gives away nothing ("docs(notes): 29/12 entry"), after checking the remote is private. Never write real passwords or secrets into a journal either — it's private, not a vault.

⚠️ **Not for Claude behavior preferences.** A durable working-style or communication preference for Claude belongs in global `~/.claude/CLAUDE.md` (Working Style section), not here. A journal records what a *person* said/decided; CLAUDE.md records how *Claude* should act. Capture behavior-steering input via `update-claude-docs`, since a journal thread records what a person said, not how Claude should act.

## Why this shape

It borrows task-summary's discipline (header, Quick Start, dated entries, density rules) because that discipline works, pointed at `~/.claude/notes/` (private to the user) instead of `tasks/` (shared with the team).

The privacy that makes this work also makes it undiscoverable: nothing under `tasks/` or in a project tree can link here, so a session doing project work reaches the journal only if it thinks to look. `read-summary`'s Read Order is where that looking is supposed to happen — a thread recording *why* a decision was made is only worth writing if a later session reading around that decision can find it.

## Workflow at a glance

Do these in order:

1. **Resolve path** — find or name the thread (full path / slug / scan existing).
2. **Read the template** — canonical section structure from `references/templates.md`.
3. **Create or update** — new file uses template; existing file appends dated entry.
4. **Distil Standing Takeaways** — lift durable rules/expectations above the narrative.
5. **Validate** — header, Quick Start, index, entries, sections all current.

## Path naming convention

Paths live at `~/.claude/notes/<domain-slug>/<thread-slug>.md` where both segments are **descriptive and specific**:

- `<domain-slug>`: the broad area or person (`boss-hong-liang-ng` not just `boss`, `career`, `clients`).
- `<thread-slug>`: the specific thread (`feedback-and-expectations`, `salary-review-2026`; a generic `summary` fails as an address).
- **kebab-case, lowercase, stable** — dates live inside entries, not filenames. The path is the address; the file's header carries full context.

Examples: `boss-hong-liang-ng/feedback-and-expectations.md`, `career/salary-review-2026.md`, `strategy/listmy-competitor-response.md`

`~/.claude/notes/` is private and the canonical home. Its backup is the user's private `~/.claude` repo when they have one; otherwise it lives on this machine alone, so mention they can keep a copy somewhere private.

## Resolving paths

| Input | Action |
|-------|--------|
| Full path (`~/.claude/notes/.../<thread>.md`) | Use as-is |
| `domain-slug/thread-slug` | Expand to `~/.claude/notes/<domain-slug>/<thread-slug>.md` |
| Fuzzy description / empty | **Scan** (see below) |

### Scan (when no explicit path)

Find the thread by content: `Glob ~/.claude/notes/**/*.md` + `Grep` for vocabulary from the request (synonyms: "boss" → person's name). Rank candidates by header + title + index; pick the actual thread, not just a keyword match. No match → propose a new descriptive slug.

## Creating or updating a journal

Read `references/templates.md` for the canonical structure (Running-Log, the default for any thread that will recur, or Minimal for a genuine one-off). Required header fields (LLM-CONTEXT block): `Status`, `Domain`, `People`, `Last updated`, `Private` (always true). Optional: `Review` (date or condition for follow-up).

**Entries are immutable records, Standing Takeaways are the living summary.** Updating means appending a new dated entry under `## Entries` (newest at bottom), never overwriting a past one: a journal is chronological, and the entries are the record. Then bring the living blocks current: Standing Takeaways, Quick Start, Index, and the Open Threads checklist (tick off what's resolved, add what's new).

## Standing Takeaways

After capturing an entry, ask: **"What durable rule, expectation, or insight should future-me act on — without re-reading everything?"** Lift those into `## Standing Takeaways` (near the top, tight and rule-only, not narrative), so they're findable without re-reading the thread.

Example: an entry recounting a boss's feedback becomes the takeaway "Boss measures reaction latency, not hours—I should respond faster, not longer." When a new entry refines or contradicts an old takeaway, **edit it** in place. A durable rule lives once here, not restated in every entry; an entry can reference it ("reinforced the X rule") without re-explaining it.

## Decision-supersession

A *durable rule* (Standing Takeaway) can be edited as it evolves. A **decision made at a point in time** ("I'll do X", "I'll take the job") is not rewritten when it changes, because the pair ("what I thought then, why I changed") is the entire learning signal. Append a new entry that supersedes the old one and leave the original's reasoning intact. Applies only when an entry records a genuine decision (not routine chat):

- New entry: `### YYYY-MM-DD — Decided Y (supersedes 2026-06-18 decision to do X)`.
- Old entry: leave verbatim; optionally add `> Superseded by 2026-MM-DD.` for clarity.
- Capture **what you expect to happen** and, optionally, **what would change your mind**, so a future review has something concrete to check against.

## Review & Durability

Journals die when nothing resurfaces them, so the *read* side matters more than the write side. Keep it light: heavy process kills the review habit as surely as none. When an entry has a future check worth making, set `Review: <date or condition>` in the header (e.g. `Review: 2026-07-18` or `Review: when boss gives feedback`). On any `/read-notes` or update, surface reviews that have come due: "you flagged this for review on X — did the open item land as expected?" A Review nobody surfaces is a note to self nobody reads. A dormant thread is fine with `Status: Dormant` and no Review; only matters with a real check to make need one.

## Capturing entries with density

A journal bloats by transcript-dumping and by repeating the same insight across entries. Use a **capture filter**: keep a detail only if future-you would *act or feel differently* knowing it. Emotional context counts (it's personal), but "we talked for an hour" doesn't qualify; "she said she was wrong and praised my honesty" does.

Each `### YYYY-MM-DD — <title>` entry stands alone (context, what happened, what was decided, open items). Paraphrase what was *said that matters*, what was *decided*, what to *do next*; quote verbatim only when exact wording is the point. Entries have no hard size limit, but keep Standing Takeaways and Quick Start lean: *entries* accumulate, *summaries* stay sharp.

For full guidance on capture, meaning vs. narrative, and editing discipline: 📖 `../_shared/references/writing-style.md`.

## Validate before finishing

Re-read after writing:
1. Header: Status, Domain, People, Last updated, Private (always true)
2. Last updated = today
3. New entry dated, appended (not overwritten), and indexed
4. Quick Start reflects current state
5. Standing Takeaways updated if the entry introduced/changed a rule
6. Open Threads checklist current
