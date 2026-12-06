# Free 3D art in Blender {#blender-3d}

Brand-coloured 3D objects (icons, a document as stacked paper with its real words on top, a phone carrying a real screenshot), rendered free with Blender as a Python package, with a transparent background and a soft shadow so they sit on any solid ground. The moving version (an object that drops in and lands) renders the same way as numbered PNG frames.

## Why Blender, and what was rejected {#why}

Measured on a social series (07/12/2026), where each alternative was tried and turned down:
- AI image models (FLUX "clay" or "glass" art) cannot hit exact brand colours and garble any text on the object. The owner called the result "not nice".
- A stock 3D icon pack was off brand.
- Spline's free plan watermarks exports.
- three.js (`device3d`) fakes the lighting. It is right for a turning device in a film (motion-clip's `three: true`), not for lit objects with real shadows.

Blender's Cycles renderer gives real light and shadow in exact hex colours, free, with outputs usable commercially.

## Setup {#setup}

```bash
/opt/homebrew/bin/python3.13 -m venv ~/.local/share/bpy-venv
~/.local/share/bpy-venv/bin/pip install bpy
```

`bpy` pins one Python minor version (bpy 5.3 needs 3.13), so make the venv with that exact interpreter. No Blender app is needed.

## Run {#run}

Copy `scripts/blender3d.py` (and `scripts/blender3d_anim.py` for motion) into the work folder, then:

```bash
PY=~/.local/share/bpy-venv/bin/python
export BLENDER3D_OUT=out3d BLENDER3D_BRAND=brand.json BLENDER3D_FONT=assets/Display-800.ttf
$PY blender3d.py invoice                        # also: calendar coins payment receipt house envelope people hero_tick
$PY blender3d.py paper paper-receipt tex.png -9 # a document as 3D paper; last arg is its turn in degrees
$PY blender3d.py phone phone-1 screen.png       # a phone body carrying a real screenshot
$PY blender3d.py stamp stamp-fact FAKTA         # a round stamp with extruded text (needs BLENDER3D_FONT)
PREVIEW=1 $PY blender3d_anim.py drop tex.png    # moving paper: 60 frames into out3d/drop/0001.png...
```

`brand.json` holds `primary`, `dark`, `light`, `bright`, `line` and `surface` hex values, taken from the product's tokens. Any key left out falls back to a teal default.

The texture for `paper` is a screenshot of a small HTML card holding the document's few words at display size (a heading, one big figure, a status, "Data demo"). Render it with Playwright at 2x. The words on the paper are part of the message, so they still pass the slide's size and safe-zone checks.

**Timings on an Apple-silicon Mac:**
- A still at 96 samples and 1024 px takes about 18 s. The first run takes about 3 minutes while the shaders compile.
- Motion at 40 samples and 768 px takes about 9 s a frame, so a 60-frame clip takes about 8 minutes.
- `PREVIEW=1` renders 256 px at 8 samples in under a minute. Check the motion with it first.

Keep the Mac awake for the whole batch (`caffeinate -dims -t <seconds>`): a sleeping Mac pauses an unattended render for hours.

## Make it read native {#composition}

From case studies (Stripe's BFCM books, Airbnb's 3D phones, Mercury's paper; 07/12/2026). Small 3D icons placed in leftover space or inside a card were judged "forced and awkward".
- **One big hero object per slide or scene**, cropped by an edge. It overlaps the giant type or sits where the type is not. Never put a small icon floating in a gap, and never put one inside a card beside a second subject.
- **The object carries the content.** Show the record itself as 3D paper with its real words, not an icon standing next to a card that holds the words.
- **One light, one shadow, one style throughout the series.** `stage()` sets three area lights and a shadow catcher; keep its defaults across a set.
- **Colour against the ground.** A dark-teal object vanishes on a mint ground, so render a deep version for mint and a light version for deep grounds.
- **Textured paper uses the Standard view transform**, not AgX, which washes out the texture's colours. `paper()` and `phone()` already switch to Standard.
- **Use neutral words on the object.** A 3D receipt reading RM 1,200 contradicts a real screen showing RM 1,650 beside it. Put "Dibayar" with a tick on the object, or match the amount to the screen.

## Motion {#motion}

`blender3d_anim.py` keyframes a drop-in with a small bounce, then a hold. It renders a portrait frame (5:3) with `sensor_fit = 'HORIZONTAL'` and `shift_y`, so the object enters from above the resting framing without hitting a hard square edge. Play the frames in a `motion-clip` film as a `footage` entry over the solid ground (the frames carry alpha). Hold the last frame through the rest of the scene so the object never freezes mid-air.
