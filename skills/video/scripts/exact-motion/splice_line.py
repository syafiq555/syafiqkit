"""Put one re-recorded line into a finished voice-over, keeping every other word's timing.

  python3 splice_line.py voice.mp3 words.json line.mp3 line-words.json S E NEW_DIR

The voice between S and E (seconds in voice.mp3, each inside a silence) is replaced by line.mp3. line-words.json is
the transcript of line.mp3 alone, in the same shape as words.json. NEW_DIR gets voice.mp3 and words.json: words
before S keep their times, words after E move by the change in length, and the new line's first word keeps the old
one's start when they are within 0.35 s, so the cut into the line stays. Transcribing the whole new voice instead
would move nearly every cut by a few frames, since no two transcriptions time words alike.
"""
import array
import json
import pathlib
import subprocess
import sys
import tempfile
import wave

if len(sys.argv) != 8:
    sys.exit(__doc__)
voice, words, line, line_words = map(pathlib.Path, sys.argv[1:5])
S, E, new = float(sys.argv[5]), float(sys.argv[6]), pathlib.Path(sys.argv[7])
if not 0 <= S < E:
    sys.exit(f"S ({S}) has to come before E ({E})")
for name, source in (("voice.mp3", voice), ("words.json", words)):
    if (new / name).resolve() == source.resolve():
        sys.exit(f"{new} holds the old voice or words: give a new folder")
old, fresh = json.loads(words.read_text()), json.loads(line_words.read_text())
for s in old + fresh:
    if s["text"].strip() and not s.get("words"):
        sys.exit(f"no word timings for {s['text'].strip()!r}: transcribe with word_timestamps on")
FORMAT = "aformat=sample_fmts=s16:sample_rates=48000:channel_layouts=mono"


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", *map(str, args)], check=True)


def moved(segment, keep, by):
    kept = [{**w, "start": w["start"] + by, "end": w["end"] + by} for w in segment.get("words", []) if keep((w["start"] + w["end"]) / 2)]
    if not kept:
        return []
    return [{**segment, "text": "".join(w["word"] for w in kept), "start": kept[0]["start"], "end": kept[-1]["end"], "words": kept}]


def loud(samples, rate, second):
    near = samples[max(0, int((second - 0.02) * rate)):int((second + 0.02) * rate)]
    return bool(near) and max(map(abs, near)) > 32768 * 10 ** (-35 / 20)


replaced = [w for s in old for w in s.get("words", []) if S <= (w["start"] + w["end"]) / 2 < E]
spoken = [p for s in fresh for p in moved(s, lambda t: True, S)]
if not spoken:
    sys.exit(f"{line_words} holds no words with timings")
with tempfile.TemporaryDirectory() as tmp:
    flat = pathlib.Path(tmp) / "line.wav"
    ffmpeg("-i", line, "-af", FORMAT, flat)
    with wave.open(str(flat)) as f:
        length = f.getnframes() / f.getframerate()
    ffmpeg("-i", voice, "-af", FORMAT, flat)
    with wave.open(str(flat)) as f:
        rate, samples = f.getframerate(), array.array("h", f.readframes(f.getnframes()))
    for name, second in (("S", S), ("E", E)):
        if 0 < second < len(samples) / rate and loud(samples, rate, second):
            sys.exit(f"{name} ({second}) is not in a silence, so a word would be cut: pick a second silencedetect lists")
    ffmpeg("-i", line, "-af", FORMAT, flat)
    new.mkdir(parents=True, exist_ok=True)
    ffmpeg("-i", voice, "-i", flat, "-filter_complex",
           f"[0:a]atrim=end={S},asetpts=PTS-STARTPTS,{FORMAT}[a];[1:a]{FORMAT}[b];"
           f"[0:a]atrim=start={E},asetpts=PTS-STARTPTS,{FORMAT}[c];[a][b][c]concat=n=3:v=0:a=1[v]",
           "-map", "[v]", "-b:a", "192k", new / "voice.mp3")
shift = S + length - E
first = spoken[0]["words"][0]
if replaced and abs(replaced[0]["start"] - first["start"]) < 0.35 and replaced[0]["start"] < first["end"]:
    first["start"] = spoken[0]["start"] = replaced[0]["start"]
result = [p for s in old for p in moved(s, lambda t: t < S, 0.0)] + spoken
result += [p for s in old for p in moved(s, lambda t: t >= E, shift)]
(new / "words.json").write_text(json.dumps(result, ensure_ascii=False))
gone = "".join(w["word"] for w in replaced).strip()
said = "".join(w["word"] for s in fresh for w in s.get("words", [])).strip()
print(f"replaced {gone!r}\n    with {said!r}\nlater words moved by {shift:+.2f} s; point the plan's \"words\" at {new / 'words.json'}")
