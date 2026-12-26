<!--LLM-CONTEXT
Status: Reference
Domain: plugin-maintenance/agent-architecture/shared-checkout-ownership
Gotchas (critical, full list in each ADR's Consequences):
  - An mtime window cannot tell a concurrent session's edit from your own; ownership needs a diff read (D-mtime-cannot-see-concurrent-writers)
  - An empty peer listing does not mean there is no concurrent writer; the diff-content check stays mandatory (D-cross-session-messaging)
  - A doc another session is writing inverts the section-overwrite mandates (D53)
  - A guard belongs at the destructive step, re-derived there; sweep for siblings by the act, not the dispatcher (D-guard-the-act-not-the-dispatcher)
Related: ../current.md (feature index), concurrency-and-delegation.md (sibling theme file)
Last updated: 2026-12-03 (new file, split out of concurrency-and-delegation.md)
-->

# Agent Architecture: Shared-Checkout Ownership & Cross-Session Messaging

How a session decides which uncommitted files in a shared checkout are its own, which sections of a contested doc it may overwrite, and how it finds a peer session writing the same files.

---

## Contested Docs & Ownership Guards

### D-mtime-cannot-see-concurrent-writers — Ownership Needs a Diff Read, Not a Timestamp — committed — 2026-08-07

**Problem**
`/done` Gate B and `/quick-done`'s plugin gate both settled shared-checkout ownership by comparing file mtime against session start. That excludes work finished *before* the session and nothing else: a second session editing this checkout concurrently stamps its files inside the same window, so every foreign file passes. Three foreign skill edits landed within 60 seconds of this session's own and read as owned.

**Decision**
Chosen: mtime stays as the cheap first filter, with a diff read on anything the session doesn't remember editing, and an ask before treating an unrecognised file as owned. A foreign edit is recognisable on sight; nothing cheaper distinguishes it.

**Rejected**
- Comparing against a session-start snapshot of `git status`. Why not: correct, but it must be captured at session start, and a gate that fails when someone forgets step zero is worse than one that reads a diff on demand.

**Consequences**
- The failure was biased toward over-claiming — the gate hands `update-plugin` *more* files than it should, which then version-bumps and ships another session's in-flight work under the wrong changelog entry.
- Stated in both `done` and `quick-done` at the point each prescribes the test. Two copies, below `_shared/`'s 3-copy extraction threshold.

**Status**: committed · **Reversible**: yes

---

### D-guard-the-act-not-the-dispatcher — A Guard Belongs at the Destructive Step, and Its Sibling Sweep Keys on the Act — committed — 2026-08-18

**Context**: GitHub issue #24 reported `update-claude-docs` Step 4 mandating a `claude-md-pruner` spawn at a contested CLAUDE.md, which the same skill's line-12 preamble forbids. Third recurrence of D53's shape (issue #13 was the first), at two new sites.

**Decision**: Re-derive an ownership condition at the step that acts, rather than inheriting a finding computed earlier in the same skill; and when sweeping for other instances of the defect, key the search on the destructive operation rather than on how its actor is reached.

**Consequences**:
- The preamble check and the acting step sit far apart, so only the nearer one is read at the moment of acting. Step 4 now re-runs the diff-content check where it decides to spawn, mirroring the floor-measurement paragraph already beside it.
- **A dispatch-shaped sweep certifies coverage it cannot measure.** Grepping `subagent_type` found exactly one site and reported the fix complete; two siblings were invisible to it, and both were found by reviewers rather than by the search. `merge-task-docs` reached an `rm -rf` of a whole source folder gated only on a completeness sweep, with its one contested check twelve lines above asking a narrower question (whose `## Last Session` bullets these are) — strictly worse than the pruner's `Edit`, since uncommitted content has no reflog. `condense-claude-md` performs the same whole-file rewrite as its guarded sibling `condense-task-doc` and had no ownership language at all; it is reached by direct `Skill()` invocation, so no dispatch-site grep could ever have seen it.
- **A caller-side gate does not extend to what it hands off to.** The pruner passes its check, then may invoke `condense-claude-md`, which writes on its own authority — a peer starting to edit in that gap is invisible to both. The callee needs its own check because it has its own entry points.
- An agent's contested test cannot be "is the diff non-empty": its dispatcher usually edited the file moments earlier and left those writes uncommitted, so the expected case is a diff full of the caller's own work. Taken literally, a bare non-emptiness test makes the pruner refuse every legitimate dispatch. The caller now names the sections it wrote, and the agent judges attribution against that.
- Deferring a destructive step leaves an action owed, which needs a durable home (the doc's own `## Next Steps`) rather than the run's transcript — the session that resolves the contest is rarely the one that found it.
- A staleness probe for a generated agent needs its own command, not another alternate in an existing one: `grep -L` lists files matching *none* of its patterns, so widening the alternation makes the probe flag fewer files while reading like a tightening. Verified with a file on each side, per the repo's own `grep -Ll` rule.

**Status**: committed · **Reversible**: yes

---

### D53 — A Contested Doc Inverts the Section-Overwrite Mandates; the Rule Lives in `_shared/`, Keyed to a Run-Wide Condition — committed — v1.130.0

**Problem**
Reported upstream as [issue #13](https://github.com/syafiq555/syafiqkit/issues/13) by an outside user. `task-summary` §4 marks a full `## Quick Start` rewrite and a `## Last Session` overwrite MANDATORY on every update, while §1's ownership guard mandates additive-only edits once another writer owns the doc. Both fire together on a contested `current.md`, so the only moves are to obey the mandate and delete a peer's bullets, or skip it silently. The reporter improvised a third path — the real cost, since an unwritten rule is re-invented differently each session. `## Last Session` already carried "Parallel sessions: overwrite only your own content", but the clause trailed the mandate mid-row: a reader executing the instruction has already acted before reaching it.

**Decision**
Chosen: the contested branch is stated at every mandate site, and the rule itself extracted to `skills/_shared/references/contested-doc-sections.md` (Quick Start → additive only; Last Session → don't overwrite, route facts to typed sections). §1's guard was rewritten from "Before **scanning**" to "Before writing — scan or explicit path alike", and now names the contested state the §4 branches refer to.

**Rejected**
- Keep the rule in `task-summary` alone, per the single-owner half of the extract convention. Why not: correct on the information at hand, reversed by measurement — grepping the *mandate's* vocabulary (`Overwrite in place`, `Rewrite on every update`) rather than the rule's own wording found the identical unguarded mandate in `condense-task-doc` and `merge-task-docs`. Three owners crosses the 3+ threshold.
- Fold it into `_shared/references/diff-ownership.md`. Why not: that file answers *which files in a diff are mine* (consumed by `done`/`update-plugin` for agent partitioning); this answers *which sections I may overwrite*. Detection and remedy are different planes — diff-ownership keeps the former, the new file owns only the latter.

**Consequences**
- **The first fix shipped unreachable**, and this is the transferable half: all three branches keyed off a condition §1 only evaluated on the multi-domain-scan path, while the reporter's repro (and `write-summary`/`update-summary`) pass an explicit path. A branch is dead wherever no step computes its condition — the same defect as D52's unmeasured floor gate, one face over (threshold vs. reachability), 4th recurrence of the shape.
- Caught by the **product reviewer**, after the code reviewer correctly returned the three changed lines as mutually consistent. Reachability lives *between* sections; a file-scoped lens structurally cannot see it. Second consecutive session where that lens found the load-bearing defect (D52) — treat its verdict on a rule change as load-bearing, not advisory.
- An author cannot self-check this: the intent is in their head, so the branch reads as obviously reachable.

**Status**: committed · **Reversible**: yes

---

## Session State & Staleness Checks

### D-commit-staleness-same-session-carveout — `/commit`'s Staleness Gate Gains a Same-Session Carve-Out, Mirroring `/done`'s Own Scoped-Invoke Rule — committed — v1.139.10

**Problem**
Reported upstream as [issue #16](https://github.com/syafiq555/syafiqkit/issues/16). `/commit`'s task-doc staleness gate is absolutist by design (judgment here is a rationalization trap) — any prose hit forces a full `task-summary` run, with only one carve-out (a lexical/identifier-shaped match, D57). But a `/done → /commit/ship` chain routinely hits the gate *after* `/done` Step 4 already ran `task-summary` scoped earlier the same session — re-invoking the full skill for a one-line fix is redundant, and `/done` Step 4 already states the opposite principle for itself ("`task-summary` already ran this session → invoke it scoped, not bare"). The two skills disagreed about the same state.

**Decision**
Chosen: a second carve-out, same shape as D57's (mechanical condition, not judgment) — when `task-summary` already ran this session (scoped or bare), a real hit may be resolved by direct scoped edit instead of a fresh full invocation, provided the existing sweep-to-zero obligation still runs. Cross-references `/done` Step 4's principle explicitly rather than restating it.

**Rejected**
- Loosen the gate's absolutism generally for "recently-verified" docs. Why not: reintroduces the exact rationalization surface D57/D53 close — "recently" is a judgment call, and every stale claim looks locally true at commit time regardless of session history.

**Consequences**
- Two mechanical carve-outs now sit side by side in the same paragraph (identifier-shape, same-session-already-ran): both restructured into labeled sub-bullets during the same fix (unhobble-instructions pass) to keep the gate's absolutism legible against two exceptions instead of a run-on qualifier chain.

**Status**: committed · **Reversible**: yes

---

## Cross-Session Concurrency

### D-cross-session-messaging — Peer Discovery Belongs at the Entry Point, Not the Write Sites — committed — 2026-08-09

**Problem**
Claude Code 2.1.224+ shipped cross-session messaging (`ListAgents`/`SendMessage`), raised as a fix for the plugin's documented concurrency gaps. The real exposure it maps to: two sessions on one project, both reaching a doc-writing skill, where `task-summary`'s "Rewrite entirely" mandate destroys one session's work with no error and a success report from the loser. Existing detection (`diff-ownership.md`, `contested-doc-sections.md`) is retrospective and disk-bound, so a peer mid-edit or holding changes in memory doesn't exist yet.

**Decision**
Chosen: judge each problem by shape before reaching for the tool. Two of the four documented concurrency problems — version-bump races and `/done` Step 1's simplifier+reviewer pair — are *intra-session* subagent races with no session boundary to cross, so messaging is the wrong tool reached for by name similarity; their existing fixes (re-read-before-write, D32 disjoint partitioning) stand. For the two that are genuinely cross-session, the check goes in `read-summary`'s "Rediscover whenever scope changes" block, not at the write sites: `read-summary` opens ~9/10 sessions, re-triggers on scope change, and runs before both code and doc work, so one check covers a shared source file and a shared `current.md` alike. A write-site check fires after the session has already been editing for an hour. Limits live in `skills/_shared/references/cross-session-messaging.md`, written as a limits document; the write-side skills carry pointers only.

Found while surveying: `update-claude-docs` had no ownership handling at all, while its sibling `task-summary` carried a run-wide guard — and `/done` invokes them back-to-back (Steps 3→4), so concurrent sessions meet there first. Its new guard sits above the mode-selection table, since Rewrite and Condense restructure whole files and would never reach a guard placed inside Capture mode.

**Rejected**
- Treating the feature as a general fix and reworking the ownership gates around it. Why not: a plain-text, best-effort channel has no ack or lock semantics — a receiver that is busy, on `bypassPermissions` (held, 5-min expiry, then dropped), or set to `refuse` is indistinguishable from one with no objection, so silence can never be consent.
- Hosting the check at each write site (`task-summary`, `update-claude-docs`, `merge-task-docs`). Why not: too late to prevent anything, and it duplicates the rule into every skill that touches a file while still missing the same-source-file case.
- A new skill wrapping the tools. Why not: the legitimate use is one `ListAgents` call plus a courtesy message — judgement attached to existing gates, not a repeatable multi-step workflow.

**Consequences**
- **The tool and the command are not the same surface**, settled by running both in one session: `/list-agents` prints each local session's working directory, while the `ListAgents` tool returns name/kind/status/ref and no directory. A session driving this itself therefore sees less than the user does. The first draft asserted the cwd was simply absent, which was true of the tool and false of the command. It changes nothing structurally — the cwd appears only for local rows, whose names already identify them, and never for the Remote Control majority. Revisit if the tool gains cwd or delivery becomes guaranteed.
- **A large listing is history, not concurrency.** 81 rows, of which one was a live local session; the other 80 were resumable Remote Control sessions (other machines and the web), recognisable as past conversations by their first-message-derived names. Reading the total as a peer count is the wrong inference — filter to local interactive first.
- **An empty listing does not mean no concurrent writer**, which the implementation session demonstrated on itself: three files in this checkout changed mtime within the preceding minute while the only local interactive peer was idle in an unrelated project, so the writer was never addressable. The first draft of the reference said a listing with no local peer "means proceed normally" and was corrected before landing. Where the listing and `git status` disagree, `git status` observed a write and the listing observed nothing — the diff-content check stays mandatory, and the same run confirmed it separates cleanly (8 owned files carried the session's marker, 4 foreign ones carried none) where mtime could not, all four foreign files being stamped inside the session window.
- Fixed in passing: `merge-task-docs` L84 parked its contested clause *after* its mandate, the exact defect `contested-doc-sections.md` names.
- Out of scope by user decision: a version-file disagreement (`plugin.json` 1.140.5 vs `marketplace.json` 1.140.4) left in the working tree by a prior fan-out race, observed while planning. Reported, not fixed — no parity check added, so the same working-tree shape recurred at 1.173.0 and was again reconciled by taking the next number (D-guard-the-act-not-the-dispatcher). Worth noting what the recurrence taught: a disagreement seen in the working tree says nothing about what shipped, and reading one as shipped drift is a claim `git show <sha>:<path>` across the history disproves in one command.

**Status**: committed · **Reversible**: yes

### D-own-lines-commit — `/commit` Builds a Shared-File Commit From HEAD Plus Your Lines, Made by the Script — committed — 1.615.3

**Problem**: a pathspec commit takes a peer's lines in a shared file, and the hand-built private index was twice done with a throwaway script on 26/12/2026.

**Decision**: `skills/commit/scripts/commit-own.py` (the user picked "Add to /commit"). `--copy` writes HEAD's version of each shared file and records its blob, `--content` commits the edited copy, `--add` takes files wholly yours.

**Rejected**: a hand-trimmed patch (1.615.0): with a peer's edit on the neighbouring line it could delete or move a line and exit 0. A copy made by the agent with `git show`: a peer commit made after it was silently reverted.

**Consequences**: four review rounds found silent loss or publication paths that the tests of the time passed, and twenty small-model runs that only checked for the peer's line passed the first version. A change to this script is reviewed with throwaway-repo reproductions and tested on the whole committed content. The last round's fixes (1.615.3) have tests and no review.
