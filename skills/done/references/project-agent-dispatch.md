# Project Agent Dispatch

When a project-local agent exists on disk, verify it's dispatchable before attempting to use it.

**The timing gap:** project agents register at session start, so one written this session is absent from the harness registry. `Agent(subagent_type: "code-reviewer")` fails with *"Agent type not found"*, and the plugin fallbacks fail too (the project that just generated its agents has no plugin-supplied agents either).

**Workaround:** dispatch `Agent(subagent_type: "general-purpose")` with the agent file as its brief: "read `.claude/agents/<name>.md` and adopt it as your brief, then …". This keeps the agent's role, process and false-positive tables. Name the general-purpose dispatch in the `/done` Output.

**Reload plugins?** No — `/reload-plugins` doesn't help. Project agents aren't plugins.

## Memory Notes From a Reviewer Without Write

A reviewer that holds no `Write` (a product reviewer generated from `agent-setup`'s template) ends its report with a `Memory notes` line. Save each note into `.claude/agent-memory/<agent>/` and its `MEMORY.md` index before Step 3, since nothing else will.
