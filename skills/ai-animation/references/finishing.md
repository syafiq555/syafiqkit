# Yield, draft and finishing {#finishing}

## Yield: plan for three tries a shot {#yield}

invideo's documented 3-minute episode kept 41 of 164 generated clips (25%), about 3 generations per usable shot, used about 5 s of each 15 s clip, and built 17 final shots from two or more takes of the same prompt (https://invideo.io/faq/what-percentage-of-ai-generated-video-clips-are-actually/, 27/07/2026). One product-video test kept 7 of 14 (https://aijourn.com/the-hidden-cost-of-ai-product-video-is-the-retry/, 12/10/2026). Our first film on Flow (59 s, 22 to 23/12/2026) kept 13 of 17 clips for 88 credits: every character shot animated from a finished still held first time, and all four rejects were restyles of our own render, fixed by its colours, its car model or the prompt wording. So budget three generations per kept shot until your own log says otherwise.

Biggest saving first: consistency re-rolls cost the most, so **lock the character pictures and style before any video** (`prompt-recipe.md#bible`). A stray wrong reference makes every re-roll wrong, so **check each prompt and its attached references before spending**. Then **generate a little long**, since artefacts cluster in the first and last beats and the spare can be trimmed, and **stitch** the best seconds of two takes of one prompt instead of paying for a third.

## Draft only where you are unsure {#draft}

On Seedance 2.5 (Segmind prices, October 2026) a 480p draft is US$0.1065 a second and finishing it at 1080p costs the same as rendering 1080p directly, so drafting a shot that was right first time costs 18% more; it pays from 1.22 rejected takes, and saves 32% at two attempts (https://hackernoon.com/ai-video-draft-mode-doesnt-make-renders-cheaper-it-makes-mistakes-cheaper). So a draft pays on what is untested (a new camera move or reference, guessed timing), while proven, simple shots can go straight to final. A draft answers for motion, blocking and whether the character holds; texture is not something it can tell you. On fal a Seedance draft can be finished for 14 days, on the same account (https://fal.ai/seedance-2.5, read 24/12/2026); other hosts set their own limit, so check it before counting on a later finish. Kling 4.5 bills the same way at its own prices: drafting costs 27% more when the first take was right, breaks even at 1.37 takes and saves 23% at two.

Flow differs: 360p is a third of 720p's credits and its upscale is free up to 10 s, so there the low-resolution pass is the final route, not insurance.

## Finishing in the edit {#edit}

- **Clip ends**: generated clips settle in over the first frames and can freeze or morph at the end, so trim both ends of every clip to cut those off (invideo; one FAQ puts reliable motion from about frame three on Seedance extends).
- **Joining**: concat needs matching streams, so first bring every clip to 1080x1920 (scale and pad), `setsar=1`, one frame rate and `setpts=PTS-STARTPTS`, giving silent ones an empty audio track.
- **Grade**: a LUT does not match clips by itself, so match exposure and white balance clip by clip before one look goes over all of it (`lut3d=file.cube` in ffmpeg).
- **Captions**: bold, high-contrast, word by word, inside TikTok's safe zone (`../../motion-clip/references/explainer.md`, its safe-zone paragraph).
- **Loudness**: about -14 LUFS integrated with a -1 dBTP ceiling; TikTok publishes no target, so this is the common streaming figure (Spotify's), not a TikTok rule.
- **Sound effects**: CC BY-NC bars commercial use, so take library sounds only under CC0 or CC BY, the licences a paid film can carry (Freesound FAQ).
- **Upscaling outside Flow**: per-frame image upscalers (Real-ESRGAN) flicker on video, so the generator's own upscale or a video upscaler serves better; check the result on a phone, where it will be watched.
