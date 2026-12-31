"""Draw a vehicle controls panel over voice_cut.py's frames, its state keyed to spoken phrases.

  python3 controls_panel.py panel.json plan.json OUT_DIR

Run after `voice_cut.py plan.json OUT_DIR` (needs OUT_DIR/f_*.jpg and OUT_DIR/timeline.json) and before the
ffmpeg mux. The frames are edited in place, so re-run voice_cut.py first to start again; a second run on the
same frames is refused. Paths in panel.json are relative to the panel file; the plan's "words" is read the same
way voice_cut.py reads it. controls_panel.example.json beside this script is a starter.

Panel keys:

  {
    "fps": 30, "size": [1080, 1920],
    "box": [60, 1170, 1020, 1500],        panel rectangle in frame pixels; the layout scales to its width
    "labels": {"clutch": "CLUTCH", "brake": "BRAKE", "gas": "GAS", "gear": "GEAR", "handbrake": "HANDBRAKE",
               "hb_up": "UP", "hb_down": "DOWN", "horn": "HORN!"},
    "colors": {"accent": [255, 196, 0], "panel": [14, 32, 66], "idle": [150, 160, 172], "alert": [230, 40, 40]},
    "shots": {
      "the shot's at string": {
        "keys": [[0, {"clutch": 1, "gas": 0, "on": ["clutch"]}], ["speaks this phrase", {"gear": "1", "on": ["gear"]}]],
        "ring": {"last": 0.7, "xy": [520, 1010], "text": "LOOK HERE"}
      }
    }
  }

A shot is keyed by its "at" string exactly as written in the plan; shots with no entry show no panel. A key is
[when, state]: a number is seconds from the shot's start, a string is a phrase heard in the voice after the
shot's start ("a|b" accepts either wording). State persists across keys and shots until changed:

  clutch, brake, gas   0 to 1 press depth; the pedal fills and sinks, easing over "ease" seconds (default 0.4)
  gear                 manual: "1".."5", "R", "N"; automatic: "P", "R", "N", "D" (with "auto": true)
  auto                 true draws the PRND column and hides the clutch pedal
  hb                   true = handbrake up, false = down
  horn                 true shows a pulsing horn pill above the panel
  glow                 true pulses a ring on the clutch (the biting point)
  cap                  caption pill above the panel; "" or null clears it
  on                   the controls lit; the rest dim. Names: clutch, brake, gas, gear, hb. [] dims all; omitted lights all

"ring" draws a pulsing ring at frame pixel "xy" (with an optional caption pill) for the last "last" seconds of the shot.
"""
from __future__ import annotations

import json
import math
import pathlib
import re
import sys

from PIL import Image, ImageDraw, ImageFont

PANEL = pathlib.Path(sys.argv[1]).resolve()
PLAN = pathlib.Path(sys.argv[2]).resolve()
OUT = pathlib.Path(sys.argv[3]).resolve()
CFG = json.loads(PANEL.read_text())
FPS = CFG.get("fps") or json.loads(PLAN.read_text()).get("fps", 30)
W, H = CFG.get("size", [1080, 1920])
X0, Y0, X1, Y1 = CFG.get("box", [60, 1170, 1020, 1500])
K = (X1 - X0) / 960
S = 2
LABELS = {"clutch": "CLUTCH", "brake": "BRAKE", "gas": "GAS", "gear": "GEAR", "handbrake": "HANDBRAKE",
          "hb_up": "UP", "hb_down": "DOWN", "horn": "HORN!", **CFG.get("labels", {})}
COL = {"accent": (255, 196, 0), "panel": (14, 32, 66), "idle": (150, 160, 172), "alert": (230, 40, 40), **{k: tuple(v) for k, v in CFG.get("colors", {}).items()}}
WHITE = (255, 255, 255)
GATE = {"1": (0, 0), "2": (0, 1), "3": (1, 0), "4": (1, 1), "5": (2, 0), "R": (2, 1), "N": (1, 0.5)}
FONTS = [p for p in ("/System/Library/Fonts/Supplemental/Arial Black.ttf", "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
                     "C:/Windows/Fonts/ariblk.ttf", "C:/Windows/Fonts/arialbd.ttf",
                     "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/TTF/DejaVuSans-Bold.ttf",
                     "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf") if pathlib.Path(p).exists()]


def font(size):
    n = max(8, int(size * K * S))
    if not FONTS:
        try:
            return ImageFont.load_default(n)
        except TypeError:
            sys.exit("no TrueType font found: install DejaVu fonts or Pillow 10.1 or later")
    return ImageFont.truetype(FONTS[0], n)


def px(x, y):
    return ((X0 + x * K) * S, (Y0 + y * K) * S)


def box(x0, y0, x1, y1):
    return (*px(x0, y0), *px(x1, y1))


def rgba(c, a=255):
    return tuple(c) + (a,)


def lerp(a, b, u):
    return a + (b - a) * max(0.0, min(1.0, u))


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def state_at(keys, t):
    st = {"clutch": 0.0, "brake": 0.0, "gas": 0.0}
    for tk, k in keys:
        if t < tk:
            break
        u = (t - tk) / max(k.get("ease", 0.4), 1e-3)
        for n in ("clutch", "brake", "gas"):
            if n in k:
                st[n] = lerp(st[n], k[n], u)
        st.update({n: v for n, v in k.items() if n not in ("clutch", "brake", "gas", "ease")})
    return st


def pill(d, cx, cy, text, fill, fg, size=40):
    f = font(size)
    tw = d.textlength(text, font=f)
    x, y = px(cx, cy)
    pad, half = 26 * K * S, 34 * K * S
    d.rounded_rectangle((x - tw / 2 - pad, y - half, x + tw / 2 + pad, y + half), radius=20 * K * S, fill=fill)
    d.text((x, y), text, font=f, fill=fg, anchor="mm")


def draw_panel(im, st, t):
    ov = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    accent, idle, navy, alert = COL["accent"], COL["idle"], COL["panel"], COL["alert"]
    d.rounded_rectangle(box(0, 0, 960, (Y1 - Y0) / K), radius=34 * K * S, fill=rgba(navy, 225), outline=rgba(WHITE, 90), width=max(1, int(3 * K * S)))
    on = st.get("on")
    lit = lambda n: 255 if on is None or n in on else 80
    auto = bool(st.get("auto"))
    for i, name in enumerate(("clutch", "brake", "gas")):
        if auto and name == "clutch":
            continue
        v, al = st.get(name, 0.0), lit(name)
        cx = 90 + i * 150
        top = 45 + 38 * v
        bot = top + 150 - 20 * v
        d.rounded_rectangle(box(cx - 48, top, cx + 48, bot), radius=16 * K * S, fill=rgba(idle, al))
        ft = bot
        if v > 0.02:
            ft = bot - (bot - top) * v
            d.rounded_rectangle(box(cx - 48, ft, cx + 48, bot), radius=16 * K * S, fill=rgba(accent, al))
        if name == "clutch" and 0.3 < v < 0.75:
            d.text(px(cx + 66, ft), "\u00bd", font=font(30), fill=rgba(accent), anchor="lm")
        for j in range(3):
            yy = top + 40 + j * 32
            d.line((*px(cx - 30, yy), *px(cx + 30, yy)), fill=(40, 40, 40, 120), width=max(1, int(5 * K * S)))
        d.text(px(cx, 292), LABELS[name], font=font(30), fill=rgba(WHITE, al), anchor="mm")
        if name == "clutch" and st.get("glow"):
            p = 0.5 + 0.5 * math.sin(t * 9)
            r = 92 + 10 * p
            d.ellipse(box(cx - r, 130 - r, cx + r, 130 + r), outline=rgba(accent, int(140 + 115 * p)), width=max(1, int(7 * K * S)))
    gx, gy, ga = 580, 80, lit("gear")
    gear = st.get("gear", "N")
    if auto:
        for j, g in enumerate("PRND"):
            sel = gear == g
            d.text(px(gx + 60, gy + 2 + j * 46), g, font=font(44 if sel else 34), fill=rgba(accent if sel else idle, ga), anchor="mm")
    else:
        for c in range(3):
            d.line((*px(gx + c * 60, gy), *px(gx + c * 60, gy + 140)), fill=rgba(idle, ga), width=max(1, int(6 * K * S)))
        d.line((*px(gx, gy + 70), *px(gx + 120, gy + 70)), fill=rgba(idle, ga), width=max(1, int(6 * K * S)))
        for g, (c, r) in GATE.items():
            if g != "N":
                d.text(px(gx + c * 60, gy - 22 + r * 184), g, font=font(24), fill=rgba(idle, ga), anchor="mm")
        c, r = GATE.get(gear, GATE["N"])
        x, y = gx + c * 60, gy + r * 140
        d.ellipse(box(x - 24, y - 24, x + 24, y + 24), fill=rgba(accent, ga), outline=rgba(WHITE, ga), width=max(1, int(4 * K * S)))
        d.text(px(x, y), gear, font=font(26), fill=rgba(navy, ga), anchor="mm")
    d.text(px(gx + 60, 292), LABELS["gear"], font=font(30), fill=rgba(WHITE, ga), anchor="mm")
    hx, hy, ha = 845, 230, lit("hb")
    up = bool(st.get("hb"))
    ang = math.radians(-62 if up else -12)
    tip = (hx + 130 * math.cos(ang), hy + 130 * math.sin(ang))
    hcol = alert if up else (accent if on and "hb" in on else idle)
    d.line((*px(hx, hy), *px(*tip)), fill=rgba(hcol, ha), width=max(1, int(18 * K * S)))
    d.ellipse(box(hx - 16, hy - 16, hx + 16, hy + 16), fill=rgba(WHITE, ha))
    d.text(px(hx + 40, 45), LABELS["hb_up"] if up else LABELS["hb_down"], font=font(26), fill=rgba(hcol, ha), anchor="mm")
    d.text(px(hx + 20, 292), LABELS["handbrake"], font=font(24), fill=rgba(WHITE, ha), anchor="mm")
    if st.get("horn"):
        p = 0.5 + 0.5 * math.sin(t * 14)
        pill(d, 480, -50, LABELS["horn"], rgba(accent), rgba(navy), 40 + 6 * p)
    if st.get("cap"):
        pill(d, 480, -130 if st.get("horn") else -60, st["cap"], rgba(WHITE, 245), rgba(navy), 36)
    ov = ov.resize((W, H), Image.LANCZOS)
    im.paste(ov, (0, 0), ov)
    return im


def ring(im, xy, t, text):
    ov = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    p = 0.5 + 0.5 * math.sin(t * 8)
    r = 70 + 12 * p
    x, y = xy
    d.ellipse(((x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S), outline=rgba(COL["accent"]), width=int(9 * S))
    if text:
        f = font(40)
        tw = d.textlength(text, font=f)
        cx, cy, pad, half = W / 2 * S, CFG.get("ring_text_y", 430) * S, 26 * K * S, 34 * K * S
        d.rounded_rectangle((cx - tw / 2 - pad, cy - half, cx + tw / 2 + pad, cy + half), radius=20 * K * S, fill=rgba(COL["accent"]))
        d.text((cx, cy), text, font=f, fill=rgba(COL["panel"]), anchor="mm")
    ov = ov.resize((W, H), Image.LANCZOS)
    im.paste(ov, (0, 0), ov)
    return im


def main():
    plan = json.loads(PLAN.read_text())
    tl = json.loads((OUT / "timeline.json").read_text())
    marker = OUT / ".panel_applied"
    if marker.exists() and marker.stat().st_mtime >= (OUT / "timeline.json").stat().st_mtime:
        sys.exit("panel already drawn on these frames: re-run voice_cut.py to redraw them first")
    segs = json.loads((PLAN.parent / plan["words"]).read_text())
    words = [(norm(w["word"]), w["start"]) for sg in segs for w in sg.get("words", []) if norm(w["word"])]

    def heard(phrase, after):
        for alt in phrase.split("|"):
            toks = [norm(x) for x in alt.split()]
            for i in range(len(words) - len(toks) + 1):
                if words[i][1] >= after - 0.05 and all(words[i + k][0] == toks[k] for k in range(len(toks))):
                    return words[i][1]
        sys.exit(f"phrase not heard after {after:.2f}s: {phrase!r}")

    keys, spans, rings = [], [], []
    for shot, cut in zip(plan["shots"], tl["cuts"]):
        cfg = CFG["shots"].get(shot["at"])
        if cfg is None:
            continue
        spans.append((cut["start"], cut["end"]))
        for when, state in cfg.get("keys", []):
            keys.append([cut["start"] + when if isinstance(when, (int, float)) else heard(when, cut["start"]), state])
        if cfg.get("ring"):
            r = cfg["ring"]
            rings.append((cut["end"] - r["last"], cut["end"], r["xy"], r.get("text", "")))
    keys.sort(key=lambda k: k[0])
    frames = sorted(OUT.glob("f_*.jpg"))
    for f in frames:
        t = int(f.stem[2:]) / FPS
        show = any(a <= t < b for a, b in spans)
        active = [r for r in rings if r[0] <= t < r[1]]
        if not show and not active:
            continue
        im = Image.open(f).convert("RGB")
        if show:
            im = draw_panel(im, state_at(keys, t), t)
        for _, _, xy, text in active:
            im = ring(im, xy, t, text)
        im.save(f, quality=90)
    marker.write_text("done")
    print("panel drawn on", len(spans), "shots,", len(frames), "frames checked")


if __name__ == "__main__":
    main()
