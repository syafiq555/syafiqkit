# Cutting a real track to the film {#real-track}

**Check the licence first.** Pixabay Music's Content License allows commercial use with no credit and allows editing; its own summary page says so, and the YouTube Audio Library does not cover ads off YouTube.

On each track page, look for "Content ID registered": such a track can be flagged or muted on Facebook, Instagram and YouTube, which matters for paid ads and Google Play but not WhatsApp status.

Pixabay's pages answer scripts with a Cloudflare 403, but its file server does not (16/12/2026): open a music search in the user's Chrome and read `window.__BOOTSTRAP__.page.results`, whose items carry `name`, `duration`, `sources.src` (a `cdn.pixabay.com/audio/...mp3` that plain `curl` fetches), `hasYoutubeContentId` and `isAiGenerated`; filter on those two. The pick is the user's, made by ear from two or three candidates, each muxed under the film.

Once the user has downloaded the chosen track:

- **Tempo**: the track need not match `music.bpm`. Start the cut so the track's drop (an energy step in a per-50 ms RMS read) lands on `device.enter`, and keep the sound effects.
- **Mix**: cut the track, then let `score.py` lay the taps, whooshes, chimes and any voice over it, dipping the music under each voice line as it does the generated bed:

```
ffmpeg -ss <offset> -t <duration> -i track.mp3 -ar 48000 -ac 2 -af "afade=t=in:d=0.15,afade=t=out:st=<duration-1.5>:d=1.5" music.wav
python3 score.py cues.json score_raw.wav --track=music.wav
ffmpeg -i score_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -y score.wav
```

The track path is relative to where you run `score.py`. `check` measures this `score.wav` like a generated one. Record the track, its page, the label check and the cut offset in the README.

## Free recordings {#free-recordings}

Real recordings are the better start for a film people will judge by feel (a team, family or launch film): a generated bed there came back "music also change not nice" (01/01/2027). Both sources were used that day, and the pick stays the user's, by ear, from two or three soundtracks under the same picture.

- **Mixkit finished songs** (any computer). `curl` a mood page (`https://mixkit.co/free-stock-music/mood/uplifting/`). Its `<h2>` titles and its `assets.mixkit.co/music/<id>/<id>.mp3` links run in the same order; each link appears twice, so drop the repeats, then pair by position. Plain `curl` downloads the file. Licence text: `https://mixkit.co/license/modal/musicFree/` (read 01/01/2027). Allowed: editing, and any web or social use, adverts included; the site says no credit is needed. Not allowed: TV, radio, CDs, games, remixing into a music-only track, claiming it as yours, or registering it with a rights service.
- **Apple Loops** (a Mac with GarageBand and its loops installed: `ls "/Library/Audio/Apple Loops/Apple"`). Files starting with the same name ("Disco Delight Bass", "Disco Delight Piano") are one set, in one key and tempo. Each `.caf` holds its `key signature` and `beat count` in its `uuid` chunk. **Trim 2112 samples (at 44.1 kHz) off the front of every loop**: `-af "aresample=44100,atrim=start_sample=2112,asetpts=PTS-STARTPTS"`, then cut to beats x 60 / tempo, since ffmpeg keeps the encoder's padding, which makes every layer 48 ms late, leaves a gap at each join and reads as a tempo about 1% slow. GarageBand's licence allows loops royalty-free inside your own soundtrack, never on their own or as a music bed for others. Before layering parts, compare their strongest notes every two beats (an FFT folded to 12 notes), since two loops of one set can carry different chords.

Name the track, its page, the licence and the cut in the README, as for any track.

**When the film is still being timed, fit it to the music's bars:** set the film's beat to a round tempo within about 5% of the song's (`atempo` covers the rest), start sections every 8 beats, and read the song's level per bar to put its soft intro under a quiet moment, its fullest part after it and its own last note under the end card. Join on downbeats with a 12 ms fade. When the film is already timed, slide the drop onto the key moment as above.

**The key word lands on the drop, its lead-in in the silence before** ("We still" / "built it."). Starting the whole line on the drop puts the hit ahead of the word that carries it.

**A film with a quiet moment takes one fixed gain and a limiter** in place of the `loudnorm` line above, which evens the quiet out (one film measured a loudness range of 2.8 LU that way, 5.6 with a fixed gain): measure with `ebur128`, then `-af "volume=<target minus measured>dB,alimiter=limit=0.76:level=false"`.

You cannot hear a bad join, so measure: the first sound of each loop within about 15 ms of its start, and no dip at the joins.

## Generated bed details {#generated-bed}

The moods share instruments and rhythm, so to the user the bed is one option, not three.

`score.py` runs under plain `python3`: `python3 -I` drops the user site-packages where numpy lives.

The bed runs at the story's `music.bpm` (120 by default, so 0.5 s per beat). `music.mood` sets its character: `bright` (default, upbeat), `calm` (half-time kick, no clap) or `dark` (minor chords), matched to the feeling in the brief.
