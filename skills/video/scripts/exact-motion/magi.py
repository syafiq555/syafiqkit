"""Restyle a plain render with MAGI-2 (Sand AI): keep its camera, path and timing, change only the look.

  python3 magi.py --video plain.mp4 --image style.jpg [--image more.jpg] --prompt-file prompt.txt --out styled.mp4
Key: $SAND_API_KEY, else ~/.config/sand-ai/key (never printed). Prepaid balance; about US$0.08 a second of output.
A reference clip shorter than 4 s fails with an automatic duration, so it is padded by holding its last frame.
A first frame cannot share a request with a reference video, so this client sends only references.
"""
from __future__ import annotations

import argparse
import json
import os
import pathlib
import subprocess
import tempfile
import time
import urllib.error
import urllib.request
import uuid

API = "https://api.sand.ai"


def key():
    k = os.environ.get("SAND_API_KEY")
    return k or pathlib.Path("~/.config/sand-ai/key").expanduser().read_text().strip()


def request(method, path, body=None, ctype="application/json"):
    req = urllib.request.Request(API + path, data=body, method=method,
                                 headers={"Authorization": f"Bearer {key()}", "Content-Type": ctype})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        raise SystemExit(f"HTTP {e.code}: {e.read().decode(errors='replace')[:600]}")


def upload(path):
    boundary = uuid.uuid4().hex
    data = pathlib.Path(path).read_bytes()
    body = (f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{pathlib.Path(path).name}\"\r\n"
            f"Content-Type: application/octet-stream\r\n\r\n").encode() + data + f"\r\n--{boundary}--\r\n".encode()
    return str(request("POST", "/v1/assets", body, f"multipart/form-data; boundary={boundary}")["id"])


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         capture_output=True, text=True, check=True).stdout
    return float(out)


def padded(path):
    d = duration(path)
    if d >= 4.2:
        return path
    tmp = tempfile.mktemp(suffix=".mp4")
    subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", path, "-vf", f"tpad=stop_mode=clone:stop_duration={4.5 - d:.2f}",
                    "-c:v", "libx264", "-pix_fmt", "yuv420p", tmp], check=True)
    return tmp


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True)
    ap.add_argument("--image", action="append", default=[])
    ap.add_argument("--prompt-file", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--ratio", default="9:16")
    ap.add_argument("--seed", type=int, default=20261212)
    a = ap.parse_args()
    parts = [{"type": "text", "text": pathlib.Path(a.prompt_file).read_text().strip()},
             {"type": "reference_video", "video": {"assetId": upload(padded(a.video))}}]
    parts += [{"type": "reference_image", "image": {"assetId": upload(i)}} for i in a.image]
    gen = request("POST", "/v2/generations", json.dumps({"model": "magi-2", "duration": -1, "aspectRatio": a.ratio,
                  "generateAudio": False, "enhancePrompt": False, "seed": a.seed, "parts": parts}).encode())
    while True:
        time.sleep(10)
        st = request("GET", f"/v2/generations/{gen['id']}")
        if st["status"] in ("succeeded", "failed", "canceled"):
            break
    if st["status"] != "succeeded":
        raise SystemExit(f"{st['status']}: {st.get('error')}")
    urllib.request.urlretrieve(st["output"]["videoUrl"], a.out)
    print(a.out, st["output"].get("mediaDuration"), "s")


if __name__ == "__main__":
    main()
