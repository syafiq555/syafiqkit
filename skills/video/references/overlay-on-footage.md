# Overlays on someone's existing footage {#overlay-on-footage}

The screen film's `film.html` paints every pixel and `render.mjs` encodes `yuv420p` H.264, so its output cannot sit on top of another video. Captions, stickers, sound-effect words or titles for a vlog the user edits themselves (CapCut, Premiere, Final Cut, DaVinci Resolve) need a separate small renderer that leaves the background empty. This file is that recipe, first built for a Korean-variety-show caption pack over a travel vlog edited in CapCut.

## What to deliver {#deliver}

| File | For | Why |
|---|---|---|
| `<name>.mov`: ProRes 4444 with alpha | Premiere, Final Cut, DaVinci Resolve | Real transparency: soft shadows, glows and fades keep their edges |
| `<name>.mp4`: H.264 on flat `#00B140` green | CapCut and phone editors | CapCut documents no alpha import; its Chroma Key removes the green |
| One PNG still per cue | Checking placement before rendering video | A still at each cue's middle shows whether it covers a face or the creator's own graphics |

The user may not know which their editor takes, so both video files go to them.

## The renderer {#renderer}

1. **One page, one canvas, a `frame(t)` function.** The page draws the overlays for time `t` onto a canvas the size of the target video and returns `canvas.toDataURL('image/png')`. It starts every frame with `clearRect` (transparent) or a `#00B140` fill (green), chosen by a `bg` option. Timings live in a cue file (`[{ id, t, dur, type, text, x, y }]`), kept apart from the page.
2. **A Node script drives it with Playwright.** It opens the page at the video's size, calls `setup({ W, H, cues, bg })`, then pipes the decoded PNG of `frame(f / fps)` for each frame `f` in `0 .. round(duration × fps)` into ffmpeg's stdin, waiting on `drain` when the write returns false.
3. **ffmpeg reads PNGs from the pipe:** `ffmpeg -f image2pipe -framerate 30 -c:v png -i - <codec> out`.
   - `.mov`: `-c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le -alpha_bits 16 -vendor apl0`
   - `.mp4`: `-c:v libx264 -pix_fmt yuv420p -crf 16 -preset medium -movflags +faststart`
4. **A `--stills t1,t2,…` mode writes the PNGs and skips ffmpeg**, for the placement check below.

Frame rate and size come from the source (`ffprobe` the user's clip). Overlays rendered at 30 fps on a 60 fps edit look fine, but a different aspect ratio lands every position wrong.

## Rules for the green version {#green}

Chroma key removes one colour, so anything translucent over the green leaves a dark-green halo or streak after keying. In the green render, every translucent draw is replaced or skipped:

| Draw | Transparent render | Green render |
|---|---|---|
| Drop shadow | `rgba(0,0,0,0.35)` | Solid dark grey (`#262626`), or none |
| Vignette, dim, flash | Drawn | Skipped |
| Fade in or out | `globalAlpha` ramps | Snap: alpha above about 0.02 draws at 1, otherwise not at all |
| Glow | Drawn | Skipped |

Put this behind one `keyed()` check in the page, so a new overlay type picks it up by calling the same helpers (`shade()`, `opacity(a)`).

## Checks before handing over {#checks}

- **Placement:** render a still at the middle of each cue on top of a frame of the real edited video (`ffmpeg -ss <t> -i edit.mp4 -frames:v 1 base.png`, then overlay the still), and look at each one. A caption should sit in clear space, away from the person's eyes and mouth and their own title stickers, handle and buttons. A timeline view does not show this.
- **Timing:** take word times from the edited video, not the raw clips, since cuts and freezes shift everything after them.
- **Alpha survived:** `ffprobe -v error -select_streams v:0 -show_entries stream=pix_fmt out.mov` prints `yuva444p10le`.
- **Green keys cleanly:** composite the green `.mp4` over a test frame with `colorkey=0x00B140:0.3:0.1` and look for halos around shadows and fades.
- **Edges:** text that pops in with an overshoot (scale 1.15 to 1.3) can run off the frame near an edge, so clamp each position against both edges at its largest size.
