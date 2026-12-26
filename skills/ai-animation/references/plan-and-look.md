# Plan the shots, then fix the look {#plan-and-look}

Craft from an AI animator's feed (tudormorari.ai, read 24/12/2026), kept where a vendor page or film practice supports it; the rest is marked as his. Most of his posts are paid by Higgsfield or invideo: his methods are used here, his tool praise is not.

## Before any credit is spent {#plan}

A change here costs a sketch, and whatever stays vague the model fills with something average. The plan is ready for video when it has:

- **The story in one sentence and three to five beats**, each with its feeling.
- **A rough storyboard, up to nine panels for a short scene**, pencil quality: shot size, where the camera stands, what changes. Drop a panel that changes nothing in the story: it is a clip not paid for. Show the client the storyboard, since a change is cheapest here.
- **Every character, place and prop by name, with its panels.** A thing in two shots with no picture of its own looks different in each, so before any video each place and prop has one approved picture, and each character the set its tool wants (📖 `prompt-recipe.md#bible`).
- **The look as rules a checker could apply** ("two tones, hard shadows, no gradients"), beside three to six reference frames. Adjectives ("cinematic", "stunning") fall back to the generic polish.
- **Each panel marked** simple (straight to video) or hard (rehearsed first, below).

A plan held in chat is lost to the next session, so keep it in files in the film's folder, where a changed shot also changes in one place:

| File | Holds |
|---|---|
| `bible.md` | The story sentence, beats, look rules, the style paragraph pasted into every prompt |
| `shots.md` | One row per panel: what changes, shot size, camera, seconds, simple or hard |
| `assets.md` | Every character, place and prop, its panels, its picture's file name |
| `takes.md` | Every generation: panel, prompt, cost, kept or why not (the generation log in SKILL.md § 5) |

A picture the user or client has agreed to gets `_approved` in its file name, and the character, place and prop references in a video prompt come from those. Two pictures need no approval: a chained last frame, checked against the approved set instead, and anything in the 30 s test (SKILL.md § 3). A film already under way keeps its file names.

One session is enough until a long film has several shots in progress at once; that is where separate agents per role (one animator runs eight) earn their cost.

Then the prompts: `prompt-recipe.md`.

## Shots worth knowing {#shots}

- **Transformation**: give the start and end pictures and let the model invent the middle.
- **Loop** (a walking character for a page or sticker): the same picture as first and last frame, side view, plain background.
- **Cut hidden in the action**: something in the scene covers the lens and the next shot is behind it, such as a lorry passing.
- **Join by one element** (seen in one creator's film, not tried on a video model): one thing in the scene, such as a status icon, grows or morphs into the next scene, so no hard cut is needed.
- **Drawn character in real footage**: make the real shot first with the character's place left empty and the actor looking there, then a second pass that adds the character and keeps everything else the same.
- **No video model at all**: generate only still pieces and move them in code to the voice. Every move is exact and a change costs no credits. That is `motion-clip`'s engine, and a good fit for a diagram or collage explainer.

## Rehearse only the hard shots {#rehearsal}

A plain grey 3D version of the shot, with the camera already moving, can steer the final clip. fal documents it for Seedance 2.5: a coarse blockout fixes paths, entrances, camera and cut points, and each shape is mapped in the prompt to what it stands for; a fine one is re-rendered with new materials (https://fal.ai/seedance-2.5).
**Which one:** on a Seedance job, a camera path or a fixed order of actions takes the blockout (documented, untested here). On Flow, try one named camera move, with the plain render and restyle (📖 `../../motion-clip/references/exact-motion-restyle.md`) as the fallback. An object whose own path must be exact (a car through a test manoeuvre) takes the plain render and restyle on either job, which is proven here. Other shots go straight to video: in the animator's own 20-minute walkthrough the take without the blockout came out better, "simple enough to not need" one. A blockout with several cuts in it also made the model morph at the cuts, so rehearse one shot at a time.

Claude can build the scene with Blender's Python directly. The usual connector (https://github.com/ahujasid/mcp-for-blender) is a third party's, and runs whatever code it is sent, so save the Blender file first: unsaved work cannot be recovered (unenforced).

## When it looks like AI {#ai-look}

Rerolling the same prompt teaches nothing; a named fault points to the one change that answers it.

| What you see | Change |
|---|---|
| Flat, like a sticker on a background | Three layers: something close to the lens, blurred and cut by the frame edge; the subject; the place behind. A foreground object the camera slides past makes a reveal |
| A good subject in a dull frame | Move the shot size and camera position up, straight after the look: "low angle, over the shoulder" |
| Light from nowhere | Name the source, its hardness and its side: "hard white streetlight, high frame right". "Cinematic lighting" says nothing |
| Night scene looks grey | Describe it as black first, then add only the lights. Characters should read from their outline alone |
| Small faults in faces, hands, edges | Deeper shadow and a strong light from behind hide them; so does a wider shot |
| Camera floats for no reason | Hold the camera still and let the character and the air move (rain, smoke, cloth). One move per shot at most |
| Smooth motion on a hand-made picture | Match the movement to the style, below |
| Shots do not belong together | One approved location picture in every shot, and the same light direction in each prompt |
| Praise words in the prompt | Cut "masterpiece", "8K", "highly detailed", "stunning": they crowd out the words doing the work |

### Movement by style {#style-motion}

| Style | Movement to ask for |
|---|---|
| Stop motion, paper cutout, clay | Choppy, small jerks, held poses |
| Anime, comic | Long holds, then a snap to the next pose; hard camera cuts |
| Painted, dark, epic | Slow and heavy, few moves |
| 3D cartoon, classic feature | Fluid, with squash and stretch |

These follow how each style was really made (limited animation holds a drawing for two or three frames); the prompt words are the animator's, and no vendor page promises them. If the model keeps smoothing, hold each picture for two frames in the edit: 12 drawings a second in a 24 fps file (command checked 24/12/2026; untested on a real clip, so view one first, and keep panning shots smooth since they judder):

```bash
ffmpeg -i clip.mp4 -vf "fps=12,fps=24" -c:a copy clip_on_twos.mp4
```

A joke lands on a hold, a snap and a beat of silence before the reaction.
