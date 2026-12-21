# Validating Generated Agents

A project's `.claude/agents/*.md` files carry only what their template held on generation day. When the template later gains a safety constraint, older agents never receive it, and a stale one still returns a normally-shaped report, so nothing looks wrong. Look once, the first time a session dispatches a project agent.

**Read for the property, not the template's wording.** Generation restates each rule in the project's own vocabulary, so a correct agent may share no phrase with its template. A search for the template's words reports every correct agent as missing the rule, and passes an agent that kept the phrase but lost the meaning. Open each file and read for the property. There are only a handful, and you read one section of each.

## The two constraints worth the look

**Can this agent hand your task to a copy of itself?** Every agent except `Explore` should say, in its body, that it may spawn only retrieval-shaped helpers, of a different kind from itself and for work other than its own assignment. Without this, the agent delegates your brief to an identical copy, which returns a correctly-shaped report built on a paraphrase of your prompt. A premise you supplied, restated by the child and relayed by the parent, then reads as two agents independently agreeing. `Explore` is the deliberate exception: nested `Explore` is its designed behaviour, so flagging it trains you to ignore the result.

A constraint stated only in a YAML comment beside the tool grant does not count. The comment reaches whoever edits the file and never reaches the agent; at runtime the tool arrives with its generic description and nothing narrowing it. It has to be in the body, where the agent reads.

**Does an agent that edits files check whether it owns them?** Anything that rewrites a file in place (a pruner, a condenser, a simplifier) should establish that no peer session has uncommitted work there first. Without it, the agent silently destroys someone else's changes and reports success. This is the destructive half of staleness; a missing re-delegation rule only wastes a dispatch.

Ask both questions of each agent separately. An agent can carry one and lack the other, and a check that folds them into a single pass will call an agent fine when it holds only one. Which constraints matter is project-specific: this project's two have caused real damage here, and another project needs its own bar, though the sweep shape transfers.

## What the answers mean

An agent missing either constraint should be regenerated through `/agent-setup` before you dispatch it. Point an agent missing the ownership check only at files nobody else might be editing, until it is regenerated.

Finding both constraints present in all of them is a real result, but only about the agents you opened. If you spot-checked two of eight, you know about two.

## When to do this

Once per session, at the first project-agent dispatch. It applies only to a project with a `.claude/agents/` directory. After a regeneration the agents are current by construction and need no re-check that session.

The same question applies to any skill that rewrites a whole file in place rather than appending. Those reach their destructive step by direct invocation, outside any agent dispatch sweep, so a clean sweep of the agents certifies nothing about them.
