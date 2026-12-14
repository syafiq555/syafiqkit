<!--LLM-CONTEXT
Status: Open backlog of the mod (unbuilt headroom, leftovers from reviews, accepted gaps); nothing here is scheduled.
Domain: plugin-maintenance/mod (backlog); not here: how a session finds and reads task docs (read-summary, domain index) → doc-routing/
Gotchas (critical): an item here is a defect or gap someone judged real; the index keeps one line per item, this file keeps the evidence.
Related: `../current.md` (index, § Next Steps), `live-checks-pending.md`, `design-calls.md`
Last updated: 2026-12-06 (moved verbatim out of the index Next Steps)
-->

# The Mod: open backlog

Routed from `../current.md` § Next Steps. Headings match the index's.

## Decide

- [ ] Flat task docs leftovers after 1.541.0 (rows 50 and 51; the parent-folder setting and the skills reading it were built in 1.541.0). Open: `{a,b}` brace patterns; a one-line group summary; from the `/done` design review 07/12/2026 (fixtures in `/tmp/kq/`): CHANGED LATELY's source for a named doc should show only its last folder, since a long `<ws>/Knowledge/projects` source pushes out the status (scored 2.5 of 4) and same-named docs in two folders cannot be told apart; the invalid-JSON and no-match notes in the existing `warn` tone with a leading "⚠ " (the cut note stays dim); group headers clipped on a folder boundary, never mid-word (`…/Kn…dge/projects` at 40 columns); configured groups ordered by pattern order in the file, not folder name. Row 51 headroom: count each folder once across patterns (a listing cache; overlapping patterns spend the 400-folder budget twice); a line when a nearer settings file or the 12-level walk cap hides a farther one.
- [x] Built in 1.540.0 (row 50): Syafiq chose (b), a per-project `.claude/syafiqkit.json` `taskDocs` list; the design pass gave them their own TASK DOCS group (`score-loop-1540-flat-task-docs.md`). Leftovers, open: `{a,b}` brace patterns are escaped as literals and match nothing; the setting is read in the session folder only, so a session started in a sub-folder of the workspace does not see it; a one-line group summary ("36 of 40 over the limit · oldest edit 41 days", round 1 judge A's headroom idea); `read-summary`, `done` and `task-summary` do not read the setting (issue #40's "bonus", so all three agree on where task docs live); CHANGED LATELY's source column middle-clips `Kno…edge/projects` at 40 columns (shared `clipPath`). Original item: Size bar, status mark and CHANGED LATELY for docs outside `tasks/` (Syafiq, 06/12/2026, about issue #40's flat `Knowledge/projects/<slug>.md` task docs, which 1.539.0 shows only in OTHER DOCS: "can they also get this size bar status mark at least, changed lately"). Today none of the three: `wantsMeta` excludes the `Other docs` group so opening the pane reads no Other doc's text (`hooks/CLAUDE.md` § The docs list opens before it reads any file; a repo can hold hundreds), and `recentDocs` takes Task docs only. Cost per signal: CHANGED LATELY needs only the mtime the listing already has (no read); the size bar needs a line count and the status mark the doc's `Status:` line (both a read through `fillDocMeta`). Ask Syafiq which docs get it before building: (a) every Other doc, read lazily when its folder is opened; (b) only docs a per-project `.claude/syafiqkit.json` names, `{ "taskDocs": ["Knowledge/projects/*.md"] }` (recommended 06/12: per project, readable by the mod and by `read-summary`/`done`/`task-summary`; plugin `userConfig` is per person, `.claude/settings.json` belongs to Claude Code, a CLAUDE.md line would make the mod parse prose); or (c) a heuristic such as a flat `.md` carrying a `Status:` line. Munajaf's answer on issue #40 (reply drafted, not posted) also bears on it. Layout (Syafiq, same day: "cant we also put it in a tree also using the design skills"): they stay in a folder tree either way; whether they stay under OTHER DOCS or get their own TASK DOCS-style tree once they carry the marks is designed with `uiux`, `impeccable` and `taste`, rendered on a real layout like #40's before building.
- Decisions list headroom (1.509.0 judges, ceiling 7/10, unbuilt): `i` scrolls the list to the entry you left (today only marks it, since the `core/api.js` scroll wrapper goes to the pane's start only); a type-to-filter or jump-by-id for 35 to 200 entries; each entry's size beside it.
- [x] Commit as three commits by version (1.373.0 is the other session's `uiux` work); ship after the live checks above. 2026-10-16: the user chose to ship 1.405.2 and 1.405.3 before the live checks

## Missing failure signals

- Review leftovers, 2026-10-19: rendered view is the default even where a terminal resolves `Image` but draws nothing, so the doc shows the fallback line until `t`; `$$` math inside `- [ ]` items and relative images in typeset docs from two folders share a cache key; `readLook` is read once per session (a theme switch needs a reload) and treats `auto` as dark (kept by the user's call), so on a light terminal the transparent dark Mermaid and Typst ink are hard to read (old Mermaid was always a white card); a `.ok` marker is trusted without its pages, so a naming change needs a `TYPESET_RENDER_VERSION` bump; a timed-out `sips`/`ffmpeg` can leave a partial preview that is then trusted; a 4-backtick fence holding a 3-backtick block leaks its tail into the math and path scan.
- Surface silent caps in the list: discovery stops at 180 task docs (`MAX_ENTRIES * 3`) and filter matches at 40 with the header still saying `MATCHES (40)`; the first symptom would be a missing doc
- Main-doc tag (row 20) review leftovers, 2026-10-12: a doc opened from `/changes` goes through `docAt` (`git/controller.js`), which still re-runs `discover` (listings only since row 43, which also gives it cached meta and keeps an in-flight list); a doc not yet cached shows no `main doc`, status or size flags until the next open; two hub docs in one folder both get the tag while the folder line names the first
- Count a doc's decisions bytes toward the size badge (the shrink skill treats the set as one thing)
- Re-read open decision pages on change, as the main doc already is
- An edit to a file that is only untracked (`??`) changes neither the status line nor `numstat`, so the poll sees no change and its diff stays old until you press it (a press forces a re-read); folding `$.fs.stat` size and mtime of `??` entries into the status signature would catch it
- The band's `Changes (N)` still counts only the repo at the session folder; sum `repoCounts` once repos are known, or label it
- Nested untracked repos appear as `sub/`: the tree row has an empty name, Discard runs `git clean -f` without `-d` and still toasts success, and its diff note reads 'cannot be read'
- A size-based "could not be drawn" fallback once Desktop's real limit is known (size is only logged today)

## Doc list design (from the 16/11/2026 wrap-up review, terminal list, about 75 columns)

- The `⚠ N over the size limit · show` line sits third, and Changed lately repeats five docs, so warnings show twice (attention marks, folder sorting, warning colours and one grid were built in row 41 on the user's pick, 16/11)
- The status mark reads only the Status line's first emoji (`statusMark`, `STATUS_MARKS` in `views/list.js`); a doc whose Status has no emoji shows `·`, and open-item counts are not used yet
- `u: ↑ Top` is advertised only in the first row, which scrolls away; whether its hotkey fires off screen is unverified. A footer or title hint would keep it in view
- One grid means the name column takes the widest name in the whole list (capped at 26), so a 60 to 75 column pane leaves the note about 20 columns; `summaryOf` drops a word that would fit when character 40 is a space

## Navigation & discoverability gaps

- Finding one file in a 200-file set on the narrow terminal and Desktop All diffs: the collapsed index is gone and nothing replaces it but scrolling and folding sections

## Copy & polish

- Colourer rough edges (row 22), from review: an apostrophe in Vue/HTML text or YAML/shell prose opens a string to the end of the line; a multi-line string or Python docstring is coloured only on its first and last lines; a regex literal holding a quote swallows the rest of the line; a comment or keyword inside the changed-word mark is low contrast (comment grey on `addedWord` is about 1.7:1)
- A long folder name in the terminal list (the folder button label is not clipped)
- Shrink picker no longer names which decisions file is oversized (`heavyNote` shortened); collapse state lives for the whole mod session and is keyed by folder name
- Narrow layout still loads the default focus's diffs on open though only `All changes` draws them
- `/task-docs`: a folder with its own `current.md` lands under a folder named `tasks` rather than its own (latent; only `project-docs` has one in beacon-mart); filter matches don't sort the main doc first
- Dart and Vue have no Claude Code language-server plugin (only `php-lsp` and `typescript-lsp` are installed), though `dart` and `vue-language-server` exist on this machine

## Deferred / accepted

- Mod on the phone: test a cloud session started from the mobile app, the one path still untested. It needs syafiqkit in the cloud environment first (since 2.1.335 a cloud session loads mods from a repo's `.claude/skills`), and the docs say only that a cloud session draws "not in every session", with `Backdrop` the one site listed for the `mobile` surface. Rerun `/phoneprobe` from `~/mods/phone-probe` in that session before building anything for the phone.
- Code Mode: not adopted (22/11/2026). Revisit if it gains Remote Control or the Desktop app; before relying on it, test that a Gmail or Chat send from a script still prompts under `bypassPermissions` (`decisions/design-calls.md` § D-code-mode-not-now)
- Product review, 2026-10-19: answer pictures are macOS-first by the user's call; a colleague with both cc-intelligent-ui and syafiqkit sees ours stand aside silently, and the README should say so.
- One `git diff` for many paths per batch, and backing the poll off while a diff load runs, were planned for 1.386.0 and not built; measure on a 200+ file tree first
- Narrow layout (under 100 columns) has no toolbar and no tree-plus-diff: a file press opens its own page with Stage/Discard; add the toolbar there only if narrow use is real
- With every file read and one serial git queue, a click's own git call (Stage, a file page) waits behind the remaining background diff reads; at about 20 ms each that is seconds on a 200-file set. A foreground lane in `gitRun` would fix it; measure first
- Discard all on the diff page: not built on purpose. It needs its own confirm naming the file count and the untracked files `git clean` will delete, since unlike Stage all it can't be undone

## Phone layout (from the 14/12/2026 wrap-up review of 1.580.19)

- [ ] Text view drops a table's header row (`reshapeTables`, `docs/markdown.js`), so a two-column table has no headings and an empty one vanishes; a phone now always reads this view
- [ ] A phone held sideways (60 columns or more) gets rendered pages again, blank over Mosh; `t` shows the text, and nothing on screen says so
- [ ] On a phone, pictures under answers and under Read rows are still drawn (blank over Mosh) and the system prompt still tells Claude they are seen (`answers/pictures.js`, `answers/reads.js`, `ANSWER_PICTURES_PROMPT`)
