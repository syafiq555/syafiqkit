<!--LLM-CONTEXT
Status: Reference
Domain: plugin-maintenance/doc-condensation/structural-mechanics
Gotchas (critical — full list in each ADR's Consequences):
  - `condense-claude-md` verification diff needs a false-positive filter; completion needs a byte threshold alongside the line threshold (D22)
  - Skill-file density is a distinct bloat class from CLAUDE.md/task-doc bloat (D23)
  - Companion-file split applies to ANY oversized cross-cutting section, not just global CLAUDE.md (D26)
  - Pre-existing plan/spec docs are NOT decisions/<theme>.md candidates (D27)
  - `<thinking>` recommendation retired — reasoning scaffolds belong to the output-style layer (D33)
  - Skill-file bloat is ARRIVAL-RATE, not density — re-condensing regresses; extract + gate instead (D50)
Related: ../current.md (feature index), verification-rigor.md (sibling theme file — verifier and pointer decisions, split out 2026-08-11), unhobble-rule-writing.md (sibling theme file — write-path and unhobbling-rule decisions, split out 2026-10-10), ../../agent-architecture/current.md, ../../madr-structure/current.md
Last updated: 2026-10-10 — refreshed (restructure, condense, unhobble; Related now names unhobble-rule-writing.md); 2026-08-24 — split out 2026-08-11 from structural-splits.md; keeps the structural-mechanics half (byte thresholds, companion files, plan-doc typing, arrival-rate density)
-->

# Doc Condensation — Byte Thresholds, Skill Density & Structural Splits

Decisions about WHEN a doc/CLAUDE.md/skill needs a structural split (byte thresholds, companion files, plan-doc typing) rather than denser prose.

---

## Key Technical Decisions {#decisions}

### D22 — `condense-claude-md`'s Verification Diff Needed a Second-Pass Filter, and Completion Needed a Byte Threshold Alongside the Line Threshold — committed — 2026-07-12

**Problem**
Two gaps in a `CLAUDE.md` condensation. (1) `diff`/`comm` flagged ~30 dropped lines; all were false positives (rewordings). (2) The line target was hit (257→221) while bytes stayed high (20.4KB): line count misses table density.

**Decision**
Verification now warns `diff` output is candidate-list, not verdict — each flag needs `grep -c` confirmation. Added Process step 6: byte check (40KB ceiling for root CLAUDE.md); offer seam-test split via `AskUserQuestion`.

**Consequences**
- `condense-claude-md/SKILL.md`: verification gained false-positive-filter; Process gained step 6.
- Line and byte density are orthogonal axes; check the one that hides bloat.

**Status**: committed · **Reversible**: yes

---

### D23 — Skill-File Density Is a Distinct Bloat Class From CLAUDE.md/Task-Doc Bloat, and `update-plugin` Now Owns Its Checklist — committed — 2026-07-12

**Problem**
Skills flagged as bloated despite being under line budget. Bytes/line was the real signal: `condense-claude-md` and `condense-task-doc` (147 and 140 B/L) stacked warning callouts and embedded anecdotes.

**Decision**
Two-round hand-edit: collapsed warnings (7 skills), stripped anecdotes; extracted cold paths (`update-claude-docs` CREATE/REWRITE/CONDENSE → `references/other-modes.md`; `task-summary` merge/rename → `references/merge-rename.md`). Captured pattern in `update-plugin/SKILL.md` Step 3a checklist.

**Consequences**
- 9 skill files edited; 2 new `references/*.md` files. `update-plugin/SKILL.md` gained density-pass capability.

**Status**: committed · **Reversible**: yes

---

### D26 — Companion-File Split Widened From Global-Only to Any Oversized Cross-Cutting Section — committed — 2026-07-15

**Problem**
Cross-cutting oversized gotchas block (42KB, ~130 rows) failed seam-test. Wording compression got it to 28KB; no documented lever for "cross-cutting but not global" existed, so condensation stopped. User pushed back twice before trying companion split — it cut to 18KB (56%).

**Decision**
Widen Restructuring #7 to any file with oversized cross-cutting section. Failed seam-test is now the split's *trigger*, not dead-end. All three (condense, update-docs, read-summary) now require per-category symptom index for multi-category blocks.

**Consequences**
- `condense-claude-md/SKILL.md` Restructuring #7 rewritten.

**Status**: committed · **Reversible**: yes

---

### D27 — Pre-Existing Plan/Spec Docs Are a Distinct Type From `decisions/<theme>.md`, and Split-Doc Guidance Needed a Parent-Directory Audit Step — committed — 2026-07-15

**Problem**
5 pre-existing plan files in a task folder. Should they move to `decisions/`? No — `decisions/<theme>.md` is for ADRs split from budget-overrun `current.md`, not pre-build plans. Real-world convention (adr-tools, MADR, Diátaxis) keeps plans and decisions separate. Actual gap: `current.md` routing table omitted the 5 siblings.

**Decision**
(1) Leave plan/spec docs as siblings, never in `decisions/`. (2) When retiring, absorb content into NEW themed `decisions/<theme>.md` grouped by reader question, not source. (3) Audit: `templates.md` + `merge-task-docs` Step 3 need explicit "also `ls` the DESTINATION folder" — existing rule scanned only folders being deleted.

**Consequences**
- The routing table should list every file in the parent folder, including siblings correctly outside `decisions/`, because a reader finds a sibling only through the table. Routing completeness and placement are separate concerns.

**Status**: committed · **Reversible**: yes

---

### D33 — Retire the `<thinking>` Recommendation: Reasoning Scaffolds Belong to the Style Layer, Not Skill Files — committed — 2026-07-16

**Problem**
D2 kept Chain-of-Thought (`<thinking>`) as a recommended technique for "commands with multi-branch inference", with a Next Steps item monitoring whether it reduced inference errors. A `grep -rn` across every skill and command found **zero** adopters. Separately, the user asked where `<thinking>` blocks in their sessions came from: not the plugin at all, but their active output style (`~/.claude/output-styles/deliberate-explanatory.md` §1), which mandates them unconditionally.

**Decision**
Chosen: retire the CoT row from CLAUDE.md's prompting-techniques table and close the monitoring item, recording zero-uptake-over-many-sessions as the verdict. The two layers are now explicit: reasoning scaffolds are the **harness/output-style** layer's job (global, user-switchable), and a skill file hardcoding one fights whatever style is active. D2's Constitutional/Validation halves stand unchanged.

**Rejected**
- Leaving the row as a dormant option "in case someone wants it". Why not: an unused recommendation still costs every skill author a decision, and a plugin must be self-contained — it cannot know which output style a *different* user runs, so prescribing a scaffold at the skill layer is unsound in principle, not just unused in practice.
- Reading zero adopters as "not tried hard enough" and adding a CoT block to a skill to test it. Why not: inverts the evidence. An 18-skill sample over many sessions choosing not to reach for a documented tool *is* the signal.

**Consequences**
- Establishes a layer boundary: skills own *procedure*, the output style owns *how reasoning is surfaced*. A future "should this skill think out loud?" question is answered at the style layer.
- Absence of uptake is admissible evidence for retiring a recommendation — a monitoring item that never fires has reported its result.

**Status**: committed · **Reversible**: yes

---

### D45 — A Heterogeneous Companion Split Needs One File Per Topic Cluster, Not One Grab-Bag File — committed — 2026-07-24

**Problem**
285-line `backend/CLAUDE.md` (155-row gotchas) spanned 6 unrelated topics (Tenancy, OAuth, SMS, Trust, PDF, blog-sync). First pass: trimmed to 47KB. Second pass: dumped into one `CLAUDE-backend-gotchas.md` — same dense-wall, new address. User: "not all need to be in a single file."

**Decision**
Cluster moved rows by topic FIRST, then write one companion per cluster (or route to existing domain CLAUDE.md). Process #5: re-run atomic-file's multi-topic check after byte-trimming — byte drop doesn't prove a still-single table stopped reading as one block.

**Consequences**
- 64 of 141 rows moved to 4 topic companions + 2 routed to existing domain files. `backend/CLAUDE.md` → 32.8KB (−42%), each companion under 6KB.

**Status**: committed · **Reversible**: yes

---

### D50 — Skill-File Bloat Is an ARRIVAL-RATE Problem, Not a Density Problem: Extraction + a Replace-or-Route Gate Replace Repeat Condensing — committed — 2026-07-26

**Problem**
D23's condense (207→147 B/L) regressed: same files back at 207/179 B/L by 2026-07-26 after 6 versions shipped in ~6 hours. Each version appended a hard-won rule. D23's rejected option ("no hot/cold split") was judged at half the current size.

**Decision**
(1) Extract to `references/` (cold paths to `condense-claude-md/references/structural-splits.md`, `read-summary/references/doc-authority.md`); skills keep highest-cost fact inline above pointer. (2) Arrival-rate gate: ~90 B/L skills gain rules only by replace/route/declare. (3) Retirement as named lever (D33 precedent: absence of uptake is evidence).

**Consequences**
- `condense-claude-md` 22.3KB→14.1KB (−37%); `read-summary` 22.4KB→17.7KB (−21%); `condense-task-doc` 21.1KB→19.6KB (−7%).
- Gate was unenforced until Step 4 validation added the check.
- Enumerated-set extraction dropped a lever from a numbered list (task-doc was second of three); caught only by re-reading the file's own count claim.
- Shared-mechanism grep found 4 skills still prescribing `rg` (abandoned 2026-07-13).

**Status**: committed · **Reversible**: yes

---

### D62 — A Stale Pointer Passes the Same Staleness Grep a Missing Rule Fails, So Two New `_shared/references/` Files Close the Gap Instead of a Rewording — committed — 2026-07-30

**Problem**
A pointer grep for `scp` returned only the pointer line itself, read as "not covered here", so the companion was never opened. Three files also carried overlapping "empty `git diff` is inconclusive" text with the same gap (gitignored targets).

**Decision**
(1) New `pointer-discipline.md` (2.5KB) consolidating pointer rules: match-inside-pointer-line isn't a match; `Covers:` summary goes stale when companion changes; bare pointer needs 1-2 inlined facts; resolve by content, not folder name. (2) New `verifying-a-write-landed.md` (2.0KB) tabling empty-diff causes (staged target, CWD-relative pathspec, gitignored) with settling commands — replaces copies in `done`, `two-tier-condense`, `update-claude-docs`. (3) New `long-running-commands.md` extracted from `done` Step-1 re-run rule.

**Consequences**
- `update-claude-docs`: net B/L 94.1 → 94.3 (+142B: a route was added, not a bare addition).
- `done`/`two-tier-condense`: inline prose replaced with pointers (net bytes fell).
- `D-N` inside split-doc `decisions/*.md` is unique per DOMAIN only, not per file.

**Status**: committed · **Reversible**: yes

---

### D46 — The Third Structural Lever (Manual Companion File) Needed a Budget Gate Before Firing — committed — 2026-07-25

**Problem**
`update-claude-docs`'s companion lever had no size gate, so a bare "split by category" request reached it even when the file sat well under the 200/350-line budget. A 216-line `backend/CLAUDE.md` (79-row gotchas table, uniformly high-frequency content) was split into 4 new `.claude-companions/shared/*.md` files with no oversized-file problem to justify them. The user corrected: "no need to put in a companion file for the ones that's always needed... just in the same file but differentiated by category."

**Decision**
Chosen: `references/structure.md` §6 now gates all three structural levers (subdir push-down, task-doc pointer, manual companion) behind an explicit budget check before any is reached for. Under budget → in-place `### ` subsection headers, every row stays inline, no new file. The companion lever specifically is reserved for a block that's both over budget AND genuinely low-frequency — "split by category" names a shape, not a location.

**Rejected**
- Treating "split by category" as sufficient license to create new files regardless of budget. Why not: conflates a request about *organization* (subsection headers within one file) with a request about *size* (extraction to companions) — the two only coincide when the file is actually over budget.

**Consequences**
- A file under budget asked to "split by category" now gets `### ` subsections in place — zero new files, same navigability gain the user actually wanted.

**Status**: committed · **Reversible**: yes

---

### D54 — The Arrival-Rate Gate Needs a Trigger That Fires With NO Defect; `references/*.md` Is Out of the B/L Gate's Scope — committed — 2026-07-27

**Problem**
D50's gate lived in `update-plugin` Step 3a, which runs only when `/done` Step 5 fires, and Step 5 asked a *defect* question ("does a real skill signal exist?"). Rules mostly arrive as hand-edits during otherwise-clean sessions, so the dominant path reached no checkpoint. Over 7 days `skills/**/*.md` took **+418 net lines** (677 added / 259 removed) across 22 commits. `references/*.md` had no size policy, and Step 3a's ~90 B/L line named SKILL.md only.

**Decision**
Chosen, two parts. (1) **Step 5 gains a second, independent Gate B** — "did this session WRITE to a skill/command/agent file?" — with the detecting `git status` command and the B/L loop placed *at the deciding step*, per D51's rule that a gate whose inputs nothing computes resolves to its permissive default. Gate B fires on clean sessions by design; `update-plugin` Step 1 gained a matching arrival-rate-only branch that skips the defect scan and routes straight to Step 3a. (2) **`references/*.md` is OUT of the B/L gate's scope, decided rather than deferred** — the ratio measures a hot path read every invocation, while a reference is a cold-path lookup whose correct shape is a dense table with long rows; applying it would push good tables toward prose. A reference owes single-topic (D45), a symptom-naming `📖` pointer, and **~6KB for prose**; a **catalog is exempt** and grows with what it catalogs (`templates.md` 23KB, `structure.md` 15KB are correct). The test is how the file is READ.

**Rejected**
- Adopting the "remove 80%+ of the rules" advice from Anthropic's context-engineering article wholesale. Why not: that is a *density* prescription, and D23→D50 measured a regression from exactly it. The article describes a rarely-edited system prompt; this plugin is an incident-driven accumulator at 22 skill-fixing commits a week. Act on the rate, not the stock. Its progressive-disclosure and emphasis advice was adopted; its automatic-memory advice conflicts with a standing user decision.
- Giving Gate B a significance floor so trivial edits don't trigger it. Why not: the gate already scales with the *file's* density, not the edit's size — a typo fix in a lean skill resolves in one `wc -lc` ("all under budget" is the complete output). A second threshold would be a new unmeasured condition, the defect D51 named.
- Extending the ~90 B/L ratio to `references/` siblings. Why not: it would flag `templates.md` and `structure.md`, two files that are correct at their size, and a gate that fires on healthy files trains the reader to ignore it.

**Consequences**
- Warning-marker callouts cut 291 → 233 corpus-wide (global `~/.claude/CLAUDE.md` 53 → 12). **A marker downgrade is presentation, not condensation** — it changes no rule text, so it escapes D50's treadmill by construction. Verify it by diffing sorted word SETS, never `wc -w`: a stripped marker counts as a word, so a formatting-only edit reports a deficit that reads exactly like deleted rules.
- Extraction stopped at 3 of 6 candidates. `read-summary`'s ratio ROSE post-extraction (199.8 → 206.8) — D50's documented floor signature, since extraction removes whole lines so bytes and lines fall together. A queued projection was stale: it assumed 4.9KB would move and 621 bytes did, since the marker pass had already shortened those lines. **A projection made before an unrelated pass touched the same lines is not a target.**
- Two unreachability defects, both invisible to a file-scoped read: docs-only and infra-only modes excluded Step 5 entirely, and `done` promised accounting that `update-plugin`'s defect-shaped Step 1 could not receive. **Verifying a caller's reachability says nothing about whether the callee accepts the call.**
- `condense-claude-md/references/structural-splits.md` (6,515 bytes then) was the first edge case of the new prose ceiling; it was not split (a 53-line file split gets harder to use), and was later closed by declaring a budget (see `../current.md`).

**Status**: committed · **Reversible**: yes


---

### D-pointer-needs-a-trigger — A `📖` Pointer Only Fires If Something Summons It; Closed-Sounding Citations Are Unreachable — committed — 2026-08-12

**Problem**
D54 settled what a reference owes in shape (single-topic, symptom-naming pointer, ~6KB prose ceiling) but not whether its citing line gets opened. Sorting all 15 `_shared/references/*.md` by what makes a reader open them split three ways: **job-required** (the pointer names work the reader is mid-way through — `two-tier-condense`, `declared-budget`, `verifying-a-write-landed`, `probe-isolation`), **symptom-triggered** (indexed by a failure the reader is facing — `diff-ownership` at 10 citers, `contested-doc-sections`, `cross-session-messaging`, `long-running-commands`), and **unreachable** (nothing triggers the open — `strip-tool-output-tags`, `one-turn-chain`, `writing-style`, `agent-prompt-verb-ban` at `update-claude-docs:219`, and `consumer-portability` at `update-plugin:83`). The unreachable ones are cited by lines that read as *finished instructions*, so the reader feels complete and has no question left to send them looking.

**Decision**
A pointer earns its cold-path placement only under clear delegation (the citing line names a job whose completion requires the file) or a nameable symptom. Failing both, the content is inline-or-cut, not pointer-able. Test when authoring: does the citing line leave a question the reader can feel? `strip-tool-output-tags` is the canonical failure — "strip tool-output wrapper artifacts before writing" is a closed imperative across 5 citers, and a leaked `</content>` tag produces no symptom at write time (it surfaces when someone reads the file later). Its one reachable citer, `update-claude-docs/references/other-modes.md:31`, names a "leaked-tag check" and so has a real trigger.

**Rejected**
- ~~Fixing the unreachable cases by rewording their pointers.~~ **Narrowed on execution (same day).** The original objection — a better-worded closed imperative is still closed — holds for rewording that leaves the line terminating, but it was written as though no rewording could open a citation, and that's false. Six citations were reworded open by naming an artifact the reader doesn't yet hold ("generalise it to the layer the mechanism actually lives at" raises *which layer?*; the pointer answers it). Inline-or-cut is the lever only where the whole reference is small enough that the pointer costs more than the content — `strip-tool-output-tags` at 8 lines, retired. Everywhere else the remedy is the reword, per the first Consequence below.
- Treating "is the rule restated inline" as the audit bar. Why not: that measures structure, not behaviour. A well-placed restatement still fails if nothing prompts the reader to act on it, and the same bar passes a pointer nobody opens. Three delegated agents run against that bar returned confident inverted findings (one declared the shadowing meta-rule "almost entirely violated" when all four accused skills state it inline; another declared `editing-skills-checklist.md` unreachable having grepped only `skills/`, missing `CLAUDE.md:155` and four agent bootstrap tables).

**Consequences**
- The remedy is per-CITATION, not per-file: one reference can carry a reachable pointer and an unreachable one. `consumer-portability` is job-required at `update-plugin:29` ("read before writing any step that names a plugin path or shell command a consumer would run" — a condition recognisable from outside) and unreachable at `:83` ("check whether it's the tool this session happened to have", which asks the agent to catch its own blind spot). Reword the one citation, don't relocate the file. `agent-prompt-verb-ban` splits the same way — two citers state the rule's shape, `update-claude-docs:219` names the ban without naming a verb.
- The reachability difference is grammatical rather than about emphasis or placement: a citation that TERMINATES ("strip wrapper artifacts before writing") closes the reader's question, while one naming a check not yet performed ("Also run the leaked-tag check from…", `other-modes.md:31`) leaves it open. Same reference, opposite reachability.
- The global `~/.claude/CLAUDE.md` maintenance section carried the unqualified advice "Put detail behind a `📖` pointer rather than inline," which is what produces this bucket; sharpened there this session (`{#pointer-needs-a-trigger}`).
- A delegated audit cannot answer "would a reader open this" — agents self-report reachability unreliably. This sort was done inline.

**Status**: committed · **Reversible**: yes

---

### D69 — A Split Index's `## Next Steps` Is Never Routable, And Doesn't Count Toward The Line Budget — committed — 2026-08-12

**Problem**
GitHub #21 (reported by a consumer, not by any internal gate): `condense-task-doc:65` told a session to route each row of an oversized split index down to its theme file, while `task-summary:121` required every open actionable to stay in the index. When `## Next Steps` was itself the overage (13.5KB of a 370-line index), no compliant move existed. Their pass ended at 337 lines and read as a failure on a doc that was already correct. The cause was one phrase, "leave a routing table plus still-open items in the index," which did not say whether those items were the routed rows or a remainder. Both readings are coherent, which is why it survived authoring and every subsequent read.

**Decision**
Open actionables stay in the index at any size, and `## Next Steps` is excluded from the 300-line count before the result is judged. An index over budget on live backlog alone is a complete pass, reported as such with the backlog's size noted. The other operational tables route down as before.

**Rejected**
- Making actionables routable instead (the reporter's alternative). Why not: three files already voted the other way (`task-summary:121`, `merge-task-docs:126`'s absence gate, `duplication-and-integrity.md:25`'s canonical-home rule), so it was the more expensive edit *and* it scatters the one list a reader checks to answer "what's outstanding?".
- Naming the exception without the budget carve-out. Why not: it documents the unreachable target rather than removing it, so the pass keeps reporting a miss it can't act on — the half that made this read as a failed condense rather than a rule conflict.

**Consequences**
- Seven sites, five files: `condense-task-doc` step 2 (both branches) + step 9 + `references/section-rules.md`'s `## Next Steps` row, `task-summary:121`, `task-summary/references/templates.md:144`, `merge-task-docs:86`. `merge-task-docs` had disagreed with *itself* — its step 8 label ("Next Steps (cross-cutting — see each decisions file for theme-specific items)") presumed exactly what its own line 126 gate forbade. That label is retired; docs still carrying it aren't broken, but the parenthetical points at items that shouldn't be there.
- **A keyword sweep cannot find this class of drift, and neither reviewer's lens found all of it.** Grepping the ambiguous phrase caught four sites. `code-reviewer` (text agreement) found a fifth, a sibling branch expressing the same wrong idea in other words. `product-reviewer` (walking the skill as an executing session) found two more: `section-rules.md`'s per-section row, which a session opens *while editing that section*, and step 9, where the verdict is rendered. Correct instructions in step 2 don't fire for a session re-deriving its result at step 9. The two reviewers are not redundant: one asks whether the files agree, the other whether the rule reaches the moment it applies.
- The rule depended on two measurements the skill only gestured at (`awk '/^## /{...}'`, a literal ellipsis predating this change). Both are now real commands, tested against a live doc — per-section counts, and a total that excludes `## Next Steps`. A judgement instruction resting on an unrunnable command is a rule with no way to be applied.
- The reporter's own diagnosis stopped at two files because that's what their reproducer exercised. A consumer bug report scopes to the path they walked; check the neighbours before accepting the boundary.

**Status**: committed · **Reversible**: yes

---

### D-selection-stays-inline — Relocating For The Token Ceiling Keeps The Criteria That Decide Whether To Open The File — committed — 2026-08-24

**Problem**
`done/SKILL.md` reached 4,948 of the 5,000-token re-attach ceiling, putting its own exit gate at the cut line — a session long enough to compact is exactly the one that then loses the step telling it to verify its rows. Relieving that means moving content to `references/`. `done` carries four mode blocks of which one applies per session, so the two rare ones (infra-only, ops-only) looked like free bytes.

**Decision**
Move the rare branches' *step cascades*; keep every mode's *selection criteria* inline. A reader must be able to tell which mode applies without opening anything, because the pointer can only be summoned by someone who has already matched their session to a mode. Relocating the criteria makes the pointer unreachable, as D-pointer-needs-a-trigger describes, and does it to the reader who most needs it.

Two rules from the moved blocks were deliberately duplicated into both files rather than moved cleanly: the feature-flag exception (a config change that flips a flag on is NOT infra-only) and the ops-only read-back. Both fail silently — a skipped product review on a newly-exposed capability, or an action's return value accepted as evidence of state — so the cost of a reader never opening the reference is higher than the cost of stating them twice.

**Rejected**
- Moving docs-only mode too, which is longer than either rare mode. Why not: it fires often. Relocation buys nothing when the common path pays the round-trip on most sessions, and the ceiling problem is about what survives a compaction, not about the file being long in the abstract.
- Trimming prose across the whole file to claw back the same bytes. Why not: measured elsewhere in this doc set — squeezing wording while arrival of new rules continues unchanged regrows the file, and it costs reasoning the rules need. Relocation moves a whole branch out; tightening moves nothing out.

**Consequences**
4,948 → 4,493 tokens net of a rule added the same session, so the gate moved meaningfully clear of the cut. The general form: when a skill nears the ceiling, look for a branch only some sessions take, and split it at the seam between *deciding you are in this case* (inline) and *what to do about it* (relocatable). A mode selector, a platform fork and an error-recovery path all have that seam; a linear procedure does not, which is why the fix is not available to every oversized file.

Position is the other half and is cheaper than relocation: the cut lands at a fixed offset, so a guard or verify step sitting late is at risk regardless of total size. Check the boundary (`head -c 20000 <file> | tail -c 1200`) before assuming the file must shrink.

**Status**: committed · **Reversible**: yes

### D-size-wins-over-story-location — On An Over-Budget Doc, Incident Stories Move With A Destination; The Split Is Judged Before Pass 1 — committed — 2026-11-14

**Problem**
A `refresh-instructions` run on a 46 KB CLAUDE.md companion ended at 41 KB. Three things in the refresh prompts worked against the condense skill they dispatched: "whether extraction may go to a companion, or forbid it in every prompt" led the session to ban extraction; a protected-instance list locked about 20 dated incident stories in place; and the count gate counted only the target file. Condense stopped at a floor it reported truthfully. The user asked "How come after refresh also 40kb" and then "I thought refresh shouldn't alter or contradict the 3 skill instructions?". The split and the story trim were then done by hand-written prompts outside `condense-claude-md`.

**Decision**
Size wins (the user's call, 14/11/2026). On a file over budget, an incident story is protected by its destination: the full story moves to the owning task doc or companion, and the doc keeps the rule plus one figure and a pointer. Extraction is allowed by default; prompts name destinations and the cross-file contract (anchors, pointers) checked afterwards, never a ban. The count gate spans the file plus named destinations. Whether to split is a judgement made before Pass 1, by reading the file (sections that serve different readers, a gap to the landing figure that compression won't close), with no fixed threshold (the user: "Judgement, read summary suitable"). A condense that stops on "the rest is protected" means re-dispatch with looser protection or split, not a hand-written prompt.

**Rejected**
- Stories stay unless decided per run. Why not: the doc lands wherever the stories allow, which is the 41 KB outcome, and it contradicts the intake rule that incidents go to the owning companion.
- A fixed pre-flight threshold (over 40 KB, or 25% above the landing figure). Why not: the user chose judgement; a number fires on a dense single-reader file that should condense, and misses a file under it whose sections serve unrelated readers.

**Status**: committed · **Reversible**: yes

### D-read-at-path-copy-stays-whole — A Verbatim Copy That A Script Or Version Diff Reads As One File Is Never Split For Size; It Gets A Generated Outline — committed — 2026-11-14

**Problem**
The mod's Split prompt asked a session to split a 160 KB quotation text copy by topic. `condense-task-doc` and `task-summary` both said a verbatim copy past ~40 KB is split along its own sections. Two project scripts read that copy at a fixed path and its history is one commit per version, so a split would have broken both while every heading count matched. A first fix pass then patched only the five files that used the words "split" and "verbatim", missing `doc-to-md` (creates such copies) and `read-summary` (reads them) until the user asked "are u sure there are no skills needed left ?".

**Decision**
Before splitting any capture, grep the repo for its file name outside markdown and read the owning doc for "one file" or "one commit per version". If anything reads it as one file, it stays whole with `<file>-outline.md` beside it, written by `condense-task-doc/scripts/doc_outline.py` (or the generator the owning doc names), regenerated with each version and checked by `--check` in whatever gate already runs on the file. That gate calls a copy of the script inside the consuming repo, never the plugin path, which is a versioned cache folder `prune-caches.sh` deletes once it is retired (as soon as a day later) and teammates may not have (1.434.1). The outline is generated: condense, merge, refresh and pruner passes regenerate it and never edit it, and `read-summary` runs `--check` before trusting its line ranges. Every entry point that can split (the mod's Split, Condense and Shrink prompts, `task-summary`, `condense-task-doc`) states the grep itself, since the Shrink path reaches the full procedure only through a pointer. The repo's `--check` carries the same `--group`/`--label` flags as generation, or it reports a correct outline STALE. In the mod (1.434.2 to 1.434.3, the user's choice "Hide Split, mark stale"): a file with its outline shows `· outline` on the badge, gets no Split button, is left out of Shrink's list with "do not split or condense it", and reads `outline stale` when the copy's mtime is over 10 minutes past the outline's (slack because a fresh clone writes `copy-outline.md` first; `--check` stays the real test). At 1.434.x the size warning still fired on such files (the user then: "Leave it as is" on exempting them). Reversed 19/11/2026 (1.462.2) after the user, seeing `⚠ decisions 170.2 KB · outline` on three docs, asked "wont this be false if we already created outline ?": a file with a current outline is no longer flagged anywhere (list row, folder count, over-limit page, Desktop chip, doc page, which reads `(kept whole, outline current)`); only a missing or stale outline flags, and the stale case says `Shrink regenerates it`. The freshness test is still mtime with the 10-minute slack, so a pull that touches both files can hide a lagging outline; Shrink's `--check` is the backstop. The outline is a saved file, not a command in the doc (the user chose "Saved index file"). The rule reaches every skill on the copy's path, and `update-plugin` now finds those skills by walking descriptions against the artifact rather than grepping the fix's words.

**Rejected**
- Exempt verbatim copies from the size warning. Why not: the user declined it.
- A grep command in the owning doc instead of a saved outline. Why not: the user chose the saved file; staleness is handled by `--check`.
- One generic generator only, retiring project copies. Why not: a project gate must run for teammates without the plugin, so a project may keep its own generator, and the skills defer to it when the owning doc names it.

**Status**: committed · **Reversible**: yes

---

## No landing figure; companions belong to a CLAUDE.md set (20/11/2026) {#no-landing-figure}

**Problem**: condense prompts quoted a landing figure (about 32 KB under a 40 KB trigger), and agents stopped near it with movable narration left. A refresh of "all claude.md" also resolved to the CLAUDE files alone while companions sat beside them.

**Decision**: a size budget only triggers a condense; the pass cuts until the next cut would remove a fact a future session acts on. Files carry an intake rule, never a landing figure. A CLAUDE.md set includes every companion, credential ones included, refreshed as CLAUDE.md in their own right; parents condense after their companions so moves land in files no agent is editing.

**Rationale**: the user, 20/11/2026: "No budget see how max they can go", then "Should always go with no budget, and all companions treated as claude.md too". Any number in a prompt reads as a floor (the 23/10, 27/10 and 06/11 refreshes to ~39.5 KB were back over within days).

**Rejected**:
- Keep the 32 KB landing figure as a floor. Why not: the user overruled it; a figure caps the cut, it never protects a fact.

**Status**: committed · **Reversible**: yes

---

## D-memory-folds-before-passes: a refresh folds agent memory into the agent file first {#d-memory-folds-before-passes}

**Problem**: A refresh of agent files left their `.claude/agent-memory/` notes aside, so half of what each agent reads was never tidied or checked.

**Decision**: `refresh-instructions` folds a target agent's notes into its file before choosing passes and deletes them after step 9, only for files git tracks unchanged, `MEMORY.md` included (1.617.4 and 1.617.5).

**Rationale**: the user, 27/12/2026: "can we first combine the memory then only refresh", then "Yes, always".

**Rejected**:
- Ask on each run. Why not: the user chose always.
- Delete notes at fold time. Why not: a stopped run or a peer's commit could take the deletion without the folded text.

**Status**: committed · **Reversible**: yes

---

## Record: the root CLAUDE.md split (16/10/2026) {#root-claude-md-refresh}

- **`refresh-instructions` on the root `CLAUDE.md` (2026-10-16): 69,891 → 40,585 B, with the mod's rules moved out to a new `hooks/CLAUDE.md` (16.4 KB).** Pass 1 (`update-claude-docs` rewrite) moved the 16 KB "The Mod" section verbatim into `hooks/CLAUDE.md` (a nested CLAUDE.md, precedent `tools/remote-cli/CLAUDE.md`) and regrouped the 19.5 KB Authoring Checklist into six moment-named subsections (54,645 B). Pass 2 (`condense-claude-md`, one agent per file) cut incident narrative to rule, figure and date (40,487 B; hooks 15,830 B). Pass 3 (`unhobble-instructions`) changed little on root and gave `hooks/CLAUDE.md` five moment-ordered subsections. Two pass-3 defects were caught by reading against the pre-pass copy, not by the reports: the hooks agent dropped the Desktop picture facts (`Svg` Desktop-only, `Image`/`Raster` terminal-only, the 131,072-character `source` cap, the `sips` copy) and the root agent loosened the "3+ skills → `_shared/references/`" threshold in one file while `docs/ARCHITECTURE.md` and the `code-simplifier` agent still carry it (reverted). A backtick-term check bounded to one line, run as a locator rather than a verdict, found the dropped facts. **Unverified: whether `hooks/CLAUDE.md` actually loads when a session reads a `hooks/` file**; both files now say so and tell a reader to open it by hand before mod work until a `Loaded hooks/CLAUDE.md` or `/context` line confirms it.
