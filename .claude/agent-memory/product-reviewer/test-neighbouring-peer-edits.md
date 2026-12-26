---
name: test-neighbouring-peer-edits
description: Test a commit or patch tool with the other writer's edit on the line next to yours, and compare the whole committed content
metadata:
  type: feedback
---

A tool that splits one file between two writers is tested with the other edit on the neighbouring line, and passes on the whole committed content matching an expected copy, not on the other line being absent. Also run it with the file already staged and with a hook that adds a file.

**Why:** the first `commit-own.py` took a hand-trimmed patch; with adjacent edits it could delete or move a line and exit 0, and twenty model runs that only checked for the other line passed it.

**How to apply:** any review of a script that builds commits, merges or patches.
