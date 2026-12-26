# Enforcing House Style on a CLAUDE.md

Referenced by the skills that rewrite an existing CLAUDE.md — `update-claude-docs` (Create, Rewrite, Capture) and `condense-claude-md`. Apply before the first structural edit.

## The rule

**House style is the standard, in every repo. Whatever shape a CLAUDE.md already has, it gets converted.**

Someone installing this plugin is installing an opinion about how a CLAUDE.md should be built — the taxonomy, the `❌/✅` pairing for bare do/don'ts, `Symptom | Cause | Fix` for lookup gotchas, prose where a rule needs reasoning, an `{#anchor}` on every heading. That opinion is the product, and invoking the skill asked for the restructure, so a pass that defers to another shape delivers nothing.

So the finished file, in the plugin's own repo and a consumer's alike, has its free-form bullets as `❌/✅` rows, its debugging notes as `Symptom | Cause | Fix` rows, its reasoning-bearing tables as prose, its sections in taxonomy order and an anchor wherever one was missing. `references/structure.md` in `update-claude-docs` is the authority for what house style *is*.

**Consistency in the existing file shows a uniform pass and is no reason to keep its shape.** A single pass produces a uniform shape whoever ran it, so uniformity says nothing about whether it was right, and "this looks deliberate" is a guess the file cannot support.

## What still constrains the pass

Enforcing shape keeps every piece of content. The safety gate is unchanged and it is the part that matters:

- **Every load-bearing rule survives, possibly relocated**, so inventory every rule before touching anything and diff that inventory against the result. A rewrite that silently drops a hard-won gotcha is worse than no rewrite, and shape conversion is exactly where a cell's content gets dropped on the way into prose.
- **Deletion is the capture filter's job, not the formatter's.** Content goes only because it is derivable from the code, linter-enforced, or feature-specific; a cell that didn't fit the shape you were converting into is carried across in prose.
- **Facts stay literal.** A command, an error string, an id or a port is an exact value; converting it into flowing prose produces a paragraph that reads complete and can't be acted on. Reasoning becomes prose, values stay in rows.

## Say what you changed

The file's owner should see that a restructure happened and what it did rather than meet it in a diff, so say it in one line before the edit lands: *restructuring to house style: 4 tables to prose, 11 bullets to ❌/✅ rows, 3 sections reordered, 6 anchors added.* This is the step most often skipped, because the changes feel self-evident as you make them.

## Task docs are a different artifact

This file is about CLAUDE.md. Task docs (`tasks/**/current.md` and `decisions/*.md`) answer to their own template in `task-summary`, which governs their headings as firmly as this file governs a CLAUDE.md's — what it doesn't govern is the inside of a section, where a split axis or a column set is chosen for the reader's situation rather than for conformance. That is why the table-and-row conversions above stop at a task doc's gotchas and go no further: those columns are already answering a question this file doesn't ask. `task-summary/references/creating-and-updating.md` §"Gap-Check and Structure-Check" owns the full distinction.
