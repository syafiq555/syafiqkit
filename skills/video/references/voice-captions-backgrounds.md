# Voice, spoken-word captions and backgrounds

## The local tools {#local-tools}

The free local tools (`voice`, `captions`, `depth`) live in `~/.local/share/motion-clip/venv`, outside the clip (`MOTION_CLIP_HOME` moves it). `sh scripts/setup-local.sh` installs all three, or name parts. It needs Python 3.10 to 3.12 (the voice model does not install on 3.13 or later) and, for the voice, `espeak-ng`, and it prints the Python path the other scripts use (`PY` in the skill). Measured on an M4: about 1.5 GB installed, plus models fetched on first use (word timing about 1.6 GB, voice and depth under 0.5 GB together). At that size, check free disk first and install only the parts the brief needs. Word timing uses MLX Whisper on Apple Silicon, faster-whisper elsewhere.

## Voice-over in the story {#voice-over}

The story carries the lines as `voice: [{ at: 2.6, text: '...' }]`, and they are generated between `cues` and `score.py`. A word the voice misreads (a brand like `CRP45`, an acronym) gets a `say` beside `text` (`say: 'C R P 45'`): the voice speaks `say` and the subtitles show `text` as written.

```
node render.mjs cues 1080 1920 cues.json
node voice.mjs cues.json
$PY words.py cues.json          # only with subtitles: true
```

## Voice providers {#voice}

- **Kokoro** (default once installed): a free natural voice running on the machine, Apache-2.0 weights, nothing leaves the laptop. `VOICE` picks the voice (`af_heart` by default; the first letter is the accent, `a` American, `b` British, and `af_`/`am_` are female and male) and `VOICE_SPEED` its pace. At the default 1 it speaks about 4 words a second, too fast to read along with; `VOICE_SPEED=0.8` brought the Autorentic lines to about 3 (measured 2026-10-21), so start there when `subtitles` is on. It can stress a brand name oddly, so the user listens to it before release.
- **A script in a language Kokoro has no voice for** (Malay among them) goes to another route, since an English voice sounds fake to native ears, and its English recognition mis-times the subtitles. Measured 27/11/2026 for Malay: Microsoft's ms-MY neural voices via the free `edge-tts` tool and Mesolitica's open Malaysian TTS (runs on Apple Silicon once its codec's hard-coded `.cuda()` calls point at `mps`) both failed the native listener. `edge-tts` output and Mesolitica's model carry no confirmed commercial licence, and ElevenLabs' free plan refuses its library voices, Malay ones included, through the API, so those need a paid plan. Settle the route with the user before spending turns on free voices. The realistic routes: a human recording, a paid native voice, or English voice-over with the native-language text on screen (where the audience code-mixes).
- **`say`** (macOS, when Kokoro is not installed): proves the wiring and the music dip; timing and release need the real voice. A real voice speaks at another pace, so after switching, run `voice.mjs` again and re-time.
- **Paid**: only with `VOICE_PROVIDER=elevenlabs` or `openai` and `ELEVENLABS_API_KEY` or `OPENAI_API_KEY`. A key alone never triggers a paid run, because many people have one set for other work. Before the first paid run, tell the user the script text goes to that service and ask whether the copy is cleared to share; an unreleased launch may not be. `VOICE`, `VOICE_MODEL` and `VOICE_STYLE` (OpenAI's speaking instructions) override. `voice.mjs`'s paid paths follow each provider's documented API and have not been run through it with a real key: on the first real run, make one line (`VOICE_LINES=1 node voice.mjs cues.json`) and have the user listen before generating the rest. ElevenLabs' API itself was run for Malay (13/12/2026, direct calls): a Starter plan (US$6 a month, first month US$1, business use) reaches its library voices, `eleven_multilingual_v2` with `language_code: "ms"` read the script cleanly, a key restricted to text-to-speech plus voices read with a credit cap is enough, and sending the whole script in one request keeps the pace even across lines.
- With none of these and no paid voice agreed, deliver without voice, say so, and offer the setup or a service.

## Voice timing {#voice-timing}

`voice.mjs` prints each line's start and end. It warns when a line runs into the next one, outlasts the caption it starts under, or runs past the end of the film. The fix is to move the line or shorten its words; the voice sets the pace and the picture follows. `score.py` lowers the music under each line and puts the voice on top. `check` fails while a voice line has no file, and `score.py` stops on one.

Lines are cached in `assets/voice/` and remade only when the text, provider, `VOICE`, `VOICE_MODEL`, `VOICE_STYLE` or (Kokoro) `VOICE_SPEED` changes, so a re-run with the same settings doesn't pay twice; one without the same `VOICE_PROVIDER` replaces paid audio with the default voice, and one without `VOICE_SPEED` re-records every line at speed 1. A later retime means rewriting the cues and re-rendering what they touched, since the music hits come from the same cues.

## Spoken-word captions {#subtitles}

When the brief asks for them, set `subtitles: true` in the story (or `{ words, size, y, color, highlight, background }`) and, after `voice.mjs`, run `$PY words.py cues.json`. It listens to each voice file, lines the heard words up with the script, and writes `assets/voice/words.json`: the words keep the script's own spelling and take the voice's timing. A line with a `say` is lined up on what was said, then shown as its `text`; a word spoken as several (`CRP45` said as "C R P 45") takes their whole span. The film shows three words at a time in a pill near the bottom (under the text column in square and widescreen), each lighting up as it is said. The pill is dark (`ink`) with light words (`surface`, lighting up in `accentSoft`) and sized to its words, so it reads as a caption over any picture or page. A pill in the page's own colour vanished on a light page and read as a missing caption box (27/11/2026, Autorentic week 2 films); keep `background` in contrast with what sits behind it.

In square and widescreen the pill is capped at about 44% of the frame width and shrinks its words to fit, so raising `size` alone leaves them small; give it `width` (a fraction of the frame, 0.75 in 16:9) as well (01/12/2026: words stayed 27 to 29 px tall at `size` 0.68 until `width` was set).

With the `browser` frame the pill stays centred under the narrower left caption column, so a `width` past about 0.45 runs off the frame's left edge on a long line; `{ words: 4, width: 0.44 }` fitted (03/12/2026, 0.7 and 0.85 both clipped). A still of the longest line shows whether it fits.

It prints how many words it heard per line; unheard words are placed between their neighbours, so that line is the one to watch in the draft. The timing belongs to one recording, so a changed voice file needs `words.py` again. Until `words.json` exists the film renders without them and logs a warning, so `cues`, `board` and the voice can come first. `check` fails while it is missing, older than any voice file, or written for different voice text, so stale captions cannot ship.

Subtitles are opt-in, off unless the brief asks (a store clip, a room presentation, an accessibility need). On TikTok, Reels and Shorts the headline `captions` and the pictures carry a muted viewer, the platform offers its own auto-captions at upload, and a word pill on top reads as clutter (Syafiq, 08/12/2026: "no subtitle, not nice"). Then each caption matches its line. With subtitles on, headline `captions` work when short and different from the spoken words.

**Type pairing to try for emphasis** (seen in two creators' explainer films, frames only, untested here): a light serif lead-in with only the word that matters in a heavy sans; where the spoken words are on screen, the current word in one set colour and the lines already spoken dimmed. A still shows whether the story's fonts can carry the two families, so look before promising it.

## Generated backgrounds {#images}

`node image.mjs assets/screens/bg_city.png "<prompt>" 1080 1920` uses Cloudflare Workers AI's free daily allowance of 10,000 Neurons, resetting 00:00 UTC. The default model, FLUX.2 Klein 4B (Apache-2.0 weights), costs 104.20 Neurons per megapixel (1024x1024), so a 1088x1920 still (1.99 MP) is about 208 Neurons and the allowance covers about 48 vertical stills a day (our arithmetic on developers.cloudflare.com/workers-ai/platform/pricing, page updated 23/12/2026, read 26/12/2026; not a measured count); `IMAGE_MODEL=flux-1-schnell` takes no size and gives about 100 square ones. Sizes snap to multiples of 16 between 256 and 1920, and the film crops to fill. It needs `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` (a token from the "Workers AI" template under My Profile, API Tokens). The prompt goes to Cloudflare, so ask before sending unreleased product names. A re-run with the same prompt, size and `IMAGE_SEED` reuses the file, so another take needs another seed. Say in the README which pictures are generated. With the keys unset or the allowance spent, fall back to stock and say so.

FLUX (flux-2-klein-4b) refused four prompts about two cars close behind or touching ("Your output has been flagged", 3030) and, when one passed, drew the two cars merged or as one car: a shot with two vehicles in an exact relation (one rolling back into another) is built in Blender and restyled instead (19/12/2026).

## Backdrops in the story {#backdrops}

`backdrops: [{ name, from, to, depth, dim, dimColor, zoom, drift, strength, fade }]` fill the whole frame behind everything else, with a slow push-in (`zoom`, default `[1.04, 1.14]`). A backdrop starting at 0 or ending at the film's end does not fade at that edge.

With `depth: true` the picture moves in depth, near things sliding against far ones, from a map made once by `$PY depth.py assets/screens/bg_city.png` (written beside it as `bg_city.depth.png`). It uses Depth Anything V2 Small, the only commercially licensed size: Base, Large and Giant are CC-BY-NC-4.0. A depth map pulls thin edges apart when pushed hard, so keep the default `strength` (0.05) and raise it only when a still shows it holds. The depth effect needs WebGL; where the browser has none, the backdrop draws flat and the render logs it.

`dim` (default 0.3) lays the page colour, or `dimColor`, over the picture so text stays readable. Text over a dark backdrop needs a light `color` on its hook lines.
