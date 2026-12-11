#!/bin/bash
# Contact sheets (5 s each, 25 tiles of 0.2 s, left to right then top to bottom) and 540 px stills for a judge.
# usage: judge-pack.sh <video> <out folder> [still times...]   (default: seven times spread over the film)
V=$1; O=$2; shift 2
[ -f "$V" ] && [ -n "$O" ] || { echo "usage: judge-pack.sh <video> <out folder> [still times...]"; exit 1; }
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V" | cut -d. -f1)
if [ -e "$O" ] && [ -n "$(ls -A "$O" | grep -v -E '^(sheet|still)_')" ]; then echo "refusing to clear $O: it holds files this script did not make"; exit 1; fi
rm -rf "$O"; mkdir -p "$O"
for ((s=0; s*5<D; s++)); do
  ffmpeg -loglevel error -y -ss $((s*5)) -t 5 -i "$V" -vf "fps=5,scale=300:-1,tile=5x5:padding=6:color=0x888888" -frames:v 1 "$O/sheet_$((s+1)).png"
done
TIMES=${@:-$(awk -v d="$D" 'BEGIN{for(i=0;i<7;i++) printf "%.1f ", d*i/7}')}
for t in $TIMES; do ffmpeg -loglevel error -y -ss "$t" -i "$V" -frames:v 1 -vf "scale=540:-1" "$O/still_$t.png"; done
echo "$O: $(ls "$O" | tr '\n' ' ')"
