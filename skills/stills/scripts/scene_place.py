"""Place Blender stills and animated frames onto a film's canvas, and prove the placement first.

Pillow only. Usage:

    python3 scene_place.py <scenes.json|scenes.py> check  [scene ...]
    python3 scene_place.py <scenes.json|scenes.py> frames [scene ...] [--out DIR]

A scenes file is a JSON object (or a Python file that defines CONFIG) shaped like this:

    {
      "canvas": [1080, 1920],
      "enter": 27,
      "scenes": {
        "hook": {
          "ground": "ground.png",
          "backdrop": "backdrop-hook.png",
          "under": ["big-number.png"],
          "over": [],
          "objects": [
            {"still": "out3d/house.png", "frames": "out3d/house-pop",
             "place": {"mode": "square", "size": 1500, "x": -210, "y": 950}, "delay": 0}
          ]
        }
      }
    }

Paths are relative to the scenes file. `ground` is a canvas-sized picture or a "#rrggbb" colour;
`backdrop` is the picture the scene is meant to match, used only by `check`; `under` and `over` are
canvas-sized transparent PNGs drawn beneath or above the objects. `place` is one of:

    {"mode": "square",  "size": S, "x": X, "y": Y}
        the still pasted as a square of side S with its top-left corner at X,Y (negative is fine).
    {"mode": "cropw",   "width": Wd, "x": X, "bottom": B}
        the still cropped to its visible pixels, scaled to width Wd, left edge at X, its bottom edge
        B pixels below the canvas bottom (negative lifts it).
    {"mode": "fit",     "scale": K, "cx": CX, "cy": CY, "rot": DEG}
        the still cropped to its visible pixels, scaled by K, centred on CX,CY, turned DEG degrees.

`check` recomposes each scene from the still and prints the mean pixel difference to its backdrop;
under 0.5 means the placement is right, and SAVE=<dir> writes a side-by-side to look at.
`frames` writes <out>/<scene>/001.jpg ... for the scene, objects staggered by `delay` frames, each
wrapping into its loop (frames after `enter`) instead of freezing, and prints the film's footage entry.
"""
import glob
import json
import math
import os
import runpy
import sys

from PIL import Image, ImageChops

ALPHA_FLOOR = 6


def load_config(path):
    path = os.path.abspath(path)
    if path.endswith('.py'):
        cfg = runpy.run_path(path)['CONFIG']
    else:
        cfg = json.load(open(path))
    cfg['_dir'] = os.path.dirname(path)
    cfg.setdefault('canvas', [1080, 1920])
    cfg.setdefault('enter', 27)
    return cfg


def rel(cfg, p):
    return p if os.path.isabs(p) else os.path.join(cfg['_dir'], p)


def alpha_bbox(still, floor=ALPHA_FLOOR):
    box = still.getchannel('A').point(lambda v: 255 if v > floor else 0).getbbox()
    if box is None:
        raise ValueError('the still has no visible pixels')
    return box


def matrix(still, place, canvas):
    """Affine map from still pixels to canvas pixels, in Pillow's (a, b, c, d, e, f) order."""
    w, h = canvas
    mode = place['mode']
    if mode == 'square':
        k = place['size'] / still.size[0]
        return (k, 0, place['x'], 0, k, place['y'])
    box = alpha_bbox(still)
    if mode == 'cropw':
        k = place['width'] / (box[2] - box[0])
        top = h + place.get('bottom', 0) - (box[3] - box[1]) * k
        return (k, 0, place['x'] - box[0] * k, 0, k, top - box[1] * k)
    if mode == 'fit':
        cx0, cy0 = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
        t = math.radians(place.get('rot', 0))
        k = place['scale']
        a, b, d, e = k * math.cos(t), k * math.sin(t), -k * math.sin(t), k * math.cos(t)
        return (a, b, place['cx'] - a * cx0 - b * cy0, d, e, place['cy'] - d * cx0 - e * cy0)
    raise ValueError(f'unknown place mode "{mode}": use square, cropw or fit')


def inverse(m):
    a, b, c, d, e, f = m
    det = a * e - b * d
    ia, ib, ic, ie = e / det, -b / det, -d / det, a / det
    return (ia, ib, -(ia * c + ib * f), ic, ie, -(ic * c + ie * f))


def warp(img, m_still, canvas, still_w, animated=False):
    """Draw `img` on the canvas where the still sits.

    An animated frame is portrait (width x width*5/3). Its bottom square is the still's framing,
    shifted up by the extra top, so its pixels map to still pixels by a scale and a vertical offset
    before the still's own placement.
    """
    m = m_still
    if animated:
        aw, ah = img.size
        k = still_w / aw
        oy = -(ah - aw) * k
        a, b, c, d, e, f = m
        m = (a * k, b * k, b * oy + c, d * k, e * k, e * oy + f)
    return img.transform(tuple(canvas), Image.AFFINE, inverse(m), resample=Image.BICUBIC)


def ground(cfg, sc):
    g = sc.get('ground', '#ffffff')
    canvas = tuple(cfg['canvas'])
    if isinstance(g, str) and g.startswith('#'):
        return Image.new('RGBA', canvas, g)
    im = Image.open(rel(cfg, g)).convert('RGBA')
    if im.size != canvas:
        raise ValueError(f'ground {g} is {im.size}, the canvas is {canvas}')
    return im


def layers(cfg, sc, key, im):
    for p in sc.get(key, []):
        im.alpha_composite(Image.open(rel(cfg, p)).convert('RGBA'))


def compose_still(cfg, name):
    sc = cfg['scenes'][name]
    im = ground(cfg, sc)
    layers(cfg, sc, 'under', im)
    for o in sc['objects']:
        still = Image.open(rel(cfg, o['still'])).convert('RGBA')
        im.alpha_composite(warp(still, matrix(still, o['place'], cfg['canvas']), cfg['canvas'], still.size[0]))
    layers(cfg, sc, 'over', im)
    return im


def check(cfg, name):
    a = compose_still(cfg, name).convert('RGB')
    b = Image.open(rel(cfg, cfg['scenes'][name]['backdrop'])).convert('RGB')
    if a.size != b.size:
        raise ValueError(f'backdrop is {b.size}, the canvas is {a.size}')
    hist = ImageChops.difference(a, b).convert('L').histogram()
    n = a.size[0] * a.size[1]
    return sum(i * c for i, c in enumerate(hist)) / n, sum(hist[24:]) / n, a, b


def frames(cfg, name, out_dir):
    sc = cfg['scenes'][name]
    enter = cfg['enter']
    seqs = []
    for o in sc['objects']:
        files = sorted(glob.glob(os.path.join(rel(cfg, o['frames']), '*.png')))
        if len(files) <= enter:
            raise ValueError(f'{o["frames"]} holds {len(files)} frames, fewer than the {enter} of the entrance')
        still = Image.open(rel(cfg, o['still'])).convert('RGBA')
        seqs.append((files, matrix(still, o['place'], cfg['canvas']), still.size[0], o.get('delay', 0)))
    total = max(len(f) + d for f, _, _, d in seqs)
    os.makedirs(out_dir, exist_ok=True)
    base = ground(cfg, sc)
    layers(cfg, sc, 'under', base)
    over = Image.new('RGBA', tuple(cfg['canvas']), (0, 0, 0, 0))
    layers(cfg, sc, 'over', over)
    for i in range(total):
        im = base.copy()
        for files, m, still_w, delay in seqs:
            j = i - delay
            if j < 0:
                continue
            if j >= len(files):
                j = enter + (j - enter) % (len(files) - enter)
            im.alpha_composite(warp(Image.open(files[j]).convert('RGBA'), m, cfg['canvas'], still_w, animated=True))
        im.alpha_composite(over)
        im.convert('RGB').save(os.path.join(out_dir, f'{i + 1:03d}.jpg'), quality=90)
    return total, enter + max(o.get('delay', 0) for o in sc['objects'])


def main(argv):
    if len(argv) < 2 or argv[1] not in ('check', 'frames'):
        sys.exit(__doc__)
    cfg = load_config(argv[0])
    cmd, rest = argv[1], argv[2:]
    out = os.path.join(cfg['_dir'], 'footage')
    if '--out' in rest:
        i = rest.index('--out')
        out = os.path.abspath(rest[i + 1])
        del rest[i:i + 2]
    names = rest or list(cfg['scenes'])
    for name in names:
        if cmd == 'check':
            mean, big, a, b = check(cfg, name)
            print(f'{name:16s} mean {mean:5.2f}  over 24: {big * 100:5.2f}%  {"ok" if mean < 0.5 else "CHECK THE PLACEMENT"}')
            if os.environ.get('SAVE'):
                os.makedirs(os.environ['SAVE'], exist_ok=True)
                w, h = a.size
                pair = Image.new('RGB', (w, h // 2))
                pair.paste(a.resize((w // 2, h // 2)), (0, 0))
                pair.paste(b.resize((w // 2, h // 2)), (w // 2, 0))
                pair.save(os.path.join(os.environ['SAVE'], f'check-{name}.png'))
        else:
            d = os.path.join(out, name)
            n, loop_from = frames(cfg, name, d)
            print(f'{name}: {n} frames in {d}\n  footage: {{ dir: "{os.path.relpath(d, cfg["_dir"])}", n: {n}, loopFrom: {loop_from}, full: true, from: <s>, to: <s> }}')


if __name__ == '__main__':
    main(sys.argv[1:])
