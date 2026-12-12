<!--LLM-CONTEXT
Status: 📋 Planning (asked 13/12/2026); research, plan and Syafiq's decisions come before any skill edit
Domain: plugin-maintenance / how design, still and motion skills work out what the user wants before building; not here: open-ended "what should we build" exploration → the brainstorming skill and skill-authoring/
Gotchas (critical; full list in ## Critical Gotchas below):
  - Several target SKILL.md files sit at or near the 5,000-token re-attach limit; the step has to cost almost no tokens in each
  - A skill change ships only after a score-loop pass with fresh headless sessions using Syafiq's own words
Related: tasks/plugin-maintenance/motion-clip/current.md, tasks/plugin-maintenance/skill-authoring/current.md, tasks/plugin-maintenance/external-guidance/current.md
Last updated: 2026-12-13
-->

# syafiqkit: Design Intake Summary

## Quick Start (read this first in next session) {#quick-start}

**Where we are**: Syafiq asked (13/12/2026) that every design, still and motion skill catch what the user wants before building. Nothing is built; a proposed shape exists (§ Overview), not yet approved in detail.

**Immediate next actions (in order)**:
1. Research how design studios and product designers run intake (creative brief, showing options over asking), with a URL per claim, graded per `tasks/plugin-maintenance/external-guidance/current.md`
2. Write the plan: one shared reference plus the exact first-step line per skill, each measured with `python3 skills/ship/scripts/skill-limits.py`
3. Ask Syafiq the open decisions with `AskUserQuestion` (§ Next Steps, Blocked on Syafiq)
4. Build through `syafiqkit:update-plugin`, then the score-loop pass and version bump

**Blocked**: the build waits on Syafiq's answers to the open decisions; the research can start now.

**Key facts for cold start**:
- Target skills: `uiux`, `taste`, `impeccable`, `motion-clip`, `product-still`, `carousel-builder`, `emil-animate`, `emil-choreograph`, `emil-design-eng`; check overlap with `brainstorming`, `design-handoff` and `frontend-design`
- Success: a fresh headless session given a vague request in Syafiq's own words says the goal back and offers picture options before building, and a precise request goes straight to work

---

## Overview

**The ask** (Syafiq, 13/12/2026): "all designing, motion and all should catch the user intent first instead of jumping straight away sometimes they are not that good with words in order to give the best result".

**Evidence the same day**: Mamat, the Azlan Drive client, got the video style he wanted across by sending a TikTok link and later an example video, not by describing it. Words undersold what he wanted, and the pictures settled it.

**Proposed shape** (shown to Syafiq, not yet approved in detail):
1. Say the goal back in plain words: who sees it, and the one thing it must make them feel or do.
2. Show 2 to 3 rough directions as pictures to pick from, rather than asking for a description.
3. Ask at most 3 questions that the request and chat do not already answer, each with a picture or an example.
4. Skip all of it when the ask is already precise ("make this button 8 px smaller").

---

## Task Status

**Survey, 13/12/2026** (each SKILL.md grepped for `AskUserQuestion`, intent and brief, then the hits read):

| Skill | Asks before building today |
|---|---|
| `motion-clip` | Yes, in step 1 (brief; one `AskUserQuestion` on a refresh) |
| `uiux`, `design-handoff` | Yes, in parts |
| `taste`, `impeccable` | Partly |
| `product-still`, `carousel-builder`, `emil-animate`, `emil-choreograph`, `emil-design-eng` | No: they go straight to work |

---

## Critical Gotchas

- **Token budget**: only a skill's first 5,000 tokens re-attach after compaction. `motion-clip` is at exactly 5000/5000 after 1.578.83, so the per-skill line has to replace words or point to a `_shared/references/` file.
- **Testing rule**: the plugin's `CLAUDE.md` § Testing Changes requires a score-loop pass with fresh judges and at least one fresh headless session given Syafiq's own words (a `/read-summary <question>` line from his past calls) before a skill change ships.

---

## Next Steps {#next-steps}

### Buildable now
- [ ] 🟠 Research intake practice (creative briefs, mood boards, showing options), URL per claim, opened and quoted
- [ ] 🟠 Plan: the shared reference's contents, the line per target skill, the token cost per skill

### Blocked on Syafiq
- [ ] 🔴 Which skills get the step (all nine, or the five that skip intake today)
- [ ] 🔴 The skip rule: what counts as an already-precise ask
- [ ] 🔴 Whether options must always be pictures, or plain-language options are enough for small changes

### After the decisions
- [ ] 🟡 Build through `update-plugin`, score-loop pass (stop rule named before the first edit), version bump and CHANGELOG
