# Prompt recipe {#recipe}

Sources, read 21/12/2026 unless marked: fal's Seedance 2.5 guide (https://fal.ai/learn/devs/seedance-2-5-prompting-guide), Google's video prompt guide (https://docs.cloud.google.com/gemini/platform/models/video/video-gen-prompt-guide), DeepMind's Omni guide (https://deepmind.google/models/gemini-omni/prompt-guide/), Runway's Gen-4 guide (https://help.runwayml.com/hc/en-us/articles/39789879462419-Gen-4-Video-Prompting-Guide), Kling's camera guide (https://kling.ai/blog/kling-ai-camera-control-video-guide) and Luma (https://lumalabs.ai/news/write-ai-video-prompts). BytePlus's own Seedance 2.5 guide renders only in a browser; open it there if a rule below is in doubt.

## Story for a short explainer {#story}

The opening's checks, where the answer goes and the close: 📖 `../../_shared/references/short-video.md#opening`. The one primary source found on story craft is TikTok's own, older than a year (Creative Codes, May 2023, https://ads.tiktok.com/business/library/Creative_Codes_May_2023.pdf; ad studies, not organic explainers):

- A suspense or question opener ("Kenapa ramai gagal kat bukit?") is the shape its studies favour.
- Fast scene changes early.
- Ranking counts finish rate as well as watch time (TikTok newsroom, 18/03/2024, https://newsroom.tiktok.com/introducing-the-new-creator-rewards-program), so cut what the ending does not need: it costs finishes.

TikTok's Community Guidelines, released 25/08/2026 (https://www.tiktok.com/safety/en/policies-and-engagement/integrity-authenticity, read 26/12/2026), are newer but cover AI labels and reused content, not how to hold a viewer (📖 `../../_shared/references/short-video.md#rules`).

Figures like "65% drop in 3 seconds" or a fixed ideal length have no primary source.

## Order of a prompt {#order}

Vendors agree on one order, so a prompt survives a switch of model: **look, subject, action, setting, camera, sound, constraints.** Name the medium in the first words ("Pixar-like 3D animation", "cel-shaded animation", "claymation": Google's documented style terms); "animated" alone is too broad (Luma). Luma puts the key details in the first 20 to 30 words.

Some terms on Google's own lists pull a stylised block toward photoreal, so keep them out of it: "cinematic film look", "shot on 35mm", "8K", "ultra-realistic", "anamorphic", "bokeh", "lens flare". Magnific's guide adds that a hint of handmade imperfection ("subtle stop-motion-inspired imperfections") keeps a stylised look from reading as glossy CGI.

## The bible: one style paragraph, one set of character pictures {#bible}

One paragraph fixes the world, and it goes word for word into every prompt so no clip drifts on wording: the medium, palette, lighting ("warm night street, glowing shop signs, volumetric light"), each character's named features, and the place. With character pictures attached, describe the character with only 2 or 3 fixed features (hair, outfit colours, vehicle), tied to the picture's tag and under the same label in every prompt, since a long face description beside a reference gives the model two answers (Seedance's guide asks for 2 or 3; Google wants words that complement the picture). A text-only run spells out the face too.

**Text alone does not hold a face.** A 13-clip benchmark gave Kling a 70-word description of a woman and got "a consistent, well-lit, believable woman. She just wasn't the same woman", while every clip made from her reference photos kept her (https://dev.to/ref_vid/we-checked-13-ai-video-clips-from-7-models-frame-by-frame-words-alone-gave-us-a-different-woman-11h4, 17/12/2026; one judge). invideo calls consistency re-rolls the biggest credit drain and locked a character in about 5 image generations, about US$9.78 (https://invideo.io/faq/what-percentage-of-ai-generated-video-clips-are-actually/, 27/07/2026). So a recurring character starts from **character pictures**: for any tool a face close-up and a full body on a plain grey background, plus one still of the main location. Angles depend on the tool (table below): Kling wants them, Seedance is confused by them. They go in as references (Seedance `@Image1`, one job per image: "@Image1 controls only the pakcik's face, @Image2 only his outfit"; Flow a saved character, or "ingredients", up to 3, where extra angles go on one combined image). Whether a Flow start frame and ingredients work together is untested: if they clash, each clip re-anchors from the character pictures rather than chaining last frames. A text-only series is the fallback when references are refused or unavailable, to be trusted once its 30 s test shows the character holding across clips.

**Which form the reference takes depends on the tool** (vendor pages read 24/12/2026):

| Tool | Give it |
|---|---|
| Google Flow | A saved character: Characters, New Character, 1 or 2 pictures on a plain background, a name (leave the voice unset unless the native-speech test passed, since narration is a separate track), then `@Name` in every prompt (https://support.google.com/flow/answer/16935308). Google says face, clothing and voice stay the same without re-uploading; untested here, so make it the first thing the 30 s test checks. No video character input is listed. Voices work only with ingredients, not start frames (https://support.google.com/flow/answer/16353334) |
| Kling 3.0 Omni | Up to 4 pictures (front, side, back, a detail), or a 3 to 8 s clip of the character alone, which carries movement and voice too (https://kling.ai/blog/kling-3-subject-binding-character-consistency) |
| Seedance | Two separate pictures, a headshot and a full body, plus one scene picture. **No turnaround or multi-view sheet**: "the model may easily identify them as multiple different subjects", which brings drift and twins. A person in a reference video can also be named as a subject (https://docs.byteplus.com/docs/en/modelark/seedance-2-0-prompt-guide.md, written for 2.0) |

A clip of the character turning and reacting on plain grey is a documented Kling input; on Seedance it is possible, so try it beside the two stills once before relying on it. No side-by-side test was found.

Seedance 2.5 refuses photoreal people as references (`content_policy_violation`, same benchmark); drawn characters are accepted.

## The shot list {#shot-list}

Under the bible, a timed list in 1-second units (`0-3s: ...`), each range carrying one event and starting from the previous range's result. On Seedance the times share out the running time rather than cut on the frame (fal on 2.5; BytePlus calls precise timing "unstable" on 2.0), so an exact cut belongs in the edit. The list holds the events the story needs, since padding backfires: "give it one small movement and the extra time usually turns into waiting, repetition, or slow motion" (fal). Each range reads best as what a camera would see ("jaw tightens, he looks away", not "he is nervous": Pika, Runway), with cause and reaction as separate beats ("the cup tips only after contact": fal). Close the list on the exact final frame, so the clip knows where to end: where the character, objects and camera are.

For Seedance, fal's production-note skeleton keeps a long prompt in order, with only the sections a shot needs: FORMAT (length, 9:16, single take or cuts), REFERENCE ROLES, STARTING STATE, TIMELINE, CAMERA, CONTINUITY, AUDIO, ENDING STATE, CONSTRAINTS.

**With a start frame, everything the subject looks at or touches is already in that picture.** A model asked to look at a side mirror the frame lacked invented one at the back of the window, which vanished before the end (22/12/2026, Omni Flash). So add the object to the still first and check where it sits. A range silent on the head and hands lets the pose drift back, so place them in each one along with the face.

## Camera {#camera}

Give a clip **one move** (Kling, Luma, Pika), with its start and end ("start on a wide of the junction, slow dolly in to a close-up of the black box"), speed and stability ("slow, stable", "locked camera, the camera remains still"; Runway marks "No camera movement" as the wrong way to say it). Contradictory moves ("static with fast push-in and orbit") give mixed results.

**Dolly moves the camera, zoom changes the lens** (Google). A push-in on a still subject holds better than on a fast one (Kling). Some advanced angles (Dutch, dolly zoom) are "not officially supported" (Google), so they need a test before a film relies on them. Shot sizes in the guides' words: extreme close-up, close-up, medium, full, wide or establishing, over-the-shoulder, point-of-view.

## Names to offer {#names}

When the user has not said how a shot should look, offer them a few of these in chat, each with a few words on what it looks like, since people pick from a list more easily than they describe a shot. These are film vocabulary with no model proven to obey any of them: test one before a film relies on it, keep one move per clip, and write its start and end as above.

- **Move:** dolly in or out, truck left or right, pan, tilt, pedestal, crane up or down, arc, aerial orbit, drone pull away, tracking (side, backward, follow), dolly zoom, snap zoom, whip pan, camera roll, push past reveal, spiral rise, rack focus, locked.
- **Angle:** eye level, high, low, dutch, top down, bird's eye, worm's eye, ground level, profile, three quarter (shot sizes are under `#camera`).
- **Light:** side, golden hour, chiaroscuro, silhouette, overhead, sunbeams, practical lamps, headlights, gobo shadow, coloured RGB.
- **Composition:** rule of thirds, centred, symmetry, leading lines, frame in frame, negative space, layered depth, diagonal.

## Sound {#sound}

Give sound its own sentence (Google) and ask the model for ambience and effects only, since narration is a separate track (ElevenLabs Multilingual v2 lists Malay, https://elevenlabs.io/docs/overview/capabilities/text-to-speech). Native speech in non-English languages is unproven and vendors report lips and audio drifting apart, so test it before a film depends on it.

## Leave out of the prompt {#leave-out}

- **Text meant to be read.** Subtitles, labels, signs and the logo go on in the edit, where they are exact.
- **Negatives: test per model.** Runway and Google say "no X" is unsupported or backfires and want unwanted things listed as nouns in a negative field ("subtitles, captions, background music, watermark"); Seedance, Kling and Pika accept a closing constraint line ("No cuts, no slow motion, no music, no text."). The target model decides which way it is written.
- **A crowded take.** About five subjects is the ceiling, and exact prop counts are wasted: models "are not sensitive to numbers" (Kling).

## Chaining clips {#chaining}

A clip that starts on the last frame of the one before joins it: keep that frame (Seedance `return_last_frame: true`; Flow: pause, Save frame) and feed it in (Seedance `first_frame`, or as `@Image1`; Flow start frame or Extend, which then blocks further edits on that clip). The prompt tells what happens next and what already finished, so nothing replays: "Do not replay ... that happened before this frame" (fal).

Drift builds along a chain; the character pictures are what stop it. A drifted last frame carries the drift into every later clip, so compare each clip with them before chaining from it, and a drifted one is regenerated from the pictures. Fewer, longer takes (Seedance's 30 s) leave fewer joins.

## Fixing a miss {#fixing}

A retry teaches something when one thing changes, so rewrite the failing moment's start and end state and keep the rest of the prompt as it was (fal). Omni can also fix a finished clip by a one-change edit prompt ("Change the butterfly to a bee", DeepMind) and keeps the rest.
