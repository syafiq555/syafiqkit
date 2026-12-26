"""Cut restyled shots into one sequence with a banner per shot (PIL, since this ffmpeg may lack drawtext).

  python3 cut.py plan.tsv out.mp4 [--logo "BRAND"]
plan.tsv, one shot per line, tab-separated: file  start_s  dur_s  banner text (or -)  [colour: yellow|red]  [flash]
A red row with "flash" blinks a red wash twice, for a fail moment.
"""
from __future__ import annotations

import pathlib
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
FONT = next((p for p in ("/System/Library/Fonts/Supplemental/Arial Black.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")
             if pathlib.Path(p).exists()), None)


def font(size):
    return ImageFont.truetype(FONT, size) if FONT else ImageFont.load_default()


def overlay(text, colour, logo, path):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if logo:
        d.rounded_rectangle((36, 60, 36 + 40 + d.textlength(logo, font=font(34)), 120), radius=18, fill=(10, 30, 80, 200))
        d.text((56, 90), logo, font=font(34), fill="white", anchor="lm")
    if text and text != "-":
        size = 74
        while size > 36 and d.textlength(text, font=font(size)) > W - 220:
            size -= 4
        bg, fg = ((225, 45, 45, 240), "white") if colour == "red" else ((255, 201, 60, 240), (20, 25, 45))
        w = d.textlength(text, font=font(size)) + 90; x0 = (W - w) / 2
        d.rounded_rectangle((x0, 300, x0 + w, 300 + size * 1.25 + 44), radius=28, fill=bg)
        d.text((W / 2, 322 + size * 0.62), text, font=font(size), fill=fg, anchor="mm")
    im.save(path)


def main():
    plan, out = sys.argv[1], sys.argv[2]
    logo = sys.argv[sys.argv.index("--logo") + 1] if "--logo" in sys.argv else None
    tmp = pathlib.Path(tempfile.mkdtemp())
    Image.new("RGBA", (W, H), (230, 30, 30, 110)).save(tmp / "flash.png")
    parts = []
    for n, line in enumerate(l for l in pathlib.Path(plan).read_text().splitlines() if l.strip()):
        f, s, dur, text, *rest = line.split("\t")
        colour = rest[0] if rest else "yellow"
        ov = tmp / f"o{n}.png"; overlay(text, colour, logo, ov)
        seg = tmp / f"s{n:02d}.mp4"; parts.append(seg)
        fc = f"[0:v]scale={W}:{H},setsar=1,fps=30[v];[v][1:v]overlay=shortest=1"
        cmd = ["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-ss", s, "-t", dur, "-i", f, "-loop", "1", "-i", str(ov)]
        if "flash" in rest:
            cmd += ["-loop", "1", "-i", str(tmp / "flash.png")]
            fc += "[a];[a][2:v]overlay=shortest=1:enable='between(t,1.2,1.4)+between(t,1.6,1.8)'"
        subprocess.run(cmd + ["-filter_complex", fc, "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "19", str(seg)],
                       check=True, timeout=300)
    (tmp / "list.txt").write_text("".join(f"file '{p}'\n" for p in parts))
    subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(tmp / "list.txt"),
                    "-c", "copy", out], check=True, timeout=300)
    print(out)


if __name__ == "__main__":
    main()
