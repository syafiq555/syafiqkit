# Terminal screens: a TUI, a CLI's output, a Claude Code mod {#terminal-screens}

The pass is the same as for any screen (goal line, three directions for a vague ask, the user's pick, build, judge). What changes is how a screen is seen and measured.

## What runs and what does not {#tools}

`check-render.mjs`, `record-clickthrough.mjs`, `check-pass.mjs` and the page detectors need a browser page, so none of them runs here. Say so in one line and use captured screens as the evidence, saved per width and screen so a judge reads the same ones.

## Capture at the reader's width {#capture}

```bash
tmux new-session -d -s ui -x 46 -y 200 -c <folder> '<the command>; sleep 600'
tmux send-keys -t ui '<keys>' Enter
tmux capture-pane -p -t ui
tmux kill-session -t ui
```

`sleep` keeps a command that exits on screen. Wait until it has drawn before capturing, and kill only the session you named (never `kill-server`, which closes every session on the machine) before the next width.

- **Which widths**: the reader's own first, then one narrower (40) and one wide (100 or more, to show the wide layout did not change). A phone over SSH or Mosh is about 40 to 50 columns; with a screenshot, count the characters across a full line instead of guessing.
- **Height counts as much as width.** Count the rows spent before the first line of content at the reader's real height, then recapture tall (`-y 200`) to read what is below the fold. A host may give a panel only part of the screen unless asked for more.
- **Trying a direction** that needs real code: build it in a throwaway copy and capture that, so the working tree stays as it is until the pick.
- **Directions** are always shown as text blocks at the reader's width, beside today's capture. They are layouts: the look deal (palette, type) does not apply, and "before and after" means two text blocks at that width, not pictures at 375 and 1280.
- **Before the first edit on a vague ask** ("improve it for phone"), write three layouts as text blocks at the reader's width, beside today's capture, with your pick marked. A run nobody can answer repeats them in its report and builds the pick. **Tell: you are about to edit the screen and your reply holds no three blocks.**

## What a capture cannot show {#blind}

- **Pictures.** `capture-pane` drops images, and so do some real terminals: Mosh does not carry the Kitty or Sixel image protocols ([mosh#1248](https://github.com/mobile-shell/mosh/issues/1248)). Anything drawn as a picture needs a text form for those readers, and the text form is what to check. A capture with a blank region under a heading is this until proven otherwise.
- Colour, hover, and the terminal app's own bars taking rows.

So the last check is the reader's own device: ask for a screenshot of the longest screen, and until then report "not seen on the phone".

## What to feed it {#data}

The longest real names, warnings and counts, and each toggled state (a selection, a menu open, an expanded item), since a short fixture passes while a real name is cut away. A test that checks a widget tree and does no layout says nothing about clipping; where the framework can set a terminal size, set the reader's (Textual's [`run_test(size=...)`](https://textual.textualize.io/guide/testing/)).

## Judging it {#judging}

- Words that touch once a separator wraps or shrinks.
- A figure or label broken across lines.
- A shared prefix eating the room a name needs.
- Actions outnumbering content: keep the two or three used most, fold the rest behind one labelled key.
- A message that names a key or control the current screen does not have.
