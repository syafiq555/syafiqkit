---
name: ai-animation
description: >
  Make a fully AI-generated animated short (story explainer, cartoon series) from text prompts with Google Flow or Seedance, and price it per video for a client. Use whenever someone wants "full animation" like a reference video, or asks which AI video tool or what one video costs. Screen films: motion-clip.
---

# AI animation

**Step 0, before any tool call: write one text line, `Goal: for [who watches], so they [feel or do]: [the film]`.** If a client has a say, search recorded calls first and write `Calls:` (📖 `../_shared/references/recorded-calls.md`).

A prompt-generated film is cheap per second and expensive in redos, so the work is choosing where the redos happen: in cheap drafts, not in finals. The model draws the pictures and the motion; the edit adds everything that must be exact (words, labels, logo, voice). Two things it cannot do: a precise path (a car through a test manoeuvre, a product turning to a set angle) is rendered plain first and then restyled, on Flow or MAGI-2 (📖 `../motion-clip/references/exact-motion-restyle.md`, its `#flow-restyle` for Flow), and real app screens go to `motion-clip`.

## 1. Study the reference

Measure a video the client likes before promising anything (📖 `references/study-the-reference.md`). Its cut count sets your shot length; one consistent world with sharp signage means reference stills or a reference-led model, not raw text-to-video. Say which before quoting.

## 2. Pick the tool by cost

Price per finished minute, not per second: budget about three generations per kept shot, the one published production yield (📖 `references/finishing.md#yield`), and replace it with your own log after the first video. Current routes, their limits and the dated price sources: 📖 `references/tools-and-prices.md`. Prices move monthly, so re-read the vendor page on the day you quote and write the date next to every figure.

The usual answer: a flat plan whose daily free credits cover a steady posting rhythm (Google Flow on the cheapest plan that unlocks its free upscale), with a per-second API (Seedance) for overflow, longer one-take scenes, or work you want to script rather than click (Flow's own model also has an API: 📖 `references/tools-and-prices.md#flow`).

## 3. Test cheap before quoting

Before the first paid video, make one 30 s scene and look at it at phone size. Flow's free upscale needs a paid plan, so subscribe to the cheapest one first (a month of it costs less than one wrong quote), and spread the test over two days (daily credits plus the plan's monthly ones). Judge what would force a redo in production: whether the character stays the same across clips, the upscaled draft is sharp enough and the camera does what the prompt said. First look in the client's earlier film folders for stills of a cast and place they already know: a finished still works as the start frame, costs no image step and keeps the series alike. With none, test with the character pictures from `references/prompt-recipe.md#bible`, since text alone drifts; a text-only run is worth it only to see whether you can skip them. Whatever fails decides the tool, not the price list. Malay or other non-English native speech is unproven here on every route (fal now lists Malay for Seedance 2.5, so one test line is worth its cost): keep narration as a separate voice track (📖 `../motion-clip/references/voice-captions-backgrounds.md#voice-over`) unless the test proves otherwise.

## 4. Plan, then write the prompts

**Open both files before the first line of script, even for a plan with nothing generated yet**, since the plan is where they save money: 📖 `../_shared/references/short-video.md` (`#opening` for the first line and where the answer goes; `#rules` before any call to action is voiced; `#topics` when the topic is open; `#after-posting` for the log of earlier posts, read first if there is one) and 📖 `references/plan-and-look.md#plan` (panels, asset list, which shots deserve a 3D rehearsal).

1. Write the script and voice, shaped for a short explainer (📖 `references/prompt-recipe.md#story`), with three openings tried against the four checks and the winner named.
2. Sketch the panels on the script's phrases, drop any that changes nothing, and mark each one simple or hard.
3. List every character, place and prop by name with the panels it appears in; each place and prop gets one approved picture, and each character its set (`references/prompt-recipe.md#bible`), before any video credit.
4. Write the prompts: 📖 `references/prompt-recipe.md` for prompt order, the bible and character pictures, the shot list, camera, chaining and exclusions; for a transformation, a loop, a hidden cut or a drawn character in real footage, 📖 `references/plan-and-look.md#shots`.

## 5. Generate cheap, finish once

Watch each clip before reporting it done: a contact sheet at about one frame a second (`ffmpeg -vf "fps=1,scale=240:-1,tile=5x2"`), read for anything that appears, vanishes, moves to an impossible place or misses the final frame. Size and duration say only that a file exists, and the client finds the broken mirror (22/12/2026). On Flow, 360p plus the free upscale is the route itself. On Seedance a draft is insurance that costs extra when the take was right first time, so draft only shots with something untested (📖 `references/finishing.md#draft`). Chain each clip from the previous clip's last frame, fix a miss the way `references/prompt-recipe.md#fixing` describes (a clip that is correct but looks flat, floaty or fake: 📖 `references/plan-and-look.md#ai-look`), and keep a log of every generation and its cost: it becomes the yield the next quote uses.

## 6. Touch up in the edit

Subtitles, labels, meters, the logo badge, the end card with the client's contact, the voice and the sound mix go on in the edit, where they are exact and reusable across videos. `motion-clip`'s engine and its `voice-captions-backgrounds.md` do this; its 9:16 safe zone applies (📖 `../motion-clip/references/explainer.md`, the safe-zone paragraph). Trimming, joining, grading and loudness: 📖 `references/finishing.md#edit`. Cutting the clips to the narration is `voice_cut.py` (📖 `../motion-clip/references/exact-motion-restyle.md#voice-cut`). Keep every clip, its prompt and its cost in one project folder with a generation log, and deliver by 📖 `../motion-clip/references/deliver.md`. For a public post, the handover names the AI label to switch on (a lifelike AI voice can need one even on a cartoon) and the figures to read after a few days: 📖 `../_shared/references/short-video.md#rules`, `#after-posting`.

## 7. Price it for the client

📖 `references/pricing.md`: tool cost per finished minute plus your hours, a list per length, and why per-video prices beat naming the tool. Send the list through `casual-message` or `gchat-format`, in the client's language.
