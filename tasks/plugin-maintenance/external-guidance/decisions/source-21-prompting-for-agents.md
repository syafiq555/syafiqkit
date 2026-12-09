<!--LLM-CONTEXT
Status: ✅ Graded 09/12/2026; one gap built (research-agent stop rule, 1.576.1 to 1.576.4), literal lines verified headless on 1.576.5
Domain: plugin-maintenance/external-guidance (Anthropic talks, source #21); not here: spawning haiku agents in general → ../../agent-architecture/
Gotchas (critical):
  - The Instagram post that led here (getintoai, 02/12/2026) labels Anthropic's "Prompting 101" talk as "Claude Code's hidden features"; its own audio says "prompting best practices". Identify a reposted talk from its audio and title slide, never its caption
  - `/haiku/SKILL.md` sits at about 4,980 of 5,000 tokens: the next rule there needs a trim first
Related: `../current.md` (index), `grading-method.md` (how claims are graded)
Last updated: 2026-12-09 (restructured to theme-file shape; status names the 1.576.5 headless check)
-->

# Anthropic talks: source #21, "Prompting 101" and "Prompting for Agents" {#source-21}

Date: 09/12/2026. Syafiq asked `/read-summary research this <instagram post>`. The post (getintoai) promised a "free workshop" by DM; its video and title slide showed Anthropic's "Prompting 101 | Code w/ Claude" (Hannah Moran, Christian Ryan, https://www.youtube.com/watch?v=ysPbXH0LpIE, about 25 min, May 2025). That talk is beginner material that the plugin's skills already go past, so nothing was graded from it. Syafiq then asked to compare the follow-on talk, "Prompting for Agents | Code w/ Claude" (Hannah and Jeremy, Anthropic applied AI, https://www.youtube.com/watch?v=XSZP9GhhuAc, about 29 min), against syafiqkit; its auto captions were read whole.

## Key Technical Decisions {#decisions}

| Talk's claim | Verdict | Where syafiqkit stands |
|---|---|---|
| Think like your agent: read its tool calls and thinking | Already covered | Headless tests read the stream's tool calls (`_shared/references/editing-skills-checklist.md` item 7) |
| Give heuristics with their edge cases, not strict rules | Already covered | The judgment-principles style, `unhobble-instructions` |
| Tell the agent when to stop, with a tool-call budget (under 5 simple, 10 to 15 complex); "find the highest-quality source" ran until the context filled | **Gap, built** | Research briefs had a URL per claim and "not found" allowed, but no stop or budget |
| Plan the search in the first thinking block; judge each result's reliability between tool calls | **Gap, built** with the stop rule | Verification was ours after return (`verifying-research.md`), not the agent's during the run |
| Explicit guidance on which tool to use when | Already covered | Skill routing tables, `read-summary`'s trigger table |
| Most prompt changes have side effects in an agent loop | Already covered | `rule-present-but-broken.md`, score loops |
| Compaction, memory files, sub-agents returning compressed results | Already covered | Task docs, agent reports |
| Start with a bare prompt; add instructions only for observed failures | Already covered | `unhobble-instructions` |
| Distinct tool names; merge near-duplicate tools | Already covered | Plugin MCP tools are one per job |
| Small eval when the effect is large; realistic tasks; LLM judge with rubric; check the end state | Already covered | `score-loop`, tests in the owner's own `/read-summary` words |
| Few-shot examples too prescriptive for agents; "use chain of thought" adds nothing | Already covered | Reference implementations teach findings, not layout |

## Where it landed {#landed}

- `haiku/SKILL.md`, "For research" paragraph: every research brief carries a finish line (what counts as answered, stop there), a budget (under 5 searches simple, 10 to 15 hard), a gap rule (past budget with no good source, report the gap via the "sources look thin" message and stop), and a per-result judgement (`SOLID`, `CHECK` or `DOUBT` per claim, from 1.576.5).
- `haiku/references/writing-the-prompt.md` § Briefing a research dispatch: plan before the first search, and the source.
- `haiku/references/verifying-research.md`: a reported gap is a stop, not an absence finding; retest its failed sources, re-brief once at another source kind, or relay it as a gap.
- Dispatchers name the rule in their own briefs: `uiux/references/case-study-research.md`, `read-summary/references/branches.md#build-plan-research`, `update-plugin/SKILL.md` Step 5.

## Checks {#checks}

- Headless Sonnet run, plugin loaded from the checkout, prompt "/syafiqkit:read-summary can /syafiqkit:haiku research and fetch the pricing, value for money and all, for Neon vs Supabase vs PlanetScale for a small Laravel app": all three briefs carried "Stop once these are answered; budget about 8 fetches/searches". This ran on 1.576.1's wording, before the trims.
- Fresh Sonnet judge, 5 checks: round 1 2/5 (stop's second half missing from `SKILL.md`, overlap with the failed-fetch and SendMessage rules), round 2 4/5 (figures repeated in two files, then fixed).
- `/done` reviewers: the code reviewer found 1.576.3's trim had dropped "what counts as answered" and the link to the SendMessage rule; the product reviewer found three dispatchers restating the old evidence rules and no reading for a reported gap. Both fixed in 1.576.4.
- Token slip: 1.576.1 put `haiku/SKILL.md` at 5,055 of 5,000; 1.576.2's changelog said it fit while it was still 5,013. Measure with `skills/ship/scripts/skill-limits.py` before writing a changelog claim about size.

- Headless re-run on 1.576.4, same prompt: all three briefs said "Stop once answered, at most 10 searches/fetches". None carried the gap rule or the per-result judgement; "trust only verdict: real" was the only trust line, which is the fetch tool's own check, not a judgement of the source.

- 1.576.5: the rule became three literal lines the brief ends with (`Done when: ... at most N searches`, `GAP: <what is missing>; tried <sources>`, `SOLID` / `CHECK` / `DOUBT` per claim), since the orchestrator copies literal lines (as it already did with `COULD NOT RETRIEVE`) and paraphrases prose rules down to their first clause. Same prompt, headless: all three briefs carried all three lines. Room came from moving the "source that exists only in the chat" procedure to `writing-the-prompt.md`.

## Left {#left}

- Tested on one research shape only (a pricing comparison). Open in `../current.md` Next Steps, From source #21.
