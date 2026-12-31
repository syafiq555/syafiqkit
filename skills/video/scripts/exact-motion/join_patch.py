"""Join shots re-rendered with voice_cut.py's SHOTS= into the finished film they belong to.

  python3 join_patch.py film.mp4 film-timeline.json PATCH_DIR score.wav film-patched.mp4

film-timeline.json is the timeline.json the film was rendered with; PATCH_DIR holds the new frames and the new
timeline.json; score.wav is the whole film's sound on the new timing. Shots with frames in PATCH_DIR come from
there, every other shot from the film, so one patch can change shots anywhere, the first and last included, and a
longer line moves what follows it. A film rendered before 1.630.0 has rounded times in its timeline, so where the
frame beside a join could belong to a replaced shot, its neighbour is held in its place. A kept shot whose length
is one frame off after rounding loses or holds its last frame, so every join lands where the new timeline puts it.
The two timelines need the same number of shots. PATCH_DIR/joins/ gets the three frames either side of each join, to
look at. For a later patch, the joined film's timeline is PATCH_DIR/timeline.json.
"""
import json
import math
import pathlib
import shutil
import subprocess
import sys

if len(sys.argv) != 6:
    sys.exit(__doc__)
film, old_path, patch, sound, out = map(pathlib.Path, sys.argv[1:])
if out.resolve() == film.resolve():
    sys.exit("the joined film needs its own name: the old film is read while it is written")
for f in (film, old_path, patch / "timeline.json", sound):
    if not f.exists():
        sys.exit(f"not found: {f}")
old, new = json.loads(old_path.read_text()), json.loads((patch / "timeline.json").read_text())
fps = new["fps"]
if old.get("fps", fps) != fps:
    sys.exit(f"the film is {old['fps']} fps and the patch {fps}")


def bounds(tl):
    first = [c["first_frame"] if "first_frame" in c else math.ceil(c["start"] * fps) for c in tl["cuts"]]
    return first + [int(tl["duration"] * fps)]


def doubtful(i, side):
    if i == len(old["cuts"]) or "first_frame" in old["cuts"][i]:
        return 0
    return abs(math.ceil((old["cuts"][i]["start"] + side * 0.005) * fps) - was[i])


was, now = bounds(old), bounds(new)
if len(was) != len(now):
    sys.exit(f"the film has {len(was) - 1} shots and the patch's plan {len(now) - 1}: render the whole film instead")


def frame_count(f):
    done = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries",
                           "stream=nb_read_packets", "-of", "csv=p=0", str(f)], capture_output=True, text=True, check=True)
    return int(done.stdout.strip().strip(","))


if abs(frame_count(film) - was[-1]) > 3:
    sys.exit(f"{film} has {frame_count(film)} frames but {old_path} says {was[-1]}: that timeline is not this film's")
length = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(sound)],
                        capture_output=True, text=True, check=True)
if float(length.stdout) < new["duration"] - 0.1:
    sys.exit(f"{sound} is {float(length.stdout):.2f} s and the new film {new['duration']:.2f} s: make the sound from {patch / 'timeline.json'}")


def pattern(folder, name):
    return str(folder).replace("%", "%%") + "/" + name


have = {int(f.stem[2:]) for f in patch.glob("f_*.jpg")}
runs = []
for i in range(len(now) - 1):
    frames = range(now[i], now[i + 1])
    fresh = have.issuperset(frames)
    if not fresh and have.intersection(frames):
        sys.exit(f"{patch} holds only part of shot {i}: render it again")
    if not fresh and abs((was[i + 1] - was[i]) - len(frames)) > 1:
        sys.exit(f"shot {i} changed length ({was[i + 1] - was[i]} to {len(frames)} frames) and is not in {patch}: add it to SHOTS")
    a, b = (now[i], now[i + 1]) if fresh else (was[i], was[i + 1])
    if not frames:
        continue
    last = runs[-1] if runs else None
    held = doubtful(i, 1) if last and last[0] and not fresh else 0
    if not fresh and min(b - doubtful(i + 1, -1), a + len(frames)) <= a + held:
        sys.exit(f"shot {i} is too short in the old film to take from there: add it to SHOTS")
    if last and last[0] == fresh and last[2] == a and last[2] - last[1] == last[4]:
        last[2], last[4], last[5] = b, last[4] + len(frames), i
        continue
    runs.append([fresh, a, b, held, len(frames), i])
if not any(r[0] for r in runs):
    sys.exit(f"no re-rendered shots in {patch}")

inputs, parts = ["-i", str(film), "-i", str(sound)], []
for k, (fresh, a, b, held, need, last) in enumerate(runs):
    if fresh:
        src = f"[{inputs.count('-i')}:v]trim=end_frame={b - a}"
        inputs += ["-framerate", str(fps), "-start_number", str(a), "-i", pattern(patch, "f_%05d.jpg")]
    else:
        end = min(b - doubtful(last + 1, -1), a + need)
        src = f"[0:v]trim=start_frame={a + held}:end_frame={end}"
        if held or end - a < need:
            src += f",setpts=PTS-STARTPTS,tpad=start={held}:start_mode=clone:stop={need - (end - a)}:stop_mode=clone"
    parts.append(f"{src},setpts=PTS-STARTPTS,format=yuv420p,setsar=1[v{k}]")
graph = ";".join(parts) + ";" + "".join(f"[v{k}]" for k in range(len(runs))) + f"concat=n={len(runs)}:v=1[v]"
subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", *inputs, "-filter_complex", graph, "-map", "[v]", "-map", "1:a", "-af", "apad",
                "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-ac", "2",
                "-shortest", "-movflags", "+faststart", str(out)], check=True)

total = now[-1]
if frame_count(out) != total:
    sys.exit(f"{out} came out at {frame_count(out)} frames, not {total}: do not use it")

joins, at = [], 0
for this, after in zip(runs, runs[1:]):
    at += this[4]
    if this[0] or after[0]:
        joins.append(at)
looks = patch / "joins"
shutil.rmtree(looks, ignore_errors=True)
if joins:
    looks.mkdir()
    pick = "+".join(rf"between(n\,{j - 3}\,{j + 2})" for j in joins)
    subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-i", str(out), "-vf", f"select={pick}", "-fps_mode", "passthrough",
                    pattern(looks, "join_%02d.png")], check=True)
print(f"{out}: {sum(r[4] for r in runs if r[0])} new frames, joins at {joins}; look at {looks}")
