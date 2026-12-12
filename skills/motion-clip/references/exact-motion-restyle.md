# Exact motion, then AI restyle {#exact-motion}

For a film whose subject must move correctly (a car doing a driving-test manoeuvre, parking, a hill start) in a polished 3D look. The browser engine draws screens, not a car on a test circuit, and AI video alone draws the move wrong. Measured 12/12/2026 on a Malaysian driving-school explainer: Google Flow, asked for a three-point turn, drove the car over the lines and ended facing the wrong way; given a start and an end frame, the car barely moved. AI video is good at the look and bad at a precise path.

## The method

Compute the motion, render it plain, then let AI change only the look. Scripts in `../scripts/exact-motion/`.

1. **Get the real layout before computing anything.** Ask the user for a photo or a top-down video of the actual area; official bodies often publish no plan (Malaysia's JPJ publishes none). The three-point turn there is a T-shaped lane, not the box or road U-turn a search suggests: two wrong layouts were built before the user's drone video settled it.
2. **Compute the path** with `vehicle_path.py` (bicycle model on the rear axle: wheelbase 2.5 m, full lock 36 deg by default). Write the layout as drivable rectangles plus the inner corners a car body must not cross, chain `move()` calls with stop conditions, and require `violations()` to return 0. Drivable rectangles must overlap by more than twice the margin, or a corner crossing their join reads as outside both. Worked example: `example_three_point_turn.py`; a deliberate fail (rear clipping a kerb) is the same moves with the reverse started too early and stopped on first contact.
3. **Render it plain from several cameras** with `scene_multicam.py` in Blender's Python (`BPY` = the bpy venv's python; Eevee takes about a minute for 400 frames at 540x960). Cameras come from a JSON file (`cameras.example.json`: top, follow, fixed, crane, orbit). `--stills` renders five check stills first. `MOVES` and `FRAC` pick the frame range per shot, so every angle shows the same motion. `MARKS=1` adds trail dots for a diagram; leave it off for restyle input.
4. **Restyle each clip** with `magi.py` (MAGI-2 by Sand AI: a reference video plus style images and a prompt; 1080p only, about US$0.08 a second, batch US$0.05; key in `$SAND_API_KEY` or `~/.config/sand-ai/key`). The prompt says to keep the exact camera, path, rotations and timing and to change only the look; the style image is a still in the film's look made with an image model. Facts that fail silently: a reference clip under 4 s with an automatic duration fails `material_duration_unsupported` (the client pads it); a first frame cannot share a request with a reference video, so a shot is either restyled or animated from a first frame, never both; a fixed seed and one prompt skeleton keep the shots alike.
5. **Check every restyle for direction, frame by frame**, against its plain render: which end of the car leads, forward or reverse. In the first test one low-angle shot came back with the car turned round. Glowing headlights and red tail lights on the plain car (built into `scene_multicam.py`) fixed it: 10 of 10 later restyles kept the right end in front. A flipped shot is re-run or dropped, never used.
6. **Cut** with `cut.py`: a tab-separated plan (file, start, duration, banner, colour, `flash`), a banner image per shot drawn with PIL (this ffmpeg build may lack `drawtext`), a red wash that blinks for a fail moment, then one joined file. Sound, voice and music come after, through the main skill's steps 4 to 6.

Characters and close-ups that need no exact path (hands on the gear lever, a nervous student) are generated straight from a style still with the same restyle tool or an image-to-video model; only the moving vehicle needs steps 2 to 5.

## Shot grammar for a manoeuvre {#shot-grammar}

From the reference explainer page and film-coverage research (12/12/2026):

- **Cut every 2 to 4 seconds, one fact per shot,** and choose each angle to prove the line being spoken: a low close-up on the kerb for "do not touch the line", the gear lever for "reverse", a chase camera for the move itself.
- **The top-down view is a 2 to 3 second insert** (with a path drawn for a recap), never the main shot: a single static top-down read to the client as "not nice enough".
- **Keep the camera on one side of the car within a move,** and keep the branch or bay on the same screen side across the top-down insert and the ground shots, or viewers lose which way the car turns.
- **One car, one set, every angle:** the computed motion guarantees it, which is the reason to compute it.

A worked 11-shot sequence (crane in, top-down insert, tracking move 1, low kerb stop, gear to R, side and chase reverse, fail with red flash, chase out, top-down recap, orbit) cost about US$4 in restyles and is the shape to start from.
