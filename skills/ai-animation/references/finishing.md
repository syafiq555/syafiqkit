# Yield, draft and finishing {#finishing}

## Yield: plan for three tries a shot {#yield}

invideo's documented 3-minute episode kept 41 of 164 generated clips (25%), about 3 generations per usable shot, used about 5 s of each 15 s clip, and built 17 final shots from two or more takes of the same prompt (https://invideo.io/faq/what-percentage-of-ai-generated-video-clips-are-actually/, 27/07/2026). One product-video test kept 7 of 14 (https://aijourn.com/the-hidden-cost-of-ai-product-video-is-the-retry/, 12/10/2026). Our first film on Flow (59 s, 22 to 23/12/2026) kept 13 of 17 clips for 88 credits: every character shot animated from a finished still held first time, and all four rejects were restyles of our own render, fixed by its colours, its car model or the prompt wording. Budget three generations per kept shot until your own log says otherwise.

Ways to raise the keep rate, in order of what they save:
1. **Lock the character pictures and style before any video** (`prompt-recipe.md#bible`); consistency re-rolls cost the most.
2. **Check each prompt and its attached references before spending**: a stray wrong reference makes every re-roll wrong.
3. **Generate a little long, keep the best window**: trim the first and last beats where artefacts cluster.
4. **Stitch** the best seconds of two takes of the same prompt rather than re-rolling a third.

## Draft only where you are unsure {#draft}

A draft is insurance, not a discount. On Seedance 2.5 (Segmind prices, October 2026) a 480p draft is US$0.1065 a second and finishing it at 1080p costs the same as rendering 1080p directly, so drafting a shot that was right first time costs 18% more; it pays from 1.22 rejected takes, and saves 32% at two attempts (https://hackernoon.com/ai-video-draft-mode-doesnt-make-renders-cheaper-it-makes-mistakes-cheaper). Draft shots with an untested camera move, a new reference or timing you are guessing; render proven, simple shots straight at final. Judge a draft on motion, blocking and whether the character holds, and leave texture out of the judgement. On fal a Seedance draft can be finished for 14 days, on the same account (https://fal.ai/seedance-2.5, read 24/12/2026); elsewhere check the host's own limit. Kling 4.5 bills the same way at its own prices: drafting costs 27% more when the first take was right, breaks even at 1.37 takes and saves 23% at two.

Flow differs: 360p is a third of 720p's credits and its upscale is free up to 10 s, so there the low-resolution pass is the final route, not insurance.

## Finishing in the edit {#edit}

- **Trim every clip's first and last moments**: generated clips settle in over the first frames and can freeze or morph at the end (invideo; one FAQ puts reliable motion from about frame three on Seedance extends).
- **Normalise before joining**: scale and pad to 1080x1920, `setsar=1`, one frame rate, `setpts=PTS-STARTPTS`, then concat; give silent clips an empty audio track.
- **Grade after correcting**: match exposure and white balance per clip first, then one look over all of it (`lut3d=file.cube` in ffmpeg); a LUT does not match clips by itself.
- **Captions**: bold, high-contrast, word by word, inside TikTok's safe zone (`../../motion-clip/references/explainer.md`, its safe-zone paragraph).
- **Loudness**: about -14 LUFS integrated with a -1 dBTP ceiling; TikTok publishes no target, so this is the common streaming figure (Spotify's), not a TikTok rule. Sound effects from libraries only under CC0 or CC BY, never CC BY-NC (Freesound FAQ).
- **Upscaling outside Flow**: per-frame image upscalers (Real-ESRGAN) flicker on video; use the generator's own upscale, or a video upscaler, and check it on a phone.
