<!--LLM-CONTEXT
Status: ✅ Doc set shipped as 1.363.0 on 2026-10-07 (84fc1b3 on origin/master); git-sourced install checked 29/11/2026 (`docs/` and `tasks/` ship)
Domain: plugin-maintenance/project-docs; not here: the `tasks/` doc contract → doc-routing
Gotchas: `[SOURCED]`/`[INFERRED]`/`[TBD]` tags and `[TBD]` headings in the set are content, not scaffolding — pruners must not strip them
Related:
  - ../doc-condensation/current.md (sibling — one-fact-one-home; this set must not restate CLAUDE.md rules it already owns)
  - ../agent-architecture/current.md (sibling — Bootstrap tables in generated agents)
  - ../mod/current.md (sibling — the ESSENTIALS entry `{#mod-one-file}` and ARCHITECTURE §8 host-API traps extract the mod)
Last updated: 2026-11-16
-->

# Plugin Maintenance — Project Docs

## Quick Start (read this first in next session) {#quick-start}

**Next action**: none blocking; the open items below are 🟡 (agents' task-doc rows, PRD metrics, roadmap).
**Current state**: All Next Steps from the first pass are done, at 1.363.0 in both manifests. The seven generated agents carry a Bootstrap row to the docs; `claude-md-pruner` also covers `docs/` and protects the tags. `product-reviewer`'s row cites the PRD only, on purpose (completeness reviewer, not a silent-rule checker). Essentials holds 20 entries, each tagged with the `CLAUDE.md` section it extracts. `plugins/vue-lsp/` is removed. A GitHub install ships `docs/` and `tasks/` with the rest of the repo (Key Technical Decisions).
**Success looks like**: A session opening this repo reads `docs/ARCHITECTURE-ESSENTIALS.md` whole before its first edit, and agents bootstrap from the same files.

## Overview

The plugin's core doc set: `docs/PRD.md` (Shape Up pitch plus standard PRD sections), `docs/ARCHITECTURE.md` (arc42 with an ASCII context diagram, runtime views and glossary), `docs/ARCHITECTURE-ESSENTIALS.md` (rules that break silently in one line), `AGENTS.md` (pointer to `CLAUDE.md`), and a "Project Docs" table in `CLAUDE.md`. Derived from `README.md`, `CLAUDE.md`, `CLAUDE.local.md`, the manifests, the hook and the six task docs under `tasks/plugin-maintenance/`. Precedence when they disagree: task doc over derived view, files themselves over both.

## Key Technical Decisions

| Decision | Reasoning |
|---|---|
| ARCHITECTURE uses arc42 | Serves several audiences; the plugin's real subject is when an instruction reaches a reader, which sections 4 and 6 carry |
| PRD keeps metrics and roadmap as `[TBD]` headings | Repo records no targets or dates; silent omission would hide the gap |
| Essentials cites rules by heading name, never number or count | Insertions would silently stale numeric citations |
| Tags `[SOURCED]`/`[INFERRED]`/`[TBD]` are protected from pruners | They are the only record of what is derived; `condense-*` and `claude-md-pruner` read them as unverified markers |
| Exact skill counts omitted | Decay on the next commit; `ls skills` re-derives |
| Essentials is a set of extracts of `CLAUDE.md` rules; `CLAUDE.md` wins | Two homes for a rule will drift. Accepted because essentials must be readable whole by an agent about to edit; mitigated by a header line in essentials and a clause in the `CLAUDE.md` index saying a changed rule changes its extract |
| Placing a rule is a §8 judgement; renumbering and reload-trigger-test stay in essentials | They pass essentials' own admission test (one line, silent) and §8 is not read before an edit; restored after product review, reversible |
| Bump 1.363.0 with CHANGELOG | User's call: agent rows ship in the repo, and "every change is a bump" holds |
| `plugins/vue-lsp/` removed | No manifest, setting or doc wired it up; owner unknown, user chose removal |
| `docs/` and `tasks/` ship to every GitHub install | Measured 29/11/2026 by installing `syafiq555/syafiqkit` into a throwaway `CLAUDE_CONFIG_DIR`: the 1.508.1 cache held the whole repo root (marketplace `source: "./"`), 52 MB, no `tools/*/node_modules`. Root `CLAUDE.md`, ESSENTIALS and ARCHITECTURE §5 corrected the same day |
| A consumer project's derived views and `.claude/agents/*.md` rules are kept in step by `task-summary`'s `derived_docs.py` (1.601.0), searching for the old value AND the feature's name; `/done` and `/quick-done` quote its last line | Nothing else opened `docs/PRD.md` or `ARCHITECTURE*.md` after a task-doc change (beacon-mart 16/11/2026: "1 January" survived three days after the date moved). The step sits where the fact changes, so every `/done` and `/quick-done` reaches it. The prose rule (1.437.4, old value only) was patched once (1.459.2) and still missed: 22/12/2026 beacon-mart had shipped features marked "Planned", which hold no old value, and five agent files enforcing reversed rules, so the instrument became a script whose output line cannot be written from memory. Neither term kind is enough alone, since a view words the fact its own way. Versioned client documents and verbatim captures are excluded, since they hold old values on purpose. `update-claude-docs` (a fact moved only in CLAUDE.md), `setup-project-docs` (on refresh) and `read-summary` (task doc wins on dates, code on built status) each carry one line |

## Gotchas

| Issue | Rule |
|---|---|
| A pruning or condense pass strips the tags | Name them as protected when invoking any pass on `docs/` |
| Hand-run cleanup obeys no pruner guard | State the tag convention in the invocation |

## Next Steps {#next-steps}

### Blocking handoff
- [x] 1.363.0 pushed 2026-10-07: `git ls-remote origin master` returned 84fc1b3 matching local HEAD; GitHub's `docs/` listing shows the three files and `plugin.json` reads 1.363.0
- [ ] 🟡 Agents' task-doc rows enumerate feature folders and omit `skill-authoring` and `project-docs`; this predates the set and was left alone (`update-plugin`'s routing row was fixed)

### Blocked on a decision from Syafiq
- [ ] 🟡 Success targets for ruleset adherence and skill auto-fire (PRD metrics): kept `[TBD]`

### Deferred / accepted
- [ ] 🟡 Roadmap left `[TBD]`; open work currently lives in task-doc Quick Starts only
