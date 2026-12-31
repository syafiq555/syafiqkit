# AI-generated animation {#ai-film}

The branch of SKILL.md for films made wholly from AI prompts; its step 0 (`Goal:`, `Calls:`) has already run. Section numbers below (§ 1 to § 7) are this file's own.

A prompt-generated film is cheap per second and expensive in redos, so the work is choosing where the redos happen: in cheap drafts, not in finals. The model draws the pictures and the motion; the edit adds everything that must be exact (words, labels, logo, voice). Two things it cannot do: a precise path (a car through a test manoeuvre, a product turning to a set angle) is rendered plain first and then restyled, on Flow or MAGI-2 (📖 `exact-motion-restyle.md`, its `#flow-restyle` for Flow), and real app screens go to the screen film in `../SKILL.md`.

## 1. Study the reference

A video the client likes is evidence of what you would be promising, so measure it first (📖 `study-the-reference.md`). Its cut count sets your shot length; one consistent world with sharp signage points to reference stills or a reference-led model over raw text-to-video. The price rests on that reading, so say which before quoting.

## 2. Pick the tool by cost

A kept shot takes about three generations (the one published production yield, 📖 `finishing.md#yield`), so the cost that compares tools is per finished minute rather than per second, taken from your own log once the first video gives one. Current routes, their limits and the dated price sources: 📖 `tools-and-prices.md`. Prices move monthly, so a quoted figure comes from the vendor page as read that day, with the date beside it.

The usual answer: a flat plan whose daily free credits cover a steady posting rhythm (Google Flow on the cheapest plan that unlocks its free upscale), with a per-second API (Seedance) for overflow, longer one-take scenes, or work you want to script rather than click (Flow's own model also has an API: 📖 `tools-and-prices.md#flow`).

## 3. Test cheap before quoting

Before the first paid video, make one 30 s scene and view it at phone size, since it shows what would force a redo in production: a character who changes across clips, an upscaled draft too soft, a camera that ignores the prompt. Whatever fails decides the tool, over the price list. Flow's free upscale needs a paid plan, so the test runs on the cheapest one (a month of it costs less than one wrong quote), spread over two days (daily credits plus the plan's monthly ones). The client's earlier film folders may hold stills of a cast and place they already know, so look there first: a finished still works as the start frame, costs no image step and keeps the series alike. With none, the character pictures from `prompt-recipe.md#bible` carry the test, since text alone drifts; a text-only run is worth it just to see whether you can skip them. Malay or other non-English native speech is unproven here on every route (fal now lists Malay for Seedance 2.5, so one test line is worth its cost).

## 4. Plan, then write the prompts

The plan is where these two files save money, so read both before the first line of script, even for a plan with nothing generated yet: 📖 `../../_shared/references/short-video.md` (`#opening` for the first line and where the answer goes; `#rules` for what a voiced call to action may ask; `#topics` when the topic is open; `#after-posting` for the log of earlier posts, read first if there is one) and 📖 `plan-and-look.md#plan` (panels, asset list, which shots deserve a 3D rehearsal).

The plan is done when it holds a script and voice shaped for a short explainer (📖 `prompt-recipe.md#story`), with three openings tried against the four checks and the winner named; panels sketched on the script's phrases, each marked simple or hard, with any that changes nothing dropped; and every character, place and prop by name with the panels it appears in, its pictures approved before any video credit (a character's set: `prompt-recipe.md#bible`). Narration stays a separate voice track (📖 `voice-captions-backgrounds.md#voice-over`) unless the section 3 test proves otherwise.

The prompts follow from that plan: 📖 `prompt-recipe.md` for prompt order, the bible and character pictures, the shot list, camera (and `#names`, a list to offer when the user has not said how a shot should look), chaining and exclusions; for a transformation, a loop, a hidden cut or a drawn character in real footage, 📖 `plan-and-look.md#shots`.

## 5. Generate cheap, finish once

A clip is reported done only after it has been watched, since size and duration say just that a file exists, and the client is who finds the broken mirror (22/12/2026). A contact sheet at about one frame a second (`ffmpeg -vf "fps=1,scale=240:-1,tile=5x2"`) is enough to watch it: look for anything that appears, vanishes, moves to an impossible place or misses the final frame. On Flow, 360p plus the free upscale is the route itself. On Seedance a draft is insurance that costs extra when the take was right first time, so drafts suit shots with something untested (📖 `finishing.md#draft`). Chaining each clip from the previous clip's last frame holds continuity; `prompt-recipe.md#fixing` covers a miss, and 📖 `plan-and-look.md#ai-look` a clip that is correct but looks flat, floaty or fake. A log of every generation and its cost becomes the yield the next quote uses.

## 6. Touch up in the edit

Subtitles, labels, meters, the logo badge, the end card with the client's contact, the voice and the sound mix go on in the edit, where they are exact and reusable across videos. The screen film's engine and `voice-captions-backgrounds.md` do this; its 9:16 safe zone applies (📖 `explainer.md`, the safe-zone paragraph). Trimming, joining, grading and loudness: 📖 `finishing.md#edit`. Cutting the clips to the narration is `voice_cut.py` (📖 `exact-motion-restyle.md#voice-cut`). One project folder holding every clip, its prompt and its cost lets a later change or quote start from them, so keep them together and deliver by 📖 `deliver.md`. The person posting a public film is the one who sets its AI label, so name in the handover which to switch on (a lifelike AI voice can need one even on a cartoon) and the figures to read after a few days: 📖 `../../_shared/references/short-video.md#rules`, `#after-posting`.

## 7. Price it for the client

📖 `pricing.md`: tool cost per finished minute plus your hours, a list per length, and why per-video prices beat naming the tool. Send the client the list in their language, drafted through `casual-message` or `gchat-format` so it reads as a message from you.
