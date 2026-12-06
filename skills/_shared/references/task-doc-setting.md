# Task docs named in `.claude/syafiqkit.json` {#task-doc-setting}

Some projects keep one `.md` per task outside `tasks/<domain>/<feature>/current.md`, for example a workspace with `Knowledge/projects/<slug>.md` and a rule that no `tasks/` tree may grow there. They say so in a project file the `/task-docs` pane also reads:

```json
{ "taskDocs": ["Knowledge/projects/*.md"] }
```

Read by `read-summary`, `unblock`, `task-summary`, `done`, `quick-done`, `condense-task-doc`, `refresh-instructions`, `unhobble-instructions`, `merge-task-docs`, `sweep-doc-overlaps`, `excalidraw-board`, `commit`, the `claude-md-pruner` agent template and the mod's `/task-docs` pane, so all of them agree on where task docs live. `continue-session` names whatever path `read-summary` found.

## Finding it {#finding}

The nearest `.claude/syafiqkit.json` wins: look in the session folder, then each parent, stopping below the home folder (a file under `~/.claude/` is never this setting). Patterns are relative to the folder that holds `.claude/`, not to the session folder.

```bash
d=$PWD; while [ "$d" != "$HOME" ] && [ "$d" != / ]; do [ -f "$d/.claude/syafiqkit.json" ] && { echo "$d"; break; }; d=$(dirname "$d"); done
```

No output means no setting: everything below does not apply. With a folder printed, read the file's `taskDocs` (a list of patterns, or one string). `*` matches inside one folder, `**` across folders. A pattern never makes a `CLAUDE.md` or `CLAUDE.local.md` a task doc.

List the matches with the shell's own glob from that folder (`cd "<folder>" && ls Knowledge/projects/*.md`; for `**`, `find` under the part before the first wildcard). A pattern that matches nothing is a mistake to report, not a sign the project has no task docs.

## What changes when it names files {#what-changes}

- **They are task docs.** A question about a project, a feature or "what's open" searches them alongside any `tasks/` tree, and a matched file is read in layers like any task doc: outline first, then the parts that answer the question.
- **Each stays one file.** Never split one into `current.md` plus `decisions/`, and never create a `tasks/` tree beside them because a template expects one. Detail that outgrows the file is condensed in place.
- **The file keeps its own shape.** Do not impose the `current.md` template (`<!--LLM-CONTEXT`, `{#quick-start}`, `{#next-steps}`) on a doc that does not use it; update the sections it already has. A `Status:` line, where the doc has one, is what the pane shows as its status, so keep it current.
- **A new task doc goes where a pattern says.** `Knowledge/projects/*.md` means a new project is `Knowledge/projects/<slug>.md`. When no pattern fits the new doc's kind (the work is in a code repo with its own `tasks/`), the normal `tasks/` path applies there.
- **Checks built for `tasks/` do not apply to them.** `doc_contract.py` expects the `current.md` contract and errors on a doc that never followed it; for a named doc, measure size only (`wc -lc`, the same ~300-line and 40 KB marks) and condense in place when over.
- **A code repo inside the workspace keeps its own `tasks/`.** The setting adds task docs; it does not move a repo's existing `tasks/` docs.
