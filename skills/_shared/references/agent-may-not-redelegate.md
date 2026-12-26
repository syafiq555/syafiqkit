# What a Dispatched Agent May Spawn

Referenced by every agent template that grants the `Agent` tool. It bears on writing or reviewing an agent that can itself dispatch.

An agent granted `Agent` can spawn anything — including a fresh copy of itself carrying its own assignment, the failure this file exists to prevent.

A subagent may spawn subagents up to three layers below the main conversation by default (`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`), so everything below is a **policy** about what an agent *should* spawn, not what it *can*. The one mechanical enforcement available is omitting `Agent` from that agent's `tools:` — worth reaching for when an agent has no legitimate reason to dispatch at all, since prose alone leaves the capability intact. *(Verified against `code.claude.com/docs/en/sub-agents.md`, 2026-08-20.)*

## The rule

**A child is there to gather; the job stays with the agent dispatched for it.** A child earns its cost on a slice of retrieval you don't want in your context: find every caller of X, read these nine files, sweep the sibling repo. The judgment you were dispatched to perform stays with you. If the child's task description could be mistaken for your own — same verb, same object, same scope — you are relaying rather than reviewing, and no one downstream can tell.

For most agents that means `Explore` and nothing else. `Explore` itself is the deliberate exception: nesting is its designed behaviour, since a multi-target sweep genuinely partitions into independent searches.

## Why the YAML comment doesn't carry it

The tools block on these templates reads:

```yaml
  - Agent  # lets this agent spawn Explore agents for multi-target sweeps (depth-3 cap applies)
```

That comment is for whoever edits the file, not an instruction the agent follows: the agent gets the `Agent` tool with its generic description, so a restriction living only in a comment reads as restricted to a human reviewer and is unrestricted at runtime. **So the constraint belongs in the body prose, where the agent will actually read it.**

## Why it survives review

Re-delegation produces a real report through a plausible path, so every signal a dispatcher checks comes back healthy:

- **The output arrives, correctly shaped.** Findings, sizes, a build-or-skip verdict — the parent reformats the child's work into its own contract, so the deliverable passes inspection on shape.
- **The dispatcher's own instructions are the first casualty.** A prompt clause like *verify each premise against the code and name file:line* binds the agent you dispatched. What reaches the child is that agent's paraphrase, and the paraphrase is where a verification requirement quietly becomes a topic. You get file:line citations gathered under a brief you never wrote.
- **It manufactures false corroboration.** A premise you supplied, restated by a child and relayed by a parent, arrives looking like an independent finding that two agents agree on. Convergence is evidence only about what neither of them got from you.

The sign is a child whose task description restates the parent's, rather than naming a slice of it. In a rendered agent tree that reads as one nested line — `product-reviewer (Scope worklist) └── product-reviewer (Scope Next Steps worklist)` — and is easy to walk past as ordinary fan-out.

## Writing the constraint

One line in the body, near where the agent is told what it may delegate:

> **Delegate retrieval, and to `Explore` alone.** The judgment in this brief is yours to perform, not to relay, so another <role>, or a child handed your own assignment, is the wrong spawn. Depth-3 cap applies; at depth 3 the `Agent` tool is absent, so fall back to serial `Read`/`Grep`.

The specific noun is what makes the line fire when the agent is deciding what to spawn, so it names the role rather than saying "another agent of this type".

## Checking an existing agent

Whether a template carries this is a body-prose question, so grepping the tools block answers the wrong one — every template's comment looks compliant. The answer is in what the body tells the agent to spawn. Where that is nothing, the grant is unconstrained regardless of what the comment says.
