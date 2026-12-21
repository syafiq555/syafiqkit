# Task docs named in `.claude/syafiqkit.json` {#task-doc-setting}

Some projects keep one `.md` per task outside `tasks/<domain>/<feature>/current.md`, for example a workspace with `Knowledge/projects/<slug>.md` and a rule that no `tasks/` tree may grow there. They say so in a project file the `/task-docs` pane also reads:

```json
{ "taskDocs": ["Knowledge/projects/*.md"] }
```

Read by `read-summary`, `unblock`, `task-summary`, `done`, `quick-done`, `condense-task-doc`, `refresh-instructions`, `unhobble-instructions`, `merge-task-docs`, `sweep-doc-overlaps`, `excalidraw-board`, `commit`, `continue-session`, the `claude-md-pruner` agent template and the mod's `/task-docs` pane, so all of them agree on where task docs live.

## Finding it {#finding}

The nearest `.claude/syafiqkit.json` wins: look in the session folder, then each parent, stopping below the home folder (a file under `~/.claude/` is never this setting). Patterns are relative to the folder that holds `.claude/`, not to the session folder.

```bash
d=$PWD; until [ "$d" = "$HOME" ] || [ "$d" = / ]; do cat "$d/.claude/syafiqkit.json" 2>/dev/null && { echo; echo "$d"; break; }; d=$(dirname "$d"); done
```

It prints the file and then its folder (the same line `read-summary` runs first).

No output means no setting: everything below does not apply. With a folder printed, read the file's `taskDocs` (a list of patterns, or one string). The nearest file ends the search even when it has no `taskDocs`; a farther one is never merged in. Match the way the `/task-docs` pane does, so the skills and the pane list the same docs:

- `*` matches inside one folder, `**` across folders; a leading `./` is dropped and `\` reads as `/`.
- A pattern with a `..` or `.` segment is refused: it may not leave that folder.
- `**` skips hidden folders and dependency folders (`node_modules`, `vendor`, `.venv` and the like).
- A matched `CLAUDE.md` or `CLAUDE.local.md` is never a task doc. An obvious index of the others (a `README.md` listing them) is read as that index and left out of condensing and merging; suggest narrowing the pattern if one matches.

List the matches from that folder (`cd "<folder>" && ls Knowledge/projects/*.md`; for `**`, `find <part before the first wildcard> -name '*.md' -not -path '*/.*' -not -path '*/node_modules/*'`). A pattern that matches nothing is a mistake to report, not a sign the project has no task docs.

## What changes when it names files {#what-changes}

- **They are task docs.** A question about a project, a feature or "what's open" searches them alongside any `tasks/` tree, and a matched file is read in layers like any task doc: outline first, then the parts that answer the question.
- **Each stays one file.** Keep each whole, with no split into `current.md` plus `decisions/` and no `tasks/` tree created beside them because a template expects one. Detail that outgrows the file is condensed in place.
- **The file keeps its own shape.** Update the sections the doc already has, in its own shape, whatever the `current.md` template (`<!--LLM-CONTEXT`, `{#quick-start}`, `{#next-steps}`) would call for. A `Status:` line, where the doc has one, is what the pane shows as its status, so keep it current.
- **A new task doc goes where a pattern says, shaped like its neighbours.** Use the first pattern whose folder part has no wildcard: `Knowledge/projects/*.md` means `Knowledge/projects/<slug>.md`, the slug in kebab case from the project's own name. Copy the headings and the `Status:` line of a sibling file there; with no sibling, start with a `# Title`, a `Status:` line, `## Open` and `## Decisions`. When no pattern fits the new doc's kind, ask where it goes rather than guess.
- **Checks built for `tasks/` do not apply to them.** `doc_contract.py` expects the `current.md` contract and errors on a doc that never followed it; for a named doc, measure size only (`wc -lc`, the same ~300-line and 40 KB marks) and condense in place when over.
- **A code repo inside the workspace keeps its own `tasks/`, and each fact has one home.** Project-level status, decisions and open items go to the named doc whose name or content matches the project; what only that repo's code needs (a gotcha, a build step) goes to the repo's `tasks/`. When a named doc matches, it is the default without asking.

## Before creating a first `tasks/` tree {#before-creating}

A project with no setting and no `tasks/` folder may still keep task docs elsewhere. Before creating its first `tasks/` folder, read its `CLAUDE.md` for a rule against one, and look for a folder of one `.md` per project (`Knowledge/projects/`, `notes/projects/`). If either shows, stop and tell the user the line that names them, `{ "taskDocs": ["Knowledge/projects/*.md"] }` in `.claude/syafiqkit.json` at the workspace root, then use that folder.
