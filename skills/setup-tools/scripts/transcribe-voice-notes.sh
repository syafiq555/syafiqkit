#!/bin/bash
# Transcribe voice notes saved by a WhatsApp media_download, one file per call.
# Usage: transcribe-voice-notes.sh [-l LANG] FILE.ogg [FILE.ogg ...]
# Prints "=== <name> (<seconds>s)" then that note's own text; a note that yields no text prints FAILED.
# Last line: "transcribed N of M". Exit 1 if any note failed.

set -u
lang=ms
if [ "${1:-}" = "-l" ]; then lang="$2"; shift 2; fi
[ $# -gt 0 ] || { echo "usage: $0 [-l LANG] FILE [FILE ...]" >&2; exit 2; }

tool=""
for c in "$(command -v mlx_whisper 2>/dev/null)" "$HOME/.local/share/motion-clip/venv/bin/mlx_whisper"; do
  [ -n "$c" ] && [ -x "$c" ] && { tool="$c"; break; }
done
[ -n "$tool" ] || { echo "no mlx_whisper found: see skills/setup-tools/SKILL.md, Voice notes" >&2; exit 2; }

model="${WHISPER_MODEL:-mlx-community/whisper-large-v3-turbo}"
ok=0; total=0
for f in "$@"; do
  total=$((total + 1))
  name=$(basename "$f")
  secs=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f" 2>/dev/null | cut -d. -f1)
  out=$(mktemp -d "${TMPDIR:-/tmp}/transcribe.XXXXXX")
  "$tool" "$f" --model "$model" --language "$lang" --output-dir "$out" --output-format txt >/dev/null 2>&1
  txt="$out/${name%.*}.txt"
  echo "=== $name (${secs:-?}s)"
  if [ -s "$txt" ]; then
    awk 'NF' "$txt" | uniq
    ok=$((ok + 1))
  else
    echo "FAILED: no transcript"
  fi
  rm -rf "$out"
done
echo "transcribed $ok of $total"
[ "$ok" -eq "$total" ]
