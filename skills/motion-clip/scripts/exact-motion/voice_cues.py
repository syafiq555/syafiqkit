"""Sound cues for a voice_cut.py film: a whoosh per cut, a chime per banner, an alert per red banner, the voice on top.

  python3 voice_cues.py OUT_DIR/timeline.json voice48.wav cues.json [--mood calm] [--bpm 96]
  python3 ../score.py cues.json score_raw.wav     (then loudnorm to -14 LUFS, as the main skill's step 4)

The voice must be 48 kHz 16-bit mono (ffmpeg -i voice.mp3 -ar 48000 -ac 1 -sample_fmt s16 voice48.wav),
named relative to cues.json, which score.py reads it from.
"""
from __future__ import annotations

import argparse
import json

ap = argparse.ArgumentParser()
ap.add_argument("timeline")
ap.add_argument("voice")
ap.add_argument("out")
ap.add_argument("--mood", default="calm")
ap.add_argument("--bpm", type=int, default=96)
a = ap.parse_args()

tl = json.load(open(a.timeline))
cues = {"duration": tl["duration"], "bpm": a.bpm, "mood": a.mood, "groove": [1.0, tl["voice_end"] - 1.0],
        "ending": tl["voice_end"] + 0.3, "voice": [{"file": a.voice, "at": 0.0}], "whooshes": [], "chimes": [], "alerts": []}
for i, c in enumerate(tl["cuts"]):
    if i:
        cues["whooshes"].append({"at": max(0.0, c["start"] - 0.18), "length": 0.32, "gain": 0.035, "pan": 0.25 if i % 2 else -0.25})
    if c.get("banner"):
        if c.get("red"):
            cues["alerts"].append({"at": c["banner_start"] + 0.05, "length": 0.45, "gain": 0.03})
        else:
            cues["chimes"].append({"at": c["banner_start"] + 0.05, "note": 84 if i % 2 else 88, "length": 1.0, "gain": 0.05})
json.dump(cues, open(a.out, "w"), indent=1)
print(len(cues["whooshes"]), "whooshes", len(cues["chimes"]), "chimes", len(cues["alerts"]), "alerts")
