# Rebuilding a raster logo as an exact SVG {#logo-rebuild}

For a client logo that exists only as a raster (often AI-generated: a badge, a seal, a round emblem with text on an arc) and must become an SVG, a small mark and an icon set. The numbered steps rebuild an existing mark; for a new one, start at § Designing a new mark. Worked example: a driving school's round badge (17/12/2026), rebuilt, scored 26/26 by two judges and shipped with its icons; its build script was `scripts/brand/build.sh` in that client's repo.

## Designing a new mark {#new-mark}

One creator's method (@abiconnick, read from her reels' captions and frames 12/12/2026, untested here), to try before drawing:

- The industry's existing logos show what to avoid, so search them first.
- Take the shape from the brief said as four personality words, rather than from the product.
- The first idea is the one every competitor has, so sketch 10 to 20 concepts.
- The cue the audience recognises in the industry is worth keeping, drawn abstractly; show the client the literal and abstract versions side by side with the reason.
- A playful wordmark gets its character from customising only a few letters and keeping the rest calm.

The chosen mark is then drawn as in § 3 (tools in § Setup), checked as in § 5 at 600, 64, 32 and 16 px (there is no original to compare) and given its icons as in § 6.

## Setup {#setup}

```bash
python3 -m venv /tmp/logo-venv && /tmp/logo-venv/bin/pip install -q pillow numpy fonttools vtracer
PY=/tmp/logo-venv/bin/python
S=<this skill's folder>/scripts/logo   # circle_fit.py, arc_text.py, icon_set.sh
```

Also needed: ImageMagick 7 (`magick`), Chrome (`CHROME=<path>` off macOS), `npx svgo`.

## 1. Split the logo into geometry and drawing {#split}

A logo is mostly geometry (rings, arcs, dashes, a simple icon, set text) with perhaps one drawing (a mascot, a car, a hand-lettered word). Redraw the geometry as primitives and trace only the drawing: a whole-logo trace gives wobbly rings and lumpy letters that read as "off" at any size, and a user asked to "perfect the geometry" means exactly this.

## 2. Measure the geometry {#measure}

- **Rings**: sample the brand colour (`magick logo.png -format '%[pixel:p{x,y}]' info:` on a solid part), take the middle of the logo's bounding box as the centre guess, then fit each ring edge:

  ```bash
  $PY $S/circle_fit.py logo.png 770 757 --brand 16,85,171 outer:590:625:B:!B ring_in:430:455:W:B black_out:400:430:K:W
  ```

  (The worked example's centre, colour and radii; read yours off your own logo.) An edge is `name:r0:r1:inside:outside`: search radii r0 to r1 along each ray for where `inside` ends and `outside` begins. Classes are `B` (the brand colour), `K` (near black), `W` (near white), `!X` (anything but X). It fits along 180 rays and drops outliers where text or artwork crosses a ray. AI sources are rarely concentric: the example's outer disc sat 4 to 5 px below its inner rings, which shows as a white gap thicker at the bottom. Rebuild every ring on one centre and keep the measured radii.
- **Text on the arc**: `$PY $S/circle_fit.py logo.png <cx> <cy> --text-band <r0>:<r1> --from 140 --to 40` prints each run of light pixels by angle (0 = right, 90 = down) with its radial range, then the whole span and start. The radial range is the cap height and where it sits in the band; the span and start set `--span` and `--centre` below.
- **Small icons and labels** (a steering wheel, a tag): read their edges off a character grid; a grid shows a curve's real path where a zoomed picture invites a guess.

## 3. Draw it {#draw}

- Work in a viewBox centred on 0,0 (`-500 -500 1000 1000`), so every ring is `<circle r=…>` with no offsets.
- Text on the arc: `$PY $S/arc_text.py <font> "<TEXT>" --cap <h> --mid <band mid radius> --span <deg> [--weight <wght>]` writes outlined glyph paths, cap height centred on the band, span symmetric about the top (`--centre 270`), and `--bottom` for lower-arc text reading left to right. Scale the measured pixels into the viewBox first (500 / the fitted outer radius). Outline the text: a live `<text>` renders in whatever font the viewer has. Match the source's letterforms with the nearest open font (a geometric sans at a heavy weight matched the example), pinned as § 7 says.
- Dashes on the band: SVG arcs (`A r r 0 0 1`) with round caps, mirrored about the vertical axis.
- Straight labels inside: measure the source's letter height and the box width, then set the text at that height and track it to fill the width. **A label is done when each part's height, width and their ratio, measured, match the original.** In the example a label set 20% short and letterspaced to the old width read as "stretched" to the user, while every circle was exact.

## 4. Trace only the drawing {#trace}

- vtracer's 1.0 API (installed in Setup) is `vtracer.Config(...)` then `.convert_file(src, dst)` (`hierarchical='stacked'`, `mode='spline'`, `filter_speckle≈10`).
- Crop the drawing, mask out any ring or shape that falls inside the crop (paint it the background colour first), upscale 2x, reduce to the logo's few colours with `magick -dither None -remap`, make the background transparent, then trace. Snap every fill the tracer emits to the nearest palette colour: it averages edge pixels into dozens of near-duplicates. Run `svgo --precision 1 --multipass` after, and put `role="img"` back if svgo drops it.

## 5. Check it in a browser, never ImageMagick {#check}

ImageMagick's built-in SVG renderer drops strokes and misplaces paths under `rotate()`, so arc text renders as scrambled letters while the file is correct. A check therefore counts only from Chrome (`--headless=new --screenshot`, the SVG as an `<img>` in a small HTML page), side by side with the original at 600 px, then at 64, 32 and 16 px. A mark the client will see is worth a judge's score against a frozen list of checks (`score-loop`).

## 6. The small mark and the icon set {#icons}

- Ring text is unreadable below about 64 px, so app headers, tabs and icons take a reduced mark: one symbol from inside the logo (the example used its steering wheel on the brand disc), no name. Draw a second, simpler version for 16 px first (thicker ring, no small holes) and use it for the favicons. Research on 17/12/2026 found no source naming a better symbol than the brand's own, and none giving a stroke minimum, so test at real size.
- `$S/icon_set.sh <mark.svg> <small.svg> <tile colour> <out>` writes `favicon.ico` (16/32/48 with 8-bit alpha), the 16 and 32 PNGs, `icon.svg`, a full-bleed 180 px apple-touch tile, the 192 and 512 Android icons and a maskable 512 with the mark inside the 80% safe circle.
- Servers and CDNs commonly cache icons for a year, so a replaced file under an old URL keeps showing the old logo: link the icons with a version query (`/favicon.ico?v=2`) and bump it on every change, in the HTML heads and the web manifest alike. Give `theme-color` the brand colour.
- An upload form that refuses SVG (an invoice or billing logo) gets a 600 px transparent PNG rendered from the SVG.

## 7. Make it rebuildable {#build-script}

The rebuild is finished when a run into a fresh folder reproduces the committed files byte for byte. That takes the drawing code and a build script kept beside the project's assets. The script pins the font (commit and sha256) and tool versions (fonttools, svgo), checks that every text edit and every render actually happened, and copies into the repo only after all steps succeed, so a failed run leaves the old files whole.
