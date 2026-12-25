# Validating Generated Agents

## The two constraints worth the look

Ask each separately; an agent can hold one and lack the other. (These two caused damage here; another project needs its own bar.)

- **Can it hand your task to a copy of itself?** Every agent except `Explore` (nested `Explore` is by design) should say in its body that it may spawn only retrieval-shaped helpers, of a different kind, for work other than its own assignment. Otherwise a copy reports on a paraphrase of your prompt, and your premise reads as two agents agreeing. A YAML comment beside the tool grant does not count: it never reaches the agent.
- **Does an agent that edits files check ownership?** A pruner, condenser or simplifier can destroy a peer session's uncommitted work and report success, so it should first check the file holds no peer's uncommitted work.

## What the answers mean

Regenerate an agent missing either through `/agent-setup` before dispatch; until then, point one lacking the ownership check only at files nobody else might be editing. A clean result covers only the agents you opened, and says nothing about skills that rewrite whole files, which run by direct invocation, so ask the ownership question of them too.
