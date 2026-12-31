"""Cut a narrated film where every shot starts on a spoken phrase, so a new voice-over re-times every cut.

  python3 voice_cut.py plan.json OUT_DIR              # all frames into OUT_DIR, plus OUT_DIR/timeline.json
  ONLY=1.0,15.5 python3 voice_cut.py plan.json OUT_DIR   # check stills at those seconds only
  SHOTS=5,6 python3 voice_cut.py plan.json PATCH_DIR     # those shots' frames only (counted from 0), into an empty folder
  The full pipeline (word timings, sound, mux, verify) is in references/exact-motion-restyle.md § Cutting to a voice-over;
  voice_cut.example.json beside this script is a starter plan.

The word timings are Whisper's "segments" list with word_timestamps on (MLX Whisper or faster-whisper).
Paths in the plan are relative to the plan file. Plan keys:

  {
    "words": "words.json",
    "fps": 30, "size": [1080, 1920], "tail": 2.8,
    "logo": {"image": "logo.png", "text": "BRAND"},                     optional top-left badge
    "end_card": {"title": "BRAND", "lines": ["Area"], "button": "WhatsApp 01x-xxx xxxx"},   optional
    "subtitles": {"y": 1170, "fix": {"misheard": "right"}, "skip": ["Terima kasih"]},     "y": null = none
    "red_banners": ["SENTUH = GAGAL"],
    "shots": [
      {"at": "kenapa ramai gagal", "clip": "crane.mp4", "from": 0.3, "to": 3.0, "banner": "HOOK TEXT"},
      {"at": "nampak senang je|kotak dia besar", "still": "a.jpg", "zoom": [1.0, 1.12], "pan": [0, 0]},
      {"at": "tiga gerakan", "clip": "track.mp4", "banner": "1 DEPAN", "banner_at": "depan undur"},
      {"at": "undur depan", "clip": "gear.mp4", "from": 2.9, "to": 4.15, "banner": "1 DEPAN · 2 UNDUR"},
      {"at": "paling ramai", "freeze": "fail.mp4", "t": 4.6, "tint": [220, 30, 30, 0.08]},
      {"at": "sentuh terus gagal", "still": "tyre.jpg", "flash": 3, "sub_y": 560}
    ]
  }

"at" is a phrase from the narration; "a|b" accepts either wording, so an old and a re-recorded voice both
resolve, and a phrase never heard stops the run with its name. Each shot runs from its phrase to the next
shot's phrase. A banner that starts with the previous shot's banner carries over without sliding in again,
so a list can build across fast cuts. Shot keys beyond the example: "zoom" [start, end] scale (clips and
freezes default [1, 1], stills [1, 1.12]); "strict_speed": true (or STRICT_SPEED=1) exits non-zero when a clip's window
stretches outside 0.67 to 1.5x its shot, which is otherwise a warning per shot; "pan" [x, y] drift, each unit 5% of the picture over the shot;
"tint" [r, g, b, alpha 0-1]; "flash" seconds of a blinking red wash from the shot's start; "sub_y" the
subtitle centre for this shot, null for none; "no_subs": true hides them too; "chip" a progress pill
("BUKIT 1/5") beside the logo badge. A banner is set at 70 px (about 50 px caps), wrapped as one text
inside the TikTok safe zone (the whole box, padding included, within x 90 to 900 of a 1080 frame, clear of the
right-side buttons; a box that would pass 900 slides left, a single word too wide for it shrinks the font), so "\n" no longer forces a break: join words that must stay on one line
with "~" ("1~DEPAN 2~UNDUR"). It slides in fully opaque, since an alpha fade over sky turns red violet.
"""
from __future__ import annotations

import glob
import json
import math
import os
import pathlib
import re
import shutil
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

PLAN = pathlib.Path(sys.argv[1]).resolve()
OUT = pathlib.Path(sys.argv[2]).resolve()
BASE = PLAN.parent
P = json.loads(PLAN.read_text())
W, H = P.get("size", [1080, 1920])
FPS = P.get("fps", 30)
FONTS = [p for p in ("/System/Library/Fonts/Supplemental/Arial Black.ttf", "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
                     "C:/Windows/Fonts/ariblk.ttf", "C:/Windows/Fonts/arialbd.ttf",
                     "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/TTF/DejaVuSans-Bold.ttf",
                     "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf") if pathlib.Path(p).exists()]


def font(size, heavy=True):
    if not FONTS:
        try:
            return ImageFont.load_default(size)
        except TypeError:
            sys.exit("no TrueType font found: install DejaVu fonts or Pillow 10.1 or later")
    return ImageFont.truetype(FONTS[0] if heavy else FONTS[min(1, len(FONTS) - 1)], size)


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


SUB = P.get("subtitles", {})
segs = [s for s in json.loads((BASE / P["words"]).read_text())
        if s["text"].strip() and not any(k in s["text"] for k in SUB.get("skip", []))]
words = [(norm(w["word"]), w["start"]) for s in segs for w in s.get("words", []) if norm(w["word"])]
VOICE_END = segs[-1]["end"]
DUR = round(VOICE_END + P.get("tail", 2.8), 2)


def find(phrase, after=0.0):
    hits = []
    for alt in phrase.split("|"):
        toks = [norm(x) for x in alt.split()]
        for i in range(len(words) - len(toks) + 1):
            if words[i][1] + 1e-6 >= after and all(words[i + k][0] == toks[k] for k in range(len(toks))):
                hits.append(words[i][1])
                break
    if not hits:
        sys.exit(f"phrase not heard after {after:.2f}s: {phrase!r} (check the transcript or add an alternative with |)")
    return min(hits)


def fit(im, zoom=1.0):
    iw, ih = im.size
    s = max(W / iw, H / ih) * zoom
    im = im.resize((int(iw * s + 0.5), int(ih * s + 0.5)), Image.LANCZOS)
    x, y = (im.size[0] - W) // 2, (im.size[1] - H) // 2
    return im.crop((x, y, x + W, y + H))


_frames = {}


def drop_superseded(src, st):
    current = f"{src.stem}-{int(st.st_mtime)}-{st.st_size}-"
    for note in (OUT / ".frames").glob("*/source.txt"):
        if note.read_text(encoding="utf-8") == os.path.abspath(src) and not note.parent.name.startswith(current):
            shutil.rmtree(note.parent, ignore_errors=True)


def frames_of(clip):
    if clip not in _frames:
        src = BASE / clip
        if src.is_dir():
            fs = sorted(glob.glob(str(src / "*.jpg")) + glob.glob(str(src / "*.png")))
        else:
            st = src.stat()
            cache = OUT / ".frames" / f"{src.stem}-{int(st.st_mtime)}-{st.st_size}-{FPS}"
            if not cache.is_dir():
                part = cache.with_name(cache.name + ".part")
                shutil.rmtree(part, ignore_errors=True)
                part.mkdir(parents=True)
                (part / "source.txt").write_text(os.path.abspath(src), encoding="utf-8")
                subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", str(src), "-vf", f"fps={FPS}",
                                "-q:v", "3", str(part).replace("%", "%%") + "/%05d.jpg"], check=True)
                part.rename(cache)
                drop_superseded(src, st)
            fs = sorted(glob.glob(str(cache / "*.jpg")))
        if not fs:
            sys.exit(f"no frames for {clip}")
        _frames[clip] = fs
    return _frames[clip]


def clip_source(shot, zoom):
    fs = frames_of(shot["clip"])
    a, b = shot.get("from", 0.0), shot.get("to", (len(fs) - 1) / FPS)

    def f(p):
        i = int(round((a + p * (b - a)) * FPS))
        return fit(Image.open(fs[max(0, min(len(fs) - 1, i))]).convert("RGB"), lerp(zoom, p))
    return f


def freeze_source(shot, zoom):
    fs = frames_of(shot["freeze"])
    im = Image.open(fs[min(len(fs) - 1, int(shot.get("t", 0) * FPS))]).convert("RGB")
    return lambda p: fit(im, lerp(zoom, p))


def still_source(shot, zoom):
    im = Image.open(BASE / shot["still"]).convert("RGB")
    iw, ih = im.size
    base = max(W / iw, H / ih)
    pan = shot.get("pan", [0, 0])

    def g(p):
        z = lerp(zoom, p)
        cw, ch = W / (base * z), H / (base * z)
        cx = min(max(iw / 2 + pan[0] * p * iw * 0.05, cw / 2), iw - cw / 2)
        cy = min(max(ih / 2 + pan[1] * p * ih * 0.05, ch / 2), ih - ch / 2)
        return im.resize((W, H), Image.LANCZOS, box=(cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2))
    return g


def lerp(pair, p):
    return pair[0] + (pair[1] - pair[0]) * p


def source(shot):
    if "clip" in shot:
        return clip_source(shot, shot.get("zoom", [1.0, 1.0]))
    if "freeze" in shot:
        return freeze_source(shot, shot.get("zoom", [1.0, 1.0]))
    return still_source(shot, shot.get("zoom", [1.0, 1.12]))


PATCHING = "SHOTS" in os.environ


def picked_shots():
    if not PATCHING:
        return set(range(len(P["shots"])))
    raw = os.environ["SHOTS"]
    if os.environ.get("ONLY"):
        sys.exit("set SHOTS or ONLY, not both")
    try:
        picked = {int(x) for x in raw.split(",")}
    except ValueError:
        sys.exit(f"SHOTS takes shot numbers such as 5,6, not {raw!r}")
    if not picked <= set(range(len(P["shots"]))):
        sys.exit(f"SHOTS={raw}: this plan's shots run from 0 to {len(P['shots']) - 1}")
    return picked


PICKED = picked_shots()
shots = []
after = 0.0
for i, s in enumerate(P["shots"]):
    start = 0.0 if i == 0 else find(s["at"], after) - 0.08
    bstart = find(s["banner_at"], start) if s.get("banner_at") else start
    shots.append({**s, "start": start, "bstart": bstart, "src": source(s) if i in PICKED else None})
    after = start + 0.1
for i, s in enumerate(shots):
    s["end"] = shots[i + 1]["start"] if i + 1 < len(shots) else DUR

SPEED_MIN, SPEED_MAX = 0.67, 1.5


def check_speeds():
    bad = 0
    for i, s in enumerate(shots):
        if "clip" not in s or i not in PICKED:
            continue
        fs = frames_of(s["clip"])
        a, b = s.get("from", 0.0), s.get("to", (len(fs) - 1) / FPS)
        length, window = s["end"] - s["start"], b - a
        speed = window / length if length > 0 else float("inf")
        if SPEED_MIN <= speed <= SPEED_MAX:
            continue
        bad += 1
        fits = a + length <= (len(fs) - 1) / FPS
        hint = f"; suggest to={a + length:.2f}" if fits else "; file too short for a window this long, pick another clip or from"
        print(f"speed warning: shot {i} at {s['at']!r} clip {s['clip']} window {a:.2f}-{b:.2f} ({window:.2f}s) "
              f"shot {length:.2f}s plays {speed:.2f}x{hint}", file=sys.stderr)
    print(f"speed check: {bad} of {sum('clip' in shots[i] for i in PICKED)} clip shots outside {SPEED_MIN} to {SPEED_MAX}x", file=sys.stderr)
    if bad and (P.get("strict_speed") or os.environ.get("STRICT_SPEED") == "1"):
        sys.exit(f"strict speed: {bad} shot(s) stretched past {SPEED_MIN} to {SPEED_MAX}x; fix the windows or unset strict_speed / STRICT_SPEED")


check_speeds()

subs = []
for s in segs:
    t = s["text"].strip()
    for k, v in SUB.get("fix", {}).items():
        t = re.sub(rf"\b{re.escape(k)}\b", v, t)
    subs.append((s["start"], s["end"], t))

RED = set(P.get("red_banners", []))
NAVY, YELLOW, RED_C, INK = (10, 30, 80), (255, 201, 60), (220, 30, 30), (20, 25, 45)
LOGO = P.get("logo")
LOGO_IM = Image.open(BASE / LOGO["image"]).convert("RGBA") if LOGO and LOGO.get("image") else None


def wrap(text, f, maxw, d):
    wide = lambda t: d.textlength(t.replace("~", " "), font=f)
    lines = [""]
    for w in text.split():
        test = (lines[-1] + " " + w).strip()
        if not lines[-1] or wide(test) <= maxw:
            lines[-1] = test
        else:
            lines.append(w)
    if len(lines) == 2:
        ws = text.split()
        best = min((abs(wide(" ".join(ws[:n])) - wide(" ".join(ws[n:]))), n) for n in range(1, len(ws)))
        cand = [" ".join(ws[:best[1]]), " ".join(ws[best[1]:])]
        if max(wide(c) for c in cand) <= maxw:
            lines = cand
    return lines


def badge(im):
    d = ImageDraw.Draw(im, "RGBA")
    f = font(30)
    text = LOGO.get("text", "")
    tw = d.textlength(text, font=f)
    pad = 96 if LOGO_IM else 40
    d.rounded_rectangle((36, 236, 36 + pad + tw, 316), radius=40, fill=(255, 255, 255, 235))
    if LOGO_IM:
        small = LOGO_IM.resize((64, 64), Image.LANCZOS)
        im.paste(small, (50, 244), small)
    d.text((36 + pad - 8, 276), text, font=f, fill=NAVY, anchor="lm")


def chip(im, text):
    d = ImageDraw.Draw(im, "RGBA")
    f = font(34)
    tw = d.textlength(text, font=f)
    x1 = W - 120
    d.rounded_rectangle((x1 - tw - 56, 240, x1, 312), radius=36, fill=(16, 85, 171, 245))
    d.text((x1 - 28, 276), text, font=f, fill=(255, 255, 255), anchor="rm")


SAFE_LEFT, SAFE_RIGHT, BANNER_PAD = 90, 900, 80


def banner_layout(text, d, size=70):
    limit = SAFE_RIGHT - SAFE_LEFT - BANNER_PAD
    words = text.split()
    while size > 40 and max(d.textlength(w.replace("~", " "), font=font(size)) for w in words) > limit:
        size -= 2
    f = font(size)
    lines = [l.replace("~", " ") for l in wrap(" ".join(words), f, limit, d)]
    boxw = max(d.textlength(l, font=f) for l in lines) + BANNER_PAD
    x0 = min(max((W - boxw) / 2, SAFE_LEFT), SAFE_RIGHT - boxw)
    return f, size, lines, boxw, x0


def banner(im, text, age, carried):
    d = ImageDraw.Draw(im, "RGBA")
    k = 1.0 if carried else min(1.0, max(0.0, age) / 0.22)
    k = 1 - (1 - k) ** 3
    f, size, lines, maxw, x0 = banner_layout(text, d)
    lh = int(size * 1.16)
    y0 = 380 - int((1 - k) * 70)
    red = text in RED
    d.rounded_rectangle((x0, y0, x0 + maxw, y0 + lh * len(lines) + 46), radius=28, fill=(RED_C if red else YELLOW) + (255,))
    ink = (255, 255, 255) if red else INK
    for i, l in enumerate(lines):
        d.text((x0 + maxw / 2, y0 + 23 + lh * i + lh / 2), l, font=f, fill=ink + (255,), anchor="mm")


def end_card(im, age):
    card = P["end_card"]
    k = min(1.0, max(0.0, age) / 0.4)
    im = Image.blend(im, Image.new("RGB", im.size, NAVY), 0.55 * k)
    d = ImageDraw.Draw(im, "RGBA")
    lines = card.get("lines", [])
    hgt = (290 if LOGO_IM else 60) + 90 + 60 * len(lines) + (120 if card.get("button") else 0) + 40
    y = (H - hgt) // 2 + int((1 - k) * 40)
    d.rounded_rectangle((170, y, W - 170, y + hgt), radius=48, fill=(255, 255, 255, int(245 * k)))
    cy = y + 40
    if LOGO_IM and k > 0.5:
        lg = LOGO_IM.resize((240, 240), Image.LANCZOS)
        im.paste(lg, ((W - 240) // 2, cy), lg)
    cy += 250 if LOGO_IM else 20
    d.text((W / 2, cy + 45), card.get("title", ""), font=font(72), fill=NAVY + (int(255 * k),), anchor="mm")
    cy += 100
    for l in lines:
        d.text((W / 2, cy + 20), l, font=font(40, heavy=False), fill=(60, 70, 95, int(255 * k)), anchor="mm")
        cy += 60
    if card.get("button"):
        bf = font(36)
        bw = d.textlength(card["button"], font=bf) + 100
        d.rounded_rectangle(((W - bw) / 2, cy + 10, (W + bw) / 2, cy + 110), radius=50, fill=(10, 110, 52, int(255 * k)))
        d.text((W / 2, cy + 60), card["button"], font=bf, fill=(255, 255, 255, int(255 * k)), anchor="mm")
    return im


def tint_and_flash(im, s, t):
    if s.get("tint"):
        r, g, b, a = s["tint"]
        im = Image.blend(im, Image.new("RGB", im.size, (r, g, b)), a)
    if s.get("flash"):
        k = t - s["start"]
        a = 0.2 * max(0.0, math.sin(k * math.pi * 4)) if k < s["flash"] * 0.5 else 0.0
        if a:
            im = Image.blend(im, Image.new("RGB", im.size, RED_C), a)
    return im


def subtitle(im, t, sy):
    d = ImageDraw.Draw(im, "RGBA")
    f = font(60, heavy=False)
    for a, b, txt in subs:
        if a <= t < b + 0.05:
            lines = wrap(txt, f, 820, d)
            pw = max(d.textlength(l, font=f) for l in lines) + 60
            d.rounded_rectangle((W / 2 - pw / 2, sy - 50, W / 2 + pw / 2, sy + 78 * (len(lines) - 1) + 50), radius=26, fill=(0, 0, 0, 120))
            for j, l in enumerate(lines):
                d.text((W / 2, sy + j * 78), l, font=f, fill=(255, 255, 255), anchor="mm", stroke_width=7, stroke_fill=(0, 0, 0, 220))
            break


def shot_at(t):
    return next((i for i, s in enumerate(shots) if s["start"] <= t < s["end"]), len(shots) - 1)


def frame_path(n):
    return OUT / f"f_{n:05d}.jpg"


def render(t):
    i = shot_at(t)
    s = shots[i]
    p = max(0.0, min(0.999, (t - s["start"]) / (s["end"] - s["start"])))
    im = tint_and_flash(s["src"](p), s, t)
    if LOGO and t < VOICE_END + 0.3:
        badge(im)
        if s.get("chip"):
            chip(im, s["chip"])
    if s.get("banner") and t >= s["bstart"] - 0.01 and not (P.get("end_card") and t > VOICE_END + 0.2):
        prev = shots[i - 1].get("banner") if i else None
        carried = bool(prev) and s["banner"].startswith(prev.split("\n")[0])
        banner(im, s["banner"], (t - s["bstart"]) if s["bstart"] > 0 else 1.0, carried)
    sy = s.get("sub_y", SUB.get("y", 1170))
    if sy is not None and not s.get("no_subs"):
        subtitle(im, t, sy)
    if P.get("end_card") and t > VOICE_END + 0.2:
        im = end_card(im, t - VOICE_END - 0.2)
    return im


if __name__ == "__main__":
    owner = [shot_at(n / FPS) for n in range(int(DUR * FPS))]
    numbers = [n for n, i in enumerate(owner) if i in PICKED]
    if PATCHING and set(OUT.glob("f_*.jpg")) - {frame_path(n) for n in numbers}:
        sys.exit(f"{OUT} holds frames of other shots: give SHOTS an empty folder")
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "timeline.json").write_text(json.dumps({
        "duration": DUR, "voice_end": VOICE_END, "fps": FPS,
        "cuts": [{"start": round(s["start"], 4), "end": round(s["end"], 4),
                  "first_frame": sum(o < i for o in owner), "at": s["at"], "banner": s.get("banner"),
                  "banner_start": round(s["bstart"], 4), "red": s.get("banner") in RED} for i, s in enumerate(shots)]}, indent=1))
    only = os.environ.get("ONLY")
    if only:
        for t in map(float, only.split(",")):
            render(t).save(OUT / f"still_{t:06.2f}.jpg", quality=88)
        sys.exit()
    for old in OUT.glob("f_*.jpg"):
        old.unlink()
    for n in numbers:
        render(n / FPS).save(frame_path(n), quality=88)
    print("frames", len(numbers), "duration", DUR)
