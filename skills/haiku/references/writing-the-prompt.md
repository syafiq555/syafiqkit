# Writing the Prompt: Over-Constraint and Protected Facts

Ways a dispatch prompt gets narrower than the task needs. Each arrives feeling like care rather than damage.

## Banning a mechanism because you watched it fail

A failed earlier pass produces the over-constrained prompt. Having just watched a mechanism go wrong (a relocation whose destination stayed empty, a research claim that was invented), the natural next move is to forbid it in the re-dispatch. But one failure is evidence about that *run*, not about whether the next skill may use it, and the ban hands the agent a narrower instrument than its own procedure assumes.

Measured 2026-09-01: a `condense` pass reported moving rules to a companion that received none, so the follow-up `unhobble` prompt banned companion writes. That removed extraction, a core move, and yielded three reshapes on a file whose real problem was structural.

Convert the failure into a **verification** demand instead: *confirm a relocation landed by reading the destination*, never *do not relocate*.

**Tell: your prompt forbids something because you watched it fail, rather than because this task genuinely doesn't need it.**

## Banning a mechanism because a concurrent agent might collide with it

A concurrent agent produces the same prompt from a live cause, which is why the ban feels like partitioning rather than crippling. Agents on disjoint *files* can still collide through a skill's *procedure*: `unhobble-instructions` extracts hot-path detail into `references/`, so running it on `CLAUDE.md` while another agent restructures `references/` puts the collision inside its core move.

Banning the move resolves the collision and silently deletes half the pass. Measured 2026-09-03: the ban also contradicted the target skill's own "don't propose; execute", so the agent was handed instructions its procedure disagreed with and correctly reported "no extraction needed" as a finding that was the prompt's, not the file's.

Scope the write, not the mechanism: *extract if the file calls for it; `ls` the destination and read it back after writing, because another agent is restructuring that directory*. Where even that is unsafe, the honest move is to serialize. A file-and-command partition cannot see this case, since it reasons about files, not about what a named skill's procedure entitles it to do.

**Tell: your partition is disjoint by file, and the mechanism you are banning is one the dispatched skill names as central.**

### A shared resource the agents queue for: run it yourself

Disjoint files do not make a shared *machine* resource safe: one test runner, one seeded fixture, one dev server. A lock directory the agents take in turn (`mkdir` as the mutex) looks like the fix and fails two ways. An agent that stops or is killed while holding it leaves it held, and nothing in any agent's brief lets it clear a lock it did not create. The opposite failure is worse: an agent that does clear it kills a peer's run (07/12/2026: four film builders shared an `mkdir` render lock; one, tired of waiting, ran `pkill -f "render.mjs video"` and removed the lock, so two peers had to re-verify every film they had rendered). Where a lock is used anyway, the brief says "never kill a process or remove a lock you did not create; if it is held, wait". Measured 2026-10-27: eight guide-writing agents shared one Playwright lock; it was orphaned twice for about 20 minutes each, two agents gave up without running their specs, and four of the five specs that never ran in their agent's session failed on first run in the orchestrator's. Have the agents write and list (compile-only) the thing that needs the resource, and run it yourself after they return, serially, where a failure is yours to read. The same briefs also met a harness guard that refuses a subagent's `Write` of a `.md` file it judges to be a report ("Subagents should return findings as text"), even when the file is the assigned deliverable: two of fourteen agents hit it. Say in the brief that a refused write is answered by returning the full text for the orchestrator to write, not by a shell workaround.

## Vouching for a fact instead of checking it

A fact you list as "must survive" is a fact you are vouching for, and the agent will promote it, not check it. The natural source for that list is the file being rewritten, and a doc's claim about code is exactly the kind of thing that has drifted.

Measured 2026-09-04: a rate-validation floor read off a 2025 stories file went into the prompt as "recorded nowhere else". The code enforced no such floor, and the rewrite spread the false rule into four places under a heading that said *Enforced in Code*: the protection was read as verification.

So a protected fact that describes code, config or a route gets one `grep` against the thing it describes before it goes in the prompt. A fact that fails that grep is not a loss to prevent but a correction to instruct: tell the agent the doc is wrong and what the code says.

**Tell: your must-survive list was built by reading the target rather than by reading what the target describes.**

### The unfalsifiable half: protecting a category by its form

Everything above assumes the entry is a claim about the world, which is what makes `grep` the remedy. The other failure needs no grep because nothing could settle it: an entry that quantifies over a pattern (*every* `**Tell:**` line, *all* `⚠️` callouts, *all* dated incidents) asserts a verdict about a class of sentence, and no evidence the agent can reach refutes it. Adding the reason makes it worse rather than better: "they are the highest-value sentences in the file" leaves an agent that disagrees needing to contradict *you* rather than the file, so the disagreement goes underground.

Measured 2026-09-11, dispatching `unhobble-instructions` on a frontend `CLAUDE.md` with "all `**Tell:**` sentences must survive; they are the highest-value sentences in the file". The run deleted one Tell anyway with a written justification, duplicated a rule it reported having relocated (both copies byte-identical, in a report claiming the original was removed), and dropped a dated production incident that a separate clause had protected by name. The deleted Tell turned out, on inspection, to be the one genuinely marginal case in the file (its headline already carried the condition), so the clause had suppressed the skill's judgement on the one rule where it was worth having. The compliance elsewhere was indistinguishable from obedience.

Two rules follow. **Protect instances, not patterns**: an entry belongs on the list when you can state what a reader loses without that specific thing. **Where you want a class treated carefully, say what it is for** and let the agent judge each member: "a Tell names the moment a reader is in, which is usually not what the rule's headline states; keep the ones that add a moment, cut the ones that restate it" gives the agent something to apply and something to disagree with. Cross-file contracts are the real exception: `{#anchor}`s and `📖` pointers are referenced by files outside the agent's view and are machine-checkable afterwards, so blanket protection there costs no judgement.

**Tell: an entry on your must-survive list quantifies over a pattern rather than naming one thing.**

## Offering a reading as an observation

Where you hold a reading of the target, offer it as an observation to test. "This file needs little of what you do, and here is why" is a legitimate result. A prompt that describes the expected finding as the job invites an agent to manufacture reshapes to look thorough.

## Partitioning by source versus destination

Agents that each draft additions for their own slice of a source (one spec section each) cannot see what the others wrote for the same place in the target. The placed drafts repeat and contradict each other and the text already there. Regroup the drafts by where they land and run one edit pass per destination section against its existing text. Measured 2026-10-14: about 190 sentences drafted per requirement area went into a quotation as duplicated bullets and a promise beside its own exclusion; a per-module pass merged them to 158 and marked 10 as already said.

## Content whose home lies outside the scope

A scoped write that deletes content whose real home is outside its scope loses that content. Name it in the report and leave it where it is. Measured 2026-09-25: an agent-memory pass deleted another repo's notes as "belongs in that repo's memory" and never put them there.

## Briefing a research dispatch

**Ask the agent to plan before its first search**: how hard the question is, which sources fit it, and what a finished answer looks like. The finish line, budget and gap rule in `SKILL.md` come from Anthropic's own research agent, which kept searching after it had the answer, and ran until its context filled when told to find the highest-quality source and none existed; the fix was a stop condition and a tool-call count per query size ("Prompting for Agents | Code w/ Claude", Anthropic applied AI team, https://www.youtube.com/watch?v=XSZP9GhhuAc).

Where the brief does name a large copy (a spec, a contract), name its outline too. A brief that says "grep the spec for X" gets a whole-file keyword sweep (17/11/2026: 136 hits across a 1,490-line requirements file whose outline sat beside it), while `read-summary` follows the decision pointers and reads a large verbatim copy through its outline by line range. Ask for an explicit "COULD NOT RETRIEVE: `<url>`, what happened" line for a blocked fetch, and a label on anything known only from training data. Ask which addresses came from a search and which were guessed; a guessed URL's 404 carries no information. Measured 09/12/2026 across all six test briefs: each paraphrased the closing block, and a paraphrase kept the stop and dropped the rest.

**Reddit.** Read it with `read_page` (the webread MCP, loaded through `ToolSearch`) on the URL itself, such as `https://www.reddit.com/r/<sub>/search/?q=<terms>&restrict_sr=1`. WebSearch refuses reddit.com, which turns a tool gap into "no Reddit evidence". Reddit rate-limits `read_page` after about five requests, so the brief says to space them and to report a blocked read as `GAP`, not "none found".

**People sorted by status.** A note, tracker cell or follow-up row says what someone wrote, not what happened (20/12/2026: a note saying "kursus ... result not recorded" came back as a computer-test result for five students who had only done the one-day course). The brief makes the agent open each person's own chat or record first, and gives each person one field: `own line: <quote of their latest relevant line> | NONE FOUND`. `NONE FOUND` is the sanctioned empty value, so a blank is visible and the agent does not invent a line. A status word such as "result", "test" or "passed" is assigned only from the own line.

## Briefing a design agent for research on something people see

Research on something people see (a screen, a site, a tool that makes video, animation, images or slides, even "can X build this") adds a design agent, first step `Skill(syafiqkit:uiux)`: real references, motion, accessibility, design risks; for a tool, its best output against ours.

## A source that exists only in the chat

A pasted transcript, email body or report cannot be opened by an agent, and retyping it into the brief costs as much output as the check saves. Write it to a new `/tmp/<task>/` folder from the session's own log, the newest `~/.claude/projects/<project-slug>/*.jsonl`: find the user message holding a phrase unique to the paste and save that text with a short script, then check the file's line count and last lines against the paste. Brief each agent with the path and its own line range (for a transcript, split at timestamp lines, `grep -n` their numbers first), and delete the folder once the agents report. Measured 02/12/2026: five agents each read a quarter of a 1:47 meeting transcript this way and found about 25 claims the record overstated.

## Briefing a fill-in shape

Name the decision records to grep before the agent writes a value of its own. A required field with no empty option comes back filled with a plausible guess backed by a real quote on the same topic, which every quote check passes (08/11/2026: seven stop-writing agents invented four "defaults" the sources never set, one of them contradicting a recorded decision). When the result returns, read every such field against its source, not just the quotes.

## Splitting a long list

The user, 10/11/2026: "always utilize haiku for this kind of bruteforcing thing or too many information, because there's limited capability if 1 agent only do it". That is why an audit of every UAT case or register row goes out in disjoint slices by default, rather than to one agent reading the whole list.

## Briefing an agent to message back

The recipient is `main`: the session's own name and id are rejected from inside the agent, and the error text names `main`. The agent must load `SendMessage` through `ToolSearch` (`select:SendMessage`) first, and it will not message unprompted, so a brief that says only "report at the end" runs to the end. It messages when the sources look thin, the brief looks aimed at the wrong place, or a choice is the user's, and it never waits for a reply on anything it could finish without one. A reply to the agent is a `SendMessage` to its id.

Measured 14/11/2026: a `SendMessage` to `main` from a running agent lands in the parent's context while the agent still runs. A research agent aimed at pages that carried the rule but not the answer spent 31 calls before anyone knew, which is why the brief names the moment to message rather than only a report at the end.

## Loading a named skill first

Measured 2026-10-07: haiku agents restructured from their own idea of the pass until the user told them to load the skill. Measured 2026-10-01: one returned "waiting for the skill to complete" after two tool calls, with the target untouched.
