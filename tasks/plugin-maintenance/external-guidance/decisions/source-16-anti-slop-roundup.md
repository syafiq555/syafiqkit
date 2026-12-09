<!--LLM-CONTEXT
Status: graded and shipped as 1.515.0 and 1.515.1; score loop stopped at its two-round cap (15 of 20)
Domain: plugin-maintenance (external-guidance); not here: building or testing a skill → `skill-authoring/`
Gotchas (critical): headless skill tests need `--allowedTools Skill`, or a refused Skill call makes the run the bare model; the blocked galleries (429/403) were not re-fetched after 03/12/2026
Related: `../current.md` (index)
Last updated: 2026-12-09 (LLM-CONTEXT header added; Key Technical Decisions pointer section added; other content unchanged)
-->

# Source #16: anti-slop roundup (design plugins, galleries, social frameworks) {#source-16}

Date: 03/12/2026. Source: a list Syafiq pasted from Threads and Instagram posts (nick_saraev's "5 free plugins", @ux.elena's gallery list, a social-frameworks post), asking to "improve all our skills libraries that kill AI slop". Researched by three Sonnet agents; upstream Hallmark and unslop files fetched and quoted directly before any edit.

## Key Technical Decisions {#decisions}

The verdict on each item is in the table under § Grading below; what was adopted into which skill is under § Where it landed.

## Grading {#grading}

| Item | Verdict | Why |
|---|---|---|
| Hallmark (`github.com/Nutlope/hallmark`, MIT, by Together AI) | Adopt techniques | Real skill with 50 themes and a tiered gate list (Floor never ships; Reflex may be waived with a reason; Finish). Lifted: gates 7a (raw `#000`/`#fff`), 38iii (accented word), 58 (about 80 words per 900px screen), 59 (section gaps under 120px at 1440 or all equal), 65 (cream, serif, terracotta), 67 (tracked caps), 74 (framework palette); `texture.md` speck grain (colour matrix alpha row `0 0 0 9 -4`, light specks `0 0 0 0 1`, opacity at most 0.08). Not lifted: its variety log and six-axis self-score (`taste` already deals by script with a history). |
| unslop (`github.com/heydamir/unslop`, CC BY 4.0, Damir Sokolovsky) | Adopt techniques, credited | `references/signs.md` pairs each tell with a fix (weights 800/900, tracked labels, pills everywhere, `transition-all`, quiet chrome with one or two rich moments). Its five-line direction (Product, Character, World, Moments, Signature) and banned character words ("clean, modern, sleek, minimal, premium"). `visuals.md` line 35: image models bake a checker pattern into requested grain. Licence needs credit on adapted text. |
| Hairline (`github.com/lucasmarkes/hairline`, MIT) | Pointer only | Pointer-reactive line figures, not cursor effects as the post said. Listed as an alternative to decorative illustration. |
| Astryx (`github.com/meta/astryx`, MIT) | Skip | Real and Meta's (13,000+ apps per its README), but a React component library, not taste. |
| 21st.dev MCP (`github.com/21st-dev/magic-mcp`) | Pointer only | Components, no design rules; generation is paid. |
| uiarc.dev, bencho.dev | Pointer only | Free tier / interaction-tagged blocks; no method stated. |
| Grainient, HorizonX, uberdesigner | Skip | Paid asset stores; state no method. |
| Galleries: fontsinuse, minimal.gallery, onepagelove, httpster, hoverstat.es, darkmodedesign | Adopt as a list | All return 200 and carry content in plain HTML (curl, 03/12/2026). |
| Galleries: siteinspire, landing.love, lapa.ninja, land-book | Note as blocked | 429/403 or bot checkpoint even with a browser user agent. |
| Galleries: designmadeingermany, bestwebsite.gallery | Skip | A German design award, not web direction; the second is redundant. |
| Frameworks AIDA, FAB, STAR, SCQA, PREP | Adopt into `carousel-builder` | Sourced (Wikipedia for AIDA and STAR, Minto for SCQA, a named institute page for PREP); FAB is common sales practice with no documented origin, kept and marked so. |
| Frameworks HERO, HEAR, CARS, QUEST, SDS | Skip | No credible source found. |
| Social AI tells | Adopt | Wikipedia "Signs of AI writing": negative parallelism, emoji at line starts, over-bolding, the AI vocabulary; threes only a weak signal. "In today's fast-paced world" had no source but sits in `taste`'s copy-tells already. |

## Where it landed {#landed}

- `uiux/references/ai-look-tells.md`: eight new tell rows plus the eyebrow row widened to all small tracked caps; "two weights of tell"; a diff grep (`grep -niE`, hex `#(000000|ffffff|000|fff)([0-9a-f]{2})?\b`); § Naming a direction.
- `uiux/SKILL.md`: a redesign, revamp, "not nice" or "looks AI-made" names five lines after the probe and stops for the user's yes before any deal or edit (Syafiq picked "Enforce the direction", 03/12/2026); polish, critique and one-element fixes never stop; an unattended run reports them and proceeds. Step 2 reads the tells list.
- `uiux/references/case-study-research.md`: § Page inspiration galleries and the extra component sources (one home; `taste` points to it).
- `taste`: step 1 takes one gallery move for a section after the hero on plan line 2 (dealt hero, palette and type win); `backgrounds.md` speck grain. Logged in `taste/SOURCE.md`.
- `carousel-builder`: description now covers writing the words; frame choice inline in § 2; copy-only exit at the top; `references/social-frameworks.md`; template `rules.json` seeded with 22 AI-sounding words ("unlock" and "elevate" left out as literal for rental and lock products; the stock opener stored as "fast-paced world" so a curly apostrophe still matches).

## Score loop and tests {#score-loop}

Stop rule: 17/20 or two rounds (session default; no owner rule given). Rubric: ten criteria 0/1/2 (faithful tells, why/ask columns, direction reachable, galleries accurate and reachable, no clash with `taste`'s deal, grain correct, frameworks sourced, `rules.json` works, credit, house style). Round 1: 16/20 fresh, ceiling 6/10. Round 2: 15/20 fresh (new judge; within noise), ceiling 6/10; the docked "image model" claim was verified at unslop `visuals.md:35`. Stopped at the cap; later `/done` reviewer fixes are unscored.

Headless checks (`--plugin-dir` plus `--add-dir`, Sonnet): a copy-only carousel ask first answered without the skill, then loaded `carousel-builder` once its description named words; a "redesign this dashboard" ask showed five lines (signature: fleet count as a Malaysian number plate) and stopped with no edits; a "polish the spacing" ask edited without stopping; a "looks AI-made, fix it" ask on a single HTML file routed to `taste` and rebuilt directly, but its stream showed the `Skill` call refused (headless `acceptEdits` does not pre-approve `Skill`), so the rebuild was the bare model, not `taste`. After `taste` gained the stop (1.515.3, Syafiq's call), the same ask with `--allowedTools Skill` went `taste` to `uiux` (a dashboard is an app screen), showed the five lines and stopped with no edits. Headless skill tests need `--allowedTools Skill`, since headless `acceptEdits` does not pre-approve `Skill` and a refused call leaves the run answering as the bare model; the stream shows the refusal, so read it before trusting the result.
