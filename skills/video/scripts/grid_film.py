"""A labelled grid of looping clips, or one clip with its camera path drawn underneath.

    python3 grid_film.py spec.json out.mp4
    python3 grid_film.py spec.json out.png --at 2.5     one frame, for review

Paths in the spec are read from the spec's own folder. Spec keys: references/grid-film.md.
"""

import argparse
import json
import math
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONTS = (
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "C:/Windows/Fonts/arialbd.ttf",
)
STILLS = (".png", ".jpg", ".jpeg", ".webp")


def stop(message):
    sys.exit("grid_film: " + message)


def font(spec, size):
    for path in (spec.get("font"), *FONTS):
        if path and os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default(size)


def fitted(spec, draw, text, size, width):
    face = font(spec, size)
    while size > 14 and draw.textlength(text, font=face) > width:
        size -= 2
        face = font(spec, size)
    return face


def even(value):
    return int(value) // 2 * 2


def frames(path, width, height, fps, count):
    if not os.path.exists(path):
        stop("no such file: " + path)
    source = ["-loop", "1"] if path.lower().endswith(STILLS) else ["-stream_loop", "-1"]
    chain = f"fps={fps},scale={width}:{height}:force_original_aspect_ratio=increase,crop={width}:{height}"
    run = subprocess.run(
        ["ffmpeg", "-v", "error", *source, "-i", path, "-vf", chain, "-frames:v", str(count),
         "-pix_fmt", "rgb24", "-f", "rawvideo", "-"],
        capture_output=True,
    )
    got = len(run.stdout) // (width * height * 3)
    if run.returncode or not got:
        stop(f"ffmpeg could not read {path}: {run.stderr.decode(errors='replace').strip()}")
    data = np.frombuffer(run.stdout[: got * width * height * 3], np.uint8)
    return data.reshape(got, height, width, 3)


def along(points, share):
    lengths = [math.dist(a, b) for a, b in zip(points, points[1:])]
    left = share * sum(lengths)
    for (a, b), length in zip(zip(points, points[1:]), lengths):
        if left <= length and length:
            k = left / length
            return (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k)
        left -= length
    return tuple(points[-1])


def smooth(points, steps=16):
    if len(points) < 3:
        return points
    ends = [points[0], *points, points[-1]]
    curve = []
    for p0, p1, p2, p3 in zip(ends, ends[1:], ends[2:], ends[3:]):
        for i in range(steps):
            t = i / steps
            curve.append(tuple(
                0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
                for a, b, c, d in zip(p0, p1, p2, p3)
            ))
    return [*curve, points[-1]]


def camera_path(draw, box, path, share, colours):
    x, y, width, height = box
    scale = min(width, height)
    left, top = x + (width - scale) / 2, y + (height - scale) / 2

    def place(point):
        return (left + point[0] * scale, top + point[1] * scale)

    points = [tuple(p) for p in path.get("points", [])]
    points = smooth(points)
    unit = max(2, int(scale / 90))
    for i in range(61):
        px, py = place(along(points, i / 60))
        draw.ellipse((px - unit, py - unit, px + unit, py + unit), fill=colours["ink"])
    sx, sy = place(path.get("subject", (0.5, 0.5)))
    r = unit * 4
    draw.ellipse((sx - r, sy - r, sx + r, sy + r), fill=colours["accent"], outline=colours["ink"], width=unit)
    ax, ay = place(points[0])
    draw.ellipse((ax - r / 2, ay - r / 2, ax + r / 2, ay + r / 2), fill=colours["ink"])
    bx, by = place(points[-1])
    draw.rectangle((bx - r / 2, by - r / 2, bx + r / 2, by + r / 2), fill=colours["ink"])
    cx, cy = place(along(points, share))
    heading = math.atan2(sy - cy, sx - cx)
    nose = [
        (cx + math.cos(heading + turn) * r * reach, cy + math.sin(heading + turn) * r * reach)
        for turn, reach in ((0, 1.7), (2.45, 1.2), (-2.45, 1.2))
    ]
    draw.polygon(nose, fill=colours["ink"])


def layout(spec, width, height):
    side = int(spec.get("side", width * 0.04))
    top = int(spec.get("top", height * 0.08))
    bottom = int(spec.get("bottom", height * 0.12))
    gap = int(width * 0.016)
    short = min(width, height)
    head = int(short * 0.13) if spec.get("title") else 0
    foot = int(min(short * 0.28, height * 0.17)) if spec.get("ingredients") else 0
    area = (side, top + head, width - 2 * side, height - top - bottom - head - foot)
    if area[2] < 100 or area[3] < 100:
        stop("the margins, title and ingredients leave no room for the clips")
    return side, top, gap, head, foot, area


def tile_boxes(spec, count, area, gap, wide):
    x, y, width, height = area
    columns = int(spec.get("columns", 1 if count == 1 else 2 if count <= 4 else 4 if wide else 3))
    columns = min(columns, count) if columns > 0 else stop("columns is 1 or more")
    rows = math.ceil(count / columns)
    aspect = float(spec.get("aspect", 1.4))
    tile_w = (width - gap * (columns - 1)) / columns
    tile_h = tile_w / aspect
    single_path = count == 1 and spec["tiles"][0].get("path")
    room = height * (0.55 if single_path else 1)
    if tile_h * rows + gap * (rows - 1) > room:
        tile_h = (room - gap * (rows - 1)) / rows
        tile_w = tile_h * aspect
    tile_w, tile_h = even(tile_w), even(tile_h)
    used_w = columns * tile_w + gap * (columns - 1)
    used_h = rows * tile_h + gap * (rows - 1)
    left = x + (width - used_w) // 2
    top = y if single_path else y + (height - used_h) // 2
    boxes = [
        (int(left + (i % columns) * (tile_w + gap)), int(top + (i // columns) * (tile_h + gap)), tile_w, tile_h)
        for i in range(count)
    ]
    return boxes, int(top + used_h)


def check(spec, folder):
    size = spec.get("size", [1080, 1920])
    if len(size) != 2 or min(size) < 100:
        stop("size is [width, height], each at least 100")
    for i, tile in enumerate(spec.get("tiles") or []):
        if not tile.get("file"):
            stop(f"tile {i + 1} has no file")
        if "path" in tile and len(tile["path"].get("points", [])) < 2:
            stop(f"tile {i + 1}: a path needs at least two points")
    for i, item in enumerate(spec.get("ingredients") or []):
        if not str(item.get("file", "")).lower().endswith(STILLS):
            stop(f"ingredient {i + 1} needs a file that is a still picture ({', '.join(STILLS)})")
    if spec.get("font"):
        spec["font"] = os.path.join(folder, spec["font"])
        if not os.path.exists(spec["font"]):
            stop("no such font: " + spec["font"])


def build(spec, folder):
    check(spec, folder)
    width, height = (even(v) for v in spec.get("size", (1080, 1920)))
    fps = int(spec.get("fps", 30))
    seconds = float(spec.get("seconds", 6))
    count = max(1, round(seconds * fps))
    tiles = spec.get("tiles") or []
    if not tiles:
        stop("the spec needs at least one tile")
    colours = {"bg": "#ffffff", "ink": "#141414", "accent": "#ffd400", **spec.get("colours", {})}
    side, top, gap, head, foot, area = layout(spec, width, height)
    boxes, grid_end = tile_boxes(spec, len(tiles), area, gap, width >= height)

    base = Image.new("RGB", (width, height), colours["bg"])
    draw = ImageDraw.Draw(base)
    if spec.get("title"):
        face = fitted(spec, draw, spec["title"], int(min(width, height) * 0.062), width - 2 * side)
        draw.text((width / 2, top + head / 2), spec["title"], font=face, fill=colours["ink"], anchor="mm")
    ingredients = spec.get("ingredients") or []
    if ingredients:
        label_h = int(min(width, height) * 0.035)
        each = (width - 2 * side - gap * (len(ingredients) - 1)) // len(ingredients)
        under_path = len(tiles) == 1 and tiles[0].get("path")
        start = (area[1] + area[3] if under_path else grid_end) + gap
        for i, item in enumerate(ingredients):
            x = side + i * (each + gap)
            path = os.path.join(folder, item["file"])
            if not os.path.exists(path):
                stop("no such file: " + path)
            picture = Image.open(path).convert("RGB")
            picture.thumbnail((each, foot - label_h - gap))
            base.paste(picture, (x + (each - picture.width) // 2, start + (foot - label_h - gap - picture.height) // 2))
            face = fitted(spec, draw, item.get("label", ""), int(min(width, height) * 0.028), each)
            draw.text((x + each / 2, start + foot - label_h / 2 - gap), item.get("label", ""),
                      font=face, fill=colours["ink"], anchor="mm")

    clips = [frames(os.path.join(folder, t["file"]), w, h, fps, count) for t, (_, _, w, h) in zip(tiles, boxes)]
    return base, clips, boxes, grid_end, colours, (width, height, fps, count, area, gap)


def frame(spec, built, n):
    base, clips, boxes, grid_end, colours, (width, height, fps, count, area, gap) = built
    image = base.copy()
    draw = ImageDraw.Draw(image)
    share = n / max(1, count - 1)
    for tile, clip, (x, y, w, h) in zip(spec["tiles"], clips, boxes):
        image.paste(Image.fromarray(clip[n % len(clip)]), (x, y))
        label = tile.get("label", "")
        if label:
            face = fitted(spec, draw, label, max(18, int(min(w * 0.085, min(width, height) * 0.042))), w - 24)
            size = getattr(face, "size", 18)
            middle, centre = x + w / 2, y + h - size * 0.75 - 8
            half = draw.textlength(label, font=face) / 2 + size * 0.35
            draw.rectangle((middle - half, centre - size * 0.75, middle + half, centre + size * 0.75),
                           fill=colours["accent"])
            draw.text((middle, centre), label, font=face, fill=colours["ink"], anchor="mm")
        if tile.get("path"):
            if len(clips) == 1:
                under = (area[0], grid_end + gap, area[2], area[1] + area[3] - grid_end - 2 * gap)
                key = int(min(width, height) * 0.03)
                camera_path(draw, (*under[:3], under[3] - key * 2), tile["path"], share, colours)
                text = "Seen from above: dot = start, square = end, ring = subject"
                face = fitted(spec, draw, text, key, under[2])
                draw.text((under[0] + under[2] / 2, under[1] + under[3] - key), text,
                          font=face, fill=colours["ink"], anchor="mm")
            else:
                size = int(min(w, h) * 0.42)
                draw.rectangle((x + w - size - 6, y + 6, x + w - 6, y + size + 6), fill=colours["bg"])
                camera_path(draw, (x + w - size, y + 12, size - 12, size - 12), tile["path"], share, colours)
    return image


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("spec")
    parser.add_argument("out")
    parser.add_argument("--at", type=float, help="write one frame at this second")
    args = parser.parse_args()
    with open(args.spec, encoding="utf-8") as handle:
        spec = json.load(handle)
    folder = os.path.dirname(os.path.abspath(args.spec))
    built = build(spec, folder)
    width, height, fps, count = built[5][:4]
    if args.at is not None:
        frame(spec, built, min(count - 1, max(0, round(args.at * fps)))).save(args.out)
        return
    if not args.out.lower().endswith(".mp4"):
        stop("the output is an .mp4, or an image with --at")
    first = frame(spec, built, 0)
    encoder = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{width}x{height}",
         "-r", str(fps), "-i", "-", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p",
         "-movflags", "+faststart", args.out],
        stdin=subprocess.PIPE,
    )
    done = False
    try:
        for n in range(count):
            encoder.stdin.write((frame(spec, built, n) if n else first).tobytes())
        encoder.stdin.close()
        done = not encoder.wait()
    except BrokenPipeError:
        pass
    finally:
        if not done:
            encoder.kill()
            encoder.wait()
            if os.path.isfile(args.out):
                os.remove(args.out)
    if not done:
        stop("ffmpeg failed to write " + args.out)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, TypeError, AttributeError, KeyError, ZeroDivisionError) as error:
        stop(f"bad spec or file ({type(error).__name__}: {error})")
