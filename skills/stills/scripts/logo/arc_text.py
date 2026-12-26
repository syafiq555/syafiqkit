"""Set text on a circle as outlined SVG paths, centred on a band.

usage: python arc_text.py <font.ttf> "<TEXT>" --cap <cap height> --mid <band mid radius>
       --span <degrees> [--centre 270] [--weight <wght>] [--bottom]

Units are the SVG's own (a badge drawn in a viewBox centred on 0,0). Top text reads
clockwise with letter tops outward; --bottom flips it to read left to right along the
lower arc. --centre is the angle of the text's middle in SVG degrees (270 = straight up,
90 = straight down); --span is the arc the advances fill, so the start and end sit
symmetric about --centre. The cap height is centred on --mid, so the text sits in the
middle of its band. Prints one <g> of <path> elements; set fill on the group.
"""
import argparse
import math

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('font')
    ap.add_argument('text')
    ap.add_argument('--cap', type=float, required=True)
    ap.add_argument('--mid', type=float, required=True)
    ap.add_argument('--centre', type=float, default=270.0)
    ap.add_argument('--span', type=float, required=True, help='arc the text fills, measured from the source (circle_fit.py --text-band)')
    ap.add_argument('--weight', type=float, default=None)
    ap.add_argument('--bottom', action='store_true')
    a = ap.parse_args()

    try:
        font = TTFont(a.font)
    except Exception as e:
        raise SystemExit(f'arc_text.py: cannot read font {a.font}: {e}')
    if a.weight is not None and 'fvar' in font:
        font = instantiateVariableFont(font, {'wght': a.weight})
    glyphs, cmap, hmtx = font.getGlyphSet(), font.getBestCmap(), font['hmtx']
    missing = sorted({c for c in a.text if ord(c) not in cmap})
    if missing:
        raise SystemExit(f'arc_text.py: the font has no glyph for {missing}')
    k = a.cap / font['OS/2'].sCapHeight
    radius = a.mid + a.cap / 2 if a.bottom else a.mid - a.cap / 2

    advances = [hmtx[cmap[ord(c)]][0] * k for c in a.text]
    natural = math.degrees(sum(advances) / radius)
    extra = (a.span - natural) / (len(a.text) - 1) if len(a.text) > 1 else 0.0
    direction = -1 if a.bottom else 1
    angle = a.centre - direction * a.span / 2
    paths = []
    for ch, adv in zip(a.text, advances):
        name = cmap[ord(ch)]
        pen = SVGPathPen(glyphs)
        glyphs[name].draw(pen)
        mid = angle + direction * math.degrees((adv / 2) / radius)
        d = pen.getCommands()
        if d.strip():
            raw = hmtx[name][0]
            if a.bottom:
                t = f'rotate({mid - 90:.3f}) translate(0 {radius:.2f}) scale({k:.5f} {-k:.5f}) translate({-raw / 2:.1f} 0)'
            else:
                t = f'rotate({mid - 270:.3f}) translate(0 {-radius:.2f}) scale({k:.5f} {-k:.5f}) translate({-raw / 2:.1f} 0)'
            paths.append(f'<path d="{d}" transform="{t}"/>')
        angle += direction * (math.degrees(adv / radius) + extra)
    print('<g>' + ''.join(paths) + '</g>')


if __name__ == '__main__':
    main()
