# Prompt recipe {#recipe}

Sources, read 21/12/2026 unless marked: fal's Seedance 2.5 guide (https://fal.ai/learn/devs/seedance-2-5-prompting-guide), Google's video prompt guide (https://docs.cloud.google.com/gemini/platform/models/video/video-gen-prompt-guide), DeepMind's Omni guide (https://deepmind.google/models/gemini-omni/prompt-guide/), Runway's Gen-4 guide (https://help.runwayml.com/hc/en-us/articles/39789879462419-Gen-4-Video-Prompting-Guide), Kling's camera guide (https://kling.ai/blog/kling-ai-camera-control-video-guide) and Luma (https://lumalabs.ai/news/write-ai-video-prompts). BytePlus's own Seedance 2.5 guide renders only in a browser; open it there if a rule below is in doubt.

## Story for a short explainer {#story}

TikTok's own guidance is older than a year but still the only primary source (Creative Codes, May 2023, https://ads.tiktok.com/business/library/Creative_Codes_May_2023.pdf; ad studies, not organic explainers):

- Land the point within the first 6 seconds; a suspense or question opener ("Kenapa ramai gagal kat bukit?") is the shape its studies favour.
- Fast scene changes early.
- Close on one clear call to action (the end card).
- Ranking counts finish rate as well as watch time (TikTok newsroom, 18/03/2024, https://newsroom.tiktok.com/introducing-the-new-creator-rewards-program), so cut anything the ending does not need.

Figures like "65% drop in 3 seconds" or a fixed ideal length have no primary source; read your own retention graph after each post instead.

## Order of a prompt {#order}

Vendors agree on one order, so a prompt survives a switch of model: **look, subject, action, setting, camera, sound, constraints.** Name the medium in the first words ("Pixar-like 3D animation", "cel-shaded animation", "claymation": Google's documented style terms); "animated" alone is too broad (Luma). Luma puts the key details in the first 20 to 30 words.

Words that pull a cartoon toward photoreal, from Google's own lists: "cinematic film look", "shot on 35mm", "8K", "ultra-realistic", "anamorphic", "bokeh", "lens flare". Keep a stylised block free of them. Magnific's guide adds that a hint of handmade imperfection ("subtle stop-motion-inspired imperfections") keeps a stylised look from reading as glossy CGI.

## The bible: one style paragraph, one character sheet {#bible}

Write one paragraph that fixes the world and paste it word for word into every prompt: the medium, palette, lighting ("warm night street, glowing shop signs, volumetric light"), each character's named features (face, hair, exact outfit colours, vehicle), and the place.

**Text alone does not hold a face.** A 13-clip benchmark gave Kling a 70-word description of a woman and got "a consistent, well-lit, believable woman. She just wasn't the same woman", while every clip made from her reference photos kept her (https://dev.to/ref_vid/we-checked-13-ai-video-clips-from-7-models-frame-by-frame-words-alone-gave-us-a-different-woman-11h4, 17/12/2026; one judge). invideo calls consistency re-rolls the biggest credit drain and locked a character in about 5 image generations, about US$9.78 (https://invideo.io/faq/what-percentage-of-ai-generated-video-clips-are-actually/, 27/07/2026). So for a recurring character, make one **character sheet** first: 3 to 4 angles plus a face close-up on a plain grey background, and one still of the main location. Feed them as references (Seedance `@Image1`, one job per image: "@Image1 controls only the pakcik's face and outfit"; Flow "ingredients", up to 3, so there the angles go on one combined turnaround image, plus the face close-up and the location still). Whether a Flow start frame and ingredients work together is untested: if they clash, re-anchor each clip from the sheet rather than chaining last frames. A text-only series is the fallback when references are refused or unavailable, and its 30 s test must show the character holding across clips.

Seedance 2.5 refuses photoreal people as references (`content_policy_violation`, same benchmark); drawn characters are accepted.

## The shot list {#shot-list}

Under the bible, a timed list in 1-second units (`0-3s: ...`), each range carrying one event and starting from the previous range's result. Keep to the events the story needs, since padding backfires: "give it one small movement and the extra time usually turns into waiting, repetition, or slow motion" (fal). Describe visible physical motion, not feelings ("jaw tightens, he looks away", not "he is nervous": Pika, Runway). Write cause before reaction as separate beats ("the cup tips only after contact": fal). End with the exact final frame: where the character, objects and camera are.

For Seedance, fal's production-note skeleton keeps a long prompt in order, using only the sections a shot needs: FORMAT (length, 9:16, single take or cuts), REFERENCE ROLES, STARTING STATE, TIMELINE, CAMERA, CONTINUITY, AUDIO, ENDING STATE, CONSTRAINTS.

**With a start frame, everything the subject looks at or touches is already in that picture.** A model asked to look at a side mirror the frame lacked invented one at the back of the window, which vanished before the end (22/12/2026, Omni Flash). Add the object to the still first and check where it sits. Say where the head and hands are in every range, not only the face, since a range silent on them lets the pose drift back.

## Camera {#camera}

- **One move per clip** (Kling, Luma, Pika); contradictory moves ("static with fast push-in and orbit") give mixed results.
- **Give the start and the end:** "start on a wide of the junction, slow dolly in to a close-up of the black box".
- **Add speed and stability:** "slow, stable", "locked camera, the camera remains still" (Runway marks "No camera movement" as the wrong way to say it).
- **Dolly moves the camera, zoom changes the lens** (Google).
- A push-in on a still subject holds better than on a fast one (Kling). Some advanced angles (Dutch, dolly zoom) are "not officially supported" (Google): test before relying on them.
- Shot sizes in the guides' words: extreme close-up, close-up, medium, full, wide or establishing, over-the-shoulder, point-of-view.

## Sound {#sound}

Sound in its own sentence (Google), ambience and effects only; narration is a separate track (ElevenLabs Multilingual v2 lists Malay, https://elevenlabs.io/docs/overview/capabilities/text-to-speech). Native speech in non-English languages is unproven and vendors report lips and audio drifting apart, so test before using it.

## Leave out of the prompt {#leave-out}

- **Text that must read correctly.** Subtitles, labels, signs and the logo go on in the edit, where they are exact (SKILL.md: "the edit adds everything that must be exact (words, labels, logo, voice)"); the model draws pictures, not copy.
- **Negatives: test per model.** Runway and Google say "no X" is unsupported or backfires and want unwanted things listed as nouns in a negative field ("subtitles, captions, background music, watermark"); Seedance, Kling and Pika accept a closing constraint line ("No cuts, no slow motion, no music, no text."). Write it the target model's way.
- **A crowded take.** Keep the cast to about five subjects and describe props without exact counts: models "are not sensitive to numbers" (Kling).

## Chaining clips {#chaining}

1. Keep each clip's last frame (Seedance `return_last_frame: true`; Flow: pause, Save frame).
2. Start the next clip from it (Seedance `first_frame`, or as `@Image1`; Flow start frame or Extend, which then blocks further edits on that clip).
3. Describe only what happens next, and say what already finished: "Do not replay ... that happened before this frame" (fal).

Drift builds along a chain; the character sheet is what stops it. Compare each clip with the sheet before chaining from it: a drifted last frame carries the drift into every later clip, so regenerate that clip from the sheet instead. Fewer, longer takes (Seedance's 30 s) leave fewer joins.

## Fixing a miss {#fixing}

Change one thing, the failing moment's start and end state, and keep the rest of the prompt as it was (fal). Omni can also fix a finished clip by a one-change edit prompt ("Change the butterfly to a bee", DeepMind) and keeps the rest.
