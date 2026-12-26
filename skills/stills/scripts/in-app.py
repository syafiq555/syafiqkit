"""Show a 9:16 slide or film frame inside the real TikTok app, with the covered zones marked.

Usage:
  python3 in-app.py --shot feed.png --frame slide-01.jpg --out preview.png \
      --caption "First lines of the post caption" --account "Brand" --title "Our words stay in the clear middle"

--shot is your own phone screenshot of TikTok's For You feed (an iPhone at 19.5:9, e.g. 1170x2532).
Only its white interface pixels (status bar, tabs, the right-hand button icons and counts) and its bottom
menu bar are reused; the video under them is replaced by --frame.
"""
import argparse
import os
import sys

try:
    import numpy as np
    from PIL import Image, ImageDraw, ImageFilter, ImageFont
    ImageFont.load_default(10)
except (ImportError, TypeError):
    sys.exit('in-app.py needs numpy and Pillow 10.1 or newer: python3 -m pip install --user numpy "pillow>=10.1"')

SF = '/System/Library/Fonts/SFNS.ttf'


def hex_rgb(value):
    value = value.lstrip('#')
    if len(value) == 3:
        value = ''.join(c * 2 for c in value)
    return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4))


def load_font(path, size, weight=None):
    if path:
        return ImageFont.truetype(path, size)
    if os.path.exists(SF):
        font = ImageFont.truetype(SF, size)
        if weight:
            font.set_variation_by_name(weight)
        return font
    return ImageFont.load_default(size)


def parse():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--shot', required=True, help='your TikTok For You screenshot (19.5:9 iPhone)')
    ap.add_argument('--frame', required=True, help='the 1080x1920 slide or film still')
    ap.add_argument('--out', required=True)
    ap.add_argument('--caption', default='')
    ap.add_argument('--account', default='your.account')
    ap.add_argument('--icon', help='square avatar image for the profile button and sound disc')
    ap.add_argument('--title', default='TikTok covers the top, right and bottom')
    ap.add_argument('--words-bottom', type=int, default=1260, help='frame y (of 1920) where the post\'s words end')
    ap.add_argument('--picture-x', type=int, help='frame x (of 1080) where a picture under the buttons starts; adds a pointer')
    ap.add_argument('--picture-label', default='Picture only')
    ap.add_argument('--empty-label', default='Left empty')
    ap.add_argument('--labels', default='Tabs,Our words,Buttons,Caption')
    ap.add_argument('--legend', default='Covered by TikTok,Keep our words inside')
    ap.add_argument('--accent', default='#007d71', help='clear-area outline on light frames')
    ap.add_argument('--accent-light', default='#7adad1', help='clear-area outline on dark frames')
    ap.add_argument('--ink', default='#131a26')
    ap.add_argument('--page', default='#f0fbfa')
    ap.add_argument('--font-display', help='TTF for the title and labels')
    ap.add_argument('--font-body', help='TTF for the legend')
    ap.add_argument('--plain', action='store_true', help='the post in the app only: no grey zones, outline, labels or title')
    args = ap.parse_args()
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    return args


def main():
    a = parse()
    shot = Image.open(a.shot).convert('RGB')
    W, H = shot.size
    if not 2.1 <= H / W <= 2.2:
        sys.exit(f'--shot is {W}x{H}; the zone positions are measured on a 19.5:9 iPhone screenshot (e.g. 1170x2532)')
    k = W / 924
    P = lambda v: int(round(v * k))
    NAV = P(1805)
    ink, page = hex_rgb(a.ink), hex_rgb(a.page)

    lum = np.asarray(shot).astype(int).mean(axis=2)
    mask = np.zeros((H, W), dtype=np.uint8)

    def keep_white(y0, y1, x0, x1, th=200):
        y0, y1, x0, x1 = P(y0), P(y1), P(x0), P(x1)
        mask[y0:y1, x0:x1] = np.maximum(mask[y0:y1, x0:x1], (lum[y0:y1, x0:x1] > th).astype(np.uint8) * 255)

    keep_white(0, 230, 0, 924, 175)
    for y0, y1 in [(1050, 1160), (1200, 1312), (1358, 1468), (1512, 1625)]:
        keep_white(y0, y1, 826, 898)
    ui_mask = Image.fromarray(mask)

    frame = Image.open(a.frame).convert('RGB')
    fill = max(W / frame.width, NAV / frame.height)
    fw, fh = int(frame.width * fill + .5), int(frame.height * fill + .5)
    fx, fy = (fw - W) // 2, (fh - NAV) // 2
    screen = frame.resize((fw, fh), Image.LANCZOS).crop((fx, fy, fx + W, fy + NAV))
    to_unit = lambda fy_px: (fy_px * fh / frame.height - fy) / k
    to_unit_x = lambda fx_px: (fx_px * fw / frame.width - fx) / k
    cx, cy = frame.width // 2, int(frame.height * 0.2)
    dark = np.asarray(frame.convert('RGB').crop((cx - 60, cy - 60, cx + 60, cy + 60))).mean() * 3 < 300

    def gradient(h, top, bottom):
        col = np.linspace(top, bottom, h).astype(np.uint8)
        return Image.fromarray(np.repeat(col[:, None], W, axis=1))

    can = Image.new('RGB', (W, H), 'black')
    can.paste(screen, (0, 0))
    can.paste(shot.crop((0, NAV, W, H)), (0, NAV))
    shade = Image.new('L', (W, H), 0)
    shade.paste(gradient(P(300), 120, 0), (0, 0))
    shade.paste(gradient(NAV - P(1380), 0, 150), (0, P(1380)))
    hx = np.linspace(0, 1, W - P(680)) ** 1.6
    vy = np.clip(np.linspace(0, 1, NAV - P(820)) / 0.25, 0, 1)
    sh = np.asarray(shade).copy()
    sh[P(820):NAV, P(680):W] = np.maximum(sh[P(820):NAV, P(680):W], (110 * vy[:, None] * hx[None, :]).astype(np.uint8))
    can = Image.composite(Image.new('RGB', (W, H), ink), can, Image.fromarray(sh))
    if not a.plain:
        zm = Image.new('L', (W, H), 0)
        zd = ImageDraw.Draw(zm)
        for box in [(0, 0, W, P(230)), (P(780), P(840), W, NAV), (0, P(1490), P(780), NAV)]:
            zd.rectangle(box, fill=190)
        can = Image.composite(Image.new('RGB', (W, H), (78, 84, 96)), can, zm)

    text = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    td = ImageDraw.Draw(text)
    td.text((P(30), P(1520)), a.account, font=load_font(None, P(36), 'Semibold'), fill='white')
    body = load_font(None, P(31))
    words, lines, cur, used = a.caption.split(), [], '', 0
    for w in words:
        trial = (cur + ' ' + w).strip()
        if td.textlength(trial, font=body) <= P(720):
            cur = trial
            used += 1
        else:
            if cur:
                lines.append(cur)
            cur = w
            if len(lines) == 2:
                break
            used += 1
    if len(lines) < 2 and cur:
        lines.append(cur)
    if lines:
        more = ' ... more' if used < len(words) else ''
        while more and lines[-1] and td.textlength(lines[-1] + more, font=body) > P(720):
            lines[-1] = lines[-1].rsplit(' ', 1)[0] if ' ' in lines[-1] else lines[-1][:-1]
        lines[-1] += more
    for i, line in enumerate(lines):
        td.text((P(30), P(1580) + i * P(46)), line, font=body, fill='white')
    td.text((P(30), P(1598) + max(1, len(lines)) * P(46)), f'original sound - {a.account}', font=load_font(None, P(28)), fill='white')
    glyphs = Image.fromarray(np.maximum(mask, np.asarray(text.split()[3])))
    halo = glyphs.filter(ImageFilter.GaussianBlur(P(3))).point(lambda v: int(min(255, v * 2.2) * 0.8))
    can = Image.composite(Image.new('RGB', (W, H), (0, 0, 0)), can, halo)
    can = Image.composite(shot, can, ui_mask).convert('RGBA')
    can.alpha_composite(text)

    def avatar(size):
        if a.icon:
            img = Image.open(a.icon).convert('RGBA').resize((size, size))
        else:
            img = Image.new('RGBA', (size, size), hex_rgb(a.accent))
            ImageDraw.Draw(img).text((size / 2, size / 2), a.account[:1].upper(), font=load_font(None, int(size * 0.5), 'Semibold'), fill='white', anchor='mm')
        m = Image.new('L', (size, size), 0)
        ImageDraw.Draw(m).ellipse((0, 0, size - 1, size - 1), fill=255)
        out = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        out.paste(img, (0, 0), m)
        return out

    d = ImageDraw.Draw(can)
    cx, cy, r = P(851), P(923), P(50)
    d.ellipse((cx - r - P(4), cy - r - P(4), cx + r + P(4), cy + r + P(4)), fill=(150, 150, 150))
    d.ellipse((cx - r - P(3), cy - r - P(3), cx + r + P(3), cy + r + P(3)), fill='white')
    can.alpha_composite(avatar(2 * r), (cx - r, cy - r))
    d.ellipse((cx - P(22), P(948), cx + P(22), P(992)), fill=(254, 44, 85))
    d.text((cx, P(968)), '+', font=load_font(None, P(38), 'Semibold'), fill='white', anchor='mm')
    sx, sy, sr = P(851), P(1722), P(42)
    d.ellipse((sx - sr, sy - sr, sx + sr, sy + sr), fill=(30, 30, 30))
    can.alpha_composite(avatar(P(46)), (sx - P(23), sy - P(23)))
    phone_img = can.convert('RGB')

    if a.plain:
        phone_img.save(a.out, optimize=True)
        print(a.out)
        return

    scale, CW, px, py = 0.82, 1440, 60, 270
    pm = Image.new('L', phone_img.size, 0)
    ImageDraw.Draw(pm).rounded_rectangle((0, 0, W - 1, H - 1), radius=P(90), fill=255)
    phone = Image.new('RGBA', phone_img.size, (0, 0, 0, 0))
    phone.paste(phone_img, (0, 0), pm)
    phone = phone.resize((int(W * scale), int(H * scale)), Image.LANCZOS)
    out = Image.new('RGB', (CW, py + phone.height + 70), page)
    shadow = Image.new('L', (phone.width + 200, phone.height + 200), 0)
    ImageDraw.Draw(shadow).rounded_rectangle((100, 116, phone.width + 100, phone.height + 116), radius=int(P(90) * scale), fill=60)
    out.paste(Image.new('RGB', shadow.size, ink), (px - 100, py - 100), shadow.filter(ImageFilter.GaussianBlur(24)))
    out.paste(phone, (px, py), phone)
    d = ImageDraw.Draw(out)
    s = lambda v: int(P(v) * scale)
    display = lambda size: load_font(a.font_display, size, 'Bold')
    legend_font = load_font(a.font_body, 52, 'Medium')
    covered, clear = (a.legend.split(',', 1) + [''])[:2]
    d.text((60, 56), a.title, font=display(62), fill=ink)
    d.rounded_rectangle((60, 156, 112, 208), radius=10, fill=(92, 98, 110))
    d.text((130, 182), covered, font=legend_font, fill=ink, anchor='lm')
    lx2 = 130 + int(d.textlength(covered, font=legend_font)) + 60
    accent = hex_rgb(a.accent)
    d.rounded_rectangle((lx2, 158, lx2 + 52, 206), radius=10, outline=accent, width=7)
    d.text((lx2 + 70, 182), clear, font=legend_font, fill=ink, anchor='lm')

    words_bottom = max(300, min(1470, to_unit(a.words_bottom) + 30))
    edge = hex_rgb(a.accent_light) if dark else accent
    top_y, x_r, x_n, y_step, x_l = py + s(231), px + phone.width - s(18), px + s(768), py + s(828), px + s(26)
    d.line([(x_l, top_y), (x_r, top_y), (x_r, y_step), (x_n, y_step), (x_n, py + s(words_bottom)), (x_l, py + s(words_bottom)), (x_l, top_y)], fill=edge, width=7, joint='curve')

    def pill(xy, label):
        f = display(52)
        l, t, rr, b = d.textbbox(xy, label, font=f, anchor='mm')
        d.rounded_rectangle((l - 22, t - 14, rr + 22, b + 14), radius=(b - t + 28) // 2, fill=ink)
        d.text(xy, label, font=f, fill='white', anchor='mm')

    if a.picture_x is None:
        x0, y0, x1, y1 = px + s(26), py + s(words_bottom + 22), px + s(770), py + s(1474)
        dash_colour = (255, 255, 255) if dark else ink
        for ax, ay, bx, by in [(x0, y0, x1, y0), (x1, y0, x1, y1), (x1, y1, x0, y1), (x0, y1, x0, y0)]:
            length = max(abs(bx - ax), abs(by - ay))
            for i in range(int(length // 42) + 1):
                t0, t1 = i * 42 / length, min(1, (i * 42 + 26) / length)
                if t0 < 1:
                    d.line((ax + (bx - ax) * t0, ay + (by - ay) * t0, ax + (bx - ax) * t1, ay + (by - ay) * t1), fill=dash_colour, width=5)
        pill((px + s(330), py + s((words_bottom + 1496) / 2)), a.empty_label)
    else:
        my, tip = py + s(1290), px + s(to_unit_x(a.picture_x))
        pill((px + s(250), my), a.picture_label)
        d.line((px + s(420), my, tip, my), fill='white', width=5)
        d.ellipse((tip - 11, my - 11, tip + 11, my + 11), fill='white')

    tabs, ours, buttons, caption = (a.labels.split(',') + ['', '', '', ''])[:4]
    lx, label_font = px + phone.width + 44, display(58)
    rows = [(tabs, 110, ink, (px + phone.width - 4, py + s(110))),
            (ours, 560, accent, (x_r, py + s(560))),
            (buttons, 1230, ink, (px + phone.width - 4, py + s(1230))),
            (caption, 1785, ink, (px + s(745), py + s(1785)))]
    d.line((px + s(745), py + s(1600), px + s(745), py + s(1785)), fill=ink, width=5)
    d.ellipse((px + s(745) - 11, py + s(1600) - 11, px + s(745) + 11, py + s(1600) + 11), fill=ink)
    for label, y, colour, (ax, ay) in rows:
        if not label:
            continue
        d.line((ax, ay, lx - 18, py + s(y)), fill=colour, width=5)
        if label != caption:
            d.ellipse((ax - 11, ay - 11, ax + 11, ay + 11), fill=colour)
        d.text((lx, py + s(y)), label, font=label_font, fill=colour, anchor='lm')
    out.save(a.out, optimize=True)
    print(a.out)


if __name__ == '__main__':
    main()
