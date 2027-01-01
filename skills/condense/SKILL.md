---
name: condense
description: >
  Condense, trim or shrink a CLAUDE.md or a task doc (current.md, decisions/*.md) without losing facts.
  Use for any request to condense, shorten or declutter one of these files, however small, before reading or
  editing it: the keep and cut rules live here. Phrases: "condense CLAUDE.md", "trim this doc", "too long".
---

# Condense

Fewest tokens that keep the same or better meaning (📖 `../_shared/references/writing-style.md`). Removes excess; adding content belongs to `update-claude-docs` and `task-summary`.

A pointer left where text was moved names a file that will exist where the condensed one ships. A working copy or scratch file is gone after the run, so where the final home is not yet known, the fact stays in the text.

## Read the procedure for the file

The two file kinds keep different things and have different size rules, so **read the matching procedure whole before touching the file**; this page alone holds neither. After a compaction, read it again.

| File | Procedure |
|---|---|
| `CLAUDE.md`, `CLAUDE.local.md`, `.claude-companions/**`, `SKILL.md`, a skill's `references/`, a module entry file, `commands/*.md`, `.claude/agents/*.md`, `.claude/rules/*.md`, `AGENTS.md` | 📖 `references/claude-md.md` |
| `current.md`, `decisions/*.md`, anything a `.claude/syafiqkit.json` `taskDocs` pattern names, a README, runbook, PRD or other living doc | 📖 `references/task-doc.md` |

A request naming several files of both kinds reads both, and applies each to its own files. With no file named, take the oversized or repetitive doc this session wrote or discussed. If the session touched none, measure every `CLAUDE*.md`, `.claude-companions/**/*.md`, `skills/*/SKILL.md` and `tasks/**/*.md` and take what is over its procedure's limit. Say which.

## Commands {#commands}

- Companion pointers and anchors: `python3 -I ${CLAUDE_SKILL_DIR}/../task-summary/scripts/doc_contract.py --companions <root CLAUDE.md>`
- Outline of a verbatim source copy: `python3 -I ${CLAUDE_SKILL_DIR}/scripts/doc_outline.py <file>`
