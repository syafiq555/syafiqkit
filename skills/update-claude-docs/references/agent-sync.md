# Agent Sync — When a CLAUDE.md Change Needs an Agent Edit

Read when a capture pass has landed and you are deciding whether any `.claude/agents/*.md` file needs touching. For a new fact the default answer is no; for a reversed one, search first.

**Default for an addition: skip this section.** Agents read CLAUDE.md dynamically via Bootstrap, so most additions need no agent changes. Re-deriving agent tables from CLAUDE.md re-creates the duplication the architecture avoids. A reversal is the opposite case: the agent's own prompt still states the old rule, and reading the corrected CLAUDE.md does not remove it (22/12/2026: a reviewer would have reported a missing guest checkout the client had prohibited).

**Apply this section only if one of these signals fired in this session:**

| Signal | Action |
|--------|--------|
| A rule, status or scope decision was reversed or answered this session | Search the agent files for the old rule and the feature's name (the derived-docs command in `SKILL.md` § 1, "Rules made FALSE"), then correct or remove each row still stating it. Where `task-summary` follows in this session (`/done`, `/quick-done`), leave this row to its check |
| Reviewer flagged something you verified as intentional/correct (recurring false positive) | Add one row to `code-reviewer.md` → "Known False Positives" (pattern + why correct) |
| Simplifier collapsed a guard/workaround you want preserved | Add one row to `code-simplifier.md` → "Don't Simplify (Preserve These)" |
| A new high-frequency mistake class emerged that belongs in an agent's zero-latency table (not just any gotcha, but top-~15 rank) | Add row to reviewer/simplifier → "High-Frequency Mistakes" / "High-Impact Simplifications" |
| Agent misbehaved (audited wrong scope, checked wrong source, ignored a Bootstrap step) | Fix the agent's Process/Constraints section (behavioral correction) |
| A sibling repo entered the session | Add `⚠️ Two-repo session` banner + second Bootstrap table to both agents + tag sibling rules |

For any match: use `Edit` tool for surgical additions (one row, one banner) — touch only that row or banner, since re-deriving whole tables is the duplication the default above warns against. Inline the row even if CLAUDE.md also has the fact (agent table = zero-latency guard; CLAUDE.md = full explanation). Structural changes (new section, new repo ruleset) go through `syafiqkit:agent-setup` in place of hand-edits.

---

