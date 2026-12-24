# Plan the shots, then fix the look {#plan-and-look}

Craft from an AI animator's feed (tudormorari.ai, read 24/12/2026), kept where a vendor page or film practice supports it; the rest is marked as his. Most of his posts are paid by Higgsfield or invideo, so his methods are used here and his tool praise is not.

## Before any credit is spent {#plan}

1. **Story in one sentence, then three to five beats**, with the feeling of each. Anything left vague, the model fills with something average.
2. **Rough storyboard, up to nine panels for a short scene.** Pencil quality is enough: shot size, where the camera stands, what changes. A panel that changes nothing in the story is dropped, and a dropped panel is a clip not paid for. Show this to the client, since a change here costs a sketch.
3. **Asset list by name**: every character, place and prop that appears, and in which panels. Each place and prop gets one approved picture before any video; a character gets the set its tool wants (📖 `prompt-recipe.md#bible`). A thing in two shots with no picture of its own will look different in each.
4. **The look, written as rules a checker could apply** ("two tones, hard shadows, no gradients"), beside three to six reference frames. Adjectives ("cinematic", "stunning") fall back to the generic polish.
5. **Mark each panel**: simple (straight to video), or hard (rehearse first, below).

**Keep the plan in files in the film's folder, not only in the chat**, so another session can pick the film up and a changed shot changes in one place:

| File | Holds |
|---|---|
| `bible.md` | The story sentence, beats, look rules, the style paragraph pasted into every prompt |
| `shots.md` | One row per panel: what changes, shot size, camera, seconds, simple or hard |
| `assets.md` | Every character, place and prop, its panels, its picture's file name |
| `takes.md` | Every generation: panel, prompt, cost, kept or why not (the generation log in SKILL.md § 5) |

A picture the user or client has agreed to gets `_approved` in its file name, and the character, place and prop references in a video prompt come from those. Two pictures need no approval: a chained last frame, checked against the approved set instead, and anything in the 30 s test (SKILL.md § 3). A film already under way keeps its file names.

One session can do every step in order. Separate agents per role (one animator runs eight) earn their cost only on a long film with several shots in progress at once.

Then the prompts: `prompt-recipe.md`.

## Rehearse only the hard shots {#rehearsal}

A plain grey 3D version of the shot, with the camera already moving, can steer the final clip. fal documents it for Seedance 2.5: a coarse blockout fixes paths, entrances, camera and cut points, and each shape is mapped in the prompt to what it stands for; a fine one is re-rendered with new materials (https://fal.ai/seedance-2.5).
**Which one:** on a Seedance job, a camera path or a fixed order of actions takes the blockout (documented, untested here). On Flow, simplify the camera to one named move first, and use the plain render and restyle (📖 `../../motion-clip/references/exact-motion-restyle.md`) when that fails. An object whose own path must be exact (a car through a test manoeuvre) takes the plain render and restyle on either job, which is proven here. Every other shot takes neither: in the animator's own 20-minute walkthrough the take without the blockout came out better, "simple enough to not need" one. A blockout with several cuts in it also made the model morph at the cuts, so rehearse one shot at a time.

Claude can build the scene with Blender's Python directly. The usual connector (https://github.com/ahujasid/mcp-for-blender) is a third party's, and runs whatever code it is sent, so save the Blender file first.

## When it looks like AI {#ai-look}

Name the fault first, then change one thing. Rerolling the same prompt teaches nothing.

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

These follow how each style was really made (limited animation holds a drawing for two or three frames); the prompt words are the animator's and no vendor page promises them. If the model keeps smoothing it, hold each picture for two frames in the edit. This gives 12 drawings a second in a 24 fps file (command checked 24/12/2026; the look on a real clip is untested, so view one first, and keep panning shots smooth since they judder):

```bash
ffmpeg -i clip.mp4 -vf "fps=12,fps=24" -c:a copy clip_on_twos.mp4
```

A joke lands on a hold, a snap and a beat of silence before the reaction.

## Shots worth knowing {#shots}

- **Transformation**: give the start and end pictures and let the model invent the middle.
- **Loop** (a walking character for a page or sticker): the same picture as first and last frame, side view, plain background.
- **Cut hidden in the action**: something in the scene covers the lens and the next shot is behind it, such as a lorry passing.
- **Drawn character in real footage**: make the real shot first with the character's place left empty and the actor looking there, then a second pass that adds the character and keeps everything else the same.
- **No video model at all**: generate only still pieces and move them in code to the voice. Every move is exact and a change costs no credits. That is `motion-clip`'s engine, and a good fit for a diagram or collage explainer.
