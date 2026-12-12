# Plugin maintenance task docs {#index}

Read this first, then open only the folder whose row matches your question.

| Folder | Read it when you are asking |
|---|---|
| `agent-architecture/` | How generated project agents (`.claude/agents/*.md`) inherit conventions, delegate to sibling skills and get invoked, and how the plugin hands work to cheaper or parallel agents |
| `design-intake/` | How design, still and motion skills work out what the user wants before building (say the goal back, picture options, few questions); open-ended "what should we build" is the `brainstorming` skill |
| `doc-condensation/` | Why and how docs get shorter: density against overconstraint, `condense-claude-md`, `condense-task-doc`, `unhobble-instructions`, and their verifier defects |
| `doc-routing/` | How a session finds and reads task docs and CLAUDE.md companions (domain index, layered reading, `doc_contract.py`, the `--companions` check) |
| `doc-to-md/` | Converting Word, PDF, scans and photos to Markdown, including the Apple Vision OCR path |
| `external-guidance/` | Judging a vendor article, blog post or audit report claim by claim against this plugin's measured evidence, and the record of each evaluation |
| `headless-watch/` | Read-only checks that run from launchd with Claude closed, the `SKILL=` convention and the installed jobs |
| `knowledge-store/` | The private `~/.claude/knowledge/` store built by `learn-feed` from creator feeds: note schema, the index gate `read-summary` follows, and how far agent fact-checks can be trusted |
| `madr-structure/` | The MADR decision-record format itself: when to use it, what it costs, how doc skills must treat it |
| `mod/` | The Claude Code mod under `hooks/src/` (band, `/task-docs`, `/changes`, image gallery, Enhance button) |
| `motion-clip/` | The `motion-clip` skill: promo and explainer films from real screens |
| `output-style-hook/` | The SessionStart ruleset (`hooks/RULESET.md`), the ADHD output-style rules and how well sessions follow them |
| `project-docs/` | The `docs/` set (PRD, ARCHITECTURE, ARCHITECTURE-ESSENTIALS) and `setup-project-docs` |
| `setup-tools/` | The `setup-tools` skill that lets a colleague connect gsheets, gchat, gmail and `remote` with their own Google Cloud project |
| `skill-authoring/` | How skills get created, scoped against siblings and verified to fire (what `skill-creator` runs but does not record) |

## Where the usual mix-ups belong {#mix-ups}

- **Shrinking docs against reading docs:** cutting, splitting or pruning a doc is `doc-condensation/`; how a session finds and opens it is `doc-routing/`.
- **MADR format against condensing a doc into MADR:** what the format is and how skills treat it is `madr-structure/`; running a condense pass that produces it is `doc-condensation/`.
- **Where a rule lives against how it is worded:** which loading moment (hook, ruleset, reference) owns a rule is `doc-routing/`; whether the rule is too rigid is `doc-condensation/`. What `hooks/RULESET.md` itself says and how sessions follow it is `output-style-hook/`, even when the rule is about doc routing.
- **Splitting a companion against checking it:** how `condense-claude-md` splits a CLAUDE.md and when it writes `Not here:` lines is `doc-condensation/`; the `--companions` check and the pointer contract it enforces are `doc-routing/`.
- **The mod's doc pane against finding docs:** the `/task-docs` pane and what it shows is `mod/`; how a session picks and reads a task doc (`read-summary`, `unblock`, the domain index) is `doc-routing/`.
- **Hooks:** the SessionStart ruleset is `output-style-hook/`; the mod's own hooks and panes are `mod/`; unattended launchd checks are `headless-watch/`.
- **Agents:** the shape of generated project agents is `agent-architecture/`; spawning haiku or other cheap agents from a skill is also `agent-architecture/`; reviewing a skill's workflow is `skill-authoring/`.
- **Project docs against task docs:** the `docs/` set of a repo is `project-docs/`; the `tasks/` doc contract is `doc-routing/`.
- **Tool setup against watching:** connecting Sheets, Chat or `remote` is `setup-tools/`; polling them on a timer is `headless-watch/`.
- **A designer's feed against any other feed:** a designer's moves merged into `uiux`'s recipe, and the evaluation of that source, are `external-guidance/`; notes from any other creator's feed and the index `read-summary` greps are `knowledge-store/`.
- **New skill against outside advice about skills:** building and testing a skill is `skill-authoring/`; deciding whether a vendor's skill advice applies here is `external-guidance/`.
