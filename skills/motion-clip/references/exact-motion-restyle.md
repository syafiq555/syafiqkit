# Exact motion, then AI restyle {#exact-motion}

For a film made from generated or rendered clips rather than the browser engine: a subject that must move correctly (a car doing a driving-test manoeuvre, parking, a hill start) in a polished 3D look, characters animated from a still, and any such clips cut to a narrated voice-over (§ Cutting to a voice-over). The browser engine draws screens, not a car on a test circuit, and AI video alone draws the move wrong. Measured 12/12/2026 on a Malaysian driving-school explainer: Google Flow, asked for a three-point turn, drove the car over the lines and ended facing the wrong way; given a start and an end frame, the car barely moved. AI video is good at the look and bad at a precise path.

## The method

Compute the motion, render it plain, then let AI change only the look. Scripts in `../scripts/exact-motion/`.

1. **Get the real layout before computing anything.** Ask the user for a photo or a top-down video of the actual area; official bodies often publish no plan (Malaysia's JPJ publishes none). The three-point turn there is a T-shaped lane, not the box or road U-turn a search suggests: two wrong layouts were built before the user's drone video settled it.
2. **Compute the path** with `vehicle_path.py` (bicycle model on the rear axle: wheelbase 2.5 m, full lock 36 deg by default). Write the layout as drivable rectangles plus the inner corners a car body must not cross, chain `move()` calls with stop conditions, and require `violations()` to return 0. Drivable rectangles must overlap by more than twice the margin, or a corner crossing their join reads as outside both. Worked example: `example_three_point_turn.py`; a deliberate fail (rear clipping a kerb) is the same moves with the reverse started too early and stopped on first contact.
3. **Render it plain from several cameras** with `scene_multicam.py` in Blender's Python (`BPY` = the bpy venv's python; Eevee takes about a minute for 400 frames at 540x960). Cameras come from a JSON file (`cameras.example.json`: top, follow, fixed, crane, orbit). `--stills` renders five check stills first. `MOVES` and `FRAC` pick the frame range per shot, so every angle shows the same motion. `MARKS=1` adds trail dots for a diagram; leave it off for restyle input.
4. **Restyle each clip** with `magi.py` (MAGI-2 by Sand AI: a reference video plus style images and a prompt; 1080p only, about US$0.08 a second, batch US$0.05; key in `$SAND_API_KEY` or `~/.config/sand-ai/key`). The prompt says to keep the exact camera, path, rotations and timing and to change only the look; the style image is a still in the film's look made with an image model. Facts that fail silently: a reference clip under 4 s with an automatic duration fails `material_duration_unsupported` (the client pads it); a first frame cannot share a request with a reference video, so a shot is either restyled or animated from a first frame, never both; a fixed seed and one prompt skeleton keep the shots alike. **Once every shot is known, restyle through the batch** (`magi_batch.py submit spec.json`, then `wait`; spec in `magi_batch.example.json`): US$0.05 a second against 0.08 realtime, and Sand AI has no subscription, only prepaid credit (https://platform.sand.ai/docs/batches/ and /docs/model-pricing/, read 19/12/2026). 12 shots came back in about 5 minutes on 19/12/2026, though no time is promised. A batch pauses on insufficient credits and resumes after a top-up (`wait` exits 2 when it is paused with nothing running); `submit` refuses a second batch for a spec whose `.batch` file exists, so a retry never pays twice. Measured on 19/12/2026, each as a rule with its reason:
   - **Give in-car shots an in-car style still and a prompt naming the lesson detail** (the pole lined up with the window seal, the dashed lines in the mirror), because the style images steer content, not only look: two stills of cars seen from outside turned a view through a rear window and a side mirror into outside views.
   - **Give a special shot its own prompt** (a ghost car), because the prompt is read as a description of every frame: one line "if a car is see-through red, keep it" turned every car red.
   - **Name the car's colour in the prompt and check every shot**, because the restyle may repaint it between shots (white to blue).
   - **Turn a client's real photo into a shot as a 4.5 s slow push-in clip** (ffmpeg `zoompan`) and restyle that like any plain render: it restyles well, and it is how a client's photos become animated shots.
5. **Check every restyle for direction, frame by frame**, against its plain render: which end of the car leads, forward or reverse. In the first test one low-angle shot came back with the car turned round. Glowing headlights and red tail lights on the plain car (built into `scene_multicam.py`) fixed it: 10 of 10 later restyles kept the right end in front. A flipped shot is re-run or dropped, never used.
6. **Cut** with `cut.py`: a tab-separated plan (file, start, duration, banner, colour, `flash`), a banner image per shot drawn with PIL (this ffmpeg build may lack `drawtext`), a red wash that blinks for a fail moment, then one joined file. Sound, voice and music come after, through the main skill's steps 4 to 6. A narrated film is cut by `voice_cut.py` instead (§ Cutting to a voice-over).

**Before any MAGI-2 call** (`magi.py` or `magi_frame.py`), tell the user that each picture or clip is uploaded to Sand AI and what the batch costs (shots × seconds × US$0.08, or US$0.05 by batch), and get a yes. Run one shot first and check it before the rest. The key is the user's own: a Sand AI account with prepaid balance, its key in `$SAND_API_KEY` or `~/.config/sand-ai/key`.

Characters and close-ups that need no exact path (hands on the gear lever, a nervous student) are animated from a still in the film's look with `magi_frame.py`: the still is the first frame and the prompt says only what moves. `magi.py` cannot do this, since MAGI-2's native route takes references only; the script uses Sand AI's Ark-compatible route (`role: first_frame`, https://platform.sand.ai/docs/ark-generations/). Measured 13/12/2026: 4 s at 1080x1920 takes about 6.5 minutes, US$0.08 a second, and faces, outfits and props held across the clip on a stylised 3D still. The task id is saved as `<out>.task` before polling, so `--resume <id>` fetches a paid clip after a dropped connection instead of paying again. Pick the still by how the move will read from its camera: a head turn shot from the back seat reads backwards (facing the lens looks like looking back), so a look-back shot starts from a side-on still. Only the moving vehicle needs steps 2 to 5.

## Cutting to a voice-over {#voice-cut}

`cut.py` takes fixed durations, which suits a silent sequence. A narrated film is cut with `voice_cut.py`, where every shot starts on a spoken phrase from the narration's word timings, so a re-recorded voice re-times every cut, banner and sound cue with no hand edits:

1. Transcribe the final voice with word timings into `words.json`, Whisper's `segments` list with words. On Apple Silicon: `$PY -c "import json,mlx_whisper; json.dump(mlx_whisper.transcribe('voice.mp3', path_or_hf_repo='mlx-community/whisper-large-v3-turbo', word_timestamps=True, language='ms')['segments'], open('words.json','w'))"`. Elsewhere, faster-whisper's `transcribe(..., word_timestamps=True)` segments give the same `start`, `end`, `text` and `words` fields once converted to dicts. `PY` is the local venv from the main skill's step 0; set `language` to the narration's.
2. Write `plan.json`, starting from `voice_cut.example.json` (every key is in the script's header): one shot per spoken phrase, each a clip (a restyled video or frame folder, with `from`/`to` seconds), a still with a slow zoom, or a freeze frame; `banner` and `banner_at` for the on-screen line (wrapped as one text at a fixed 70 px; `~` keeps two words together, since `\n` no longer forces a break); `chip` for a progress pill beside the logo; `red_banners` for fail lines; a clip's `from`/`to` window is stretched to the shot's length, so pick a window as long as the shot (`out/timeline.json` gives each shot's start and end); the script prints one warning per clip shot playing outside 0.67 to 1.5x, with a suggested `to`, and `"strict_speed": true` in the plan (or `STRICT_SPEED=1`) makes it exit non-zero instead (a 27-shot film on 19/12/2026 ran clips up to 6.8x fast and felt like skipping); `subtitles.fix` for words the transcriber mishears; `logo` and `end_card` for the brand. Write `"at"` as `"new wording|old wording"` while a voice is being re-recorded, so both resolve.
3. Before rendering, show the user the shot list (each phrase, its clip or still, its banner) and get a yes, as the main skill's storyboard step does for an engine film. `ONLY=1,15.5 python3 voice_cut.py plan.json out` renders check stills; without `ONLY` it renders every frame plus `out/timeline.json`. A banner that starts with the previous shot's banner carries over without sliding in again, which keeps a numbered list readable across cuts under a second.
4. Sound and the finished file, from the clip folder (`SK` = this skill's `scripts/` folder):

```
ffmpeg -i voice.mp3 -ar 48000 -ac 1 -sample_fmt s16 voice48.wav
python3 $SK/exact-motion/voice_cues.py out/timeline.json voice48.wav cues.json
python3 $SK/score.py cues.json score_raw.wav
ffmpeg -i score_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -y score.wav
ffmpeg -framerate <the plan's fps, 30 by default> -i out/f_%05d.jpg -i score.wav -map 0:v -map 1:a -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 256k -ac 2 -shortest -movflags +faststart film.mp4
```

The cues give a whoosh per cut, a chime per banner, an alert per red banner, and the voice ducking the music. Open frames from the finished file, listen to it, then make the share copy and cover as the main skill's step 6 says. `render.mjs verify` reads an engine story, so it does not apply here.

Measured on one film, a 77 s Malay explainer (27 shots, 13/12/2026): swapping the voice moved all 27 cuts with no plan edits.

## Controls panel over the cut {#controls-panel}

For a film that teaches a vehicle's controls (pedals, gear, handbrake, horn), `controls_panel.py` is an optional post-pass over `voice_cut.py`'s frames: it draws a panel whose pedals fill by press depth, a manual H-gate or automatic PRND, a handbrake that goes up or down, a horn pill and a glow ring on the clutch, with its state keyed to spoken phrases, and dims every control not listed in `on`. Shots are matched by their plan `at` string; a key's time is seconds from the shot's start or a phrase heard after it (`a|b` accepts either wording), so a re-recorded voice moves the panel too. Panel position and size (`box`), `labels` in the film's language, colours and an optional `ring` per shot live in the JSON; `controls_panel.example.json` lists every key, and the script's header says what each state value does.

```
python3 voice_cut.py plan.json out
python3 $SK/exact-motion/controls_panel.py panel.json plan.json out
```

Run it between `voice_cut.py` and the ffmpeg mux. It edits `f_*.jpg` in place, so it refuses a second run until `voice_cut.py` has re-rendered; the horn and caption pills sit above the box, so leave room there. Teaching rationale: 📖 `brief-research.md#teaching-film`.

## Shot grammar for a manoeuvre {#shot-grammar}

From the reference explainer page and film-coverage research (12/12/2026):

- **Cut every 2 to 4 seconds, one fact per shot,** and choose each angle to prove the line being spoken: a low close-up on the kerb for "do not touch the line", the gear lever for "reverse", a chase camera for the move itself.
- **The top-down view is a 2 to 3 second insert** (with a path drawn for a recap), never the main shot: a single static top-down read to the client as "not nice enough".
- **Keep the camera on one side of the car within a move,** and keep the branch or bay on the same screen side across the top-down insert and the ground shots, or viewers lose which way the car turns.
- **One car, one set, every angle:** the computed motion guarantees it, which is the reason to compute it.

A worked 11-shot sequence (crane in, top-down insert, tracking move 1, low kerb stop, gear to R, side and chase reverse, fail with red flash, chase out, top-down recap, orbit) cost about US$4 in restyles and is the shape to start from.
