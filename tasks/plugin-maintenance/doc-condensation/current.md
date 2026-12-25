<!--LLM-CONTEXT
Status: Reference (ongoing) — 49 committed decisions across 5 themed decision files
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
Last updated: 2026-12-09: 4,000-token sweep done (1.578.14 to 1.578.23). 2026-12-08: reader-task walk after a split built (1.571.0, 1.571.1; Last Session), re-test of its two late shapes open. 2026-10-16: root CLAUDE.md refreshed to 40.6 KB with the mod rules split into hooks/CLAUDE.md (load unverified). 2026-10-10: section order conformed to the index template (Next Steps moved last, closed items moved to Last Session); 2026-11-06: `uiux`, `motion-clip` and `taste` re-measured under the ceiling (blocker 5).
-->

# Plugin Maintenance — Doc & CLAUDE.md Condensation

## Quick Start (read this first in next session) {#quick-start}

**Where we are**: The plugin's "one fact, one home" doctrine implemented across task docs, CLAUDE.md, and skills. Two levers: **density** (byte-count bloat, `condense-claude-md`/`condense-task-doc`) and **overconstraint** (rigid rules, `unhobble-instructions`). Both shipped; each real run found verifier defects.

**Blockers (open)**:
1. ~~Automated version-file drift gate~~ — **closed 2026-09-12** by `.githooks/pre-commit`; opt-in per checkout is the residual gap (Task Status row 4)
2. Automated ADR-id uniqueness gate: built 29/11/2026 (1.509.0) in `.githooks/pre-commit`, which blocks a commit where `### D<n>` or `### D-<slug>` appears twice under `tasks/` (global ids, per agent-architecture's allocator)
3. Watch arrival-rate gate impact — first measurement 1.33:1, down from the 2.6:1 it was built to move
4. ~~`unhobble-instructions` over the re-attach ceiling~~ — **closed 2026-09-12, a `bytes/4` measurement error** (4,566 real tokens; see the byte-count gotcha row)
5. SKILL.md files over the re-attach ceiling: mostly closed 28/11/2026 (1.501.0); the 4,000-token sweep is done (09/12/2026, Last Session). Per-skill figures and history: [decisions/skill-size-record.md](decisions/skill-size-record.md)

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
| 2c | Overconstraint as a distinct axis from density — `skills/unhobble-instructions/SKILL.md`, applied across `update-plugin`, `done`, `read-summary`, `update-claude-docs`, `task-summary`, `condense-task-doc`, `merge-task-docs`, `sweep-doc-overlaps` (2026-08-01) and CLAUDE.md itself (2026-08-09, 33.4KB→17.6KB + `_shared/references/editing-skills-checklist.md`) | ✅ shipped — each real run has found a defect in the skill or its verifier: D64 (softened a deliberately absolutist rule), D-limitation-reads-as-hedging (deleted stated limitations as hedging), D-dropped-is-not-the-same-as-correctly-dropped (the verifier ratified a real drop as correct trimming) |
| 3 | Duplication detection + leak-guard integrity (D37, D40, D12) | ✅ |
| 4 | Version-drift automated gate (plugin.json/marketplace.json) | ✅ Closed 2026-09-12 — `.githooks/pre-commit` compares both manifests and blocks the commit on a mismatch, which is the "without anyone choosing to look" property this row held open for. Enable per checkout with `git config core.hooksPath .githooks`; that opt-in is the residual gap. `ship`'s 1.227.0 print-every-version step remains as the second layer |
| 5 | Companion file scope gap — `condense-claude-md`/`update-claude-docs` never treated a pre-existing companion as a condense target itself (D65) | ✅ |
| 6 | Sentence-length blind spot — `condense-task-doc`'s aggregate line/byte target passed with individual sentences still 500+ chars (D67) | ✅ |
| 7 | The condense rule had no enforcer — `/done` Step 4 now measures the doc set it just wrote (issue #19, D-done-owes-the-condense); `condense-task-doc`'s ownership guard scoped to uncommitted state (D-guard-scoped-to-what-it-can-see); the doc-set measurement fixed to survive an unsplit doc (D-unmatched-glob-measures-zero) | ✅ |
| 8 | Verification against a moving target + a revert argued from grep/byte-delta alone — 4th consecutive real run to find a defect in the verification tooling itself (D-dropped-is-not-the-same-as-correctly-dropped extended, D-torn-page-verification) | ✅ |
| 9 | Routing/seam-test asking WHERE a fact was found instead of WHAT it's about — buried two Playwright API facts in one repo's CLAUDE.md (D-route-by-subject-not-discovery); paired with a new `Invalidated` classification for a rule a session's own work disproved | ✅ |
| 10 | A skill's argument rewrites bare dollar-zero inside its own shell snippets, so `condense-task-doc`'s size verdict came from a command it never contained (consumer issue #22, D-skill-args-eat-dollar-zero) | ✅ |
| 11 | Inlining a reference severs the citation graph at both ends — an orphaned file and a dropped pointer to shared machinery, neither visible to a resolve-check, a diff, or a self-report (D-inlining-breaks-the-citation-graph) | ✅ |
| 12 | A pointer's relative DEPTH is wrong while its wording is right: a `_shared/…` path behind one `../` is correct in a `SKILL.md` and broken one directory down in `references/*.md`. Distinct from row 11: nothing is severed and no file is orphaned, so every citation-graph check passes (D-pointer-depth-reads-as-correct) | ✅ |
| 13 | Every size threshold in the condense skills was a floor to reach with no ceiling — `condense-task-doc` deleted 64% of a doc set (~40 gotcha rows, one written minutes earlier) and reported the figure as success. The guard that existed sat in `task-summary`, which every dispatch path routes AWAY from (consumer issue #26, D-a-floor-is-not-a-ceiling) | ✅ |
| 14 | The two-direction control passes while a hand-rolled sweep is still wrong, because both cases route through the same extractor — two false findings in one run (9 "broken" pointers, 40 "split" tables, all sound). Paired with the inverse: `[ -e ]` confirming a pointer target that sits untracked and would be dropped by `git commit -am` (D-controls-validate-the-predicate-not-the-extractor) | ✅ |
| 15 | Retracting a rule reaches every file that prescribed it, not the files the changelog entry names — 1.225.0 removed the token-diff verification step and patched its four named files while two more still prescribed it, both on the delegated-rewrite path the removal was written about (D-retraction-is-wider-than-its-entry) | ✅ |
| 16 | Extracting to a reference took the trigger sentences with the procedure — `ship` Step 4a kept only "queue it in the background" inline and deferred the irreversible-ordering and standing-manual-step triggers behind a topic-index pointer, the exact shape D-deferral-is-not-delivery forbids, in the step whose 1.220.0 entry exists because a breached go-live obligation shipped unnoticed | ✅ |
| 17 | Two review agents reasoning over the same evidence reached opposite verdicts on a duplication (convention violation vs. deliberate early-host copy) — neither executed anything, so the execution-outranks-reasoning tie-breaker didn't apply. Resolved by naming which criterion governs (the repo's own 3+-skill DRY threshold) and fixing with a canonical copy + local pointer, satisfying both readings (`done/references/agent-blind-spots.md` new row) | ✅ |

---

## Key Technical Decisions

Full ADR content lives in `decisions/*.md` — find your question below, open only that file.

| File | Read if you're asking |
|------|------------------------|
| [decisions/bloat-generator-fixes.md](decisions/bloat-generator-fixes.md) | *Where does the plugin fix doc bloat — at the generator (task-summary rules) or by hand-trimming? What structural levers exist for over-budget CLAUDE.md? What if the file declares its own budget, or is far UNDER it? How does the `/commit` staleness gate avoid lexical false positives? Can an aggregate line/byte target pass while individual sentences stay bloated? Who enforces the condense once a doc is over budget, when does an ownership guard block work it was never meant to, why does a doc-set measurement read 0, why can a shell snippet in a skill body not be trusted to run as written, and why do docs keep going stale when the skill that writes them validates every time?* (D3, D6, D17, D18, D19, D20, D44, D51, D57, D67, D-done-owes-the-condense, D-guard-scoped-to-what-it-can-see, D-unmatched-glob-measures-zero, D-skill-args-eat-dollar-zero, D-validation-scoped-to-the-diff) |
| [decisions/structural-mechanics.md](decisions/structural-mechanics.md) | *When does a doc/CLAUDE.md/skill need a structural split (byte thresholds, companion files, plan-doc typing) instead of denser prose? Why does re-condensing the same skill keep failing? What checkpoint catches a rule that arrives with no defect, what size policy applies to `references/*.md`, and why does a stale pointer pass the same grep a missing rule fails? What stays in a split index versus routing down to `decisions/`? Why does a `📖` pointer need a trigger to fire, and why does a rule a session needs stay inline instead of behind a pointer? When does a large verbatim copy stay one file with an outline instead of being split?* (D22, D23, D26, D27, D33, D45, D46, D50, D54, D62, D69, D-pointer-needs-a-trigger, D-selection-stays-inline, D-size-wins-over-story-location, D-read-at-path-copy-stays-whole) |
| [decisions/unhobble-rule-writing.md](decisions/unhobble-rule-writing.md) | *When should a CLAUDE.md entry be prose vs. a table row, once a companion file exists is it ever a condense target itself, may condensation drafting be delegated to an agent, which kind of fact does an unhobbling pass mistake for hedging, what happens when two skills mandate opposite shapes for the same doc, may an unhobbling pass soften an absolutist rule, should authoring follow unhobble by default, and should a rewrite read the file as a document before any rule?* (D63, D64, D65, D66, D68, D-haiku-condense-delegation, D-mandate-vs-judgement, D-limitation-reads-as-hedging) |
| [decisions/verification-rigor.md](decisions/verification-rigor.md) | *How does a verifier decide whether a confirmed drop was correct, when is a file too unstable to verify, does a fact route by where it was found or what it's about, what breaks when a pass inlines a reference into its citing file, how does a pointer stay dead while reading as correct, does a pointer deliver the rule it cites, should an instruction file name the command or the property it checks, why does a size threshold catch a doc that shrank too little but not one that shrank too much, why can a sweep that passed a known-good AND a known-bad control still be reporting nothing, and does a shared vocabulary justify extracting a rule?* (D-dropped-is-not-the-same-as-correctly-dropped, D-torn-page-verification, D-route-by-subject-not-discovery, D-inlining-breaks-the-citation-graph, D-pointer-depth-reads-as-correct, D-deferral-is-not-delivery, D-prescribed-commands-are-environment-assumptions, D-a-floor-is-not-a-ceiling, D-controls-validate-the-predicate-not-the-extractor, D-a-shared-vocabulary-is-not-a-shared-rule) |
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
| Retiring a convention's prescription leaves its instances | Nothing teaches the form anymore, yet the corpus is full of it; a rule against a shape doesn't rewrite what predates it | Last Session, prior sessions paragraph (2026-08-11 → 2026-09-03) |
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
| Zero-result grep needs a must-hit control | A false-0 on a true fact is as bad as a false-positive on a false one | — (agent-architecture) |
| Format test per signal type | Prose for "it depends"; table row for exact value; prose+pointer for mixed — applies to Create-mode templates too | D63 (unhobble-rule-writing.md) |
| Condensation unit is the doc SET, not the named file | A member holding 2× the index's bytes unexamined; set index = Quick Start + doc-wide tables + routing | `task-summary/references/templates.md` |

---

## Last Session (2026-09-25, 2026-09-29, 2026-10-07, 2026-10-10, 2026-10-16, 2026-12-08, 2026-12-09)

- **Reader-task walk after a split (08/12/2026, 1.571.0 and 1.571.1; Syafiq chose it the same day).** Why: the `hooks/CLAUDE.md` refresh (`3ed85ec2`) passed every pass check, then `/done`'s product reviewer walking "pane blank in Desktop" found five pointers that would not fire (fixed in `4b6a5d07`). Built as `refresh-instructions` step 8b, with the procedure in one home, `_shared/references/verifying-a-relocation.md#reader-task-walk` (tasks taken from the pre-split file, a fresh `sonnet` walker that is read-only and starts from the file that loads first, seven dead-end shapes, fix and re-walk with a two-fix stop), named by `condense-claude-md`, `condense-task-doc`, `unhobble-instructions` and `haiku`. 1.571.1 added that a refresh walks once at 8b, that the caller runs one cross-unit walk after a manager wave, and that standalone condense runs re-measure after a fix.
  - **Score loop**, rubric frozen before the first edit (ten criteria, 0/1/2; stop at 18/20 with retained and fresh within 3, cap 4 rounds, plus a headless run): round 1 fresh 18 and 18 (ceilings 7, 9); round 2 retained 20, fresh 19 (ceilings 9, 8), stop rule met.
  - **Headless replay** (worktree at `3ed85ec2`, `--plugin-dir` this checkout, sonnet, told to resume after step 8, about US$3.70, 40 turns): five walkers found four of the five known dead ends (blank Desktop pane, new upload flag, a citation resolving from one folder only, the missing task-index link) plus new ones, and missed the press-timeout test and the allow-pattern leak. Replaying a skill change at a commit whose defects are already known, then counting how many it finds, measured the change better than either judge.
  - `refresh-instructions/SKILL.md` ended at 4,984 tokens, so three incident passages moved to `references/process-details.md` (§ Budget figures, § Losses past every count, new § Checking a CLAUDE.local.md; since 26/12/2026 the last two are in `references/verifying.md`, as § Losses the between-pass reviewer exists for and § Re-measuring); the next rule there needs something moved out first.

- **`refresh-instructions` on the root `CLAUDE.md` (2026-10-16): 69,891 → 40,585 B, with the mod's rules moved out to a new `hooks/CLAUDE.md` (16.4 KB).** Pass 1 (`update-claude-docs` rewrite) moved the 16 KB "The Mod" section verbatim into `hooks/CLAUDE.md` (a nested CLAUDE.md, precedent `tools/remote-cli/CLAUDE.md`) and regrouped the 19.5 KB Authoring Checklist into six moment-named subsections (54,645 B). Pass 2 (`condense-claude-md`, one agent per file) cut incident narrative to rule, figure and date (40,487 B; hooks 15,830 B). Pass 3 (`unhobble-instructions`) changed little on root and gave `hooks/CLAUDE.md` five moment-ordered subsections. Two pass-3 defects were caught by reading against the pre-pass copy, not by the reports: the hooks agent dropped the Desktop picture facts (`Svg` Desktop-only, `Image`/`Raster` terminal-only, the 131,072-character `source` cap, the `sips` copy) and the root agent loosened the "3+ skills → `_shared/references/`" threshold in one file while `docs/ARCHITECTURE.md` and the `code-simplifier` agent still carry it (reverted). A backtick-term check bounded to one line, run as a locator rather than a verdict, found the dropped facts. **Unverified: whether `hooks/CLAUDE.md` actually loads when a session reads a `hooks/` file**; both files now say so and tell a reader to open it by hand before mod work until a `Loaded hooks/CLAUDE.md` or `/context` line confirms it.

- **`refresh-instructions` on `uiux` (a SKILL.md plus six references): only the unhobble pass applies, since no restructure or condense skill owns a SKILL.md.** One haiku pass cut `SKILL.md` 29,070 → 14,726 B into three new references and reported every incident moved and every Tell converted. Reading the result found an invented incident, invented procedures, a reversed rule (calling a supplied prototype "a behaviour reference" is the mistake the original warns against), a misattributed license line and a false merge claim; `/done`'s code-reviewer found five more the first read missed (another reversed test, a dropped approval gate, three homeless incidents), and its product-reviewer three triggers moved behind pointers. All patched; the incidents live in `uiux/references/design-incidents.md`. Same profile as the 2026-09-25 record below: haiku's unhobble pass on a judgement-dense file fabricates and reverses while reporting success; the meaning-read against the original, not the report, is what caught it, and the first read still missed half.

- **All eight findings of the 2026-09-29 `/done` review (1.317.0 to 1.332.0) are closed (29/11/2026, 1.509.0).** Two were already fixed, the pre-commit `.DS_Store` and CHANGELOG checks were built, and Syafiq picked "fix all five" for the rest: `task-summary` names `condense-task-doc`'s per-file split for one oversized theme file; `continue-session` writes conversation-only decisions into the doc before the paste; `casual-message` keeps one `- ` line per dated step in a timeline; two-sentence rows and hashes-only-in-Last-Session are back in `templates.md`; old CHANGELOG entries name `/agent-setup` and no private product. Score loop 17, 16, 17/20, ended by its 3-round cap; a headless haiku `continue-session` run wrote a chat-only decided and open point into the doc as intended.

- **Haiku's failure profile on a full three-pass refresh of a 14-file instruction set** (global `CLAUDE.md` + 10 companions + 3 references), every pass verified against snapshots:
  - Restructure: 4 of 13 runs on small companions added group headings over 3–6 entries and were reverted.
  - Condense: nearly every run needed patches. Three runs were reverted outright: two claimed moves they never made, and one cut the measured figures a hot file cites by name.
  - Unhobble: four runs failed outright. One invented a false unifying cause, one claimed a table moved when nothing was written, one deleted protected config keys, and one dropped facts restored an hour earlier.
  - Sonnet: the three re-runs needed no correction.

  The user's standing preference is haiku by default, with one tier up only for a pass that fails (memory, and `haiku` 1.321.0). This record is the evidence for that trade-off, not a reversal of it.
- **Four agents stalled at the 600 s stream watchdog mid-pass.** Two of them had already written partial edits. `SendMessage` with the file's current byte count resumed all four to completion, so a stalled agent can be resumed rather than re-dispatched.
- **2026-10-10: this doc set and the global `CLAUDE.md` got a full three-pass refresh on haiku, and `verification-rigor.md` (50 KB) was split by topic.** The set went 162 KB → ~146 KB with all 49 decisions and 64 index rows kept; `verification-rigor.md` became `verification-rigor.md` (10 decisions) + `unhobble-rule-writing.md` (8), text moved word for word. A second condense on `bloat-generator-fixes.md` found nothing to cut, which is the expected result once one condense and one unhobble have run.
  - **Pass 2 cut inside ADRs and pass 3 had to put some back:** on `structural-mechanics.md` and `verification-rigor.md` the condense trimmed rejected-alternative parentheticals, quoted wording and a "reason not to split" that change what a reader concludes; the unhobble agent restored them by comparing against the pre-condense copy. Give the unhobble pass the pre-condense file and the instruction to restore, since nothing earlier checks the condense for that.
  - **An unhobble pass softened a hard rule in the global `CLAUDE.md`** ("Use `Edit` for all file changes; shell is for reading only" → "Prefer `Edit`") because it read the rule as contradicting the later "when a script is right" paragraph. The file's own text says that rule does not fire from recall, so the softening was reverted and the exception was written into the sentence instead. A rule recorded as failing from recall belongs on the protected list by name.
  - Review findings from this refresh still open are in Next Steps § Citations to fix.


**Prior sessions (2026-08-11 → 2026-09-03)** — facts with no other home; the rest is in the ADRs and the CHANGELOG. Retiring a rule's *prescription* does not retire what it already produced: the `**Tell:**` convention left 17 residual instances across four files after the last instruction producing them was removed. Version drift reached its 10th recurrence, both from concurrency and from a single session drifting four versions at once. `ship` Step 4's extraction once violated D-deferral-is-not-delivery (moved triggers with their procedure); restored inline. Doc set peaked at 1,207 lines / 163KB (3.5× budget) before splitting.

---

### 2026-12-09: the 4,000-token sweep (1.578.14 to 1.578.23)

Syafiq asked that every skill above 4,000 tokens (21 of 75) be refreshed so each improves or is retained: safe cuts plus a Tell only where its rule names the same concrete symptom. Waves of three, one `haiku` agent per file per pass, fresh `sonnet` reviewers that also answer his real prompts from the old and new file.
- Seven waves, 1.578.14 to 1.578.23, each wave's before and after token counts are in its CHANGELOG entry. Pass 3 changed nothing on `condense-task-doc`, `done`, `uiux`, `taste` and `setup-playwright`; it left `score-loop` 42 tokens larger (two added reasons came back out) and one `emil-design-eng` edit narrowed a quoted rule (reverted).
- The first audit's byte-share guesses were wrong for four skills it called retain-only or risky: count with the tokenizer per passage.
- Lessons: an `Edit` with an empty `new_string` eats a newline and fuses list items; Pass 3 added reasons that changed an action or cited nothing, so its brief asks for a quoted repo source per reason; reviewers restored 12 Tells and 3 inline guards.

### 2026-12-22: the full unhobble pass (1.599.0)

Syafiq asked that `refresh-instructions` leave every skill "completely unhobbled", then that a negated order ("do not X") counts as hobbled too (decision: `D-negation-same-hobble` in `decisions/unhobble-rule-writing.md`). All 78 non-private `SKILL.md` files, the seven agent templates with their generated agents, the plugin `CLAUDE.md`, `docs/` and `hooks/CLAUDE.md` went through it; vendored `emil-*`, `impeccable` and `taste` kept line order for a three-way merge, with a dated line in each `SOURCE.md`.
- Gate checker before every install, Sonnet for the rewrites, Haiku for the before/after tests and the 290-line negation classifier; a Haiku condense stage was skipped for files already under about 8 KB.
- Kept open on purpose: the `decisions/` records, plus the per-skill behaviour test (Next Steps).
- 1.599.1 follow-up: the `references/` trees and `hooks/RULESET.md` were unhobbled the same day: 223 files by in-place Edit of a copy per batch, gated by `check_after.py`, then six report-only Sonnet reviewers and six fixers restored lost conditions, hard stops and invented reasons. `unhobble-instructions/references` was left alone (its before/after examples are the method), as were 40 files with no instruction lines.

## Next Steps {#next-steps}

**Every row here states a number or a path that nothing re-checks.** Measured 2026-09-12 against the live tree: of twelve open rows, five asserted a figure or a file location that had since moved, and each still read as current. Four of those five were closable or already fixed. A backlog row decays exactly like the static facts this doc warns about elsewhere, with one difference that makes it worse — a deferral reads as a decision to postpone real work, never as a decision resting on a stale number. **Re-measure a row before planning against it, and put the date of the measurement in the row.**

**Automated gates**
- [ ] Run a Haiku `score-loop` over `/commit push`, `/ship`, `/pull-db` and one agent template after 1.599.0: the stops moved from commands to reasons, and only `ship`, `done`, `read-summary` and four early skills had a before/after run.
- [ ] Watch the arrival-rate gate's impact (Quick Start blocker 3).
- [ ] 🟢 4,000-token sweep done (Last Session 2026-12-09). Skills still above 4,000 tokens are mostly rules and Tells: the next lever is moving a rule out, not condensing. Re-measure with the tokenizer first.
- [ ] Confirm `hooks/CLAUDE.md` loads: in a new session, read a file under `hooks/src/` and check `/context` (or the harness's `Loaded` line) lists it. If it does not, move its rules to a `.claude/rules/*.md` with `paths: hooks/**` or back into the root `CLAUDE.md`.

**Pointer reachability (deferred)**
- [ ] Re-test the reader-task walk on the two dead-end shapes added after its replay ("a rule stated in only one of two files", "a cause that reads as the environment"): replay at `3ed85ec2` as in Last Session (08/12/2026) and check the walkers now find the allow-pattern leak and the press-timeout test. Also unmeasured: whether a `refresh-instructions` pass agent really skips the walk and leaves it to step 8b (1.571.1).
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
