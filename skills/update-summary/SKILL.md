---
name: update-summary
description: >
  Alias for task-summary: update a task summary with session findings, creating the doc if missing.
disable-model-invocation: true
---

> 📖 `syafiqkit:task-summary` holds the work and this skill only points to it, so the first action is `Skill(task-summary)` with the same args, before anything else happens. A fuzzy argument (e.g. "check for the template drift") is an instruction to task-summary, not a puzzle for this skill: "template drift" is task-summary's own doc-vs-template gap-check (§4). Asking the user to disambiguate it, or improvising an audit first, works from instructions that do not yet exist.
