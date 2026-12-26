#!/usr/bin/env bash
# usage: captions.sh <work-dir>
# Reads <work-dir>/posts.txt (one Instagram post or reel URL per line) and writes
# <work-dir>/captions.tsv: code, url, upload date, duration, caption.
# Safe to re-run: posts already fetched are skipped, failed ones are tried again.
set -u
dir=${1:?usage: captions.sh <work-dir>}
[ -f "$dir/posts.txt" ] || { echo "no posts.txt in $dir" >&2; exit 1; }
command -v yt-dlp >/dev/null || { echo "yt-dlp is not installed" >&2; exit 1; }
python3 -I -c '' >/dev/null 2>&1 || { echo "python3 is not installed" >&2; exit 1; }
mkdir -p "$dir/posts" "$dir/errors"
pause=${CAPTIONS_PAUSE_SECONDS:-600}

fetch() {
  yt-dlp -i -q --no-warnings --ignore-no-formats-error --sleep-requests 1 --skip-download \
    --write-thumbnail --write-info-json -o "$dir/posts/$1/%(playlist_index)s.%(ext)s" "$2" >/dev/null 2>"$dir/errors/$1.txt" &&
    ls "$dir/posts/$1"/*.info.json >/dev/null 2>&1 &&
    touch "$dir/posts/$1/.done"
}

fails=0
while read -r url || [ -n "$url" ]; do
  url=${url%$'\r'}
  url=${url%"${url##*[![:space:]]}"}
  [ -n "$url" ] || continue
  clean=${url%%[?#]*}
  clean=${clean%/}
  code=${clean##*/}
  [ -f "$dir/posts/$code/.done" ] && continue
  if fetch "$code" "$url" </dev/null; then
    rm -f "$dir/errors/$code.txt"
    fails=0
  else
    fails=$((fails + 1))
    if [ "$fails" -ge 5 ]; then
      echo "5 failures in a row at $code, pausing ${pause}s"
      sleep "$pause"
      fails=0
    fi
  fi
  sleep 1
done < "$dir/posts.txt"

python3 -I - "$dir" <<'PY'
import glob, json, os, sys

root = sys.argv[1]
listed = missing = 0
with open(os.path.join(root, "captions.tsv"), "w", encoding="utf-8") as out:
    for line in open(os.path.join(root, "posts.txt"), encoding="utf-8"):
        url = line.strip()
        if not url:
            continue
        listed += 1
        code = url.split("?")[0].split("#")[0].rstrip("/").split("/")[-1]
        found = sorted(glob.glob(os.path.join(glob.escape(root), "posts", glob.escape(code), "*.info.json")))
        if not found:
            missing += 1
            continue
        info = json.load(open(found[0], encoding="utf-8"))
        caption = " ".join((info.get("description") or "").split())
        out.write(f"{code}\t{url}\t{info.get('upload_date')}\t{info.get('duration')}\t{caption}\n")
print(f"listed {listed}, captions {listed - missing}, missing {missing}")
PY
