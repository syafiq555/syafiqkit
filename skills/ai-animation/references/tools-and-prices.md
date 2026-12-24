# Tools and prices {#tools}

Vendors retire models and change credit costs monthly (Google retired Veo 3.1 Fast and Quality in Flow on 05/12/2026), and the figures below are dated, so re-read the source on the day you quote.

## Choosing {#choosing}

| Situation | Route |
|---|---|
| Steady 1 to 3 videos a week, low budget | Flow on the cheapest plan with free upscale |
| Above the plan's monthly capacity | Upgrade the Flow plan first (Pro carries about 13 finished minutes at 360p); Seedance per second only where the client pays its higher cost |
| You want to script generation end to end, clips up to 15 s | Omni Flash through the Gemini API or fal.ai |
| A 30 s one-take scene | Seedance (API) |
| Character drifts across 10 s clips in the 30 s test | Seedance with 30 s takes, or add reference stills |
| A path that must be exact | Neither: `exact-motion-restyle` (Seedance 2.5 also takes a 3D blockout, untested here: `plan-and-look.md#rehearsal`) |

## Google Flow {#flow}

Read 21/12/2026 from https://support.google.com/flow/answer/16526234 (Google's credits page).

### Plans and credits {#flow-plans}

- **Credits**: everyone gets 50 a day; Google AI Plus adds 200 a month, Pro 1,000, Ultra 10,000 to 25,000. Neither rolls over: daily credits expire at day's end, monthly ones at cycle's end.
- **Omni Flash 1.2**: 1 credit a second at 360p, 3 at 720p, for clips up to 10 s. Seconds 11 to 15 (subscribers only) cost double: 2 and 6.
- **Upscale to 720p or 1080p: 0 credits for clips of 1 to 10 s** (subscribers only, any paid plan), then 1 credit a second past 10 s.
- **Veo 3.1 Lite**: 10 credits for a 4, 6 or 8 s clip at 720p (5 on Ultra).
- Plan prices, Malaysia App Store (https://costgoat.com/pricing/google-flow, updated 01/12/2026): Plus RM23.99, Pro RM97.90 a month. Elsewhere, check your own country's row there.
- **Images**: Nano Banana Pro was due to retire in Flow on 22/12/2026 (https://support.google.com/flow/answer/16352836), so make character pictures on Nano Banana 3 or 2.1, and put a new one beside the old before mixing them in a series.

### Cheapest route {#flow-cheapest}

Clips at 360p and 10 s or less upscale free, so build the film from those. The 720p upscale of a 360p clip is clearly sharper and good enough for a phone, and the balance did not move after downloading it (22/12/2026). Character pictures cost no video credits.

A finished minute is six 10 s clips; at three generations per kept clip (`finishing.md#yield`) that is about 180 credits, so Plus carries about 9 finished minutes a month when you generate on most days, since the free 50 a day keeps arriving on the paid plan (seen on Plus, 24/12/2026). Its 200 monthly credits alone cover about one, so a film made in one or two sittings is quoted from those.

Where the 360p upscale is too soft, generating at 720p costs about 540 credits a finished minute: Plus then carries about 3 finished minutes and Pro (RM97.90, about 2,500 credits with the daily ones) about 4.5. A price list that quotes more than Plus carries needs a fresh check against these figures first.

### Through an API {#flow-api}

**The same model through an API**: the Flow website has none, but its model does. Omni Flash 1.2 on the Gemini API costs US$0.023 a second at 360p, US$0.07 at 720p and US$0.104 at 1080p (upsampled), paid tier only, and its price table lists no free upscale (https://ai.google.dev/gemini-api/docs/pricing, read 21/12/2026). At three generations per kept clip a finished minute is about US$4 at 360p or US$13 at 720p. It suits a user who does not want to paste and click each clip; untested here.

**The same model on fal.ai** (read 23/12/2026, https://fal.ai/models/google/gemini-omni-flash/v1.2/edit): edit and image-to-video US$0.0273 a second at 360p, US$0.0819 at 720p; `.../v1.2/upscale` 360p to 720p US$0.041 a second. Clips up to 15 s, pay as you go, no Google key. Drafting at 360p and upscaling only kept clips puts a one-minute film at about US$7.40 at three generations per kept clip (US$4.90 of drafts, US$2.50 of upscale). Untested here.

**API credit**: on Google's own API, a Google AI Plus plan includes no credit and Pro includes US$10 a month (https://aistudio.google.com/docs/google-ai-plans.md).

### Website {#flow-website}

**Working faster on the website**: 15 clips sent, awaited and downloaded one at a time took 68 minutes (23/12/2026); five sent back to back took under a minute each. So clips that do not depend on each other, such as restyles of plain renders, go as one batch, with their guides uploaded together, the shared look written once into the Agent's instructions (https://support.google.com/flow/answer/17093911), and all of them sent before you check any. A clip chained from the last frame before it still waits for that one. Google's page also says to "select multiple videos to edit at once" (https://support.google.com/flow/answer/16935718): untested here, so prove it on two clips.

Spent credits do not come back, so "Confirm before generating" stays on Always (unenforced) and upscales go only on the clips you keep. The agent panel shows each video's credit cost before generating.

**Limits of the website**: every clip is made by hand in the browser, or by an agent in the user's Chrome. Upload creates its file input only on click and opens the system picker. To get a file in, override `HTMLInputElement.prototype.click` before clicking Upload so that a `type=file` input is appended to the page instead, give that input to `file_upload`, and reload afterwards to undo the override. A rights notice then asks the account owner to agree; that yes is theirs to give, so the notice waits for them (22/12/2026, unenforced). Non-subscribers may be blocked from video around 2 to 5 PM UTC. Unofficial Flow tools drive your signed-in Google account: gflow-cli's own page says "real account risk".

## Seedance 2.5 (ByteDance) {#seedance}

- **What it adds**: one take up to 30 s with a timed shot list inside the prompt, up to 30 reference images, 10 videos and 10 audio clips, extension from a clip's last 30 s up to 120 s, native audio (Malay among its listed languages), a 480p draft mode, first and last frame control, and a 3D blockout as a reference whose paths and camera it keeps (https://fal.ai/seedance-2.5, read 21/12/2026; vendor claims, untested here).
- **fal**: the US endpoints (`bytedance/seedance-2.5/us/...`) need no access request and take companies in any country (https://fal.ai/seedance-2.5, read 24/12/2026). The other endpoints' terms, read 21/12/2026, said business customers only with an `end_user_id` (https://fal.ai/models/bytedance/seedance-2.5/pricing), so read the terms before client work. Listed per second: 480p US$0.2205, 720p US$0.473, 1080p US$1.164; Flash 480p US$0.1345, 720p US$0.3024.
- **Segmind**: no waitlist, US$0.1065 a second at 480p and US$0.2389 at 720p; a tester's five clips billed within 0.7% of that, and each response carries an `x-cost` header with the exact charge (https://blog.segmind.com/seedance-2-5-api-pricing-5-clips-tested-real-costs/, read 21/12/2026). Failed validation costs nothing.
- **Seedance 2.0 on fal** (no waitlist): 720p US$0.30, 1080p US$0.68 a second, 4 to 15 s clips (https://fal.ai/models/bytedance/seedance-2.0/image-to-video, read 21/12/2026).
- A Seedance 2.6 appears in BytePlus's docs menu and invideo's model list (21/12/2026); not priced here yet.

**A finished minute** on Segmind straight at 720p, three generations per kept shot: about US$43 (180 s x US$0.2389). Drafting at 480p first lowers it only for shots that would otherwise be rejected (`finishing.md#draft`).

## Others, for comparison {#others}

- **Wan 3.0** (Alibaba): US$0.05 a second at 480p, US$0.10 at 720p, US$0.20 at 1080p, one take up to 30 s, with picture, sound and video references (https://www.alibabacloud.com/blog/wan3-0-30-second-ai-video-generation-from-any-input_603452, read 24/12/2026). A finished minute at three generations per kept shot is about US$18 at 720p, against about US$43 for Seedance 2.5 on Segmind. Untested here, and no clause on commercial use of the output was found, so read the terms before client work.
- **Kling 4.5 Preview**: US$0.066 a second at 480p, US$0.246 at 1080p, and finishing a draft at 1080p costs the full 1080p rate on top (https://kling.ai/document-api/pricing/base/video.md, read 24/12/2026). One take up to 45 s (https://technode.com/2026/12/15/kling-launches-4-5-preview-with-45-second-videos-and-lower-cost-draft-mode/). Untested here.
- **Higgsfield** resells many of these models by monthly credits that expire (https://higgsfield.ai/pricing.md, read 24/12/2026: US$19 for 270, US$59 for 1,200). Most posts praising it are paid, and its page lists no credit cost per model, so compare per finished second before choosing it.
- **Kling 3.0**: US$0.40 to 0.53 a 5 s clip on its plans (Standard US$8.80 a month, 660 credits) (https://www.scopeful.org/tools/kling, model prices 14/12/2026).
- **MAGI-2** (Sand AI): US$0.08 a second at 1080p, US$0.05 by batch, minimum about 5.2 s a clip; the restyle tool in `../../motion-clip/references/exact-motion-restyle.md`.
- **Dreamina** (ByteDance's own app, Seedance inside): plans from US$15 a month, credits per clip unpublished as of 26/11/2026 (https://www.scopeful.org/tools/dreamina).

## Voice {#voice}

Narration is a separate track, not the video model's speech, unless the test in SKILL.md § 3 proved that speech good enough. ElevenLabs Starter (US$6 a month, first month US$1, commercial use; https://elevenlabs.io/pricing) with `eleven_multilingual_v2` read a Malay script cleanly through the API on 13/12/2026; free Malay voices failed a native listener and carry no confirmed commercial licence. The routes and settings: `../../motion-clip/references/voice-captions-backgrounds.md#voice`. A rejected voice should cost one line, so have whoever owns the client relationship hear the first before you generate the rest.
