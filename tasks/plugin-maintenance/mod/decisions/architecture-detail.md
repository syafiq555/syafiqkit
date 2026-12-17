<!--LLM-CONTEXT
Status: Full mechanism text of the longest Architecture rows (Doc discovery, Changes pane, Repos, Enhance, Answer pictures), moved from the index; the index keeps a summary of each.
Domain: plugin-maintenance/mod (architecture); not here: how a session finds and reads task docs (read-summary, domain index) → doc-routing/
Gotchas (critical): a lasting fork failure skips the fork for the session; the picture redraw is read by a row only while one of its own pictures is still being made.
Related: `../current.md` (index, § Architecture / Data Model), `enhance.md`, `pictures.md`
Last updated: 2026-12-14 (Doc discovery row moved verbatim out of the index)
-->

# The Mod: Architecture rows in full

Routed from `../current.md` § Architecture / Data Model.

## Doc discovery (row 46)

How it works: `docs/discovery.js` `foldersWith` walks from the session folder upward (12 levels, never past home, cwd only when `HOME` is empty; a folder counts when listing its `tasks/`, `.claude/rules` or `docs/` returns entries). Every root with `tasks/` gives docs tagged `source: 'parent: <name>'` and `root`; `childrenWith` adds direct child folders holding `tasks/` (symlinks included, `NESTED_SCAN_SKIP` skipped, at most `NESTED_SCAN_FOLDERS` (400) checked since 1.496.0, none when the session is in home) as `source: 'nested: <name>'`, after the parents; Rules and Project docs come from the nearest folder whose listing holds markdown

Notes: `views/list.js` `taskSections` groups Task docs by `root` in that order: the first section draws as before, later ones fold (`grp:<root>`), their folder keys are `dir:<root>:<name>` and element keys `fold-r<N>-<name>`, so the session folder's own fold state is unchanged. `discover` returns the docs with `from: { cwd, isHome }`, which `loadDocs` and `docAt` copy into `state.docsFrom` in the same step as `state.docs`, so the folder lines below describe the load the rows came from, never a newer `cd`. When the first section is a parent, a row under the top row says `Session folder: <root name>/<path>` (`sessionFolderNote`; its own row, counted into `windowedRows`' top rows, since inside the wrapping top row it could add an uncounted line). Repos 2 to 4 folders down holding `tasks/` come from `scanFolders` (row 49) as more `nested:` groups. Nothing found: `No tasks/ folder in <folder>, above it, or up to 4 folders below it.` (in home: `No tasks/ folder in <home>.`)

## Repos

How it works: `git/repos.js`: the session folder's repo plus subfolders one level down holding `.git` (skipping `node_modules`, `vendor`, dot folders), each normalised through `rev-parse --show-toplevel`; `Add repo` takes any path

Notes: Shown only when more than one repo is visible. `state.changes` is always the ACTIVE repo's data; other counts come from `-unormal` status every 10 s. Added and hidden repos live in module variables for the session only

## Changes pane

Notes: Status re-read every 2 s, never overlapping (`state.polling`). `git diff HEAD --numstat --no-renames -z` is appended to the signature so a re-edit of a modified file redraws, and doubles as the per-file diff cache key (`state.allSig`). Every open file in the focus is read, no cap, one git call at a time through the serial `gitRun` queue (15 s timeout). A finished read is stored even when a newer load overtakes it. Pages draw about two screens around the scroll position (`windowedRows`). Files over 400 lines end in `… N more lines · show`

## Enhance

How it works: `prompt/enhance.js`: `$.prompt.read` → headless `claude -p --model haiku` via `$.process.spawn`, first as a read-only fork of the live session (`headlessArgsOf`: `--resume <id> --fork-session --no-session-persistence`, `dontAsk`, `FORK_READ_ONLY_TOOLS` allowed, `FORK_DENIED_TOOLS` denied, reading the read-summary `SKILL.md`), then unforked under auto running `/syafiqkit:read-summary` → JSON → `$.prompt.fill`; a lasting fork failure (`isLastingForkFailure`, judged from the result event or, with none, the child's last 1,000 stderr characters) skips the fork for the session; last fallback is two `$.model.complete` haiku calls (catalogue from `findAllTaskDocs`, so parent and nested docs count, then digest) marked `quick read`; a result not from the fork in a session with an id is marked `chat not read` (1.496.0)

Notes: `state.enhance.phase`: `idle`, `running`, `ready` (Use it / Discard), `done` (Undo until the box changes). Each stream pull races a 300 ms watcher so Cancel and the 3-minute stop don't wait on output. Only a submit whose text is the draft, the filled text or the pending text ends a run. Spinner ticks the `enhanceTick` atom every 160 ms and redraws the band alone, so it turns beside an open pane. Evidence and calls: `decisions/enhance.md`

## Answer pictures

How it works: `answers/pictures.js`: a `ui.render` hook on `AssistantMessage` appends Images for mermaid, `$$` math, `![..](path)` images and video paths (max 4 files) after the text node

Notes: Stands aside when the tree already has an `Image` (cc-intelligent-ui); previews in `doc-pane-cache/answers/`, named by source mtime; redraw via `picturesTick`, read by a row (answer or Read row) only while one of its own pictures is still being made, with finishes coalesced into one update per 250 ms (29/11/2026, after 1.499.0's "only answers naming a picture" still crashed with React #185 on scroll in an image-heavy session; score loop 12 → 15 → 19/20, `score-loop-picture-crash.md`); a settled row makes no host call on redraw (cached home and cwd, `findPictures` memoised by text); a file written after its answer shows on the row's next redraw, not on its own; `SYAFIQKIT_MOD=0` skips both picture views; `prompt.compose` adds `syafiqkit:answer-pictures` in terminal sessions; no switch since 1.477.0 (row 45)

## Gallery detail

- `svgPicture` caps the width at 720 and the source at 90,000 characters.
- Desktop only: a PNG over the size limit is drawn from a JPEG copy that macOS `sips` makes (`shrinkForDesktop`, `PREVIEW_STEPS`, `~/.claude/doc-pane-cache/<hash>-<side>.jpg`). Without `sips`, or if still too big, the viewer button shows.
- `All` stops drawing when the page is full; each picture left over gets a "press to show it alone" button. The `show_image` description says which pictures will not draw.

## Image budget

Fix (from the Critical Gotchas row "Terminal Images pane opens fully blank"): `terminalFault` (`docs/images.js`: `'large'` with no inline PNG, `'tall'` over 4096 px) and a per-render budget `overBudgetPaths` against `MAX_TREE_IMAGE_SOURCE` (newest draw first) (1.406.9). The budget counts base64 characters, so the gallery's inline threshold is `MAX_TREE_IMAGE_SOURCE` too (about 1.5 MiB of file): a threshold in decoded bytes let a lone 1.8 MB picture pass as inline and then be hidden as an "older" one. Other `{ png }` Images (Mermaid in docs and answers) share both limits and are unguarded. `claude plugin test` reproduces a refusal with its reason; the live session shows only a blank pane

## Phone probe

Cause (from the Critical Gotchas row "Nothing from the mod shows on the phone, backdrop included"): A phone on Remote Control drew no mod surface. The docs list `Backdrop` as the only render site on the `mobile` surface, and say Remote Control draws a mod "in the terminal on your machine" (mods overview, Where mods run). A probe mod (`~/mods/phone-probe`, outside syafiqkit) in a `claude remote-control --spawn session`, opened on the iPhone app, 2.1.336, 06/12/2026: `$.theme.set` gave `isDrawn: false` ("no attached desktop or mobile client draws themes yet; the theme stands and draws when one attaches"), zero `Backdrop` renders, zero `ui.render` surfaces. `theme-examples` draws `Backdrop` only for `e.surface === 'desktop'`
