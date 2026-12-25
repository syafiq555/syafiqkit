---
name: excalidraw-board
description: >
  Turn a task doc or open-question list into a black-and-white Excalidraw board for a team
  discussion, or read back a drawn one. Use whenever a team must argue over open items or a
  marked-up board comes back, even if nobody names a tool. Phrases: "excalidraw", "whiteboard",
  "board for the meeting". Charts are dataviz.
disable-model-invocation: true
---

# Excalidraw discussion board

A board exists to run a conversation, not to store the plan. The task doc stays the source of truth; the board is the thing three people look at while they argue about it, and then scribble on.

## What goes on it

Read the task doc first (`read-summary`), then sort every item by what it is waiting for, since that is the question a planning conversation actually answers:

- **Can start now.** No dependency on us or anyone else.
- **After we build X.** Gated on our own work. Draw X once as a GATE card (thick border) at the top of the column and let the column header say "after X". One gate unblocking four items is the single most useful fact on the board; a lane called "blocked" hides it.
- **Waiting on someone else.** Each card names who, in the card. A lawyer, a partner's API team, a regulator.
- **Parked.** A table, not a lane: what, why parked, what brings it back, owner. A parked item with no revive trigger is the one that silently dies, so the empty cell is the finding.
- **Done.** Left off by default: the board is for what is still in play, and a done card is one more box to read past (the user asked for them removed, 2026-10-19). Where the meeting wants to see movement, a dashed border at the bottom of the first column shows it without taking space.

The right-hand strip holds three boxes filled during the meeting: already decided (pre-filled from the doc so nobody re-litigates), open questions, and actions as what / owner / date with blank lines left. Strip lines are not wrapped by the script, so each stays under about 58 characters; a longer thought is two lines or a shorter one. If the session ends with a question nobody owns, the board should make that visible.

**A decision meeting the user will copy onto a physical whiteboard takes the meeting layout instead** (a spec with `topics`, see the script's docstring). The left panel is the whiteboard exactly as written: about five numbered topics, each with two or three short cue lines naming the questions inside it, so every open question shows without a line per question; plus empty Decided and Actions, which the spec's `decided` and `actions` lists fill after the meeting. Beside it, one speaker-note card per topic for the presenter alone, every card with the same labels in the same order: **Question** (what the decider answers), **Where** (the user's steps in the product where it happens, with the real screen and button words), **Today**, **Suggest** (with a real figure, and effort where it is a build), **Why** (a real figure, measured or costed, in place of "set from usage later"). Same labels on every item is how decision templates read at a glance (Atlassian's DACI titles each item "DACI: [Question we're trying to answer]"; Shape Up pitches share five fixed headings). The tracker's open questions group into topics named by what they ask, and an open row with no cue line draws the "but u only give me 4 ?" complaint recorded below, so each open row maps to a cue line before the board is called done.

**Before a topic goes on the board, find whether the decider already answered it**: their own tracker lines, the meeting record, the chat. An answered item goes on the Don't-reopen card with their words, or becomes a one-line "confirm" when only its edge is open; a task doc's "open" status is a timestamp, not the answer. Measured 23 to 24/11/2026, eight corrections over two boards: one card per question was "too much for me to write" and four topics then drew "but u only give me 4 ?"; notes holding only today/suggest/why were "too shallow", seven-line cards "too much for me to read", label-mixed cards "i dont understand anything" until each named where in the app it happens; and two settled items were listed as open ("i thought this one decided already ?"). So a board copied by hand stays near fifteen lines, a card's labels match its neighbour's, every card has a Where line, and every topic has been checked against what the decider already said.

These lanes are confidence horizons rather than dates, which is the Now/Next/Later idea; the gate-and-fan-out is a precedence diagram in its plainest form; the revive-trigger rule is Shape Up's "important ideas come back" made checkable. That is the research behind the shape, and it is why the columns are named by what they wait for rather than by sprint.

## How it should read

**One point per box.** A card with a title plus a "waits on" plus a size is three facts in one rectangle and nobody reads the second one. The main box holds a short noun phrase; each further fact is its own small box branching to the right. When a card wants three lines, that is two boxes.

**Black and white.** Meaning is carried by border weight (thick = gate, dashed = done) and by position. Colour was the first thing the user asked to remove; it costs a legend and buys nothing a column header does not already say.

**Self-contained.** The reader may not have read the briefing, so things are spelled out as they would say them: "letter of demand" not LOD, "super admin" not SA, "registering with MyDigital ID" not RP registration. A briefing's section numbers or area letters mean nothing to someone who has not read the briefing; describe the area in words and put the letter mapping in the task doc instead. The subtitle names the attendees and what any tag like `#n` means.

**Room to doodle.** The user will draw on it in the meeting, so the board leaves generous gaps and a clear background for them to draw on.

## Reading one back

A board that came back from a meeting is a record of decisions nobody typed up. Compare its text with the last committed copy (`scripts/preview_board.py <file> --text` on both, with the old one from `git show HEAD:<path>`), then look for what text can't show: lines and arrows the spec never generated, usually a strike through a card. Report additions, removals, rewordings and strikes. A strike usually means the card is done or dropped, so its meaning is confirmed with the user before it is written anywhere. The Excalidraw MCP's `create_view` returns a checkpoint id and paints nothing in Claude Code, so a reply saying the board is "rendered above" after calling it is a claim the user can't see; to show the board, draw `scripts/preview_board.py <file> out.png` and show that PNG. When the user asks for that MCP, say why the preview stands in for it.

## Building it

Generate raw Excalidraw JSON with `scripts/build_board.py` from a small spec; `assets/example-sprint-board.json` is a full worked example. The script sizes every box to its text, lays out branches, draws gate arrows, the parked table and the right-hand strips, writes the `.excalidraw`, and with `--clipboard` puts a paste-ready scene on the clipboard.

```bash
python3 ~/.claude/plugins/syafiqkit/skills/excalidraw-board/scripts/build_board.py spec.json \
  <repo>/tasks/<domain>/<feature>/discussion-board.excalidraw --clipboard
```

Where the project's `.claude/syafiqkit.json` names its task docs as single files (`taskDocs`, 📖 `../_shared/references/task-doc-setting.md`), the board lives beside that doc (`Knowledge/projects/<slug>.excalidraw`), not in a new `tasks/` tree.

**Rebuilding over a board that has been used throws away the meeting.** The script writes the whole file from the spec, so anything the user drew since (a cluster of new cards, a line struck through an item) vanishes, and the result looks like a tidy board rather than a loss. Nothing in the script checks for this (unenforced), so when the board's file is newer than its spec, compare its text elements with the spec's and list every line or arrow the spec did not generate before overwriting an existing `.excalidraw`. Read each addition as a decision: a new card is an item to add, and a strike through a card usually means it is done or dropped. Fold them into the spec, confirm the strikes with the user, and keep a copy of the old file.

Save the file beside the task doc it draws, and add one Quick Start line in that doc (replacing one if it is already at 15) saying the board exists, how to open it, and that it is the conversation aid rather than the record.

Then put it in front of the user and look at it yourself: open excalidraw.com in the Chrome MCP, click the canvas, `cmd+a`, `Delete`, `cmd+v`, `Escape`, click empty canvas, `shift+1`, screenshot. Send the screenshot and the file with `SendUserFile`. Because the Excalidraw MCP's `create_view` paints nothing in Claude Code, a screenshot is the only proof the board renders, and the first render usually finds one overlap or one clipped heading. Users expect that MCP to be used, so the reply says why it was not. When the browser is unreachable, the local preview from *Reading one back* stands in for the screenshot, and the reply says the real render is still unchecked. Iterate from the spec: the script rewrites the whole file, so a hand edit of the JSON is lost on the next run.

Share a board only when the user asks (unenforced): a share link is publication, and the board carries partner names and unshipped decisions. 📖 `references/loading-and-traps.md` for the four loading routes, and the traps indexed by symptom (the renderer freeze from a page-side fetch, clipped headings, the MCP that renders nowhere, the JSON you should not `cat`).

## Handing over

The user leaves the handover knowing three things: the tab already has the board, `Cmd+O` opens the file anywhere else, and Excalidraw does not save back to disk, so `Cmd+S` over the same file after the meeting is what keeps the repo copy honest. Live collaboration in the menu gives a temporary shared session with nothing stored afterwards, which is the right way to bring KL and HL in remotely.
