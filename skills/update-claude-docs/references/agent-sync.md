# Agent Sync — When a CLAUDE.md Change Needs an Agent Edit

This settles, once a capture pass has landed, whether any `.claude/agents/*.md` file needs touching: usually not for a new fact, while a reversed one is worth a search.

**An addition usually ends here.** Agents read CLAUDE.md dynamically via Bootstrap, so a new fact reaches them unaided, and re-deriving agent tables from it re-creates the duplication the architecture avoids. A reversal is the opposite case: the agent's own prompt still states the old rule, and reading the corrected CLAUDE.md does not remove it (22/12/2026: a reviewer would have reported a missing guest checkout the client had prohibited).

**The agent files have work when one of these signals fired in this session:**

| Signal | Action |
|--------|--------|
| A rule, status or scope decision was reversed or answered this session | Search the agent files for the old rule and the feature's name (the derived-docs command in `SKILL.md` § 1, "Rules made FALSE"), then correct or remove each row still stating it. Where `task-summary` follows in this session (`/done`, `/quick-done`), its own check covers this row, so it stays with that skill |
| Reviewer flagged something you verified as intentional/correct (recurring false positive) | Add one row to `code-reviewer.md` → "Known False Positives" (pattern + why correct) |
| Simplifier collapsed a guard/workaround you want preserved | Add one row to `code-simplifier.md` → "Don't Simplify (Preserve These)" |
| A new high-frequency mistake class emerged that belongs in an agent's zero-latency table (not just any gotcha, but top-~15 rank) | Add row to reviewer/simplifier → "High-Frequency Mistakes" / "High-Impact Simplifications" |
| Agent misbehaved (audited wrong scope, checked wrong source, ignored a Bootstrap step) | Fix the agent's Process/Constraints section (behavioral correction) |
| A sibling repo entered the session | Add `⚠️ Two-repo session` banner + second Bootstrap table to both agents + tag sibling rules |

A match is an `Edit` to that one row or banner, leaving the rest of the agent file as it was. Agent files are committed, so a fact learned from a private source (a gitignored or private file such as `CLAUDE.local.md`, a chat, an email, a server) stays out of the row, since once pushed it cannot be recalled (unenforced). The row carries the fact inline even when CLAUDE.md has it too, since the two do different jobs (agent table = zero-latency guard; CLAUDE.md = full explanation). A structural change (new section, new repo ruleset) belongs to `syafiqkit:agent-setup`, which builds agent files from templates, so a hand-edit is the wrong tool for it.
