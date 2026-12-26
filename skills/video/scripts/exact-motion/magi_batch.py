"""Restyle many clips with MAGI-2 through Sand AI's offline Batch API (US$0.05 a second instead of 0.08).

  python3 magi_batch.py submit spec.json            # uploads, creates the batch, writes spec.json.batch
  python3 magi_batch.py wait spec.json [outdir]     # polls every 45 s, downloads each succeeded item as <id>.mp4

spec.json: [{"id": "c1", "video": "in/c1.mp4", "prompt": "prompts/ext.txt", "images": ["style.jpg"]}, ...]
(see magi_batch.example.json). "prompt" may be a list of files joined in order (a shot's own lines, then a shared
setting block); "duration" (whole seconds, 4 to 30) replaces the automatic length, which bills stretched seconds. Key: $SAND_API_KEY, else ~/.config/sand-ai/key (never printed).
Failed or expired items are refunded by Sand AI. Submitting spends money: it refuses when spec.json.batch exists.
`wait` exits 2 when the batch is paused (insufficient credits) with nothing running: top up, then run it again.
"""
from __future__ import annotations

import hashlib
import json
import os
import pathlib
import sys
import time
import urllib.error
import urllib.request
import uuid

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from magi import padded  # noqa: E402

API = "https://api.sand.ai"


def key():
    return os.environ.get("SAND_API_KEY") or pathlib.Path("~/.config/sand-ai/key").expanduser().read_text().strip()


def request(method, path, body=None, ctype="application/json", raw=False):
    req = urllib.request.Request(API + path, data=body, method=method,
                                 headers={"Authorization": f"Bearer {key()}", "Content-Type": ctype,
                                          "User-Agent": "syafiqkit-motion-clip/1"})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            data = r.read()
            return data if raw else json.loads(data or b"{}")
    except urllib.error.HTTPError as e:
        raise SystemExit(f"HTTP {e.code} on {path}: {e.read().decode(errors='replace')[:600]}")


def multipart(fields):
    boundary = uuid.uuid4().hex
    body = b""
    for name, (filename, data) in fields.items():
        head = f"--{boundary}\r\nContent-Disposition: form-data; name=\"{name}\""
        if filename:
            head += f"; filename=\"{filename}\"\r\nContent-Type: application/octet-stream"
        body += (head + "\r\n\r\n").encode() + data + b"\r\n"
    return body + f"--{boundary}--\r\n".encode(), f"multipart/form-data; boundary={boundary}"


def upload(path, cache):
    if path in cache:
        return cache[path]
    body, ctype = multipart({"file": (pathlib.Path(path).name, pathlib.Path(path).read_bytes())})
    cache[path] = str(request("POST", "/v1/assets", body, ctype)["id"])
    return cache[path]


def submit(spec_path):
    if pathlib.Path(spec_path + ".batch").exists():
        raise SystemExit(f"{spec_path}.batch exists: a batch was already created for this spec. Run `wait`, or delete the file to submit a new one.")
    spec = json.loads(pathlib.Path(spec_path).read_text())
    ids = [i["id"] for i in spec]
    if len(ids) != len(set(ids)) or any("/" in i for i in ids):
        raise SystemExit("spec ids must be unique and contain no '/'")
    bad = [i["id"] for i in spec if "duration" in i and not (type(i["duration"]) is int and 4 <= i["duration"] <= 30)]
    if bad:
        raise SystemExit(f"duration must be a whole number of seconds from 4 to 30: {', '.join(bad)}")
    cache, lines = {}, []
    for item in spec:
        prompts = item["prompt"] if isinstance(item["prompt"], list) else [item["prompt"]]
        text = "\n\n".join(pathlib.Path(p).read_text().strip() for p in prompts)
        parts = [{"type": "text", "text": text},
                 {"type": "reference_video", "video": {"assetId": upload(padded(item["video"]), cache)}}]
        parts += [{"type": "reference_image", "image": {"assetId": upload(i, cache)}} for i in item.get("images", [])]
        body = {"model": "magi-2", "duration": item.get("duration", -1), "aspectRatio": item.get("ratio", "9:16"), "generateAudio": False,
                "enhancePrompt": False, "seed": item.get("seed", 20261212), "parts": parts}
        lines.append(json.dumps({"custom_id": item["id"], "body": body}))
        print("uploaded", item["id"], flush=True)
    jsonl = ("\n".join(lines) + "\n").encode()
    body, ctype = multipart({"file": ("input.jsonl", jsonl), "completionWindow": (None, b"24h")})
    key_header = {"Idempotency-Key": f"{pathlib.Path(spec_path).stem}-{hashlib.sha256(jsonl).hexdigest()[:16]}"}
    req = urllib.request.Request(API + "/v2/batches", data=body, method="POST",
                                 headers={"Authorization": f"Bearer {key()}", "Content-Type": ctype,
                                          "User-Agent": "syafiqkit-motion-clip/1", **key_header})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            batch = json.loads(r.read())
    except urllib.error.HTTPError as e:
        raise SystemExit(f"HTTP {e.code} on /v2/batches: {e.read().decode(errors='replace')[:600]}")
    pathlib.Path(spec_path + ".batch").write_text(json.dumps(batch))
    print("batch", batch["id"], batch["status"], batch["totalCount"], "items, expires", batch["expiresAt"])


def wait(spec_path, outdir="out"):
    bid = json.loads(pathlib.Path(spec_path + ".batch").read_text())["id"]
    out = pathlib.Path(outdir)
    out.mkdir(exist_ok=True)
    paused_polls = 0
    while True:
        try:
            st = request("GET", f"/v2/batches/{bid}")
        except (urllib.error.URLError, TimeoutError) as e:
            print("poll failed, retrying:", e, flush=True)
            time.sleep(45)
            continue
        p = st["progress"]
        pause = st.get("pause")
        print(time.strftime("%H:%M"), st["status"], f"{p['succeeded']} ok, {p['failed']} failed, {p['running']} running,",
              f"{p['pending']} pending", f"PAUSED: {pause['reason']}" if pause else "", flush=True)
        if st["status"] == "finished":
            break
        paused_polls = paused_polls + 1 if pause and not p["running"] else 0
        if paused_polls >= 4:
            print(f"batch {bid} paused ({pause['reason']}) with nothing running; top up before "
                  f"{pause.get('expiresAt') or st['expiresAt']}, then run `wait` again", file=sys.stderr)
            raise SystemExit(2)
        time.sleep(45)
    failed = []
    for line in request("GET", f"/v2/batches/{bid}/result", raw=True).decode().splitlines():
        r = json.loads(line)
        target = out / f"{r['custom_id']}.mp4"
        if r["status"] == "succeeded":
            try:
                urllib.request.urlretrieve(r["output"]["videoUrl"], target)
                print("ok", r["custom_id"], r["output"].get("mediaDuration"), "s")
                continue
            except OSError as e:
                r["error"] = f"download failed: {e}"
        if target.exists():
            target.rename(target.with_suffix(".stale.mp4"))
        failed.append(r["custom_id"])
        print("FAIL", r["custom_id"], r.get("error"))
    if failed:
        raise SystemExit(f"missing: {', '.join(failed)} (any older file with that name renamed to .stale.mp4)")


if __name__ == "__main__":
    {"submit": submit, "wait": wait}[sys.argv[1]](*sys.argv[2:])
