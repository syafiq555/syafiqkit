<!--LLM-CONTEXT
Status: Reference (ongoing) — 57 committed decisions across 5 themed decision files
Domain: plugin-maintenance/doc-condensation; not here: where a rule should live by loading moment (which file, hook or reference) → doc-routing
Gotchas (critical — full list in ## Critical Gotchas below):
  - Confirming a passage is gone ≠ it should be gone; apply target skill's fact-vs-constraint bar
  - A file mid-write is unstable to verify; wait for completion notification before judging edits
  - A pointer can read correct and be dead: a one-level `_shared/…` path (one `../`) is right in a SKILL.md, broken in references/*.md: resolve by ls, not by eye
  - A pointer defers a rule rather than delivering it; nothing forces a reference to load, so the fact that a problem EXISTS stays inline and only the fix procedure goes behind the `📖`
  - Retracting a rule reaches every file that prescribed it — grep the corpus for the practice's own vocabulary, never for the file list the changelog entry names
Related:
  - ../agent-architecture/current.md (generated agents inherit conventions + sibling skill invocation)
  - ../madr-structure/current.md (the MADR format itself)
  - ../external-guidance/current.md (grading outside guidance against plugin measurements)
  - ../skill-authoring/current.md (sibling feature — creating and scoping skills; a live case of the pointer-defers-a-rule finding)
Last updated: 2026-12-26: done and doc-writing skills refreshed (1.611.x); older Last Session blocks moved to decisions/. Open: headless before/after on a small model, reader-task walk re-test, hooks/CLAUDE.md load unverified.
-->

# Plugin Maintenance — Doc & CLAUDE.md Condensation

## Quick Start (read this first in next session) {#quick-start}

**Where we are**: The plugin's "one fact, one home" doctrine implemented across task docs, CLAUDE.md, and skills. Two levers: **density** (byte-count bloat, `condense`) and **overconstraint** (rigid rules, `unhobble-instructions`). Both shipped; each real run found verifier defects.

**Blockers (open)**:
1. ~~Automated version-file drift gate~~ — **closed 2026-09-12** by `.githooks/pre-commit`; opt-in per checkout is the residual gap (Task Status row 4)
2. Automated ADR-id uniqueness gate: built 29/11/2026 (1.509.0) in `.githooks/pre-commit`, which blocks a commit where `### D<n>` or `### D-<slug>` appears twice under `tasks/` (global ids, per agent-architecture's allocator)
3. Watch arrival-rate gate impact — first measurement 1.33:1, down from the 2.6:1 it was built to move
4. ~~`unhobble-instructions` over the re-attach ceiling~~ — **closed 2026-09-12, a `bytes/4` measurement error** (4,566 real tokens; see the byte-count gotcha row)
5. SKILL.md files over the re-attach ceiling: mostly closed 28/11/2026 (1.501.0); the 4,000-token sweep is done (09/12/2026). Per-skill figures and history: [decisions/skill-size-record.md](decisions/skill-size-record.md)

**Next actions**: See Next Steps. Every Task Status row is closed.

---

## Overview

Decisions about fighting duplication and bloat across task docs, CLAUDE.md files, and skills themselves (the "one fact, one home" lineage). Split out of the plugin-maintenance whole-doc MADR (2026-07-24) as its own feature, one level up from the prior router `tasks/plugin-maintenance/decisions/doc-condensation.md` (removed since). Sibling features: [agent-architecture](../agent-architecture/current.md), [madr-structure](../madr-structure/current.md).

---

## Task Status

| # | Task | Status |
|---|------|--------|
| 1 | Fix bloat at the generator, not by hand-trimming (D3, D6, D17, D18, D19, D20) | ✅ |
| 1b | Size authority defers to the file — declared budget (D44) + undersized floor (D51) | ✅ |
| 2 | Structural splits — byte thresholds, companion files, plan-doc typing (D22, D26, D27, D33, D45, D46, D62) | ✅ |
| 2b | Skill-file density (D23, D50, D54) — D23's hand-condense regressed; D50 replaced it with extraction + an arrival-rate gate; D54 closed the gate's open half (Gate B) and scoped `references/*.md` out of it | ✅ (watch the ratio) |
| 2c | Overconstraint as a distinct axis from density — `skills/unhobble-instructions/SKILL.md`, applied to the doc-writing skills (2026-08-01) and CLAUDE.md (2026-08-09) | ✅ shipped; each real run has found a defect in the skill or its verifier (D64, D-limitation-reads-as-hedging, D-dropped-is-not-the-same-as-correctly-dropped) |
| 3 | Duplication detection + leak-guard integrity (D37, D40, D12) | ✅ |
| 4 | Version-drift automated gate (plugin.json/marketplace.json) | ✅ Closed 2026-09-12: `.githooks/pre-commit` blocks a manifest mismatch. Residual gap: opt-in per checkout (`git config core.hooksPath .githooks`). `ship`'s 1.227.0 print-every-version step is the second layer |
| 5 | Companion file scope gap — `condense-claude-md`/`update-claude-docs` never treated a pre-existing companion as a condense target itself (D65) | ✅ |
| 6 | Sentence-length blind spot — `condense-task-doc`'s aggregate line/byte target passed with individual sentences still 500+ chars (D67) | ✅ |
| 7 | The condense rule had no enforcer — `/done` Step 4 now measures the doc set it just wrote (issue #19, D-done-owes-the-condense); `condense-task-doc`'s ownership guard scoped to uncommitted state (D-guard-scoped-to-what-it-can-see); the doc-set measurement fixed to survive an unsplit doc (D-unmatched-glob-measures-zero) | ✅ |
| 8 | Verification against a moving target + a revert argued from grep/byte-delta alone — 4th consecutive real run to find a defect in the verification tooling itself (D-dropped-is-not-the-same-as-correctly-dropped extended, D-torn-page-verification) | ✅ |
| 9 | Routing/seam-test asking WHERE a fact was found instead of WHAT it's about — buried two Playwright API facts in one repo's CLAUDE.md (D-route-by-subject-not-discovery); paired with a new `Invalidated` classification for a rule a session's own work disproved | ✅ |
| 10 | A skill's argument rewrites bare dollar-zero inside its own shell snippets, so `condense-task-doc`'s size verdict came from a command it never contained (consumer issue #22, D-skill-args-eat-dollar-zero) | ✅ |
| 11 | Inlining a reference severs the citation graph at both ends — an orphaned file and a dropped pointer to shared machinery, neither visible to a resolve-check, a diff, or a self-report (D-inlining-breaks-the-citation-graph) | ✅ |
| 12 | A pointer's relative depth wrong while its wording is right; unlike row 11 nothing is severed, so citation-graph checks pass (D-pointer-depth-reads-as-correct) | ✅ |
| 13 | Size thresholds were floors with no ceiling: `condense-task-doc` deleted 64% of a doc set and reported success (consumer issue #26, D-a-floor-is-not-a-ceiling) | ✅ |
| 14 | A two-direction control passes while a hand-rolled sweep's extractor is wrong (9 "broken" pointers, 40 "split" tables, all sound); `[ -e ]` also confirms an untracked target (D-controls-validate-the-predicate-not-the-extractor) | ✅ |
| 15 | Retracting a rule must reach every file that prescribed it: 1.225.0 patched its four named files while two more still prescribed it (D-retraction-is-wider-than-its-entry) | ✅ |
| 16 | `ship` Step 4a's extraction moved its irreversible-ordering and manual-step triggers behind a pointer, the shape D-deferral-is-not-delivery forbids | ✅ |
| 17 | Two reviewers reached opposite verdicts on a duplication; resolved by the repo's 3+-skill DRY threshold, canonical copy plus local pointer (`done/references/agent-blind-spots.md`) | ✅ |

---

## Key Technical Decisions

Full ADR content lives in `decisions/*.md` — find your question below, open only that file.

| File | Read if you're asking |
|------|------------------------|
| [decisions/bloat-generator-fixes.md](decisions/bloat-generator-fixes.md) | *Generator vs hand-trimming; levers for an over-budget CLAUDE.md; declared budgets and undersized files; `/commit` staleness false positives; bloated sentences under a passing target; who enforces the condense; ownership guards; a measurement reading 0; snippets rewritten by skill arguments; docs going stale despite validation?* (D3, D6, D17, D18, D19, D20, D44, D51, D57, D67, D-discovery-banner-plain, D-done-owes-the-condense, D-guard-scoped-to-what-it-can-see, D-unmatched-glob-measures-zero, D-skill-args-eat-dollar-zero, D-validation-scoped-to-the-diff) |
| [decisions/structural-mechanics.md](decisions/structural-mechanics.md) | *Split vs denser prose (thresholds, companions, plan docs); why re-condensing fails; rules arriving with no defect; size policy for `references/*.md`; stale pointers; what stays in a split index; pointer triggers and what stays inline; verbatim copies kept whole with an outline?* (D22, D23, D26, D27, D33, D45, D46, D50, D54, D62, D69, D-pointer-needs-a-trigger, D-selection-stays-inline, D-size-wins-over-story-location, D-read-at-path-copy-stays-whole, D-memory-folds-before-passes) |
| [decisions/unhobble-rule-writing.md](decisions/unhobble-rule-writing.md) | *Prose vs table row; companions as condense targets; delegating drafts; what unhobbling mistakes for hedging; conflicting shape mandates; softening absolutist rules; unhobble as authoring default; reading the file as a document first?* (D63, D64, D65, D66, D68, D-haiku-condense-delegation, D-mandate-vs-judgement, D-limitation-reads-as-hedging, D-negation-same-hobble, D-deep-pass-3-always, D-decision-records-may-be-tightened; also records: haiku's failure profile, stalled agents, the 10/10 and 1.599.0 passes) |
| [decisions/verification-rigor.md](decisions/verification-rigor.md) | *Grading a confirmed drop; unstable files; routing a fact by subject; inlined references; dead pointers that read correct; pointers vs delivery; command vs property; size floor without a ceiling; sweeps passing both controls; extracting on shared vocabulary?* (D-dropped-is-not-the-same-as-correctly-dropped, D-torn-page-verification, D-route-by-subject-not-discovery, D-inlining-breaks-the-citation-graph, D-pointer-depth-reads-as-correct, D-deferral-is-not-delivery, D-prescribed-commands-are-environment-assumptions, D-a-floor-is-not-a-ceiling, D-controls-validate-the-predicate-not-the-extractor, D-a-shared-vocabulary-is-not-a-shared-rule; also records: the reader-task walk and its replay, prior sessions) |
| [decisions/skill-size-record.md](decisions/skill-size-record.md) | *Which SKILL.md files were over the re-attach ceiling, what did each measure, and how were they brought back under?* (a record, no ADRs) |
| [decisions/duplication-and-integrity.md](decisions/duplication-and-integrity.md) | *How does the plugin catch duplicated facts (within/across docs) and verify a fix actually landed everywhere?* (D37, D40, D12, demoted D2/D5/D7/D11) |

---

## Critical Gotchas

Defensive traps organized by mechanism. Full context: open the cited decision file.

| Trap | Tell | Where |
|------|------|-------|
| A condense that passes its count gate and named-instance list can still delete unnamed rules | The orchestrator verified by grepping the phrases it had listed, which by construction finds only those. On 18/11/2026 the root `CLAUDE.md` went 44.6 to 32 KB (1.456.4) with every count and named rule intact, while six unnamed rules (git `-C`, prompting style, 3+ skills threshold, `update-plugin` route, no `Agent` grant, sweep by destructive act) were deleted and three `ARCHITECTURE-ESSENTIALS` extracts lost their source. A `/done` code reviewer comparing `git show <commit>^:CLAUDE.md` with the new file found all of them; restored in 1.456.7. `refresh-instructions` step 6 now requires that old-against-new reviewer before Pass 3 | `skills/refresh-instructions/SKILL.md` step 6 |
| A deferred backlog row is an unverified claim wearing a decision's clothes | Rows carry counts, byte figures and line-number citations that nothing re-checks; each deferral reads as postponing work rather than as resting on a stale number, so no one re-measures. Measured 2026-09-12: 5 of 12 rows had moved, 4 were closable. Re-measure before planning against a row, and date the measurement | this row, measured 2026-09-12 |
| Correcting the figures leaves the generator running | 1.261.0 disproved `bytes/4`, quantified it at 15–20% and patched the affected numbers — while `harness-constraints.md` went on prescribing it for ten more versions. A corrected value reads as a closed case, so nothing asks what computed it. The inverse of "correcting a premise doesn't correct its dependents": here the dependents were fixed and the premise survived. Tell: your entry lists corrected values and names no method | this row, measured 2026-09-12 |
| A byte count is not a token count, and `bytes/4` invents ceiling breaches | Measured across all 38 skills: zero over 5,000 real `cl100k_base` tokens, while `bytes/4` flags three. The corpus averages 4.46 bytes/token so the divisor over-reports ~12%, but a dense file runs higher and generalising one file's ratio is its own trap (`unhobble-instructions` is 4.70 B/tok: 21,453 B → 5,363 est vs 4,566 real). The error is one-directional, so it always reads as a breach to fix rather than as a bad ruler. Count with a tokenizer before asserting an overage | this row, measured 2026-09-12 |
| A one-time size fix does not hold, and nothing notices it unwind | `unhobble-instructions/SKILL.md` was cut to 19,319 B in v1.205.0 to clear the re-attach ceiling and grew back to 24,011 B (5,119 real tokens, 119 over). The growth is real even where the reported overage was inflated; nothing measures a skill between passes | this row, measured 2026-09-12 |
| A shared vocabulary reads as a shared rule, and grep cannot tell them apart | Four files matching "resident"/"lazy-load"/`📖` stated four different rules (don't-merge-pointers, shape-the-index, run-the-test, order-the-gates). Read the passages side by side and ask what each tells a reader to DO before trusting an extraction count | D-a-shared-vocabulary-is-not-a-shared-rule (verification-rigor.md) |
| A size threshold guards one direction and reads as guarding both | A budget is written to stop a number falling short; the same number running away passes every check and reports as achievement. Ask which direction is dangerous, then guard the mechanism rather than the number — for a shrinking doc set, which file GREW to receive what left | D-a-floor-is-not-a-ceiling (verification-rigor.md) |
| A zero-hit grep is a claim about the pattern | A guard reworded `~10%`→"roughly a tenth" reads as deleted to every search keyed on the digits; the conclusion (restore what's present, report a live safeguard missing) is the expensive part. Run the pattern where the fact demonstrably lives before believing an absence | D-a-floor-is-not-a-ceiling (verification-rigor.md) |
| A gate's inputs must be computed at the DECIDING step, not a sibling step | Measurement placed after the hand-off sentence; checklist rows are themselves unenforced | D51, D-done-owes-the-condense (bloat-generator-fixes.md) |
| Ownership guards fire on uncommitted state only, not history | A safe operation blocked as "contested" because committed work looks like another session's baseline | D-guard-scoped-to-what-it-can-see (bloat-generator-fixes.md) |
| Glob-based measurement breaks on unsplit docs | `cat current.md decisions/*.md` aborts on unmatched glob in zsh; use `find...xargs cat | wc -lc` | D-unmatched-glob-measures-zero (bloat-generator-fixes.md) |
| Confirming absent doesn't establish should-be-absent | A passage is gone, but whether it *should* be gone is a separate test (apply target skill's bar, not yours) | D-dropped-is-not-the-same-as-correctly-dropped (verification-rigor.md) |
| A file mid-write is unstable to verify | A defect found mid-pass may already be fixed; wait for completion notification + two `wc -c` calls | D-torn-page-verification (verification-rigor.md) |
| A stated limitation looks like hedging to a condense pass | Text "does NOT do X" deleted, leaving confident "does Y" without the guard — only the claim changes | D-limitation-reads-as-hedging (unhobble-rule-writing.md) |
| Softening an absolutist rule without checking its history | D57/D64's rejection is still in `decisions/*.md`; grep before loosening | D64 (unhobble-rule-writing.md) |
| Companion files are CONDENSE targets, not just destinations | A file already unhobbled still needs condense's own pass (different checks) | D65 (unhobble-rule-writing.md) |
| Seam-test measures WHERE, not WHAT the fact is about | Playwright API facts route by discovery-repo rather than "true everywhere"; ask "would this exist if this code didn't" | D-route-by-subject-not-discovery (verification-rigor.md) |
| Aggregate metrics hide bloated sentences | Doc passes line/byte target while individual rows are 500+ characters of parentheticals | D67 (bloat-generator-fixes.md) |
| Retiring a convention's prescription leaves its instances | Nothing teaches the form anymore, yet the corpus is full of it; a rule against a shape doesn't rewrite what predates it | [verification-rigor.md § Prior sessions](decisions/verification-rigor.md#prior-sessions) |
| Marker density predicts GENRE, not health | Same marker runs 56-of-58 load-bearing in a symptom-indexed table and 14-of-17 hollow in prose skill bodies; the table's symptom column earns it, prose rarely does | CHANGELOG 1.137.19 (56 of 58 load-bearing) and 1.178.0 (the prose contrast); the 14-of-17 prose figure is not found in the repo as of 2026-10-10 |
| Mtime can't discriminate ownership between live sessions | Timestamps order files confidently and correctly while answering "when", never "whose" — concurrent sessions share the window | `_shared/references/diff-ownership.md` |
| Compression keeps the rule, drops the mechanism | A rewrite pass leaves the imperative and cuts the reason under it, or cuts the `📖` route to it; the file reads complete, so reading the result whole cannot find it — only a pre-dispatch snapshot diff can | `../agent-architecture/decisions/reader-behaviour-and-method.md` § D-verify-by-definition-not-by-string ("kept the diagnosis and dropped the repair"); the snapshot-before-revert method is in `skills/haiku/references/verifying.md` |
| A restructure can damage shape while every fact survives | Turning wide table rows into entries, haiku ran two bullets together onto one line (`…pass.- **…`) and filled a `Who decided:` label with what the builds did, while a version/date/hash survival check passed clean. A loss-read cannot see it; grep for `[.)]- \*\*` and read each labelled field against its label | this row, measured 2026-11-04 (mod set refresh) |
| A superseded measurement survives every per-file pass | `live-checks.md` stated "a reload does not swap a running mod" (2026-10-12) as a current gotcha after three passes, while `hooks/CLAUDE.md` held the 2026-10-16 measurement that supersedes it. Each agent saw one file; the `/done` reviewer reading across files caught it. Give a cross-file reviewer the pairs of claims on the same subject | this row, measured 2026-11-04 |
| An enumerated set can lose items while pointers survive | Condensing an ENUMERATED list drops visibility; verify counts the prose claims | D50 (structural-mechanics.md) |
| Pointer's own line can be the only grep hit | Stale content sits one hop away, invisible because the pointer itself resolves | D62 (structural-mechanics.md) |
| A pointer reads correct at the wrong depth | A `_shared/…` path behind one `../` is right in a `SKILL.md`, broken in `references/*.md`; resolve by `ls` from the citing file's own dir, never by eye | D-pointer-depth-reads-as-correct (verification-rigor.md) |
| `references/*.md` is OUT of the B/L gate | That ratio measures hot paths; a reference is a cold-path lookup whose correct shape is a dense table | D54 (structural-mechanics.md) |
| Marker downgrade is presentation, not condensation | `[!WARNING]` → `[!NOTE]` passes rule-count checks but changes what a reader does; diff sorted word SETS | D54 (structural-mechanics.md) |
| Plan docs are NOT `decisions/` candidates | Pre-existing schemas/specs are siblings, not ADRs; a MADR block needs its own condensation rule shipped with it | D27 (structural-mechanics.md) |
| One companion per topic, never a grab-bag | Splitting "Miscellaneous" relocates ten unrelated items, recreating bloat under a new path | D45 (structural-mechanics.md) |
| A rule stated in N files drifts in the ones that paraphrase it | Fixing a cross-file contradiction by grepping its phrase misses every site expressing the same idea in other words; and a site that agrees textually can still sit where the session never reads it | D69 (structural-mechanics.md) |
| Version drift recurs and passes silently | `plugin.json` vs `marketplace.json` diverge; 10th recurrence, and concurrent sessions cause it as readily as forgetful ones (see Next Steps) | D26 |
| ADR ids collide across sibling task docs | One sequence shared across all three `*/decisions/*.md` DOMAINS; test with `uniq -d` AFTER writing | — (agent-architecture) |
| Format test per signal type | Prose for "it depends"; table row for exact value; prose+pointer for mixed — applies to Create-mode templates too | D63 (unhobble-rule-writing.md) |
| Condensation unit is the doc SET, not the named file | A member holding 2× the index's bytes unexamined; set index = Quick Start + doc-wide tables + routing | `task-summary/references/templates.md` |

---

## Last Session (2026-12-26)

- **30/12/2026 (1.622.21):** `refresh-instructions` runs every agent on `haiku`, managers and truth checks included, with `sonnet` for the last reviewers and the reader walk, and states its size first; `check_after.py` fails on a lost diagram (a swapped one too since 1.622.24). Why, the measured cost and the rounds: [decisions/score-loop-haiku-default.md](decisions/score-loop-haiku-default.md). Open: record the re-run rate and price of the first whole run on haiku.
- **26/12/2026 (1.611.0, 1.611.1):** the `done` family, the doc-writing skills and their `_shared` references got a three-pass refresh, one `sonnet` manager per unit, then `/done`; then a Haiku before/after. `/merge-task-docs`: old deleted a gitignored folder with no copy in 2 of its 4 deletions, new always copied first. `/done`: new skipped the product reviewer in 6 of 8 full runs (old 1 of 5), sent it in 5 of 5 dispatching runs once 1.611.3 named no-screen changes ([D-decision-records-may-be-tightened](decisions/unhobble-rule-writing.md)).
- **26/12/2026 (1.613.0, 1.613.1):** `condense-claude-md` and `condense-task-doc` became one `condense` skill (the user picked this merge of four offered). `claude-md-pruner` agents generated in other projects before 1.613.0 still name the old skills.

Earlier session records: [reader-task walk and prior sessions](decisions/verification-rigor.md#session-records), [root CLAUDE.md split](decisions/structural-mechanics.md#root-claude-md-refresh), [haiku passes and the 1.599.0 unhobble](decisions/unhobble-rule-writing.md#session-records), [4,000-token sweep](decisions/skill-size-record.md#sweep-4000).

## Next Steps {#next-steps}

- [ ] Run `/refresh-instructions` on `skills/condense/` (the user, 26/12/2026: "later need to refresh agian"). The 26/12/2026 merge of `condense-claude-md` and `condense-task-doc` moved both procedures into `references/claude-md.md` and `references/task-doc.md` with their rules unchanged. In the same pass: give `SKILL.md` files their own trigger (5,000 tokens) and say that a skill splits into `references/` while an agent file stays one file, since both now fall under the CLAUDE.md marks of 200 lines or 40 KB.
- [ ] "condense this task doc" and "this current.md is massive, trim it down" reached no skill in 5 of 5 Haiku runs each, before and after the merge (26/12/2026, `trigger-ab.sh`).

**Re-measure a row before planning against it, and put the date of the measurement in the row** (why: the "deferred backlog row" trap in Critical Gotchas).

**Older contradictions found by the 26/12/2026 reviews, unfixed**
- [ ] Headless Haiku before/after of `/task-summary` (`/done` and `/merge-task-docs` ran 26/12/2026, Last Session).
- [ ] `task-summary/references/merge-rename.md` greps `^## D`, which misses `### D-` headings.
- [ ] `merge-task-docs` deletes a leftover redirect stub without asking.
- [ ] `update-plugin` sends an architecture decision to `current.md` in Steps 1-2 and to `decisions/` in Step 5.
- [ ] `condense`'s `references/claude-md.md` keeps `⚠️` out of every CLAUDE.md; `update-claude-docs/references/structure.md` §4 allows it.
- [ ] `done` puts a missing-journey question after the Summary while every reviewer question is asked before Step 4.

**Automated gates**
- [ ] `refresh-instructions`, found by its own refresh (26/12/2026), unfixed: `check_after.py` prints lost code spans, so on a file holding passwords it could print one; step 1 runs task-doc siblings in parallel while step 2a joins them; Pass 3 has two acceptance tests; a Pass 2 prompt names "≤300 lines" while prompts carry no figure; no rule deletes secret snapshots when `/done` is not run; `seccheck.py check` passes a missing secret and `skill-limits.py` exits 0 when over. Rewording a rule set barely shortens it (61 to 61 KB; five desk files 433 to 442 lines): fewer lines needs content removed.
- [ ] Run a Haiku `score-loop` over `/commit push`, `/ship`, `/pull-db` and one agent template after 1.599.0: the stops moved from commands to reasons, and only `ship`, `done`, `read-summary` and four early skills had a before/after run.
- [ ] Watch the arrival-rate gate's impact (Quick Start blocker 3).
- [ ] 🟢 4,000-token sweep done ([09/12/2026](decisions/skill-size-record.md#sweep-4000)). Skills still above 4,000 tokens are mostly rules and Tells: the next lever is moving a rule out, not condensing. Re-measure with the tokenizer first.
- [ ] Confirm `hooks/CLAUDE.md` loads: in a new session, read a file under `hooks/src/` and check `/context` (or the harness's `Loaded` line) lists it. If it does not, move its rules to a `.claude/rules/*.md` with `paths: hooks/**` or back into the root `CLAUDE.md`.

**Pointer reachability (deferred)**
- [ ] Re-test the reader-task walk on the two dead-end shapes added after its replay ("a rule stated in only one of two files", "a cause that reads as the environment"): replay at `3ed85ec2` as in [the 08/12/2026 record](decisions/verification-rigor.md#reader-task-walk-record) and check the walkers now find the allow-pattern leak and the press-timeout test. Also unmeasured: whether a `refresh-instructions` pass agent really skips the walk and leaves it to step 8b (1.571.1).
- [ ] Audit whether facts in `_shared/references/` reach the **moment** each skill acts on them. Inlined leak-tag check reached only 1 of 5 files initially — same defect as a pointer nobody opens. Unmeasured since it was written; 18 reference files as of 2026-09-12.

**Verification tooling as tested snippet**
- [ ] Consider moving pointer/anchor sweep checks to `_shared/references/` with a live test, rather than rewriting per session. Partially addressed already — `editing-skills-checklist.md` holds the method and the three ways the sweep lies, but as prose, not as a runnable snippet with its own controls. The `.githooks/` directory added 2026-09-12 is now a plausible home for the executable half.

**Citations to fix** (found by the 2026-10-10 refresh review; rechecked 08/12/2026, all four still hold)
- [ ] D19 says Multi-Agency concentrates "11-26x" in `app/Http/*`, D20 says "5-10x": needs a count in that repo.
- [ ] `structural-mechanics.md` D-pointer-needs-a-trigger cites a global `CLAUDE.md` sentence and `{#pointer-needs-a-trigger}` anchor the global file lacks.
- [ ] Task Status row 15 cites `D-retraction-is-wider-than-its-entry`, which has no heading in any decisions file; the Critical Gotchas row "Version drift recurs" cites D26, which is the companion-file split.

**Agent templates vs the Bootstrap pattern (lower priority)**
- [ ] `skills/agent-setup/templates/*.template.md` total **71,126 bytes across seven templates** (re-measured 2026-10-10 with `cat skills/agent-setup/templates/*.template.md | wc -c`; the 81,477 recorded 2026-09-12 no longer matches, and the cause is not located). Audit for content agents would read anyway. The `browser-verifier` template and its `USER-TRIGGERED ONLY` gate were retired 2026-09-30 (CHANGELOG), so there is no gate left to preserve.
- [ ] Restored passages pasted from a snapshot can carry back the shape the pass removed (`haiku/references/verifying.md`). Re-read restorations against each file's rewritten voice.
- [ ] Accepted limit, not a gap to engineer: sessions that never run `/done` add content with no gate at all, and no measurement inside `/done` can see them.
