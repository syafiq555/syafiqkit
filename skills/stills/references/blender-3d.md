# Free 3D art in Blender {#blender-3d}

Brand-coloured 3D objects (icons, a document as stacked paper with its real words on top, a phone carrying a real screenshot), rendered free with Blender as a Python package, with a transparent background and a soft shadow so they sit on any solid ground. The moving version (an object that drops in and lands) renders the same way as numbered PNG frames.

## Why Blender, and what was rejected {#why}

Measured on a social series (07/12/2026), where each alternative was tried and turned down:
- AI image models (FLUX "clay" or "glass" art) cannot hit exact brand colours and garble any text on the object. The owner called the result "not nice".
- A stock 3D icon pack was off brand.
- Spline's free plan watermarks exports.
- three.js (`device3d`) fakes the lighting. It is right for a turning device in a film (`video`'s `three: true`), not for lit objects with real shadows.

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
- `PREVIEW=1` renders 256 px at 8 samples in under a minute. Check the motion with it first; the `move` preview is under Motion.

A sleeping Mac pauses an unattended render for hours, so keep it awake for the whole batch (`caffeinate -dims -t <seconds>`).

## Make it read native {#composition}

From case studies (Stripe's BFCM books, Airbnb's 3D phones, Mercury's paper; 07/12/2026). Small 3D icons placed in leftover space or inside a card were judged "forced and awkward".
- **One big hero object per slide or scene**, cropped by an edge. It overlaps the giant type or sits where the type is not.
- **The object carries the content.** Show the record itself as 3D paper with its real words, not an icon standing next to a card that holds the words.
- **One light, one shadow, one style throughout the series.** `stage()` sets three area lights and a shadow catcher; keep its defaults across a set.
- **Colour against the ground.** A dark-teal object vanishes on a mint ground, so render a deep version for mint and a light version for deep grounds.
- **Textured paper uses the Standard view transform**, not AgX, which washes out the texture's colours. `paper()` and `phone()` already switch to Standard.
- **Words on the object agree with the screen.** A 3D receipt reading RM 1,200 contradicts a real screen showing RM 1,650 beside it, so the object carries neutral words ("Dibayar" with a tick) or the screen's own amount.

## Motion {#motion}

Any object from `blender3d.py` can move, not just paper. `blender3d_anim.py move <object> <kind> <out>` builds the object (its own render call is switched off), puts every mesh except the shadow catcher under one empty, keys a 27-frame entrance, then a 90-frame sway that ends where it began, and renders 117 numbered PNG frames with alpha to `$BLENDER3D_OUT/<out>/0001.png`...

```bash
$PY blender3d_anim.py move house pop house-pop                 # any builder name: invoice coins house envelope ...
$PY blender3d_anim.py move paper:tex.png:-9 drop receipt-drop  # paper: texture, then tilt
$PY blender3d_anim.py move phone:screen.png slide phone-slide  # phone with a screenshot
$PY blender3d_anim.py move stamp:PAID pop stamp-pop            # stamp with extruded text (needs BLENDER3D_FONT)
```

- **Entrances:** `pop` scales up with an overshoot and a quarter turn; `drop` falls from above with a tumble and a small bounce; `slide` comes in from the left with a turn.
- **Sway:** yaw of plus or minus 5 degrees and a 0.05 bob, linear keys computed per frame from a sine. The first sway frame equals the last entrance frame and the last sway frame is one step before the first, so frames 28 to 117 wrap with no jump; a film holds the loop by wrapping to frame 28 (`loopFrom: 27` as a zero-based index in `video`'s `footage`). The sway is an option, not the default: a founder called a looping sway "really disturbing" and asked for motion "more natural instead of forced" (07/12/2026).
- **Hold:** By default a film plays the entrance and holds frame 28 (no `loopFrom`), and a hold longer than about 3 s gets a slow push-in on that rest frame (about 1% zoom over 10 s, eased out, centred on the object) so it never reads as frozen.
- **Camera:** portrait 5:3, `sensor_fit = 'HORIZONTAL'` and `shift_y = (tall - 1) / 2` (0.333). Measured: the bottom square of the portrait frame then matches the still's framing exactly, so the same object placed from its still lands in the same spot; `(tall - 1) / 2 / tall` was wrong. The extra top is headroom for the entrance.
- **Size and speed:** defaults are 720 px wide and 20 samples, about 10 s a frame on Apple silicon, so a 117-frame clip is 20 to 25 minutes. `PREVIEW=1` renders 240 px at 6 samples (a few seconds a frame); run it first. `FRAMES=1,28,60` renders only those frames (`0001.png`, ...), the way to check an entrance, the rest pose and the sway extremes without the whole clip.
- **Batches:** a session restart kills a running render, so write the batch script to resume, skipping any clip whose frame count is already 117.
- `blender3d_anim.py drop <name> <texture>` still renders the older paper drop (60 frames, 768 px).

**Placement is settled on the still, before the slow motion render.** `scripts/scene_place.py` maps a still onto the film's 1080x1920 canvas, proves the placement against the backdrop the scene already has, and then turns the animated frames into the full-frame JPG sequence a film plays:

1. Write a scenes file (JSON, format in the script's docstring): per scene a `ground` (picture or colour), the `backdrop` it must match, and `objects` with the `still`, its `frames` folder, a `place` and a `delay`. `place` is `square` (the still pasted at a size and x,y), `cropw` (cropped to its visible pixels, fixed width at x, a bottom offset) or `fit` (cropped, then centre, scale and rotation).
2. `python3 scene_place.py scenes.json check` recomposes each still and prints the mean pixel difference to the backdrop. **Under 0.5 means the placement is right**; higher means the numbers are off, and `SAVE=dir` writes a side-by-side to look at. A fix costs seconds here.
3. Render the motion (`PREVIEW=1` first), then `python3 scene_place.py scenes.json frames` writes `footage/<scene>/001.jpg`... with each object offset by its `delay` frames and wrapped into its sway. It prints the `footage` entry for the film with `loopFrom`; drop `loopFrom` and keep frames up to the rest frame to hold instead (the default above).

In `video` the sequence plays through the story's `footage` key (📖 `../../video/references/premium-motion.md#story-options`).

## A realistic scene, when the user asks for one {#realistic-scene}

A street, a room or a car that should look real, not one brand object. **It is made only when the user asks for this look**, since a 6-second shot renders for about half an hour (Syafiq, 31/12/2026: "when requested only"). A film keeps its current look until then, and the reply gives the render time before a full render starts. AI repaint of a plain render still looks more real (📖 `../../video/references/exact-motion-restyle.md#flow-restyle`), while Blender alone keeps every line, lane and object where it was put.

A scene that looks like a toy is usually cubes in flat colours, not Blender's limit. These made the difference on a view from a car's driver's seat, most visible first:

- **Light from a real sky photo**: an HDRI as the world, turned until its sun (the brightest pixel) lights the side the camera sees.
- **Scanned surfaces** for road, walls, roof and cloth: colour, roughness and normal maps, with uneven dirt on top. A tint fixes a scan whose colour is wrong for the place.
- **Real plants**: one tree model placed several times, grass as thousands of small copies, on both sides of the camera.
- **A downloaded model for the hero object**, since a car shaped from boxes gives the scene away. Real glass can black out a cabin, so swap it for a mostly transparent mix and add a soft light the camera cannot see.
- **Something behind the camera**, or mirrors and glossy paint reflect an empty field. A mirror aimed wrong is corrected by feeding its material a fixed normal, with no change to the model.
- **Motion blur** on fast moves (`render.use_motion_blur`, shutter 0.4). It needs keyframes: objects set by hand before each frame render perfectly sharp. A wheel spins only when its mesh is centred on its own origin.

**Where the parts come from**: Poly Haven's skies, textures and models are CC0, free for paid work with no credit (https://polyhaven.com/license, read 31/12/2026). Its download API is free too and asks each program to name itself in the user-agent. A model from any other site carries its own licence, so read that site's page before use, "no AI" terms above all when a render may later go to an AI tool. Downloading is the user's yes, with the source and size named. Open a downloaded `.blend` with scripts off (`preferences.filepaths.use_scripts_auto_execute = False`).

**Time, on an M4 Mac at 720x1280 and 40 Cycles samples**: 8.5 s a frame, 13 s with motion blur and more houses (144 frames, 32 minutes). Building that scene took Claude under an hour before its first full render, so quote the render and the user's own review time, not days of modelling. Eevee was no faster on this scene (8 to 15 s), so time a few real frames of your own before choosing. The first frame after motion blur is switched on can sit about 5 minutes at almost no processor use while shaders compile; that happens once.

**Order that wasted the least**: stills at half size without grass (about 3 s each) until each moment looks right, then one full-size frame, then the whole clip in the background (`caffeinate -dims`), skipping frames already on disk so it can resume. Empty the frames folder when the scene changed, or old frames stay in. Finish on enlarged crops of the windows, mirrors, wheels and shadows, where the faults were, and check a reviewer's claim on such a crop before rendering again.

In a script, `import bpy` comes before `import bmesh`, or bmesh is not found.
