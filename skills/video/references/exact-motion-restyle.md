# Exact motion, then AI restyle {#exact-motion}

For a film made from generated or rendered clips rather than the browser engine: a subject whose movement has to be right (a car doing a driving-test manoeuvre, parking, a hill start) in a polished 3D look, characters animated from a still, and any such clips cut to a narrated voice-over (§ Cutting to a voice-over). The browser engine draws screens, not a car on a test circuit, and AI video alone draws the move wrong. Measured 12/12/2026 on a Malaysian driving-school explainer: Google Flow, asked for a three-point turn, drove the car over the lines and ended facing the wrong way; given a start and an end frame, the car barely moved.
## The method

The motion is computed and rendered plain, so AI is left to change only the look, and the film is finished when every restyled shot still moves as its plain render does. Scripts in `../scripts/exact-motion/`.

1. **The real layout comes first.** Official bodies often publish no plan (Malaysia's JPJ publishes none), so ask the user for a photo or top-down video of the actual area (two layouts were built wrong first; the user's drone video showed the three-point turn is on a T-shaped lane, not the box or road U-turn a search suggests). **Its proportions count too**: a vehicle of known size in the client's clip or a satellite picture gives the scale to draw to. A box about 2.3 car lengths long, where the real one is nearer 1.5 to 1.8, drew the comment "if only the parking box is that big in the test" on a published film (23/12/2026).
2. **Compute the path** with `vehicle_path.py` (bicycle model on the rear axle: wheelbase 2.5 m, full lock 36 deg by default), chaining `move()` calls with stop conditions until `violations()` returns 0. The layout and the checks: § Computing the path. A film that teaches when to act needs that cue tested as well as the clean run: § Teaching the cue at a learner's wheel rate.
3. **Render it plain from several cameras** with `scene_multicam.py` in Blender's Python. A five-frame strip at half size shows each shot's camera and path, so check that before the slow full-size pass; only the shots that changed need rendering again. Tell the user the full-size render time before starting it, since it can run close to an hour. A narrated film gets a free draft cut from the plain renders before any restyle is paid for (§ Cutting to a voice-over, step 3). Settings and timings: § Rendering the plain shots.
4. **Restyle each clip** with MAGI-2 by Sand AI: a reference video plus style images and a prompt, 1080p only, US$0.08 a second realtime (`magi.py`) or US$0.05 through the batch (`magi_batch.py`; key and batch steps: § MAGI-2 length, batches and cost). Every clip and picture is uploaded to Sand AI and every second costs money, so tell the user the total (shots × seconds × rate) and get a yes first (unenforced: the scripts upload and submit without asking), then run one shot and check it before the rest. The total counts billed seconds, which run longer than input seconds (at least 5.2 s with `duration -1`, and a set `duration` rounds up too; § MAGI-2 length, batches and cost), at 3 to 5 tries per kept shot. The prompt follows § Writing the restyle prompt. A shot whose framing or timing has to match goes alone, and each result is squeezed to its input length before cutting (§ MAGI-2 length, batches and cost). On a paid Google plan, § Restyling with Google Flow is the alternative.
5. **Every restyled shot matches its plain render before it is cut**: the same end of the car leading, the same forward or reverse, the same stop against the lines. A flipped shot shows the move wrong, so it is re-run or dropped. Glowing headlights and red tail lights on the plain car (built into `scene_multicam.py`) took the first film from one flipped low-angle shot to 10 of 10 correct. On 19/12/2026 three shots (two low side views) came back flipped or turned with those lights present, and the film reached the client before anyone compared them. A reviewer scoring the cut sees a polished shot, not a reversed one, so this comparison is its own step, side by side with the render.
6. **Cut** with `cut.py`: a tab-separated plan (file, start, duration, banner, colour, `flash`), a banner image per shot drawn with PIL (this ffmpeg build may lack `drawtext`), a red wash that blinks for a fail moment, then one joined file. Sound, voice and music come after, through the main skill's steps 4 to 6. A narrated film is cut by `voice_cut.py` instead (§ Cutting to a voice-over).

Characters and close-ups that need no exact path (hands on the gear lever, a nervous student) are animated from a still in the film's look with `magi_frame.py`. That too uploads the still and bills by the second, so get the same yes as in step 4 before running it. The still is the first frame and the prompt says only what moves. Only the moving vehicle needs steps 2 to 5.

`magi.py` cannot do this, since MAGI-2's native route takes references only; the script uses Sand AI's Ark-compatible route (`role: first_frame`, https://platform.sand.ai/docs/ark-generations/). Measured 13/12/2026: 4 s at 1080x1920 takes about 6.5 minutes, US$0.08 a second, and faces, outfits and props held across the clip on a stylised 3D still. The task id is saved as `<out>.task` before polling, so `--resume <id>` fetches a paid clip after a dropped connection instead of paying again.

The right still is the one whose camera lets the move read: a head turn shot from the back seat reads backwards (facing the lens looks like looking back), so a look-back shot starts from a side-on still.

## Computing the path {#compute-path}

Describe the layout as drivable rectangles plus the inner corners a car body has to stay clear of. Overlap the drivable rectangles by more than twice the margin, since a corner crossing their join otherwise reads as outside both. `example_three_point_turn.py` is a worked example. A deliberate fail (rear clipping a kerb) is the same moves with the reverse started too early and stopped on first contact.

### Teaching the cue at a learner's wheel rate {#wheel-rate}

Pass `rate=` to `move()` so the wheel turns at a learner's speed. A chained `move()` starts from a straight wheel, which hides the slow unwinding, so hand each one the angle the last ended on: `a = wheel_angles(leg1, steer1, rate)`, then `move(..., rate=rate, wheel=a[-1])`, then `b = wheel_angles(leg2, steer2, rate, wheel=a[-1])`. Save the lists as `steers`, joined the same way as the legs of a numbered move (`leg1 + leg2` with `a + b`), so the drawn front wheels turn at the same speed.

The car keeps turning while the wheel unwinds, so end the turn leg short of the final heading: about 7.5 degrees short at rate 0.65 and 16 at 0.3 for a 90 degree turn at full lock (24/12/2026).

The point worth teaching clears at every likely lane width and steering speed, which a sweep of early and late start points finds. Where none does (a 5 m side road at rates 0.3 and 0.65 had none), say so and teach the slower speed's point with its own lane width, since an average touches in both.

Turning the wheel instantly made "shoulder level with the corner" look safe; at a crawl it touched, and "just before level" was the honest cue (24/12/2026).

The cue also has to work from the learner's eye, which is a check by hand since the drawn car has no mirrors: seen from the driver's seat, a side mirror covers a corner about 2 m before the mirror is level with it.

## Rendering the plain shots {#render-plain}

When the user asks for a real look from Blender itself, with no AI repaint, or asks why the plain render looks like a toy: 📖 `../../stills/references/blender-3d.md#realistic-scene` (about half an hour for 6 seconds, so only on request).

`scene_multicam.py` runs in Blender's Python (`BPY` = the bpy venv's python). Cameras come from a JSON file (`cameras.example.json`: top, follow, fixed, crane, orbit), and § Shot grammar below says which angles to render. `--stills` renders the five check stills that step 3 looks at first, and `MOVES` and `FRAC` pick the frame range per shot, so every angle shows the same motion. `MARKS=1` adds trail dots for a diagram; leave it unset for restyle input. A client's real photo becomes a shot as a 4.5 s slow push-in clip (ffmpeg `zoompan`), restyled like any plain render.

Eevee at 540x960 has taken from 0.15 s a frame (400 frames in about a minute) to 0.8 s, depending on the scene and what else the Mac was doing, and at 810x1440 about 1.25 s (18 shots, about 55 minutes on 19/12/2026), so a quoted render time comes from a few timed frames of your own scene. Shots rendered side by side share one graphics chip, so one or two at a time is the useful limit.

**Guides meant for a restyle can render light**, since the restyle repaints the look anyway: `SAMPLES=10` took about 0.3 s a frame against 0.8 s at Blender's default of 64 (32 frames at 540x960, start-up included, 24/12/2026).

## Writing the restyle prompt {#restyle-prompt}

The style image is a still in the film's look made with an image model. The model reads the prompt as a description of every frame and fills whatever it leaves unsaid from the reference images and its own idea of the scene, and each failure measured so far is that gap. So say what should be true, in positive words, and say it identically in every shot's prompt (one shared setting block, with a fixed seed, keeps the shots alike).

Sand AI's own guide (https://sand.ai/resource/magi-2-prompt-guide, read 19/12/2026) gives the shape: a note per reference in upload order with its job ("@Image1: ... Keep her face, hairstyle, and clothes"), an overview, timed shots ("Shot 1 | 0–3 seconds | ..."), then a continuity block. It asks for "style, light, color, and mood", which concrete words carry and abstract feelings do not.

"No X" tends to fail, so the prompt names what you want instead: Google's Veo guide says "Not recommended: using instructive language or words such as 'no' or 'don't'" (https://docs.cloud.google.com/vertex-ai/generative-ai/docs/video/video-gen-prompt-guide), and Runway's Gen-4 guide says "Negative phrasing is not supported and may produce unpredictable or even opposite results" (https://help.runwayml.com/hc/en-us/articles/39789879462419-Gen-4-Video-Prompting-Guide).

Measured on 19/12/2026, where the gap showed:

**Direction and which end is the front.** Prompts that said only "keep the exact motion" and called the car a "hatchback" got a reversing car's front redrawn as a hatchback rear in a low side view (it read as driving forward), a parallel park turned nose-out and a parked car rotated; every top-down shot kept direction. What holds direction better is the motion stated ("reverses, tail lights leading, front following, ends parallel to the kerb"), front, side, rear and plate as separate labelled references, and a camera from which the direction is visible.

That corrected prompt, with a grille and glowing lights on the plain car, still did not hold every angle on 20/12/2026: a high three-quarter reversing shot came back with the car turned round and a street shot from across the road was recomposed, while every top-down shot kept direction. So plan a shot whose direction has to hold as a top-down one.

**Colour.** "Solid BLUE ... exactly like the reference images" came back dark steel blue in all 18 shots, since the reference photo's shading came with it, and a restyle "keeps something close to the source's colors" when the prompt is silent (https://runware.ai/docs/models/bfl-flux-video-edit-fast/guides/restyling). So paint the plain render in the target colour and name it in the prompt as flat and saturated. Shots restyled in different runs can still differ (bright green grass in one run, olive in the next, 20/12/2026); measuring the same surface per group shows the outliers, and `grade_groups.py` pulls them in by colour range while leaving the grey road and the car alone.

**Texture.** Top-down grass the prompt never named came back blotchy; a flat area holds when the prompt calls it flat ("flat, even, solid green grass"), since a flat fill holds across frames better than a fine texture.

**Content the style images imply.** Two stills of cars seen from outside turned views through a rear window and a side mirror into outside views, so give an in-car shot an in-car style still and a prompt naming the lesson detail (the pole lined up with the window seal, the dashed lines in the mirror).

**One line for one shot.** "If a car is see-through red, keep it" turned every car red, so give a special shot (a ghost car) its own prompt.

**Words, plates, logos and guide lines** go in during the edit, where they stay legible and exact.

## MAGI-2 length, batches and cost {#magi-cost}

Output costs US$0.08 a second realtime (`magi.py`), or US$0.05 through the batch (`magi_batch.py submit spec.json`, then `wait`; spec in `magi_batch.example.json`). Credit is prepaid, with no subscription (https://platform.sand.ai/docs/batches/ and /docs/model-pricing/, read 19/12/2026). The key is the user's own, in `$SAND_API_KEY` or `~/.config/sand-ai/key`.

One generation is 4 to 30 s and takes reference video of 2 to 30 s, at most 30 s in total (https://platform.sand.ai/docs/create-generation/), so a whole film takes several calls. Joining shots into one timed prompt is allowed but drifted on 20/12/2026: two runs of six top-down shots stitched to 28 s each came back with shots starting early, a car still on the road where its render had parked it, and the camera zoomed in on two shots, while every shot sent alone held its framing and timing.

With `duration -1` a result comes in steps of about 0.96 s, with a short clip's motion stretched over it (a 1.47 s shot came back 5.2 s), and the extra seconds are billed. A set `duration` still lands on that grid, rounding up (asked 4 got 4.24, 5 got 5.2, 7 got 7.12, 8 got 8.08, 28 got 28.24, 20/12/2026), so it saves money only on shots under about 4.2 s. Either way, squeeze each result to its input length before cutting (`ffmpeg -i out.mp4 -vf "setpts=<input s / output s>*PTS,fps=30" ...`), or `voice_cut.py`'s speed check flags it (7 of 21 shots).

One change per retry shows which change worked. Sand AI's Generation History lists one row per shot, so a batch of 18 shows 18 rows with the same time, which a user reads as duplicates unless told.

### Batches and facts that fail silently {#magi-batch}

A reference clip under 4 s with an automatic duration fails `material_duration_unsupported` (the client pads it). A first frame cannot share a request with a reference video, so a shot is restyled or animated from a first frame, one of the two. 12 batch shots came back in about 5 minutes on 19/12/2026, though no time is promised. A batch pauses on insufficient credits and resumes after a top-up (`wait` exits 2 when it is paused with nothing running). `submit` refuses a second batch for a spec whose `.batch` file exists, so a retry never pays twice.

## Restyling with Google Flow {#flow-restyle}

**Google Flow is the alternative when the user already has a paid plan.** A paid plan makes a 6 s shot for 6 credits with a free 720p upscale, against about US$0.50 on MAGI-2. Used 22 to 23/12/2026 on a 59 s parking film: six top-down shots and one mirror view kept path, angle and timing in every accepted take.

Upload the plain render and ask the side agent panel for a video edit; for several shots, the quicker order of work is in `tools-and-prices.md` ("Working faster on the website"). What made a take usable, each learned from a rejected one:

- **Clear, saturated colours in the render before upload.** Flow copies strong edges and reinterprets weak ones: dull green beside mid grey came back as extra road, and vivid grass beside dark asphalt held the layout. Recolouring the finished frames is enough, with no new render.
- **An obvious front and rear on the subject** (white headlights, red tail lights, a large windscreen, a small rear window). A car with a black bonnet came back turned around.
- **A prompt that pins the source**: "change only its look" and "preserve the original movement, direction, speed and timing", which end of the picture the front and the rear sit at, the ground plan as what exists ("one road of constant width, one box on its left, kerbs only where the source shows them"), and the exact final frame to end on.
- **Shared wording.** One wording for every shot, naming the subject's shape ("smooth curved egg-shaped body"), or one shot comes back boxy.
- **360p through the side panel.** The box under an opened clip generates at 720p for three times the credits. A file attached before it has finished processing is silently left out, and the quote jumps (20 credits, not 6). So does a clip only named in the chat: it was quoted at 60, then 20 credits, against 4 for the same 4 s clip picked through the prompt box's + button (29/12/2026). At 360p the right quote is the clip's length in seconds.
- **Approving spends the credits**, so read the quoted cost before approving and reject one that is off (unenforced: Flow is a website, with no script of ours in front of it).
- **A fresh restyle needs the render uploaded again under a new name**, since the edited asset's current version is now the restyle. That same fact makes a small correction cheap: edit the current version, ask for everything to stay, and name only what changes (eyes, an arm, a smeared face were all fixed in one go for 4 credits, 29/12/2026).
- **A film over a map or floor plan needs no AI video for the map.** The image model repaints a still of your own plain drawing for no video credits, and code moves the camera, car, route and labels over it, so nothing on the ground can drift. Four stills of a driving track came back with edges within about 2 px of the drawing; a 74 s film took 16 credits, all for its three street scenes (29/12/2026). Check it by drawing the plan's exact edges over the repaint.
- **One camera shot per clip.** With a cut inside, Flow held the first shot's subject and dropped the second shot's content (27/12/2026), so each shot is its own upload.
- **Every painted word gets read at full size, through the whole clip.** Flow respells signs and can change the spelling partway: a stop sign read "BERIIENTI" for half its scene and passed two reviews of small contact sheets. Pasting the clean sign from a later frame over the bad ones, tracked by its colour, fixed it for no credits; captions and labels are safest drawn on top afterwards.
- **A take that is right except for left and right can be mirrored** for no credits when it holds still or nothing in it reads one way, with any lettering put back the right way round.
- **A subject in the wrong place is moved in the edit, not asked for again.** A driver's-seat shot came back with the passing car one lane too near (the wrong side of the road there), though the render had it right, and a second take asking to move only the car returned the same picture for another 6 credits (31/12/2026). So a traffic or sports take is checked against the render on enlarged frames before anything else, by where the wheels sit against the lane line. While the camera moves little, the fix costs nothing: line the frames up on the background (OpenCV feature match and homography), take the median with the subject masked out to get the empty scene, cut the subject out (GrabCut follows its real edges; a colour mask sawed the roof off), and set it back scaled by its new distance, behind anything in front of it.
- **A turn of the camera comes back smaller than the render's, so left and right can look alike.** A new viewer read a look right then left as the car driving along. Framing the first half on one side and the second on the other, an arrow for each, and the character's face in a corner made it read, with no new take. Two smeared frames in the turn were covered with a sideways motion blur.
- **With a still camera, patch small inventions in the edit.** An extra kerb came back in two shots; a feathered patch of lawn from the same frame covered it for no credits. Each take is lit a little differently, so lawn, road and car colour get matched across shots afterwards (`grade_groups.py`).

A side mirror's view is a render too: a camera at the mirror looking back, the picture flipped left to right, restyled and set inside a drawn mirror frame. It showed viewers the turn cue that top-down shots could not.

## Cutting to a voice-over {#voice-cut}

`cut.py` takes fixed durations, which suits a silent sequence. A narrated film is cut with `voice_cut.py`, where every shot starts on a spoken phrase from the narration's word timings, so a re-recorded voice re-times every cut, banner and sound cue with no hand edits:

1. Transcribe the final voice with word timings into `words.json`, Whisper's `segments` list with words. On Apple Silicon: `$PY -c "import json,mlx_whisper; json.dump(mlx_whisper.transcribe('voice.mp3', path_or_hf_repo='mlx-community/whisper-large-v3-turbo', word_timestamps=True, language='ms')['segments'], open('words.json','w'))"`. Elsewhere, faster-whisper's `transcribe(..., word_timestamps=True)` segments give the same `start`, `end`, `text` and `words` fields once converted to dicts. `PY` is the local venv from the main skill's step 0; set `language` to the narration's.
2. `plan.json` starts from `voice_cut.example.json` (every key is in the script's header): one shot per spoken phrase, each a clip (a restyled video or frame folder, with `from`/`to` seconds), a still with a slow zoom, or a freeze frame. The keys and the speed warning: § Plan keys. A sign that says "now": § Sign timing.
3. **The restyle costs money by the second, so before paying for it cut a free draft from the plain renders** (unenforced: the MAGI scripts submit whether or not a draft exists): a copy of `plan.json` whose clips point at the plain files gives the whole film with its voice, banners and overlays, so timing, banner and overlay placement get fixed while changes are still free; swap the restyled clips in afterwards (19/12/2026: the plain draft showed every placement right, so the paid batch went out once). As the main skill's storyboard step does for an engine film, show the user the shot list (each phrase, its clip or still, its banner) and get a yes before rendering. `ONLY=1,15.5 python3 voice_cut.py plan.json out` renders check stills; without `ONLY` it renders every frame plus `out/timeline.json`. `out/.frames` caches each clip's unpacked frames (often gigabytes) so a rerun starts fast; a changed clip file replaces its cached set, and the folder can be deleted once the film is finished, at the cost of unpacking again. A banner that starts with the previous shot's banner carries over without sliding in again, which keeps a numbered list readable across cuts under a second.
4. Sound and the finished file, from the clip folder (`SK` = this skill's `scripts/` folder):

```
ffmpeg -i voice.mp3 -ar 48000 -ac 1 -sample_fmt s16 voice48.wav
python3 $SK/exact-motion/voice_cues.py out/timeline.json voice48.wav cues.json
python3 $SK/score.py cues.json score_raw.wav
ffmpeg -i score_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -y score.wav
ffmpeg -framerate <the plan's fps, 30 by default> -i out/f_%05d.jpg -i score.wav -map 0:v -map 1:a -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 256k -ac 2 -shortest -movflags +faststart film.mp4
```

The cues give a whoosh per cut, a chime per banner, an alert per red banner, and the voice ducking the music. It is done when frames from the finished file look right and it sounds right; the share copy and cover follow the main skill's step 6. `render.mjs verify` reads an engine story, so it does not apply here.

### Changing a line or shot in a finished film {#voice-patch}

This is a patch, not a rebuild: only the changed shots render, and the old film supplies the rest. The hand-made version of it replaced two shots and two lines in a 93 s film on 21/12/2026.

1. Copy the film's `out/timeline.json` to `film-timeline.json` first, since the join needs the old timing and any later run into `out` overwrites it.
2. **Only when words change**: record just that line, with the script before and after it sent as ElevenLabs' `previous_text` and `next_text`, and the voice, model and speed of the original. `ffmpeg -i voice.mp3 -af silencedetect=n=-35dB:d=0.15 -f null -` prints the silences; pick a second inside the one before the old line (`S`) and the one after it (`E`). Transcribe `line.mp3` alone with the command in § Cutting to a voice-over, item 1, with `line.mp3` and `line-words.json` as its two file names, then:

```
python3 $SK/exact-motion/splice_line.py voice.mp3 words.json line.mp3 line-words.json S E new
```

   `new/` gets the voice and its words, with every other word's timing kept; the plan's `words` then points at `new/words.json`. Transcribing the whole voice again moved cuts by up to 8 frames on a real film (31/12/2026), and the join refuses that. Where the new wording changes a phrase the plan, `panel.json` or `sight.json` looks up, write it as `new|old` there (`sight.json` copies the plan's `at` exactly).
3. `SHOTS=5,6 python3 $SK/exact-motion/voice_cut.py plan.json patch` renders shots 5 and 6 (counted from 0 in the plan's order) into the empty folder `patch`. A line belongs to the shot whose phrase comes at or just before it, and to the next one too when it runs over the cut. A speed warning means the longer line stretched the clip: set its `to` as suggested and run again. A film with a panel or sight-line gets it on the patch too: `controls_panel.py panel.json plan.json patch`, `draw_sight.py sight.json patch`.
4. Make the whole film's `score.wav` again with the first four commands of § Cutting to a voice-over, item 4, reading `patch/timeline.json` in place of `out/timeline.json` and the new voice in place of `voice.mp3`. With no words changed and no timing moved, the film's existing `score.wav` still fits.
5. `python3 $SK/exact-motion/join_patch.py film.mp4 film-timeline.json patch score.wav film-patched.mp4` works out the join points and writes the new film. It stops and names a shot that changed by more than one frame without being re-rendered.

The patch is done when the pictures in `patch/joins` (three frames either side of each join) are clean, since one leftover frame of the old shot shows as a flash, and the film sounds right through each splice.

**A second patch starts from the patched film**: `film-patched.mp4` is now the film, `patch/timeline.json` is its `film-timeline.json`, `new/voice.mp3` and `new/words.json` are its voice and words, and the next line and shots go into new folders.

Measured on one film, a 77 s Malay explainer (27 shots, 13/12/2026): swapping the voice moved all 27 cuts with no plan edits.

### Plan keys {#plan-keys}

- `banner` and `banner_at` for the on-screen line (wrapped as one text at a fixed 70 px; `~` keeps two words together, since `\n` no longer forces a break).
- `chip` for a progress pill beside the logo.
- `red_banners` for fail lines.
- A clip's `from`/`to` window is stretched to the shot's length, so a window as long as the shot plays at true speed (`out/timeline.json` gives each shot's start and end).
- The script prints one warning per clip shot playing outside 0.67 to 1.5x, with a suggested `to`.
- `"strict_speed": true` in the plan (or `STRICT_SPEED=1`) makes it exit non-zero instead (a 27-shot film on 19/12/2026 ran clips up to 6.8x fast and felt like skipping).
- `subtitles.fix` for words the transcriber mishears.
- `logo` and `end_card` for the brand.
- While a voice is being re-recorded, `"at"` written as `"new wording|old wording"` resolves both.

### Sign timing {#sign-timing}

**A sign that says "now" takes its timing from the subject's computed position.** Timed to the voice, one lit half a second early and taught the very mistake (24/12/2026); two reviewers saw it at 10 frames a second, and one-frame-a-second sheets hid it.

The clip second `t` where the cue is met is in the render's `frames.json` (for a turn, the first frame of that move whose `steer` leaves zero, or where `x`, `y` reach the taught point). The sign turns on at `t` and stays up 0.8 s or more. In a shot whose window is `from` to `to`, that is `(t - from) / (to - from)` × the shot's length after it starts (lengths in `out/timeline.json`). `voice_cut.py` has no key for it: `controls_panel.py` takes that number of seconds as a key with a `cap` pill (it draws its controls panel too), or draw the sign on the finished frames.

## Controls panel over the cut {#controls-panel}

For a film that teaches a vehicle's controls (pedals, gear, handbrake, horn), `controls_panel.py` is an optional post-pass over `voice_cut.py`'s frames: it draws a panel whose pedals fill by press depth, a manual H-gate or automatic PRND, a handbrake that goes up or down, a horn pill and a glow ring on the clutch, with its state keyed to spoken phrases, and dims every control not listed in `on`. Shots are matched by their plan `at` string; a key's time is seconds from the shot's start or a phrase heard after it (`a|b` accepts either wording), so a re-recorded voice moves the panel too. Panel position and size (`box`), `labels` in the film's language, colours and an optional `ring` per shot live in the JSON; `controls_panel.example.json` lists every key, and the script's header says what each state value does.

```
python3 voice_cut.py plan.json out
python3 $SK/exact-motion/controls_panel.py panel.json plan.json out
```

It runs between `voice_cut.py` and the ffmpeg mux. It edits `f_*.jpg` in place, so it refuses a second run until `voice_cut.py` has re-rendered; the horn and caption pills sit above the box and need room there. Teaching rationale: 📖 `brief-research.md#teaching-film`.

## Overlays pinned to the scene {#pinned-overlays}

A guide drawn over the film (a sight-line from the mirror to the mark the driver watches, as driving explainers on TikTok draw it) has to follow the car through every frame, and the AI restyle would warp anything painted into the render. So the scene script records where the points land on screen with `project_points.py` (`write_projection`, called with the same pose function the render loop uses), and `draw_sight.py` draws the cone over `voice_cut.py`'s frames from that record, matched to each shot's clip window. The record is only as good as the restyle's framing: a shot the AI zoomed lands the cone beside the car, so step 5's comparison comes first, and a shot that drifted is restyled again alone. It runs between `voice_cut.py` and the mux, like the controls panel.

## Shot grammar for a manoeuvre {#shot-grammar}

From the reference explainer page and film-coverage research (12/12/2026):

- **A cut every 2 to 4 seconds, one fact per shot,** each angle proving the line being spoken: a low close-up on the kerb for "do not touch the line", the gear lever for "reverse", a chase camera for the move itself.
- **Top-down shows where the car goes, ground views how it feels.** A single static top-down shot read to one client as "not nice enough" (12/12/2026), while on 19/12/2026 the same client sent a fully top-down parking reel (a moving car, a mirror sight-line and a steering-wheel overlay) as the look he wanted; top-down is also where the restyle kept the car's direction every time (step 5). A moving top-down sequence with overlays can carry the steps; a lone static one cannot carry the film.
- **One side of the car per move:** the camera stays on it, and the branch or bay stays on the same screen side across the top-down insert and the ground shots, or viewers lose which way the car turns.
- **One car, one set, every angle:** the computed motion guarantees it, which is the reason to compute it.

A worked 11-shot sequence (crane in, top-down insert, tracking move 1, low kerb stop, gear to R, side and chase reverse, fail with red flash, chase out, top-down recap, orbit) cost about US$4 in restyles and is the shape to start from.
