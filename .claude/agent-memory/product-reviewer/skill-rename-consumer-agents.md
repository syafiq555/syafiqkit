---
name: skill-rename-consumer-agents
description: A renamed or removed skill strands agents generated into other projects; the release note must say to run /agent-setup
metadata:
  type: feedback
---

When a skill is renamed or removed, the agent files that `/agent-setup` generated in other projects still call the old name, so the release note names `/agent-setup` as the reader's step.

**Why:** the 1.613.0 condense merge shipped a note that mentioned only notes and scripts.

A rename also breaks scripts in users' projects that call `skills/<old name>/scripts|templates` by path (1.614.0: four scripts, under a note saying existing work keeps working).

**How to apply:** on any rename, search project folders for the old folder path as well as the slash name, check `skills/agent-setup/templates/` for the old name and read the new CHANGELOG entry for `/agent-setup`. Related: [[refresh-release-claims]]
