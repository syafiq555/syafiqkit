"""Fit exact circles to the ring edges of a round raster logo.

usage: python circle_fit.py <logo.png> <cx> <cy> --brand r,g,b <edge> [<edge> ...]
       python circle_fit.py <logo.png> <cx> <cy> --text-band r0:r1 [--from 140 --to 400]

<cx> <cy> is a rough centre guess in pixels. Each <edge> is name:r0:r1:inside:outside,
where r0..r1 is the radius window to search along each ray and inside/outside are colour
classes: B (the --brand colour, within 90 summed RGB), K (near black), W (near white), or !X
(anything but X). Example: outer:590:625:B:!B  inner_white:430:455:W:B
Find <cx> <cy> as the middle of the logo's bounding box; the fit corrects it.

--text-band r0:r1 instead prints where light text sits in a ring: the runs of white pixels by
angle (0 = right, 90 = down, SVG degrees) and their radial range, for setting arc text.

Prints the fitted centre, radius and residual (px) per edge after dropping outliers
(text and artwork crossing the ray). Rings whose centres disagree by more than a pixel
or two were drawn off-centre in the source: rebuild them on one centre.
"""
import argparse
import math

import numpy as np
from PIL import Image


def classifier(spec, brand):
    negate = spec.startswith('!')
    key = spec.lstrip('!')
    br = np.array(brand)

    def test(p):
        if key == 'B':
            hit = np.abs(p - br).sum() < 90
        elif key == 'K':
            hit = p.max() < 70
        elif key == 'W':
            hit = p.min() > 200
        else:
            raise SystemExit(f'unknown class {key}')
        return hit != negate
    return test


def edge_points(img, cx, cy, r0, r1, inside, outside, step_deg=2):
    h, w, _ = img.shape
    pts = []
    for ang in np.arange(0, 360, step_deg):
        t = math.radians(ang)
        for r in np.arange(r0, r1, 0.5):
            x, y = cx + r * math.cos(t), cy + r * math.sin(t)
            xi, yi = int(round(x)), int(round(y))
            if not (0 <= xi < w and 0 <= yi < h):
                break
            p = img[yi, xi]
            if inside(p):
                continue
            if outside(p):
                pts.append((x, y))
            break
    return pts


def fit(pts):
    a = np.array([[2 * x, 2 * y, 1] for x, y in pts])
    b = np.array([x * x + y * y for x, y in pts])
    sx, sy, c = np.linalg.lstsq(a, b, rcond=None)[0]
    r = math.sqrt(c + sx * sx + sy * sy)
    res = [math.hypot(x - sx, y - sy) - r for x, y in pts]
    return sx, sy, r, float(np.std(res))


def text_runs(img, cx, cy, r0, r1, a0, a1):
    h, w, _ = img.shape
    ys, xs = np.mgrid[0:h, 0:w]
    r = np.hypot(xs - cx, ys - cy)
    th = (np.degrees(np.arctan2(ys - cy, xs - cx)) + 360) % 360
    span = (a1 - a0) % 360 or 360
    rel = (th - a0) % 360
    band = (img.min(axis=2) > 200) & (r > r0) & (r < r1) & (rel <= span)
    runs, start = [], None
    for i in range(int(span * 2) + 1):
        on = (band & (rel >= i / 2) & (rel < i / 2 + 0.5)).sum() > 2
        if on and start is None:
            start = i
        if not on and start is not None:
            runs.append((start, i))
            start = None
    if start is not None:
        runs.append((start, int(span * 2) + 1))
    for s, e in runs:
        m = band & (rel >= s / 2) & (rel < e / 2)
        print(f'{(a0 + s / 2) % 360:6.1f} to {(a0 + e / 2) % 360:6.1f} deg  radius {r[m].min():.1f} to {r[m].max():.1f}')
    if runs:
        print(f'text spans {runs[-1][1] / 2 - runs[0][0] / 2:.1f} deg from {(a0 + runs[0][0] / 2) % 360:.1f}')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('png')
    ap.add_argument('cx', type=float)
    ap.add_argument('cy', type=float)
    ap.add_argument('edges', nargs='*')
    ap.add_argument('--brand', help='brand colour as r,g,b (needed when an edge uses B)')
    ap.add_argument('--text-band', help='r0:r1 radius window holding arc text')
    ap.add_argument('--from', dest='a0', type=float, default=0.0)
    ap.add_argument('--to', dest='a1', type=float, default=360.0)
    args = ap.parse_intermixed_args()
    try:
        img = np.asarray(Image.open(args.png).convert('RGB')).astype(int)
    except OSError as e:
        raise SystemExit(f'circle_fit.py: cannot open {args.png}: {e}')
    if args.text_band:
        text_runs(img, args.cx, args.cy, *[float(v) for v in args.text_band.split(':')], args.a0, args.a1)
        return
    if not args.edges:
        raise SystemExit('circle_fit.py: give at least one edge, or --text-band')
    if any('B' in e.split(':', 3)[-1] for e in args.edges) and not args.brand:
        raise SystemExit('circle_fit.py: an edge uses B, so pass --brand r,g,b (sample the logo colour)')
    brand = [int(v) for v in args.brand.split(',')] if args.brand else [0, 0, 0]
    for spec in args.edges:
        name, r0, r1, ins, out = spec.split(':')
        pts = edge_points(img, args.cx, args.cy, float(r0), float(r1), classifier(ins, brand), classifier(out, brand))
        if len(pts) < 8:
            print(f'{name}: only {len(pts)} edge points, widen the window or fix the classes')
            continue
        for _ in range(4):
            x, y, r, s = fit(pts)
            pts = [p for p in pts if abs(math.hypot(p[0] - x, p[1] - y) - r) < 2.5 * max(s, 0.5)]
        x, y, r, s = fit(pts)
        print(f'{name}: centre ({x:.2f}, {y:.2f}) radius {r:.2f} residual {s:.2f} points {len(pts)}')


if __name__ == '__main__':
    main()
