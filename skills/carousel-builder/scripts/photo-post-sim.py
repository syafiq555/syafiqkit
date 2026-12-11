"""Show a folder of 1080x1920 slides the way TikTok shows a PHOTO post on a tall iPhone, as one contact sheet.

Usage:
  python3 photo-post-sim.py <post-folder> <out.png> [--account name] [--caption "first caption line"] [--scale 0.33]

Reads <post-folder>/slide-*.jpg (or .png) in name order. Each slide is drawn on a 1170x2532 screen
(19.5:9) the way TikTok shows a photo post: scaled to the screen width (about 1.083, no side crop) and
shifted up about 73 slide px, with the For You tabs (slide y 197 to 326), TikTok's own n/N counter
(slide x 937 to 1046, y 343 to 407), the right-hand buttons and the caption band drawn on top.
The interface is drawn, not captured, so it shows where TikTok covers the slide, not its exact look.
Measured from a posted 7-slide photo post on 12/12/2026 (references/presets.md, tiktok-photo row).
"""
import argparse
import glob
import os
import sys

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    sys.exit('photo-post-sim.py needs Pillow: python3 -m pip install --user pillow')

SW, SH = 1170, 2532
K = SW / 1080
SHIFT = 73
TABS = (197, 326)
COUNTER = (937, 343, 1046, 407)
FONT_PATHS = ['/System/Library/Fonts/SFNS.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']


def font(size):
    for path in FONT_PATHS:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def screen_y(slide_y):
    return round((slide_y - SHIFT) * K)


def phone(path, index, total, account, caption):
    slide = Image.open(path).convert('RGB').resize((SW, round(1920 * K)))
    canvas = Image.new('RGB', (SW, SH), 'black')
    canvas.paste(slide, (0, round(-SHIFT * K)))
    layer = Image.new('RGBA', (SW, SH), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    draw.rectangle([0, 0, SW, screen_y(TABS[0])], fill=(0, 0, 0, 70))
    draw.text((90, 40), '9:41', font=font(44), fill='white')
    tabs_mid = (screen_y(TABS[0]) + screen_y(TABS[1])) // 2
    draw.text((SW // 2 - 250, tabs_mid), 'Following', font=font(52), fill=(255, 255, 255, 200), anchor='lm')
    draw.text((SW // 2 + 40, tabs_mid), 'For You', font=font(56), fill='white', anchor='lm')
    draw.rectangle([SW // 2 + 60, tabs_mid + 40, SW // 2 + 200, tabs_mid + 46], fill='white')
    x0, y0, x1, y1 = COUNTER
    box = [round(x0 * K), screen_y(y0), round(x1 * K), screen_y(y1)]
    draw.rounded_rectangle(box, radius=30, fill=(0, 0, 0, 110))
    draw.text(((box[0] + box[2]) // 2, (box[1] + box[3]) // 2), f'{index}/{total}', font=font(40), fill='white', anchor='mm')
    button_x = SW - 85
    for y in range(1240, 1980, 150):
        draw.ellipse([button_x - 50, y - 50, button_x + 50, y + 50], fill=(255, 255, 255, 200))
    draw.rectangle([0, 2060, SW, SH], fill=(0, 0, 0, 150))
    draw.text((40, 2120), '@' + account, font=font(46), fill='white')
    if caption:
        draw.text((40, 2190), caption, font=font(40), fill=(255, 255, 255, 220))
    draw.rectangle([0, SH - 170, SW, SH], fill=(0, 0, 0, 255))
    return Image.alpha_composite(canvas.convert('RGBA'), layer).convert('RGB')


def main():
    ap = argparse.ArgumentParser(description='Contact sheet of a TikTok photo post as a tall iPhone shows it')
    ap.add_argument('folder', help='folder holding slide-*.jpg or slide-*.png')
    ap.add_argument('out', help='output PNG')
    ap.add_argument('--account', default='your.account')
    ap.add_argument('--caption', default='')
    ap.add_argument('--scale', type=float, default=0.33, help='size of each phone in the sheet')
    args = ap.parse_args()
    files = sorted(glob.glob(os.path.join(args.folder, 'slide-*.jpg')) + glob.glob(os.path.join(args.folder, 'slide-*.png')))
    if not files:
        sys.exit(f'no slide-*.jpg or slide-*.png in {args.folder}')
    width, height = round(SW * args.scale), round(SH * args.scale)
    sheet = Image.new('RGB', (len(files) * (width + 16) - 16, height), 'white')
    for i, path in enumerate(files):
        sheet.paste(phone(path, i + 1, len(files), args.account, args.caption).resize((width, height)), (i * (width + 16), 0))
    sheet.save(args.out)
    print(f'{args.out}: {len(files)} slides')


if __name__ == '__main__':
    main()
