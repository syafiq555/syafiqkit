---
name: skill-rename-consumer-agents
description: A renamed or removed skill strands agents generated into other projects; the release note must say to run /agent-setup
metadata:
  type: feedback
---

When a skill is renamed or removed, the agent files that `/agent-setup` generated in other projects still call the old name, so the release note names `/agent-setup` as the reader's step.

**Why:** the 1.613.0 condense merge shipped a note that mentioned only notes and scripts.

**How to apply:** on any rename, check `skills/agent-setup/templates/` for the old name and read the new CHANGELOG entry for `/agent-setup`. Related: [[refresh-release-claims]]
