# Study the reference video {#study}

A client's "like this" video tells you the shot length, the look and roughly how it was made. Measure it; the numbers go straight into the prompt and the quote.

## Get it {#get}

A TikTok link goes to `yt-dlp`, not a page reader (TikTok pages come back too thin):

```bash
mkdir -p /tmp/ref && cd /tmp/ref
yt-dlp -o "ref.%(ext)s" --write-info-json "<link>"
```

`ref.info.json` holds the uploader, caption, duration, views, likes, shares and upload date. A photo slideshow needs `gallery-dl` instead (yt-dlp gets only its audio).

## Look at it {#look}

```bash
ffmpeg -v error -y -i ref.mp4 -vf "fps=1/3,scale=240:-1,tile=8x5" -frames:v 1 sheet.jpg   # one frame every 3 s
ffmpeg -hide_banner -i ref.mp4 -vf "select='gt(scene,0.25)',showinfo" -f null - 2>&1 | grep -o 'pts_time:[0-9.]*' | wc -l   # cuts
ffmpeg -v error -y -ss 40 -i ref.mp4 -frames:v 1 f40.jpg   # full-size frames to judge detail
```

Duration divided by (cuts + 1) is the shot length to copy. Measured on a Malay 3D explainer page (120 s, 33 cuts): about 3.6 s a shot. The frames rarely carry the argument, so transcribe the voice before judging the idea.

## How was it made {#how-made}

Read the full-size frames for these signs:

| You see | It was likely made with |
|---|---|
| Crisp, correct shop signs and plates; the same town and character in every shot | Reference stills (an image model first), then image-to-video, or a model given many reference images |
| Faces and clothes shifting between shots, mushy text | Plain text-to-video per shot |
| Exact paths, labels that track objects, perfect geometry | A 3D engine render, possibly AI-restyled |
| Labels, meters, subtitles sitting flat on top | Added in the edit, not generated |

The useful answer is which you think it is and why, labelled as a reading, not a fact: pages rarely name their tools, and a platform's AI label does not say which model.
