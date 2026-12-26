#!/usr/bin/env bash
# Render each montage segment, render the story, splice the segments into the story's gaps, mux the score.
# Run from the clip folder. Usage: compose.sh [join]   ("join" reuses the segment and story files already in out/)
# Env: SHAPES="16x9 9x16"  GAPS=gaps.json  AUDIO=score.wav  NAME=montage  FPS=30  FILM=film.html  PLAYWRIGHT_DIR=<folder with playwright>
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENGINE="${HERE}/../render.mjs"
MONTAGE="${HERE}/montage-render.mjs"
GAPS="${GAPS:-gaps.json}"
AUDIO="${AUDIO:-score.wav}"
NAME="${NAME:-montage}"
FPS="${FPS:-30}"
SHAPES="${SHAPES:-16x9 9x16}"
MODE="${1:-all}"

[[ -f "${GAPS}" ]] || { echo "missing ${GAPS}: the story generator writes it (see references/montage.md)" >&2; exit 1; }
mkdir -p out

plan() {
  node -e '
    const g = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).gaps.slice().sort((a, b) => a.from - b.from);
    let cursor = 0;
    for (const x of g) {
      if (x.from - cursor > 0.001) console.log(`story ${cursor} ${x.from}`);
      console.log(`seg ${x.seg} ${x.lead ?? 0.3} ${x.to - x.from}`);
      cursor = x.to;
    }
    console.log(`story ${cursor} end`);
  ' "${GAPS}"
}

render_segments() {
  local w="$1" h="$2" tag="$3" kind seg lead len
  while read -r kind seg lead len; do
    [[ "${kind}" == seg ]] || continue
    LEAD="${lead}" SEG="${seg}" FPS="${FPS}" node "${MONTAGE}" video "${w}" "${h}" "out/seg_${seg}_${tag}.mp4" >/dev/null
  done < <(plan)
}

join_shape() {
  local tag="$1" kind a b c n=0 filter="" labels="" inputs=() have_audio=0
  while read -r kind a b c; do
    if [[ "${kind}" == seg ]]; then
      inputs+=(-i "out/seg_${a}_${tag}.mp4")
      filter+="[${n}:v]fps=${FPS},setsar=1,format=yuv420p[v${n}];"
    else
      inputs+=(-i "out/story_${tag}.mp4")
      if [[ "${b}" == end ]]; then
        filter+="[${n}:v]trim=start=${a},setpts=PTS-STARTPTS,fps=${FPS},setsar=1,format=yuv420p[v${n}];"
      else
        filter+="[${n}:v]trim=start=${a}:end=${b},setpts=PTS-STARTPTS,fps=${FPS},setsar=1,format=yuv420p[v${n}];"
      fi
    fi
    labels+="[v${n}]"
    n=$((n + 1))
  done < <(plan)
  filter+="${labels}concat=n=${n}:v=1:a=0[v]"

  local audio_args=()
  if [[ -f "${AUDIO}" ]]; then
    have_audio=1
    inputs+=(-i "${AUDIO}")
    audio_args=(-map "${n}:a" -c:a aac -b:a 256k -ac 2 -ar 48000 -shortest)
  fi
  ffmpeg -loglevel error -y "${inputs[@]}" -filter_complex "${filter}" -map "[v]" ${audio_args[@]+"${audio_args[@]}"} \
    -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -movflags +faststart "out/${NAME}_${tag}.mp4"
  local share_audio=(-an)
  (( have_audio )) && share_audio=(-c:a aac -b:a 160k)
  ffmpeg -loglevel error -y -i "out/${NAME}_${tag}.mp4" -c:v libx264 -crf 27 -preset slow "${share_audio[@]}" -movflags +faststart "out/share_${tag}.mp4"
  ls -la "out/${NAME}_${tag}.mp4" "out/share_${tag}.mp4"
}

for tag in ${SHAPES}; do
  if [[ "${tag}" == 16x9 ]]; then w=1920 h=1080; elif [[ "${tag}" == 9x16 ]]; then w=1080 h=1920; else echo "SHAPES takes 16x9 or 9x16, got ${tag}" >&2; exit 1; fi
  if [[ "${MODE}" != join ]]; then
    render_segments "${w}" "${h}" "${tag}"
    node "${ENGINE}" video "${w}" "${h}" "out/story_${tag}.mp4" >/dev/null
  fi
  join_shape "${tag}"
done
