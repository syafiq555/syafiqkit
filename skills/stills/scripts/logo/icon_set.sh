#!/usr/bin/env bash
# usage: icon_set.sh <mark.svg> <small.svg> <tile colour, e.g. #1055AB> <out dir>
# mark.svg: the reduced mark (a round mark on a transparent ground) for 192/512 icons.
# small.svg: the same mark redrawn for 16 px (thicker strokes, no small holes) for the favicons.
# Writes favicon.ico (16/32/48, 8-bit alpha), favicon-16x16.png, favicon-32x32.png, icon.svg,
# apple-touch-icon.png (180, full-bleed tile), android-chrome-192x192.png, android-chrome-512x512.png
# and android-chrome-maskable-512x512.png (mark inside the 80% safe circle) into <out dir>.
# Needs Chrome (CHROME to override the macOS path) and ImageMagick 7 (magick).
set -euo pipefail

MARK="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
SMALL="$(cd "$(dirname "$2")" && pwd)/$(basename "$2")"
TILE="$3"
OUT="$4"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
WORK="$(mktemp -d)"
fail() { echo "icon_set.sh: $*" >&2; exit 1; }
for tool in magick; do command -v "$tool" >/dev/null || fail "missing $tool"; done
[ -x "$CHROME" ] || fail "Chrome not found at $CHROME (set CHROME)"
mkdir -p "$OUT"

shot() {
    local html="$1" size="$2" png="$3"
    printf '%s' "$html" > "$WORK/page.html"
    rm -f "$png"
    "$CHROME" --headless=new --disable-gpu --hide-scrollbars --default-background-color=00000000 \
        --allow-file-access-from-files --screenshot="$png" --window-size="$size,$size" "file://$WORK/page.html" >/dev/null 2>&1
    [ -s "$png" ] || fail "Chrome wrote no $(basename "$png")"
}
plain() { printf '<html><body style="margin:0;background:transparent"><img src="file://%s" style="width:%spx;height:%spx;display:block"></body></html>' "$1" "$2" "$2"; }
tile() { printf '<html><body style="margin:0;background:%s;width:512px;height:512px;display:grid;place-items:center"><img src="file://%s" style="width:%spx;height:%spx"></body></html>' "$TILE" "$1" "$2" "$2"; }

shot "$(plain "$MARK" 512)" 512 "$WORK/mark-512.png"
shot "$(plain "$SMALL" 512)" 512 "$WORK/small-512.png"
shot "$(tile "$MARK" 400)" 512 "$WORK/apple-512.png"
shot "$(tile "$MARK" 360)" 512 "$WORK/maskable-512.png"

for s in 16 32 48; do magick "$WORK/small-512.png" -filter Lanczos -resize "${s}x${s}" "PNG32:$WORK/fav$s.png"; done
magick "PNG32:$WORK/fav16.png" "PNG32:$WORK/fav32.png" "PNG32:$WORK/fav48.png" "$OUT/favicon.ico"
cp "$WORK/fav16.png" "$OUT/favicon-16x16.png"
cp "$WORK/fav32.png" "$OUT/favicon-32x32.png"
cp "$SMALL" "$OUT/icon.svg"
magick "$WORK/apple-512.png" -filter Lanczos -resize 180x180 "$OUT/apple-touch-icon.png"
magick "$WORK/mark-512.png" -filter Lanczos -resize 192x192 "$OUT/android-chrome-192x192.png"
cp "$WORK/mark-512.png" "$OUT/android-chrome-512x512.png"
cp "$WORK/maskable-512.png" "$OUT/android-chrome-maskable-512x512.png"
rm -rf "$WORK"
echo "Icon set written to $OUT. Link them with a ?v= query and bump it on every change: servers and CDNs cache icons for a year."
