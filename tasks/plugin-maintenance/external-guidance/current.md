<!--LLM-CONTEXT
Status: ✅ Grading method proven on sources #1 to #29; verdicts live in the decisions files
Domain: plugin-maintenance/external-guidance; not here: skill-density and condense decisions → ../doc-condensation/
Gotchas (critical; full list in ## Critical Gotchas below):
  - A generic-advice claim describes a different system: match its assumed dynamics before weighing it (D55)
  - A research agent's figure is graded by finding the number on the page, never by finding the URL
Related:
  - ../doc-condensation/current.md (owns D54 and every skill-density decision this evaluation fed, plus D63: the later-found scope boundary on the judgment-over-prescription claim)
  - ../agent-architecture/current.md (sibling feature: agent delegation + verification rigor)
  - ../madr-structure/current.md (sibling feature: the MADR format itself)
  - ../output-style-hook/current.md (sibling feature: the ayghri/i-have-adhd source: findings adopted, structure rejected)
Last updated: 2026-12-31 (source #30: @glean_ux, card and form fixes, component inventory)
-->

# Plugin Maintenance: Evaluating External Guidance

## Quick Start (read this first in next session) {#quick-start}

**Where we are**: Outside guidance is judged per claim against measured local evidence: adopt, already adopted, reject or unverified, each with the command or ADR that decided it. A usable artifact also gets a build decision (depend / adapt / build) per capability. Sources #1 to #30 are graded; the record is under Sources graded and in the decisions files.

**Immediate next actions** (any order):
1. Reply to the consumer on their sequencing question (companion dirs first). Draft under Next Steps; Syafiq sends it, since who they are is not recorded here. It is ready to send (1.437.1 shipped long ago).
2. Test `learn-designer`'s installed-copy handling headless (Next Steps, Checks to run).
3. Re-read source #6's facts against the live pages before relying on them; each carries its page and read date, the only part that ages.

**Blocked**: none recorded.

**Success looks like**: each claim carries a verdict (adopt / already adopted / reject / unverified) and the command or ADR behind it, none left as an impression.

**Key facts for cold start**:
- `haiku/SKILL.md` is at 4,957 (measured 11/12/2026; 4,997 on 09/12/2026, 1.576.7) of its 5,000-token re-attach ceiling, so the next rule added there needs a trim first.
- A "cleared" ceiling is a dated tokenizer measurement, not a settled state: re-count with a tokenizer before calling a skill under it (the ceiling row in Critical Gotchas).

**Gotchas that will trip you**: see the [quick gotcha list](#quick-gotchas) under Critical Gotchas.

---

## Overview {#overview}

Outside guidance (a vendor article, a framework blog, a colleague's "you should be doing X") is usually right *somewhere* and wrong *here*. The failure mode is treating it as gospel or as noise. This feature holds the grading method and the record of each evaluation.

Sources graded before #6 are D-ids: the Claude 5 context-engineering article, a `/doctor` report and the plugin's own corpus (`decisions/grading-method.md`: D55, D56, D59), a consumer's audit run (D61) and the official `frontend-design` plugin (`decisions/applying-verdicts.md`: D61, D-fork-the-gap-not-the-source). The `superdesign` pass (#9) is under Sources graded.

---

## Sources graded {#sources}

- **Source #6 (2026-08-20)** was Anthropic's live reference docs for CLAUDE.md, skills and subagents, the first mechanism source. **A mechanism source cannot be rejected on local evidence**: when the harness changes, a correct rule goes wrong with no edit, diff or failing check. 10 of 12 local statements were wrong or silent (`decisions/applying-verdicts.md`, D-source-6-harness-drift).

- **Source #7 (2026-09-05)** was a survey rather than a single document: eight published UI/UX skills and a set of primary design references, retrieved by two haiku research agents and graded per capability into a second pass on `uiux` (D-second-pass-on-uiux). Every cited URL resolved, and five of the agents' figures were still wrong: a real page about the subject carrying a different number. Key finding: URL resolved does not grade the figure: verify numbers by finding them on the page. Details in `decisions/applying-verdicts.md#D-second-pass-on-uiux`.

- **Source #8 (2026-09-07)** was one of source #7's eight, read whole this time: the `ui-ux-pro-max` repo (its docs site is an unofficial translation and client-rendered, so unreadable by curl). Three haiku agents split the skill body, the data files and the docs. A catalog-first source graded into a procedure-first skill yields the judgements the catalog encodes: write the system down, name who a look is wrong for, mode and density keyed to the job, and none of its rows. Details in `decisions/applying-verdicts.md#D-third-pass-on-uiux`.

- **Sources #9 and #10** have no paragraph of their own.
  - **Source #9 (`superdesign`, MIT, 2026-09-15)** was the fourth pass on `uiux`, from a source that is about 90% CLI mechanics for a canvas product this plugin does not use. Four judgements were adopted (read the render branch, not the import name; capture the before on a redesign; partial source yields invention; never fabricate brand identity) and the rest rejected (auth, payload budgeting, asset routing, resume state, Petite-Vue templates). No decisions file holds its verdicts; `uiux/references/ai-look-tells.md` cites the source.
  - **Source #10 (2026-10-08)** was a whole-plugin comparables survey, whose hook-output cap finding (10,000 characters) is fixed in `../output-style-hook/current.md`; its verdicts are in `decisions/skill-survey-2026-10.md`. Two agent figures failed the on-page check and were dropped.

- **Source #11 (2026-10-09)** was `impeccable` and `taste-skill`. Parts went into `uiux` as 1.373.0; both were then vendored whole (1.406.9) as `taste` and `impeccable`. The owner merged them into `uiux` on 2026-11-15 and reverted on 2026-11-16. Nothing open. Routing and the merge record: `decisions/source-11-design-skills.md` (`#vendored`, `#modules`, `#reverted`, `#checks`, `#after-revert`).

- **Source #12 (2026-11-21)** was Emil Kowalski's skills repo and a three-tips video. Eight skills were vendored whole as `emil-*` (MIT), reached through `uiux` and `done`; the video's moves went into `uiux/references/composition-moves.md` and `taste`. Scored 17, then 20 of 20. The whole `uiux` file fits the 5,000-token re-attach window (4,640 tokens, measured 11/12/2026, `skills/ship/scripts/skill-limits.py`). `done` is back under the ceiling (`decisions/reattach-ceiling.md#D-ceiling-crept-back`). Open, n=1: each trigger check was one run. Details in `decisions/source-12-motion-and-composition.md`.

- **Source #13 (2026-11-22)** was the owner's 60 days of UI sessions, mined for where he corrected Claude, plus a survey of published design skills. It became 1.465.0: `uiux` gained a measured screen check (`scripts/check-render.mjs`), a design probe, a six-step fix-then-show pass and `uiux/app-kit/`; `impeccable` moved to 4.10.0 and `taste` to 2.5.1. Scored 17/18, then 20/20 in round 2. Open, n=1: prose hand-offs to a sibling were skipped in fresh sessions, and the command form held in one confirmation run only (`skills/_shared/references/editing-skills-checklist.md` § Sibling hand-off). Details in `decisions/source-13-ui-handling.md`.

- **Source #14 (2026-11-24)** was a 20 s poster-tips video (@createwithalena), graded as judgement. `uiux/references/composition-moves.md` was re-indexed by the complaint a user makes (boring: change the layout; doesn't stand out: exaggerate the scale; plain: add detail; no focal point: contrast), with two new moves. Shipped 1.468.0 (20 of 20) and 1.468.2; 1.468.3 to 1.468.17 let `taste` bend for a move on a `data-move` section (Syafiq's call). A 15-round score loop on the bend stopped at 19 and 18 of 20 by the owner's call; the rest was fixed unscored. Details in `decisions/source-14-symptom-moves.md`.

- **Source #15 (2026-11-27)** was three reels: a store header that hides on scroll down, a golden-ratio type scale and ten animation hacks. Four went in as 1.487.0; the rest were already covered. The header's primary source is a vendor A/B test (Proof3 on Joseph Joseph: revenue per user +15.55%, desktop and tablet only), so phone use is inference. `uiux` gained the shop header rule (`references/mobile-first.md` § Navigation) and routes "motion nobody calls motion" to the `emil-*` skills; `emil-animate` gained a refused-submit shake, an accordion and a theme switch; `emil-review-animations` checks all three. Score loop 16 and 17, then retained 19 and fresh 20 of 20; a code reviewer found two defects the judges had passed. Details in `decisions/source-15-reels-header-motion.md`.

- **Source #16 (2026-12-03)** was a pasted roundup: five "Claude design plugins", five paid UI sites, twelve inspiration galleries and ten social-post frameworks. Only Hallmark (MIT) and unslop (CC BY 4.0) carried liftable method. Shipped as 1.515.0 and 1.515.1: `uiux` gained eight AI-look tells with a diff grep and a five-line direction that waits for the user's yes (Syafiq's pick); six curl-readable galleries went to `uiux/references/case-study-research.md`; `taste` got the speck grain; `carousel-builder` writes with AIDA, FAB, STAR, SCQA or PREP. Score loop stopped at its two-round cap (15 of 20). Details in `decisions/source-16-anti-slop-roundup.md`.

- **Source #17 (2026-12-04)** was `Belluxx/sharp-search` (a search and fetch MCP), plus surveys of fetchers, per-site routes and paid services. Kept its fetch ladder, per-hop SSRF guard and hard-site test list; rejected its Docker SearXNG search, local JavaScript run and one-run benchmark. Built as `tools/webread-mcp` (released 17/12/2026, disguised routes off by default), with a Reddit `.json` route, block-page verdicts and untrusted wrapping. Details and Syafiq's decisions in `decisions/source-17-sharp-search-web-access.md`.

- **Source #18 (2026-12-05)** was a reel listing nine single-purpose galleries, plus animos.app. Each gallery was adopted for the part it serves; Refero's DESIGN.md pages became one direction source a user asks for, since its robots bar AI crawlers by name. They live in `uiux/references/case-study-research.md` § Galleries by the part. animos gave three moves, built as `motion-clip`'s `showcase` beat. Score loop 18/20 from a fresh judge; then tried on GB Mart's campaign templates, where two of three findings were built. Details in `decisions/source-18-part-galleries-animos.md`.

- **Source #19 (2026-12-07)** was a reel of inspiration sites in nine crafts. 15 new sites went into `uiux/references/case-study-research.md` § Sources by craft; five were already listed. Three (Kawaii Design, Animation Dictionary, Super Visuals) had no address found, so the user is asked for the link. Nothing open (`decisions/source-19-craft-sources-reel.md`).

- **Source #20 (2026-12-08)** was a designer's whole Instagram, @uidesignmahsa: 99 of 135 posts pulled, 22 of them design posts (21 redesigns, 1 concept), catalogued by eight haiku agents. Her method became a standing `uiux` rule for every pass, admin screens included with the extras trimmed (Syafiq's call): name what is wrong, a "so you can" job per fix, the subject, its one action and the deciding figure lead. `uiux/references/redesign-recipe.md` holds the screen-and-job lookup, the seven steps and her 22 examples; her look is the light-only `glance-first` style for the `consumer` and `wallet` kinds. Shipped as 1.575.0 and 1.575.1; fresh 20/20 in round 8, then applied to four GB Mart screens. Open: the ceiling ideas and the 36 uncatalogued posts (`decisions/source-20-mahsa-redesigns.md#left`).

- **Source #21 (2026-12-09)** was two Anthropic talks: "Prompting 101" (beginner material, nothing graded) and "Prompting for Agents", read from its captions. Ten of its eleven claims were already covered. The gap: research-agent briefs had no stop. `haiku` now gives each research agent a finish line, a search budget (5 simple, up to 15 hard), a gap rule and a per-result judgement; `uiux`, `read-summary` and `update-plugin` name it in their briefs (1.576.1 to 1.576.4). Details in `decisions/source-21-prompting-for-agents.md`.

- **Source #22 (2026-12-09)** was the first `learn-designer` run, on Ariakit's Instagram: 47 posts listed, 12 fetched, 8 designs catalogued, and the recipe's first merge (look and showing sections per designer). Shipped as 1.578.0 and 1.578.1. Open: 35 caption-typed posts never opened (Next Steps, Checks to run). Full record: `decisions/source-22-24-designer-feeds.md`.

- **Source #23 (2026-12-10)** was Adrien Ninet's Instagram through `learn-designer`: 502 posts listed, 18 design posts kept in 15 blocks, most screens built by AI tools and so marked weaker evidence (they never outvote another designer), and the recipe split into four files. Lesson for the next feed: an AI-tool creator costs the full run and yields little, so judge the caption counts before fetching. Shipped in 1.578.37. Nothing open in Next Steps; the record notes two headless runs that did not name the example blocks they opened. Full record: `decisions/source-22-24-designer-feeds.md`.

- **Source #24 (2026-12-11)** was @ale.uiux on Instagram, run as `learn-designer` and `learn-feed`: 58 usable posts, 16 pattern captions into a component shortlist, nothing to the knowledge store. Shipped in 1.578.53 and 1.578.54. Its follow-up (refresh, `doc_contract.py` errors, ship) shipped in 1.578.59. Full record: `decisions/source-22-24-designer-feeds.md`.

- **Source #25 (2026-12-11)** was @buildwithomar (Omar Farook) on Instagram, run as `learn-feed` with the design share handed to `learn-designer`: 240 of 273 posts listed, the newest 66 read, 18 design posts in 15 blocks (all invented products, weaker evidence), 13 tool notes plus one research note in the knowledge store. Adopted: a "Give it its own identity" section, which app screens use only within `app-screens.md`, and which `taste` reads too (a landing-page request goes to `taste`, so a first headless run never saw the section). Fresh judges 14, 17, 19/20; the product review then found three conflicts with app-screen and `taste` rules the judges missed, as on source #24. Shipped in 1.578.62.
- **Tools graded for #25 (checked 11/12/2026):** nothing free replaces Higgsfield, Seedance or Kling on an Apple silicon Mac. MAGI-2 is cheapest for video ($0.10 a second on [fal](https://fal.ai/models/sand-ai/magi-2/image-to-video), $0.08 on [Sand AI](https://platform.sand.ai/docs/model-pricing/)); its flagship weights are only promised. "Open Higgsfield" (now Anil-matcha/Open-Generative-AI) needs a paid Muapi key for cloud models. Nothing was wired into a skill.

- **Source #26 (2026-12-13)** was @theglidestudio on Instagram through `learn-designer`: 299 of 329 posts listed, 60 picked as one per screen problem (Syafiq's choice over all 299 or the newest 50), giving 60 blocks in `redesign-examples-glide.md` (55 reels, 5 carousels, all invented demo screens set to music, so the lesson is in the frames and needs no transcript). Their timings lose to `emil-*` and the wait rules. Fresh judges 13, 15, 18/20; a fresh headless run asked only for a plan opened no example until `uiux/SKILL.md` said to read it before any plan. Shipped in 1.578.98. A judge caught a wrong dot count and 5 carousels written as reels, so check a catalogue agent's counts and post links against the frames.

- **Source #27 (2026-12-17)** was @ux.kia (Kia, a UX designer in Jakarta, posts in Indonesian) on Instagram, run as `learn-designer` and `learn-feed`: 14 of 19 posts reached signed out (the reels tab gave 2 past the grid's 12), 12 fetched, 10 design posts read by the session itself, no catalogue agents: 2 real-product redesigns (Tokopedia, Lynk.id), 8 blocks and a table of thirty named styles in `redesign-examples-kia.md`. New to the recipe: say each thing once, name what already works and keep it, say what is safe before the way on after a failure. The style table explains a style a person names; it never deals directions, since ten skins of one layout are not options. 2 tips went to the knowledge store. Fresh judges 17, 19/20; three of the first judge's "wrong quote" findings were themselves wrong on the full frames, so check a judge's frame claims before editing. Fresh sessions opened a Kia block unprompted on a failed-payment page and an order-tracking page. Built as 1.591.3.

- **Source #29 (2026-12-27)** was @zeeuiux on Instagram through `learn`, both paths: 207 of 207 posts reached signed in, 9 design posts giving 6 blocks in `redesign-examples-zee.md`, 9 notes in the knowledge store, and 55 tip carousels from 2022 and 2023 checked rule by rule. New: `component-rules.md` (avatars, button states, form fields), each claim researched by a haiku agent and every cited page opened by the session, because four of seven of the designer's button claims did not hold; and an order for a whole app in `greenfield-minimum-system.md`. Fresh judges 13, then 18/20; the first found rules credited to pages that do not state them. Two plain requests opened none of it until `uiux`'s Step 0, its description and `read-summary` named the new jobs (trigger test 22/22 against 17/22; a new app used to go to `brainstorming`). Built as 1.619.0.

- **Source #30 (2026-12-31)** was @glean_ux (Sushrut) through `learn`, both paths: 251 posts listed, 132 fetched; 29 blocks in `redesign-examples-sushrut.md` and `-features.md`, 98 notes in the knowledge store, and `component-inventory.md` from one day-in-the-life reel the owner pointed at, which the caption sort had typed as career. Judges gave 13, 14, 16, 16 of 20 against the recipe rubric; the owner released below the 18 target. Haiku catalogue agents misread two screens (a field label's place, a move marked "not drawn" that a frame drew), so compare a block with its frames before trusting it. `redesign-recipe.md` is 40,902 bytes against the 40 KB line, so the next designer needs a trim or a split first. Built as 1.628.0.

---

## Architecture / Data Model {#architecture}

The method is four steps, in order. Steps 1-2 are cheap; step 3 is what makes the verdict defensible.

1. **Enumerate the claims discretely.** A 9-claim article gets 9 verdicts. Prose summaries hide the claims that are already adopted and the ones that are false.
2. **Measure the corpus before judging.** Per-artifact size, density, and arrival rate, never impressions:
   ```bash
   # per-file density (bytes/line), the hot-path signal
   for f in skills/*/SKILL.md; do echo "$(echo "scale=1;$(wc -c<$f)/$(wc -l<$f)"|bc) $f"; done | sort -rn
   # emphasis dilution
   grep -rc '⚠️' --include='*.md' skills/ .claude/agents/ CLAUDE.md | awk -F: '{s+=$2} END {print s}'
   # arrival rate: the number that decides density-vs-rate arguments
   git log --since="7 days ago" --numstat --format='' -- 'skills/**/*.md' \
     | grep -E '^[0-9]+\s+[0-9]+' | awk '{a+=$1; d+=$2} END {printf "added %d removed %d net %+d\n", a, d, a-d}'
   ```
   **Ranking files by that net figure needs the disqualify-in-window-creations step D61 added** (`audit-instructions` Step 1, before that skill's 2026-08-01 removal): a new file's whole length otherwise counts as growth and ranks it first. Any future re-run of this measurement needs the same guard reimplemented.
3. **Grade each claim against a local ADR or a command: not against plausibility.** Four verdicts: **adopt**, **already adopted**, **reject** (name the ADR or decision that refutes it), **unverified** (the claim is about a tool; run it).
4. **Record the verdicts.** A rejected claim returns in six months wearing new words; the verdict table is what stops it being re-litigated from scratch.

---

## Files {#files}

Key files where evaluation outcomes landed: `doc-condensation/decisions/structural-mechanics.md` (D54), `update-plugin` and `done` (Gates B/L), `uiux/` for adopted source claims (v1.240.0, v1.242.0).

---

## Task Status {#task-status}

| Item | Status |
|------|--------|
| Grading method and record of sources #1 to #27 | Recorded; open follow-ups are under Next Steps |

---

## Key Technical Decisions {#decisions}

Which file holds which decision (split by topic on 2026-10-10; each decision lives in exactly one file):

| File | Holds |
|------|-------|
| `decisions/grading-method.md` | How to reach a verdict: D55, D56, D59 |
| `decisions/applying-verdicts.md` | How to act on a verdict: D-fork-the-gap-not-the-source, D-verdict-records-lever, D61, D-consumer-22-graded, D-source-6-harness-drift, D-paths-glob-readopted-from-the-docs-that-were-already-rejected, D-second-pass-on-uiux, D-third-pass-on-uiux |
| `decisions/reattach-ceiling.md` | The 5,000-token re-attach ceiling: D-ceiling-found-not-yet-cleared, D-pointers-are-suggestions, D-reorder-beats-extract, D-ceiling-pass-two, D-ceiling-cleared, D-ceiling-crept-back (17/11/2026: `done`, `ship` back under) |
| `decisions/agent-and-edit-traps.md` | Traps in trusting a check, an agent or a scripted edit: D-agent-broke-its-own-pointer-check, D-scripted-anchor-matched-the-wrong-occurrence, D-a-model-that-declines-a-rule-reports-it-as-absent |
| `decisions/house-style-ownership.md` | Whose CLAUDE.md shape the skills enforce: D-rewrite-skills-branch-on-file-ownership, D-house-style-applies-everywhere |
| `decisions/skill-survey-2026-10.md` | Source #10, a whole-plugin comparables survey: the hook-cap finding, verified figures and borrowable candidates |
| `decisions/source-20-mahsa-redesigns.md` | Source #20, a designer's Instagram made the redesign recipe: the decisions table, the 10-criterion rubric, score log rounds 1 to 8, and § Left |
| `decisions/source-21-prompting-for-agents.md` | Source #21: the research-agent stop rule added to `haiku`, and its checks |
| `decisions/source-22-24-designer-feeds.md` | Sources #22 to #24: the record of each run, word for word, with its shipped versions and headless checks |
| `decisions/source-15-reels-header-motion.md` | Source #15: the per-tip verdicts, the shop header rule, three `emil-animate` recipes, the score loop and the code reviewer's catches |
| `decisions/source-14-symptom-moves.md` | Source #14: the `composition-moves.md` re-index, the `data-move` bend in `taste`, the 15-round score loop |
| `decisions/source-16-anti-slop-roundup.md` | Source #16, the anti-slop roundup: per-item verdicts, where each landed, the score loop and headless checks |
| `decisions/source-19-craft-sources-reel.md` | Source #19: per-site verdicts with the address checks, the three not found |
| `decisions/source-18-part-galleries-animos.md` | Source #18, part galleries and animos.app: per-site verdicts with access and robots facts, the checks, and the GB Mart trial |
| `decisions/source-17-sharp-search-web-access.md` | Source #17: sharp-search graded part by part, the per-site disguise matrix measured on this Mac, the open-source, per-site and paid-service surveys, the steering options, and Syafiq's decisions |
| `decisions/source-13-ui-handling.md` | Source #13: the five failure patterns with quotes, why each mechanism, including full re-vendors, the frozen 20-check rubric and its two rounds |
| `decisions/source-12-motion-and-composition.md` | Source #12, Emil Kowalski's skills and a three-tips video: why they are copied whole, the frozen score-loop rubric and its rounds |
| `decisions/source-11-design-skills.md` | Source #11: the 1.373.0 adoption and its rejections, the vendoring routing table (superseded), and the 2026-11-15 merge as modules |

---

## Critical Gotchas {#gotchas}

### Grading a claim {#grading-a-claim}

| Symptom | Cause | Fix |
|---------|-------|-----|
| Advice sounds obviously right and contradicts a local ADR | The advice assumes different system dynamics (edit frequency, who controls the artifact, what an arriving rule costs) | Name the assumed dynamics and compare to yours before weighing merits. A centrally-controlled prompt edited quarterly ≠ an incident-driven accumulator at 22 commits/week |
| A duplication count looks damning (`N files share this shape`) | A shared *format* counts identically to a duplicated *rule* | Open three of the N. Distinct content = not duplication, no cut available |
| A verdict has no command or ADR behind it | It is an impression wearing a verdict's clothes | Downgrade to "unverified" and go run the thing, or cite the ADR |
| A tool's report lists a finding as already-decided (a `Verdict` column, a **Remove** row) | Generated output arrives shaped as a to-do list, which reads as more settled than prose making the same claim | Grade it with the same four verdicts anyway. The formatting is not evidence |
| A report's flag contradicts a fix you know shipped | Its numbers are a snapshot of run time; a flag on a since-fixed file inverts rather than softens | Re-measure before acting. A stale metric arrives looking rigorous, which is worse than none |
| A report names paths that return nothing | It ran in a different project: `/doctor` audits the tree it was invoked in | Check provenance before treating any named path as actionable |
| A grading agent's finding cites a line number and reads as settled | Its line numbers are usually right even when its claim is wrong: that is what makes it convincing | Re-read the cited lines yourself before acting. Record disproved findings; a wrong finding costs more than a missing one |
| An agent proposes extracting a "cold path" to `references/` | A section read on every invocation (mode selection, a routing table) is hot path | Ask which invocations skip it. If none, extraction is D50's treadmill |
| A report's row looks like another project's, so you dismiss it | Provenance and staleness are different tests: an MCP server configured at **user scope** (`~/.claude.json` `.mcpServers`) is live in every project, and a missing `.mcp.json` proves nothing | Enumerate every config scope, then re-measure. Being right for the wrong reason teaches the wrong rule |
| A measurement's top-ranked file is one created inside the window | Its whole length counts as "added", so a brand-new file outranks every real grower and crowds out the signal | Disqualify in-window creations (`git log --diff-filter=A`) before ranking. **Tell: the reported growth equals the file's total length** (D61) |
| An instruction names a path under `tasks/` that resolves on this checkout | `tasks/` is not shipped to installs, and installs are version-scoped: no literal path reaches it, so the step is unfollowable exactly where it was written for | State the step as source-checkout-only, or route the write through the skill owning the ownership gate: D61 |
| A skill is over the re-attach ceiling by a bytes/4 estimate | The estimator over-reports this corpus by about 12% (more on denser files), in one direction, so every error presents as a breach to fix. Five skills were flagged on 2026-09-11, three of them not breaches | Count with a tokenizer, never bytes/4 (count command in `skills/update-plugin/references/harness-constraints.md`). Last full count 11/12/2026, `skills/ship/scripts/skill-limits.py skills/*/SKILL.md` ends "No skill over a limit.": haiku 4,957, ship 4,960, taste 4,887, done 4,722, uiux 4,640 (of 5,000). The 2026-09-12 count and the 5,119 overage it once recorded are in `decisions/reattach-ceiling.md` |
| A condensing pass deletes a rule as "stated elsewhere" | The other copy was deduped in the same pass, so the rule survives in no file (2026-09-11) | Grep the whole tree for the practice in its own vocabulary before deleting |
| A plugin named as a step's prerequisite in a shipped skill | That plugin is a dependency colleagues may not have, not a citation (issue #28, caught by a reviewer, 2026-09-15). D-fork-the-gap-not-the-source had turned this down on 2026-08-11 on the same ground: colleagues install syafiqkit without the plugin | Name the outcome the step needs, not the plugin. The restraint check became self-sufficient prose inline and the plugin a named-where-installed resource, with no `## Dependencies` row |

### Measuring before judging {#measuring}

Step 2's corpus measurement is where a verdict is won or lost, and its traps (a ratio that *rises* after a successful extraction · a stale size projection · line count reading healthy on long table rows) are owned by `../doc-condensation/current.md`: D50 and D54. Read them there before running the commands above; they are density decisions this doc consumes, not grading decisions it owns.

### Quick gotcha list {#quick-gotchas}

The other gotchas here live in the Grading a claim table above, in Bugs Fixed (`claude doctor` vs `/doctor`), or in the decision named. These ten have no table row, so each is one line with its decision:

- **A mechanism fact expires silently**: each harness fact carries its source page and verified date (`decisions/applying-verdicts.md`, D-source-6-harness-drift)
- **A pointer defers a rule and never delivers one**: a pointer is a suggestion the reader may decline; name the trigger and use `${CLAUDE_SKILL_DIR}` for an absolute path (`decisions/reattach-ceiling.md`, D-pointers-are-suggestions)
- **Reordering beats extraction at a skill's 5,000-token cut**: content moved above the boundary is certain to survive (`decisions/reattach-ceiling.md`, D-reorder-beats-extract)
- **A check that can never pass reads as a crisis**: 38 of 127 pointers reported broken when two were (`decisions/agent-and-edit-traps.md`, D-agent-broke-its-own-pointer-check)
- **The plugin's own ADRs outrank an external claim**: D23→D50 already ran the article's headline experiment (`decisions/grading-method.md`, D55)
- **An official plugin's default can be inverted for your use**: greenfield "invent a palette" applied to an existing app produces the inconsistency it exists to prevent (`decisions/applying-verdicts.md`, D-fork-the-gap-not-the-source)
- **A working artifact gets a build decision per capability**: depend, adapt or build can all be right for different parts of one plugin (`decisions/applying-verdicts.md`, D-fork-the-gap-not-the-source)
- **A research agent's figure is graded by finding the number on the page**: every URL resolved and the figures were still wrong (`decisions/applying-verdicts.md`, D-second-pass-on-uiux; counts in Sources graded #7)
- **A figure on the page can be the row's counter-example**: read the column a figure sits in, not only the cell (`decisions/applying-verdicts.md`, D-third-pass-on-uiux)
- **A catalog source is graded for the judgements its rows encode, never for the rows** (`decisions/applying-verdicts.md`, D-third-pass-on-uiux)

---

## Bugs Fixed {#bugs-fixed}

| ID | Severity | Issue | Fix |
|----|----------|-------|-----|
| B1 | - | Article credits `claude doctor` with rightsizing skills/CLAUDE.md "matching the 80% reduction". Root cause: the installed v2.1.220 CLI reports **installation health only**: version, platform, install method, search binary, auto-update status. No skill inspection, no CLAUDE.md analysis | Ran it before relying on it. Nothing in the plan was allowed to depend on it. A vendor's claim about its own tooling is still a claim |
| B2 | - | This doc's own prior wording read as "doctor does nothing," which would have discouraged running the useful one. Root cause: **Two different tools share the name.** `claude doctor` (CLI) is the installation check above; in-session **`/doctor` is a 10-check audit**: memory files, plugins, MCP usage, hooks, context weight, version, denied commands | Distinguish them wherever either is named. `/doctor` is worth running; its *findings* still need local re-measurement before they count as verdicts: D56 |

- **Source #28 (2026-12-22)** was vendor and practitioner guidance on loosening instructions, from two haiku agents; the five Anthropic lines below were found on the page by the session. Already adopted: a rule with its reason generalises ("Claude can generalize from the explanation", [prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)); emphasis makes current models over-apply a rule, and a rule that can't bend belongs in a hook ([Claude Code best practices](https://code.claude.com/docs/en/best-practices)). Adopted: on Haiku 5.5 a blanket "always search" rule searched on half the prompts that needed none, while a reasoned nudge did so 0 to 3 percent of the time, and at low effort Haiku may skip a check, so a needed check stays visible with what goes wrong without it ([Haiku 5.5](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-haiku-5-5)). Unverified: no study found compares a rule with its reason against the bare rule, and Google's guide could not be read.

---

## Last Session (2026-12-27) {#last-session}

- Source #29 graded and built (1.619.0); the recipe was refreshed in the same pass (42.7 to 39.3 KB).

## Next Steps {#next-steps}

### Reply owed
- [ ] Their sequencing call (build companion dirs first, as the prerequisite unblocking 5 of 6 routing verdicts) is sound and unanswered. Reply to them (grading of their findings: `decisions/applying-verdicts.md#D-consumer-22-graded`). Draft: "Your pick was right: create `.claude-companions/` first, then run `/condense` on each of your three CLAUDE.md files, which moves sections into companions. Of your 14 findings on the plugin itself, 10 were already handled by later releases, two we kept on purpose, and two were real and are now fixed (`hobby-review`'s gate count, `brainstorming`'s over-broad trigger). Update the plugin to 1.613.1 or later to pick those up." 1.437.1 has shipped, so it can go now.

### Checks to run
- [ ] Re-run `learn-designer` on @ux.kia in a few weeks: the usability series is at episode 1 of 10. Syafiq chose to skip the 5 older posts that need an Instagram sign-in (17/12/2026).
- [ ] The 1.578.96 motion recording steps for Flutter, React Native, SwiftUI and Compose are written and never run (`uiux/references/motion-routing.md` § Motion every screen ships); run them on the first native pass.
- [ ] `learn-designer`'s installed-copy handling is untested (`decisions/source-20-mahsa-redesigns.md#learn-designer`); the over-50 question was exercised by source #24. Test it headless from a throwaway copy (`rsync` the checkout to `/tmp`, `--plugin-dir` there), since the run edits the recipe.
- [ ] Ariakit's 35 caption-typed posts (tabs in detail, checkbox and checkbox-card recipes, text field, breadcrumbs, tooltips) were never opened; a follow-up `learn-designer` run on those codes may add screens to the recipe.
- [ ] The research-agent rule holds on one test prompt only (n=1 per version, a pricing comparison). Worth one more headless run on a different research shape (a `/uiux` case study) before calling it settled; `haiku/SKILL.md` sits at 4,957 of 5,000 tokens (measured 11/12/2026; 4,997 on 09/12), so the next rule there needs a trim first (`decisions/source-21-prompting-for-agents.md#checks`).

### Unbuilt ideas
- [ ] Offered, not built: turn `ai-look-tells.md`'s grep into a script `uiux` runs, and add carousel structure checks (slide 1 a hook, last slide an action).
- [ ] The ceiling ideas (wireframes, a "pick in 30 seconds" opener, missing block sizes, a second admin example) and the 36 uncatalogued posts are unbuilt: `decisions/source-20-mahsa-redesigns.md#left`. `uiux/SKILL.md` sat at 4,972 tokens when it shipped and is at 4,640 (measured 11/12/2026), so about 360 tokens of room remain.

### Open calls
- [ ] Decide whether the re-attach ceiling wants a recurring measurement rather than periodic clearing passes. `D-ceiling-cleared` held for three weeks before five skills drifted back over, and the re-crossing was found by accident while answering an unrelated question. The measurement is one command over `skills/*/SKILL.md`; the open question is where it should live so that it runs without someone thinking to ask. Four skills re-crossed on 2026-09-29; the current state is `../doc-condensation/current.md` blocker 5.
- [ ] Open, from issue #28: the "four or more" tell shipped as "several" because house style bans mechanical thresholds, and the product reviewer's objection is unresolved. The count forced an enumeration step, and every other check in that section is phrased as an act to perform, while the end-state wording of the theme tell no longer forces. Settle it on the next pass over that tell.

### Deferred / accepted
- [ ] Ceiling idea from round 2, not chosen 09/12 (Syafiq kept "send to the plugin repo"): a project-local recipe `uiux` reads, so a colleague's run changes their `uiux` at once.
- [ ] `/doctor`'s "can also fix issues" half is still untested: this run was read-only and nothing was applied from it. Accepted: it is user-run, and no verdict here depends on its fix mode.

### Doc health and closed items
- [x] ~~taste has no direction stop~~: done 03/12/2026 (1.515.3, Syafiq's call): `taste` step 1 stops for the five direction lines on a complaint about an existing page; a fresh build runs through (`taste/SOURCE.md`).
- The superseded ownership-branch decision (D-rewrite-skills-branch-on-file-ownership, `decisions/house-style-ownership.md`) is not yet collapsed into its successor; the 2026-10-10 split moved it unchanged.
- [x] ~~Overview count and "Sources graded so far" stop~~ (ticked 2026-12-09): stale; the Overview names no count, and Sources graded runs through #20.
- [x] ~~Three decisions files lacked a `Gotchas` line and the Key Technical Decisions wrapper~~ (ticked 2026-12-09): stale; all three now have both.
