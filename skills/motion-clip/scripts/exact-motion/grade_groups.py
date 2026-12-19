"""Colour-match restyled clips by group, so shots restyled in different runs read as one place.

  python3 grade_groups.py grades.json

  {"out": "clips/graded", "groups": {
     "olive": {"y": {"hue": 28, "saturation": 1.0}, "g": {"hue": 10, "saturation": 0.6}, "b": {"saturation": 0.5, "intensity": 0.12}},
     "chunk": {"g+y": {"saturation": -0.3}}},
   "clips": {"clips/creep.mp4": "olive", "clips/bay.mp4": "chunk"}}

Each group is a list of ffmpeg `huesaturation` passes keyed by colour range (r, y, g, c, b, m, or joined like g+y),
so grass can be pulled green while the grey road and the car keep their colour; hue is in degrees, saturation and
intensity -1 to 1. Measure before choosing values: the mean hue and saturation of the same surface (a grass patch)
in a frame from each group, then grade the outliers toward the rest and measure again. Paths are relative to the
JSON file; clips keep their names in `out`.
"""
import json
import pathlib
import subprocess
import sys

spec_path = pathlib.Path(sys.argv[1])
spec = json.loads(spec_path.read_text())
base = spec_path.parent
out = base / spec["out"]
out.mkdir(parents=True, exist_ok=True)


def chain(group):
    passes = []
    for colors, opts in group.items():
        kv = ":".join(f"{k}={v}" for k, v in opts.items())
        passes.append(f"huesaturation={kv}:colors={colors}")
    return ",".join(passes)


for clip, name in spec["clips"].items():
    src = base / clip
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-vf", chain(spec["groups"][name]),
                    "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", str(out / src.name)], check=True)
    print("graded", src.name, "as", name)
