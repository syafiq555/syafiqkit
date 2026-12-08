<!--LLM-CONTEXT
Status: ✅ Method proven on 13 sources (#10 the 2026-10 comparables survey, #11 the impeccable/taste-skill pass, #12 Emil Kowalski's motion skills and a three-tips video, 21/11/2026, #13 the owner's own UI sessions plus a design-skill survey, 22/11/2026) — on 2026-09-15 the `superdesign` plugin (MIT) graded as a fourth pass on `uiux`: four capabilities adopted from a source that is ~90% unusable CLI mechanics, and a pointer to an external plugin caught as a dependency the domain had already rejected; on 2026-09-07 the `ui-ux-pro-max` repo read whole as a third pass on `uiux` (six judgements adopted, one of ours softened, the catalogs rejected; one agent finding was the inverse of its cited row), on 2026-09-05 a survey of community UI/UX skills plus primary design guidance, graded per capability into a second pass on `uiux` (three capabilities adopted, five research figures rejected as unverified), the Claude-5 article (2 of 9 claims adopted), a `/doctor` report (0 of 3 live-state flags survived re-measurement), the plugin's own corpus (14 of 24 skills clean; 3 agent findings disproved), a consumer's run that graded the grader (D59/D61), the official `frontend-design` plugin (first source that was a usable artifact, graded per-capability into depend/adapt/build), and on 2026-08-20 Anthropic's live reference docs for CLAUDE.md, skills and subagents — the first source whose claims are MECHANISM rather than advice, so 10 of 12 local statements were wrong or silent and none could be rejected on local evidence
Domain: plugin-maintenance/external-guidance
Gotchas: see "Gotchas that will trip you" in Quick Start below — this line is a pointer, not a copy
Related:
  - ../doc-condensation/current.md (owns D54 and every skill-density decision this evaluation fed, plus D63 — the later-found scope boundary on the judgment-over-prescription claim)
  - ../agent-architecture/current.md (sibling feature — agent delegation + verification rigor)
  - ../madr-structure/current.md (sibling feature — the MADR format itself)
  - ../output-style-hook/current.md (sibling feature — the ayghri/i-have-adhd source: findings adopted, structure rejected)
Last updated: 2026-12-08: source #20, @uidesignmahsa's 22 app redesigns made `uiux`'s standing redesign recipe, 1.575.0 and 1.575.1 (`decisions/source-20-mahsa-redesigns.md`). Before that, 2026-12-07: source #19, a reel's inspiration sites by craft graded into 1.545.0 and 1.545.1 (`decisions/source-19-craft-sources-reel.md`). Before that, 2026-12-05: source #18, a reel's single-purpose design galleries and animos.app graded into 1.523.0 to 1.523.2 (`decisions/source-18-part-galleries-animos.md`). Before that, 2026-12-04: source #17, sharp-search and how others read blocked sites, graded into `tools/webread-mcp` (`decisions/source-17-sharp-search-web-access.md`). Before that, 2026-12-03: source #16, an anti-slop roundup (Hallmark, unslop, galleries, social frameworks) graded into 1.515.0 and 1.515.1 (`decisions/source-16-anti-slop-roundup.md`). Before that, 2026-11-27: source #15, three design reels graded into 1.487.0 (shop header rule in `uiux`, three `emil-animate` recipes), scored 19 and 20 of 20 (`decisions/source-15-reels-header-motion.md`). Before that, 2026-11-22: source #13, the owner's UI sessions mined and a design-skill survey graded into 1.465.0 (`uiux` check-render and design probe, fix-then-show, `impeccable` 4.10.0, `taste` 2.5.1), scored 20/20 by both judges (`decisions/source-13-ui-handling.md`). Before that, 2026-11-21: source #12, Emil Kowalski's motion skills vendored and a three-tips video adopted, scored 20/20 in a score loop (`decisions/source-12-motion-and-composition.md`). Before that, 2026-11-16: the consumer's 22 findings graded (`decisions/applying-verdicts.md#D-consumer-22-graded`). Earlier the same day, the design-skill merge reverted (`decisions/source-11-design-skills.md#reverted`). Before that, 2026-11-15: the merged `uiux` checked in fresh sessions (`#checks`). Before that, 2026-11-15: source #11's `taste` and `impeccable` merged into `uiux` as modules beside a new `taste-web` (2.5.1), nothing removed (`decisions/source-11-design-skills.md#modules`). Before that, 2026-10-20: source #11 vendored whole as `taste` and `impeccable`, design-request routing decided (`#vendored`). Before that, 2026-10-10: `applying-verdicts.md` split by topic into four files (routing table under Key Technical Decisions). Before that, 2026-10-09: source #11, `impeccable` and `taste-skill` graded into a fifth pass on `uiux` (1.373.0: critique mode, generic-look list, design read, stop rule). Before that, 2026-10-08: source #10, whole-plugin comparables survey (decisions/skill-survey-2026-10.md); found the hook-output cap breach. Before that, 2026-09-15: source #9, `superdesign` graded per capability into a fourth pass on `uiux`: a mostly-unusable source can still carry four adoptable judgements, and a pointer naming an external plugin is a dependency rather than a citation
-->

# Plugin Maintenance — Evaluating External Guidance

## Quick Start (read this first in next session)

**Where we are**: The method for judging outside guidance — a vendor article, a blog post, a tool's audit report, a vendor's own reference docs — against this plugin's measured evidence, plus the record of six evaluations. The answer is never "adopt" or "ignore"; it is a per-claim verdict with the measurement that decided it. Where the source is a usable artifact rather than advice, the verdict carries a build decision (depend / adapt / build) that can differ per capability.

Source #6 (2026-08-20) was the first of a different kind: Anthropic's live reference docs for CLAUDE.md, skills and subagents. **A mechanism source cannot be rejected on local evidence** — when the harness changes, a correct rule becomes wrong with no edit, no diff and no failing check. 10 of 12 local statements were wrong or silent; two came back already-correct and are the control proving the pass wasn't confirmation-shaped.

Source #11 (2026-10-09) was two design skills, `impeccable` and `taste-skill`, adopted into `uiux` as 1.373.0 (a critique mode, a generic-look list, a design read, a stop rule, a marketing-page reference). The full verdicts are in `decisions/source-11-design-skills.md`. Both were then vendored whole as `taste` and `impeccable` (1.406.9), and the user settled who owns which design request (same file, `#vendored`). On 2026-11-15 the owner merged them into `uiux` as modules (`#modules`) and on 2026-11-16 reverted the merge (`#reverted`, evidence in `#checks`). The three are separate skills again, routed by `#vendored`; `done` merges their reviews into one score and `taste` now carries 2.5.1's scroll scenes (`#after-revert`). A Sonnet retest on the restored skills ran `taste`'s procedure through to its inspector (same section). Nothing is open on source #11.

Source #12 (2026-11-21) was Emil Kowalski's skills repo and a three-tips design video. Eight skills vendored whole as `emil-*` (MIT) and reached through `uiux` (motion inside any polish) and `done` (its own Motion step), because Syafiq's prompts never say "animate"; the video's moves went into `uiux/references/composition-moves.md` and `taste`'s layout reference. Scored 17 then 20 of 20 in a score loop with fresh-session trigger tests. Pushed (the `emil-*` skills are on origin/master); open: `uiux` and `done` sit past the 5,000-token re-attach point. Details in `decisions/source-12-motion-and-composition.md`.

Source #13 (2026-11-22) was the owner's own 60 days of UI sessions, mined for where he corrected Claude (redesigns delivered as polish, design skills only auditing, defects he found by eye after Claude had looked, generic results, slow passes), plus a survey of published design skills. It became 1.465.0: `uiux` gained a measured screen check (`scripts/check-render.mjs`), a design probe, a six-step pass that fixes and shows before and after, and `uiux/app-kit/` (taste 2.1's app tools); `impeccable` moved to 4.10.0 and `taste` to 2.5.1 wholesale. Scored 17/18 then 20/20 by a retained and a fresh judge with headless sessions given the owner's words. Open: sibling-skill hand-offs held in one confirmation run only after becoming commands. Details in `decisions/source-13-ui-handling.md`.

Source #14 (2026-11-24) was a 20 s poster-tips video (@createwithalena): boring → change the layout, doesn't stand out → exaggerate the scale, plain → add detail, no focal point → contrast. Graded as judgement. `uiux/references/composition-moves.md` was re-indexed by the complaint a user makes, with the two new moves added and `taste`, `uiux`'s critique and `done`'s design review pointing at it, since `taste` 2.5 lost its own copy; check-render gained blurred captures. Shipped 1.468.0 (score loop 18 to 20 of 20) and 1.468.2. 1.468.3 to 1.468.17: `taste` bends for a move on a section marked `data-move` (Syafiq's call), both its checkers excusing only that section's heading and subject; a 15-round score loop stopped at 19 and 18 of 20 by the owner's call, the remaining points fixed unscored. Details in `decisions/source-14-symptom-moves.md`.

Source #15 (2026-11-27) was three reels (audio transcribed, frames read): a store header that hides on scroll down and returns on scroll up, a golden-ratio type scale, and ten animation hacks. Each tip was graded against the skills first: eight were already covered, four went in as 1.487.0. `uiux` gained the shop header rule in `references/mobile-first.md` § Navigation. Its primary source is a Proof3 test on Joseph Joseph published by Mida: revenue per user +15.55%, purchases +6.27%, desktop and tablet only. The reel showed phones, so phone use is marked inference. `emil-animate` gained a refused-submit shake, an `interpolate-size` accordion with a tested JS fallback, and a theme switch without a colour flash. `emil-review-animations` checks all three, and `uiux` routes "motion nobody calls motion" to the recipes. Score loop: 16 and 17, then retained 19 and fresh 20 of 20. A code reviewer in the same round caught two defects both judges had passed. Shipped as 1.487.0 (c929046 on origin/master). Details in `decisions/source-15-reels-header-motion.md`.

Source #16 (2026-12-03) was a pasted roundup: five "Claude design plugins", five paid UI sites, twelve inspiration galleries and ten social-post frameworks. Only Hallmark (MIT) and unslop (CC BY 4.0) carried liftable method. `uiux` gained eight AI-look tells with a diff grep, and a redesign now shows a five-line direction (product, character, world, moments, signature) and waits for the user's yes (Syafiq's pick). Six curl-readable galleries live in `uiux/references/case-study-research.md`, which `taste` uses for one non-hero move. `taste` got the speck grain recipe. `carousel-builder` now writes copy with AIDA, FAB, STAR, SCQA or PREP and seeds a starter banned-word list. Score loop 16 then 15 of 20 (cap two rounds). Details in `decisions/source-16-anti-slop-roundup.md`.

Source #17 (2026-12-04) was the `Belluxx/sharp-search` repo (a search and fetch MCP "that passes bot checks") plus surveys of open-source fetchers, per-site routes for Reddit, TikTok, Shopee, Lazada and others, and paid services. Kept: sharp-search's fetch ladder (browser look, then the Facebook and Slack link-preview agents), its per-hop SSRF guard and its hard-site test list. Rejected: its Docker SearXNG search, running a site's JavaScript locally, and its one-run benchmark. Built as `tools/webread-mcp` (on for Syafiq only), with a Reddit `.json` route, block-page verdicts and untrusted wrapping that sharp-search lacks. Details and Syafiq's decisions in `decisions/source-17-sharp-search-web-access.md`.

Source #18 (2026-12-05) was a reel listing nine single-purpose galleries, plus animos.app. Each gallery was adopted for the part it serves (nav, hero, call to action, bold phone sites, interactions and share images, dashboards, social posts), and Refero's DESIGN.md pages became one direction source a user asks for, since its robots bar AI crawlers by name. They live in `uiux/references/case-study-research.md` § Galleries by the part, with a written note per part. animos gave three moves, built as `motion-clip`'s `showcase` beat. Score loop 18/20 from a fresh judge, then tried on GB Mart's campaign templates, where two of three findings were built. Details in `decisions/source-18-part-galleries-animos.md`.

Source #19 (2026-12-07) was a reel of inspiration sites in nine crafts (components, text animation, fonts, 3D and scroll, colours, sections, backgrounds, general, sounds). 15 new sites went into `uiux/references/case-study-research.md` § Sources by craft, which `uiux`'s research dispatch and its motion routing now point to; five were already listed, and three (Kawaii Design, Animation Dictionary, Super Visuals) had no address found. A fresh Sonnet session given "/syafiqkit:uiux the background on my landing page hero looks flat and the fonts look default" opened the section and answered from it. Nothing is open. Details in `decisions/source-19-craft-sources-reel.md`.

Source #20 (2026-12-08) was a designer's whole Instagram, @uidesignmahsa: 99 of 135 posts pulled (22 app redesigns, the rest tools, tips and personal), catalogued by eight haiku agents from images, reel frames and Whisper transcripts. Her method became a standing rule in `uiux` for every pass, admin screens included with the extras trimmed (Syafiq's call): name what is wrong, a "so you can" job per fix, the subject, its one action and the deciding figure lead. `uiux/references/redesign-recipe.md` holds a screen-and-job lookup, the seven steps with admin forms (Carbon, Atlassian, NN/g quoted), her measured sizes, the 22 examples and a worked admin example; her look is the light-only `glance-first` style for the `consumer` and `wallet` kinds. Shipped as 1.575.0 and 1.575.1; score loop fresh 20/20 in round 8, then applied to four GB Mart screens. Open: the ceiling ideas in the decision record's § Left. Details in `decisions/source-20-mahsa-redesigns.md`.

Source #7 (2026-09-05) was a survey rather than a single document: eight published UI/UX skills and a set of primary design references, retrieved by two haiku research agents and graded per capability into a second pass on `uiux` (D-second-pass-on-uiux). Every cited URL resolved, and five of the agents' figures were still wrong — a real page about the subject carrying a different number.

Source #8 (2026-09-07) was one of source #7's eight, read whole this time: the `ui-ux-pro-max` repo (its docs site is an unofficial translation and client-rendered, so unreadable by curl). Three haiku agents split the skill body, the data files and the docs. A catalog-first source graded into a procedure-first skill yields the judgements the catalog encodes — write the system down, name who a look is wrong for, mode and density keyed to the job — and none of its rows (D-third-pass-on-uiux). One agent quoted a guideline's Don't column as its Do.

**Immediate next actions (in order)**:
0. **The ceiling is clear, and the drift that reopened it was partly a bad ruler — re-measured 2026-09-12. Superseded: four skills were over it again on 2026-09-29, so the current state lives in `../doc-condensation/current.md` blocker 5.** All **38** skills are under 5,000 real `cl100k_base` tokens; the largest are `haiku` 4,837, `agent-setup` 4,655, `unhobble-instructions` 4,566. So `agent-setup` is **not** "marginally over" as recorded here, and the 2026-09-11 report of five skills drifting back over was inflated by estimating tokens as `bytes/4`, which over-reports this corpus by ~12% (more on denser files) and flags three non-breaches. The underlying point survives and is the reason to keep this row: **"cleared" is a measurement with a date, not a settled state** — files do grow, `unhobble-instructions` really did reach 5,119 (119 over) before a reorder pass, and no check reports a re-crossing. What this wants is a recurring measurement **taken with a tokenizer**, since the estimator's error is one-directional and therefore always presents as a breach to fix rather than as a ruler to doubt.
1. ~~Condense `decisions/applying-verdicts.md` — it passed its 300-line budget with the source #7 entry and now holds twelve decisions.~~ — done 2026-10-10: split by topic into four files, each decision moved whole (routing table under Key Technical Decisions).
2. ~~Grade the consumer's 22 findings~~: done 2026-11-16 (`decisions/applying-verdicts.md#D-consumer-22-graded`): two still-live defects fixed (`hobby-review`, `brainstorming`), nothing else to act on.
3. Reply to the consumer on their sequencing question (companion dirs first). Draft in `## Next Steps`; Syafiq sends it, since who they are is not recorded here.
4. Re-read source #6's facts against the live pages before relying on them in a future session — each carries its page and the date it was read, because that is the only thing that ages.

**Gotchas that will trip you**:
- **Generic advice describes a different SYSTEM, not just a different opinion** — match the advice's assumed dynamics against yours before weighing its merits, see D55
- **A vendor's claim about its own tooling still needs running, and two tools can share a name** — `claude doctor` (CLI) ≠ `/doctor` (in-session); one is installation health, the other a 10-check audit, see the Bugs Fixed row
- **A report's numbers are a snapshot of when it ran — re-measure before acting; 3 of 3 live-state flags failed** — the one marked **Remove** would have disabled a server used 3 days earlier, see D56
- **A report generated in ANOTHER project names paths that do not exist here — but provenance is not staleness** — a user-scope MCP server reads as another project's row while being live in every project; run both checks, see D56
- **A raw duplication count is not duplication** — 13 files shared a table *format*, not a rule; opening three settled it, see D55
- **An agent's finding is a hypothesis whose line numbers are usually right even when the claim is wrong** — that is what makes it convincing; 3 of this corpus's findings died on re-reading the cited lines, see D59
- **A "cold path to extract" that every invocation reads is hot path** — the commonest way a density pass becomes D50's treadmill, see D59
- **A mechanism fact expires silently; it is never refuted** — advice graded in July stays graded, a harness fact read in August can be false by October with nothing to signal it, so each one carries its source page and read date (D-source-6-harness-drift)
- **A pointer defers a rule and never delivers one — there is no loader** — a `📖` is a suggestion the reading model may decline, so extraction trades certainty for probability; name the trigger and use `${CLAUDE_SKILL_DIR}` for an absolute path (D-pointers-are-suggestions)
- **What falls past a skill's 5,000-token cut matters more than how far over it is** — reordering is strictly better than extraction, since content moved above the boundary is certain to survive (D-reorder-beats-extract)
- **A check that can never pass is as broken as one that can never fail, and reads as a crisis** — 38 of 127 pointers reported broken when two were; the failure rate itself was the tell (D-agent-broke-its-own-pointer-check)
- **The plugin's own ADRs outrank an external claim when they disagree, because they were measured here** — D23→D50 already ran the article's headline experiment, see ../doc-condensation/current.md
- **A source that is a working artifact gets a build decision per capability, not one verdict** — depend / adapt / build can all be right for different parts of the same plugin, see D-fork-the-gap-not-the-source
- **An official plugin's DEFAULT can be inverted for your use even when its content is good** — greenfield "invent a palette" applied to an existing app produces the inconsistency it exists to prevent; a wrapper inherits that no matter how the trigger is worded
- **A research agent's figure is graded by finding the number on the page, never by finding the page** — every URL resolved and five figures were still wrong, two attributed to a page carrying a different number, see D-second-pass-on-uiux
- **A figure found on the page can still be the row's counter-example** — an agent reported "150–300ms (guideline 8)" from a row whose Don't column says not to present that range as a requirement; read the column, not just the cell, see D-third-pass-on-uiux
- **A catalog source is graded for the judgements its rows encode, never for the rows** — a category-to-look table is the stock-look machinery a judgement skill exists to interrupt, see D-third-pass-on-uiux
- **A growth ranking counts a file created in the window as having grown by its whole length** — the top-ranked entry is then an artifact that hides the real grower, see D61
- **An instruction naming a path under `tasks/` is unfollowable off this checkout — `tasks/` is not shipped and installs are version-scoped** — there is no absolute path that fixes it, see D61

**Success looks like**: every claim in a piece of guidance carries a verdict (adopt / already adopted / reject / unverified) and the command or ADR that decided it — no claim left as an impression.

---

## Overview

External guidance arrives regularly — a vendor article, a framework blog, a colleague's "you should be doing X." It is usually right *somewhere* and wrong *here*, and the failure mode is treating it as either gospel or noise. This feature holds the method for grading it claim-by-claim against local evidence, plus the record of each evaluation.

Sources graded so far. On 2026-07-27: Anthropic's *"The new rules of context engineering for Claude 5 generation models"* (D55), an in-session `/doctor` health report run in a different project (D56), and the plugin's own 24-skill corpus (D59) — the first time the method was pointed inward rather than at an outside source. Then a real consumer's audit run (D61), and on 2026-08-11 the official `frontend-design` plugin (D-fork-the-gap-not-the-source) — the first source that was a working artifact you could depend on rather than advice to weigh, which is what made the verdict a build decision. On 2026-09-05 a survey of eight community UI/UX skills and primary design guidance became a second pass on the same skill (D-second-pass-on-uiux), starting from what use had shown `uiux` lacked rather than from what any one source offered.

---

## Architecture / Data Model

The method is four steps, in order. Steps 1-2 are cheap; step 3 is what makes the verdict defensible.

1. **Enumerate the claims discretely.** A 9-claim article gets 9 verdicts. Prose summaries hide the claims that are already adopted and the ones that are false.
2. **Measure the corpus before judging.** Per-artifact size, density, and arrival rate — never impressions:
   ```bash
   # per-file density (bytes/line), the hot-path signal
   for f in skills/*/SKILL.md; do echo "$(echo "scale=1;$(wc -c<$f)/$(wc -l<$f)"|bc) $f"; done | sort -rn
   # emphasis dilution
   grep -rc '⚠️' --include='*.md' skills/ .claude/agents/ CLAUDE.md | awk -F: '{s+=$2} END {print s}'
   # arrival rate — the number that decides density-vs-rate arguments
   git log --since="7 days ago" --numstat --format='' -- 'skills/**/*.md' \
     | grep -E '^[0-9]+\s+[0-9]+' | awk '{a+=$1; d+=$2} END {printf "added %d removed %d net %+d\n", a, d, a-d}'
   ```
   ⚠️ Ranking files by that net figure needs the disqualify-in-window-creations step D61 added (`audit-instructions` Step 1, before that skill's 2026-08-01 removal) — a new file's whole length otherwise counts as growth and ranks it first. Any future re-run of this measurement needs the same guard reimplemented.
3. **Grade each claim against a local ADR or a command — not against plausibility.** Four verdicts: **adopt**, **already adopted**, **reject** (name the ADR or decision that refutes it), **unverified** (the claim is about a tool; run it).
4. **Record the verdicts.** A rejected claim returns in six months wearing new words; the verdict table is what stops it being re-litigated from scratch.

---

## Files

Key files where evaluation outcomes landed: `doc-condensation/decisions/structural-mechanics.md` (D54), `update-plugin` and `done` (Gates B/L), `uiux/` for adopted source claims (v1.240.0, v1.242.0).

---

## Task Status

All tasks completed. See ADR records for details.

---

## Key Technical Decisions

Which file holds which decision (split by topic on 2026-10-10; each decision lives in exactly one file):

| File | Holds |
|------|-------|
| `decisions/grading-method.md` | How to reach a verdict: D55, D56, D59 |
| `decisions/applying-verdicts.md` | How to act on a verdict: D-fork-the-gap-not-the-source, D-verdict-records-lever, D61, D-consumer-22-graded, D-source-6-harness-drift, D-paths-glob-readopted-from-the-docs-that-were-already-rejected, D-second-pass-on-uiux, D-third-pass-on-uiux |
| `decisions/reattach-ceiling.md` | The 5,000-token re-attach ceiling: D-ceiling-found-not-yet-cleared, D-pointers-are-suggestions, D-reorder-beats-extract, D-ceiling-pass-two, D-ceiling-cleared, D-ceiling-crept-back (17/11/2026: `done`, `ship` back under) |
| `decisions/agent-and-edit-traps.md` | Traps in trusting a check, an agent or a scripted edit: D-agent-broke-its-own-pointer-check, D-scripted-anchor-matched-the-wrong-occurrence, D-a-model-that-declines-a-rule-reports-it-as-absent |
| `decisions/house-style-ownership.md` | Whose CLAUDE.md shape the skills enforce: D-rewrite-skills-branch-on-file-ownership, D-house-style-applies-everywhere |
| `decisions/skill-survey-2026-10.md` | Source #10, a whole-plugin comparables survey: the hook-cap finding, verified figures, borrowable candidates |
| `decisions/source-16-anti-slop-roundup.md` | Source #16, Hallmark, unslop, inspiration galleries and social frameworks: per-item verdicts, where each landed in `uiux`, `taste` and `carousel-builder`, the score loop and headless checks |
| `decisions/source-19-craft-sources-reel.md` | Source #19, a reel's inspiration sites by craft: per-site verdicts with the address checks, the three not found, where they landed in `uiux` |
| `decisions/source-18-part-galleries-animos.md` | Source #18, nine single-purpose galleries and animos.app: per-site verdicts with access and robots facts, where each landed, the checks, and the GB Mart trial |
| `decisions/source-17-sharp-search-web-access.md` | Source #17, sharp-search graded part by part, the per-site disguise matrix measured on this Mac, the open-source, per-site and paid-service surveys, the steering options, and Syafiq's decisions behind `tools/webread-mcp` |
| `decisions/source-13-ui-handling.md` | Source #13, the owner's UI sessions and a 2026-11 design-skill survey: the five failure patterns with quotes, why each mechanism (check-render, design probe, fix-then-show, full re-vendors, app-kit), the frozen 20-check rubric and its two rounds |
| `decisions/source-12-motion-and-composition.md` | Source #12, Emil Kowalski's skills (eight vendored as `emil-*`, MIT) and a three-tips video: why they are copied whole and reached through `uiux` and `done`, the frozen score-loop rubric and its rounds (17 then 20 of 20) |
| `decisions/source-11-design-skills.md` | Source #11, `impeccable` and `taste-skill`: what was adopted into `uiux` 1.373.0, what was rejected, what two review rounds changed; the later whole vendoring and its routing table (superseded); the 2026-11-15 merge into `uiux` as modules, with the earlier same-day "one entry, three engines" shape it replaced |

---

## Critical Gotchas

### Grading a claim

| Symptom | Cause | Fix |
|---------|-------|-----|
| Advice sounds obviously right and contradicts a local ADR | The advice assumes different system dynamics (edit frequency, who controls the artifact, what an arriving rule costs) | Name the assumed dynamics and compare to yours before weighing merits. A centrally-controlled prompt edited quarterly ≠ an incident-driven accumulator at 22 commits/week |
| A duplication count looks damning (`N files share this shape`) | A shared *format* counts identically to a duplicated *rule* | Open three of the N. Distinct content = not duplication, no cut available |
| A verdict has no command or ADR behind it | It is an impression wearing a verdict's clothes | Downgrade to "unverified" and go run the thing, or cite the ADR |
| A tool's report lists a finding as already-decided (a `Verdict` column, a **Remove** row) | Generated output arrives shaped as a to-do list, which reads as more settled than prose making the same claim | Grade it with the same four verdicts anyway. The formatting is not evidence |
| A report's flag contradicts a fix you know shipped | Its numbers are a snapshot of run time; a flag on a since-fixed file inverts rather than softens | Re-measure before acting. A stale metric arrives looking rigorous, which is worse than none |
| A report names paths that return nothing | It ran in a different project — `/doctor` audits the tree it was invoked in | Check provenance before treating any named path as actionable |
| A grading agent's finding cites a line number and reads as settled | Its line numbers are usually right even when its claim is wrong — that is what makes it convincing | Re-read the cited lines yourself before acting. Record disproved findings; a wrong finding costs more than a missing one |
| An agent proposes extracting a "cold path" to `references/` | A section read on every invocation (mode selection, a routing table) is hot path | Ask which invocations skip it. If none, extraction is D50's treadmill |
| A report's row looks like another project's, so you dismiss it | Provenance and staleness are different tests — an MCP server configured at **user scope** (`~/.claude.json` `.mcpServers`) is live in every project, and a missing `.mcp.json` proves nothing | Enumerate every config scope, then re-measure. Being right for the wrong reason teaches the wrong rule |
| A measurement's top-ranked file is one created inside the window | Its whole length counts as "added", so a brand-new file outranks every real grower and crowds out the signal | Disqualify in-window creations (`git log --diff-filter=A`) before ranking. **Tell: the reported growth equals the file's total length** — D61 |
| An instruction names a path under `tasks/` that resolves on this checkout | `tasks/` is not shipped to installs, and installs are version-scoped — no literal path reaches it, so the step is unfollowable exactly where it was written for | State the step as source-checkout-only, or route the write through the skill owning the ownership gate — D61 |

### Measuring before judging

Step 2's corpus measurement is where a verdict is won or lost, and its traps (a ratio that *rises* after a successful extraction · a stale size projection · line count reading healthy on long table rows) are owned by `../doc-condensation/current.md` — D50 and D54. Read them there before running the commands above; they are density decisions this doc consumes, not grading decisions it owns.

---

## Bugs Fixed

| Symptom | Root cause | Fix |
|---------|-----------|-----|
| Article credits `claude doctor` with rightsizing skills/CLAUDE.md "matching the 80% reduction" | The installed v2.1.220 CLI reports **installation health only** — version, platform, install method, search binary, auto-update status. No skill inspection, no CLAUDE.md analysis | Ran it before relying on it. Nothing in the plan was allowed to depend on it. A vendor's claim about its own tooling is still a claim |
| This doc's own prior wording read as "doctor does nothing," which would have discouraged running the useful one | **Two different tools share the name.** `claude doctor` (CLI) is the installation check above; in-session **`/doctor` is a 10-check audit** — memory files, plugins, MCP usage, hooks, context weight, version, denied commands | Distinguish them wherever either is named. `/doctor` is worth running; its *findings* still need local re-measurement before they count as verdicts — D56 |

---

## Last Session (2026-10-08)

Source #10: five haiku agents surveyed public comparables and case studies across every syafiqkit skill (`decisions/skill-survey-2026-10.md`). The one finding that mattered today was a mechanism fact, not advice: Claude Code's 10,000-char hook-output cap, which `hooks/RULESET.md` had exceeded since 2026-09-17. Fixed in `../output-style-hook/current.md`. Two agent figures failed the on-page check and were dropped.

## Prior Session (2026-09-15)

Source #9 (`superdesign` plugin, MIT): fourth pass on `uiux`, four capabilities adopted from a source that is ~90% CLI mechanics for a canvas product we don't use. Graded per capability as D-fork-the-gap-not-the-source prescribes — nothing about auth, payload budgeting, asset routing, resume state or Petite-Vue templates crossed over. What did: read the render *branch* not the import name; capture the before on a redesign; partial source yields invention wearing reproduction's clothes; never fabricate brand identity. A fifth insertion closed issue #28 (a one-word theme brief assembled as a costume) and is unrelated to this source.

**A pointer to an external plugin is a dependency, and `uiux` is the skill that exists because that was rejected.** Issue #28 asked for a `frontend-design` pointer; it went in as "load it alongside" and a reviewer caught that D-fork-the-gap-not-the-source had turned down exactly that in 2026-08-11, on the still-true ground that colleagues install syafiqkit without it. Resolved by making the restraint check self-sufficient prose inline and demoting the plugin to a named-where-installed resource — no `## Dependencies` row, since there is no longer a dependency to register. The general form: **a skill that ships to other people cannot route a step through something only some of them have**, and the tell is an instruction naming a plugin rather than an outcome.

**Converting a count to judgement can drop the act as well as the number.** Issue #28's suggested tell was "four or more separate things that exist because of the theme word"; house style bans mechanical thresholds, so it shipped as "several". The product reviewer's objection is recorded and unresolved: the count forced an *enumeration step*, and every other check in that section is phrased as an act to perform (blur the screen, read the variable names aloud) while the theme tell is now an end-state to notice. Live question for the next pass, not a settled call.

## Previous Session (2026-09-11)

Re-attach ceiling re-opened (five skills over after 2026-08-20 measurement); four returned under via `unhobble-instructions`. Three defects in those passes, each in a report that read careful: a `read-summary` rule loosened, a `haiku` pointer deleted, and a house-style rule dropped as "stated elsewhere" (false off-repo). Re-confirmed: deduped machinery survives in only one copy and a repo-wide grep is the check.

## Earlier Session (2026-09-07)

Source #8 (ui-ux-pro-max repo): six judgements adopted, one softened, catalogs rejected (D-third-pass-on-uiux, v1.242.0). Key finding: a figure on the cited page can be the row's counter-example — read the column, not just the cell.

## Earlier Session (2026-09-05)

Source #7 (survey of eight UI/UX skills): three capabilities adopted inline with reference files (D-second-pass-on-uiux, v1.240.0). Key finding: URL resolved does not grade the figure — verify numbers by finding them on the page.


## Next Steps

**Applying the method**
- [x] ~~Reuse D55's four-verdict table on the next piece of guidance~~ — done 2026-08-09, and the failure mode was arriving at the source without checking whether it had already been graded. See D-verdict-records-lever.
- [x] ~~The method has no trigger~~ — closed 2026-08-20. `update-claude-docs` Step 1 and `unhobble-instructions`' document-read both now say to search the project's decision records before adopting an outside source, phrased conditionally at the point the adoption decision is made.
- [x] ~~Re-run the fleet audit now that Step 1 disqualifies in-window creations~~ — moot: `audit-instructions` was removed 2026-08-01 (user decision). Its fixes (the disqualify-in-window-creations guard, the CWD-not-`-C` ownership probe) stay correct and worth reusing if the fleet-audit capability is ever reimplemented.

**From source #10**
- [x] ~~Ship the three built items~~ — shipped in 1.371.0 with the `RULESET.md` cut; colleagues re-run `/agent-setup` for the reviewer change. Outcomes per item in `decisions/skill-survey-2026-10.md`.

**From source #16**
- [x] ~~`taste` has no direction stop~~: done 03/12/2026 (1.515.3, Syafiq's call). `taste` run step 1 stops for the five lines on a complaint about an existing page; a fresh build runs through. Logged in `taste/SOURCE.md`.
- [ ] Offered, not built: turn `ai-look-tells.md`'s grep into a script `uiux` runs, and add carousel structure checks (slide 1 a hook, last slide an action).

**Ceiling maintenance**
- [ ] Decide whether the re-attach ceiling wants a recurring measurement rather than periodic clearing passes. `D-ceiling-cleared` held for three weeks before five skills drifted back over, and the re-crossing was found by accident while answering an unrelated question. The measurement is one command over `skills/*/SKILL.md`; the open question is where it should live so that it runs without someone thinking to ask.

**Doc health**
- [x] ~~Split this doc before grading source #6~~ — done 2026-08-20, ahead of grading it. `current.md` is now an index (174L) over `decisions/grading-method.md` (91L) and `decisions/applying-verdicts.md` (286L); the set total rose, confirming redistribution rather than deletion. **`applying-verdicts.md` is now the file to watch** — six decisions landed in one session and it sits near the 300-line budget.
- [x] ~~`applying-verdicts.md` passed the budget on 2026-09-05 (twelve decisions, over 450 lines). Run `condense-task-doc` on the set before the next source is graded; the superseded ownership-branch decision is the first candidate to collapse into its successor.~~ — done 2026-10-10: split by topic (routing table under Key Technical Decisions). `applying-verdicts.md` keeps seven decisions; the two house-style decisions moved together to `house-style-ownership.md`, unchanged, so the superseded one is not yet collapsed.

**Found when reviewing the 2026-10-10 split (not decided)**
- [x] ~~Source #11 verdicts lived only in the Quick Start paragraph~~ — done 2026-10-10: moved word for word into `decisions/source-11-design-skills.md` (routing row added), Quick Start keeps a two-line pointer.
- [ ] The Overview says "the record of six evaluations" while the Status line counts 11 sources, and "Sources graded so far" stops at the second `uiux` pass.
- [ ] `reattach-ceiling.md`, `agent-and-edit-traps.md` and `house-style-ownership.md` carry no `Gotchas` header line and, like `applying-verdicts.md` and `grading-method.md`, no `## Key Technical Decisions {#decisions}` wrapper, which every `doc-condensation` decisions file has.

**From the consumer's report (source #4)**
- [ ] Their sequencing call — build companion dirs first, as the prerequisite unblocking 5 of 6 routing verdicts — is sound and unanswered. Reply to them (grading of their findings: `decisions/applying-verdicts.md#D-consumer-22-graded`). Draft: "Your pick was right: create `.claude-companions/` first, then run `condense-claude-md` on each of your three CLAUDE.md files, which moves sections into companions. Of your 14 findings on the plugin itself, 10 were already handled by later releases, two we kept on purpose, and two were real and are now fixed (`hobby-review`'s gate count, `brainstorming`'s over-broad trigger). Update the plugin to 1.437.1 or later to pick those up." Send once 1.437.1 is pushed.

**Deferred / accepted**
- [ ] `/doctor`'s "can also fix issues" half is still untested — this run was read-only and nothing was applied from it. Accepted: it is user-run, and no verdict here depends on its fix mode.
