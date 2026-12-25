# Moving rules between files (step 6b) {#reorganize}

A split, merge, new companion or move between levels needs no asking when the result loads less every session or puts a rule where its moment finds it. Always-loaded files (root `CLAUDE.md`, `CLAUDE.local.md`) keep what every session needs plus 📖 pointers; a rule for one folder goes to that folder's `CLAUDE.md`, which loads only when work touches it; one-moment detail goes to a companion behind a pointer naming the moment. A reshuffle that changes nothing about loading is churn. A move is finished when its citers are updated and a standalone folder's pointers still resolve from its own root.

A move can make a rule unreachable as easily as it saves bytes, and no prose test catches that, so each move passes these checks before it lands:

1. A folder's `CLAUDE.md` loads only when work touches that folder, so a rule belongs there only if every task that applies it touches the folder. One that also fires from the repo root (a push, a test run, a question answered without opening a file) stays where it loads, or leaves a pointer there.
2. A rule leaving an always-loaded file is reachable only through what stays behind, so leave a 📖 pointer naming the moment it applies ("before running or checking anything in the app, or answering where to log in"), so reachability can be grepped and a session asking the question in its own words still finds it.
3. **A `.claude/rules/` file with `paths:` loads in full every session**, so it is not a lever for moving a rule (📖 `../../update-claude-docs/references/structure.md`).

Report each move with its loading effect ("root drops 2 KB; loads when work touches `resources/js`"), which also makes a no-op reorganization visibly empty.
