#!/usr/bin/env bash
# usage: media.sh <work-dir> <links-file>
# <links-file>: one chosen post URL per line. Downloads each Instagram post's video
# into <work-dir>/posts/<code>/ (TikTok is fetched with gallery-dl first, per
# references/fetching.md), then writes a 12-frame <name>_sheet.jpg and a <name>.wav
# beside every video. Safe to re-run: finished files are skipped.
set -u
usage="usage: media.sh <work-dir> <links-file>"
dir=${1:?$usage}
list=${2:?$usage}
[ -f "$list" ] || { echo "no $list" >&2; exit 1; }
for tool in yt-dlp ffmpeg ffprobe; do
  command -v "$tool" >/dev/null || { echo "$tool is not installed" >&2; exit 1; }
done
mkdir -p "$dir/posts" "$dir/errors"
pause=${MEDIA_PAUSE_SECONDS:-600}

code_of() {
  local u=${1%%[?#]*}
  u=${u%/}
  printf '%s' "${u##*/}"
}

clean_lines() {
  local url code
  tr -d '\r' < "$list" | awk 'NF {print $1}' | while IFS= read -r url; do
    code=$(code_of "$url")
    case "$code" in
      '' | *[!A-Za-z0-9_-]*) echo "skipped, not a post link: $url" >&2 ;;
      *) printf '%s\n' "$url" ;;
    esac
  done
}

fetch() {
  yt-dlp --ignore-config --no-overwrites -q --no-warnings -i --ignore-no-formats-error --sleep-requests "$gap" \
    -o "$dir/posts/$1/%(playlist_index)s.%(ext)s" "$2" </dev/null >/dev/null 2>"$dir/errors/$1.txt"
}

has_video() { ls "$dir/posts/$1"/*.mp4 >/dev/null 2>&1; }

urls=()
while IFS= read -r url; do
  urls+=("$url")
done < <(clean_lines)
[ "${#urls[@]}" -gt 0 ] || { echo "no post links in $list" >&2; exit 1; }

fails=0 paused=0 gap=1
for url in "${urls[@]}"; do
  case "$url" in *instagram.com*) ;; *) continue ;; esac
  code=$(code_of "$url")
  has_video "$code" && continue
  if fetch "$code" "$url"; then
    fails=0
  elif grep -qE '429|rate-limit|login required' "$dir/errors/$code.txt"; then
    fails=$((fails + 1))
    if [ "$fails" -ge 5 ]; then
      if [ "$paused" -eq 1 ]; then
        echo "still throttled at $code after a pause: stopping the downloads" >&2
        break
      fi
      echo "throttled at $code, pausing ${pause}s"
      sleep "$pause"
      fails=0 paused=1 gap=3
    fi
  fi
done

# one retry for reels still without a video (a first "empty media response" often clears)
for url in "${urls[@]}"; do
  [ "$fails" -lt 5 ] || break
  case "$url" in *instagram.com/reel/*) ;; *) continue ;; esac
  code=$(code_of "$url")
  has_video "$code" && continue
  sleep 3
  fetch "$code" "$url"
  has_video "$code" || echo "could not fetch $code: $(tail -1 "$dir/errors/$code.txt" 2>/dev/null)"
done

videos=0 listed=0
for url in "${urls[@]}"; do
  code=$(code_of "$url")
  listed=$((listed + 1))
  for v in "$dir/posts/$code"/*.mp4; do
    [ -f "$v" ] || continue
    videos=$((videos + 1))
    base=${v%.mp4}
    seconds=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$v" </dev/null)
    [ -f "${base}_sheet.jpg" ] || ffmpeg -nostdin -v error -i "$v" \
      -vf "fps=12/$seconds,scale=360:-1,tile=4x3" -frames:v 1 "${base}_sheet.jpg"
    [ -f "$base.txt" ] || [ -f "$base.wav" ] ||
      ffmpeg -nostdin -v error -i "$v" -vn -ac 1 -ar 16000 "$base.wav" 2>/dev/null
  done
done
echo "posts $listed, videos $videos (a picture post has none; its slides came with captions.sh)"
