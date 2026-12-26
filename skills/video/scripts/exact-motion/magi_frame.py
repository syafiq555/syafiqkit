"""Animate one still with MAGI-2 (Sand AI): the picture is the first frame, the prompt says what moves.

  python3 magi_frame.py --image still.jpg --prompt-file p.txt --out clip.mp4 [--duration 4] [--ratio 9:16]
  python3 magi_frame.py --resume <task id> --out clip.mp4      # fetch a task already paid for

Key: $SAND_API_KEY, else ~/.config/sand-ai/key (never printed). About US$0.08 a second at 1080p.
magi.py's native /v2/generations route takes references only, so a first frame goes through the
Ark-compatible route (POST /compatible/ark/api/v3/contents/generations/tasks, role "first_frame").
The task id is saved beside the output as <out>.task before polling, so a dropped poll never pays twice.
"""
from __future__ import annotations

import argparse
import json
import os
import pathlib
import time
import urllib.error
import urllib.request
import uuid

API = "https://api.sand.ai"
TASKS = "/compatible/ark/api/v3/contents/generations/tasks"
FINAL = ("succeeded", "failed", "expired", "cancelled", "canceled")


def key():
    k = os.environ.get("SAND_API_KEY")
    return k or pathlib.Path("~/.config/sand-ai/key").expanduser().read_text().strip()


def request(method, path, body=None, ctype="application/json"):
    req = urllib.request.Request(API + path, data=body, method=method,
                                 headers={"Authorization": f"Bearer {key()}", "Content-Type": ctype,
                                          "User-Agent": "syafiqkit-motion-clip/1"})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        raise SystemExit(f"HTTP {e.code}: {e.read().decode()[:600]}")


def upload(path):
    boundary = uuid.uuid4().hex
    file = pathlib.Path(path)
    body = (f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{file.name}\"\r\n"
            f"Content-Type: application/octet-stream\r\n\r\n").encode() + file.read_bytes() + f"\r\n--{boundary}--\r\n".encode()
    return str(request("POST", "/v1/assets", body, f"multipart/form-data; boundary={boundary}")["id"])


def poll(tid):
    for attempt in range(4):
        try:
            return request("GET", f"{TASKS}/{tid}")
        except (SystemExit, OSError, ValueError):
            if attempt == 3:
                raise SystemExit(f"polling keeps failing; the task is paid, fetch it later with --resume {tid}")
            time.sleep(15)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--image")
    ap.add_argument("--prompt-file")
    ap.add_argument("--out", required=True)
    ap.add_argument("--duration", type=int, default=4)
    ap.add_argument("--ratio", default="9:16")
    ap.add_argument("--resume", help="task id from <out>.task")
    ap.add_argument("--max-wait", type=int, default=1800, help="seconds before giving up (resume later)")
    a = ap.parse_args()
    if a.resume:
        tid = a.resume
    else:
        if not (a.image and a.prompt_file):
            ap.error("--image and --prompt-file are required unless --resume is given")
        body = {"model": "magi-2", "duration": a.duration, "ratio": a.ratio, "resolution": "1080p",
                "content": [{"type": "text", "text": pathlib.Path(a.prompt_file).read_text().strip()},
                            {"type": "image_url", "role": "first_frame", "image_url": {"url": f"asset://{upload(a.image)}"}}]}
        tid = request("POST", TASKS, json.dumps(body).encode())["id"]
        pathlib.Path(a.out + ".task").write_text(tid)
    deadline = time.time() + a.max_wait
    while True:
        time.sleep(10)
        st = poll(tid)
        if st.get("status") in FINAL:
            break
        if time.time() > deadline:
            raise SystemExit(f"still {st.get('status')}; resume later with --resume {tid}")
    if st["status"] != "succeeded":
        raise SystemExit(f"{st['status']}: {st.get('error')}")
    urllib.request.urlretrieve(st["content"]["video_url"], a.out)
    print(a.out, "task", tid)


if __name__ == "__main__":
    main()
