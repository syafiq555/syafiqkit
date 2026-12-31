"""Draw a sight-line cone (an eye point to a mark) over voice_cut.py's frames, from project_points.py output.

  python3 draw_sight.py sight.json OUT_DIR

OUT_DIR is voice_cut.py's output (f_*.jpg plus timeline.json). sight.json lists one entry per shot:

  {"color": [255, 196, 0], "shots": [
    {"at": "dua masuk", "proj": "proj/in.json", "from": 1.8, "to": 6.86, "on": 3.3, "off": null}
  ]}

`at` is the shot's spoken phrase as in the plan; `from`/`to` copy the plan's clip window (seconds into the clip;
omit both when the shot plays the whole clip); `on`/`off` are seconds into the shot when the cone shows (null =
shot start or end). Each projection frame is [apex, mark_end_a, mark_end_b] (three points: the cone runs from the
apex to the line between a and b). Run it after voice_cut.py and before the mux; it edits frames in place.
"""
import json
import pathlib
import sys

from PIL import Image, ImageDraw

spec_path, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
spec = json.loads(spec_path.read_text())
color = tuple(spec.get("color", [255, 196, 0]))
timeline = json.loads((out / "timeline.json").read_text())
cuts = {c["at"]: c for c in timeline["cuts"]}
frames = {int(f.stem[2:]): f for f in out.glob("f_*.jpg")}
fps = timeline.get("fps", 30)


def ease(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3 - 2 * u)


for shot in spec["shots"]:
    cut = cuts.get(shot["at"])
    if not cut:
        sys.exit(f"no cut with at={shot['at']!r} in timeline.json")
    proj = json.loads((spec_path.parent / shot["proj"]).read_text())
    rows, pfps = proj["frames"], proj.get("fps", 30)
    a, b = shot.get("from", 0.0), shot.get("to", (len(rows) - 1) / pfps)
    start, end = cut["start"], cut["end"]
    on = start + (shot.get("on") or 0.0)
    off = start + shot["off"] if shot.get("off") is not None else end
    for i in range(int(start * fps), int(end * fps) + 1):
        t = i / fps
        if i not in frames or not (on <= t < off):
            continue
        alpha = ease((t - on) / 0.3) * ease((off - t) / 0.3)
        p = (t - start) / (end - start)
        k = max(0, min(len(rows) - 1, int(round((a + p * (b - a)) * pfps))))
        im = Image.open(frames[i]).convert("RGBA")
        w, h = im.size
        apex, ma, mb = [(x * w, y * h) for x, y in rows[k][:3]]
        layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(layer)
        d.polygon([apex, ma, mb], fill=(*color, int(150 * alpha)))
        d.line([apex, ma], fill=(*color, int(240 * alpha)), width=10)
        d.line([apex, mb], fill=(*color, int(240 * alpha)), width=10)
        d.line([ma, mb], fill=(*color, int(255 * alpha)), width=26)
        r = 14
        d.ellipse((apex[0] - r, apex[1] - r, apex[0] + r, apex[1] + r), fill=(*color, int(255 * alpha)))
        im.alpha_composite(layer)
        im.convert("RGB").save(frames[i], quality=92)
print("sight drawn", len(spec["shots"]), "shots")
