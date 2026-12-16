#!/usr/bin/env bash
# Compare which skill each request reaches under two or more copies of a plugin.
#
# Usage:
#   trigger-ab.sh --prompts cases.tsv --arm old=/path/to/copyA --arm new=/path/to/copyB \
#                 [--model sonnet] [--runs 3] [--jobs 6] [--turns 3] [--budget 0.01] [--installed name@marketplace] [--out DIR]
#
# A request typed as a skill's arguments ("/plugin:read-summary improve the design") runs that
# skill's body first, so the hand-off it should make comes after a few reads: give it --turns 8.
# cases.tsv: one case per line, tab-separated: id <TAB> expected-skill <TAB> request text.
# expected-skill is the bare skill name (no plugin prefix); write "none" when no skill should fire.
# Lines starting with # are skipped.
# Each arm is a plugin directory (a git worktree at the old commit, a copy of the working tree).
# The installed copy of the plugin is switched off for every run, so only the arm's copy loads,
# and the skill listing is held at the default 1% of context so a raised personal budget can't flatter a wording.
# A brand-new skill has no uses, so when the listing is full its description is dropped first and it scores 0
# whatever its wording: run it again with --budget set to the user's own skillListingBudgetFraction.
# Runs happen in an empty temporary folder with Bash, Edit, Write and NotebookEdit disallowed,
# and SendMessage and ListAgents too: a run following read-summary otherwise messages live sessions.
# Cost: one model call per case, arm and run.

set -euo pipefail

need() { [ $# -ge 2 ] && [ -n "$2" ] || { echo "$1 needs a value" >&2; exit 2; }; }

prompts="" model="sonnet" runs=3 jobs=6 turns=3 budget=0.01 installed="" out=""
arms=()
while [ $# -gt 0 ]; do
  case "$1" in
    --prompts) need "$@"; prompts="$2"; shift 2 ;;
    --arm) need "$@"; arms+=("$2"); shift 2 ;;
    --budget) need "$@"; budget="$2"; shift 2 ;;
    --model) need "$@"; model="$2"; shift 2 ;;
    --runs) need "$@"; runs="$2"; shift 2 ;;
    --jobs) need "$@"; jobs="$2"; shift 2 ;;
    --turns) need "$@"; turns="$2"; shift 2 ;;
    --installed) need "$@"; installed="$2"; shift 2 ;;
    --out) need "$@"; out="$2"; shift 2 ;;
    *) echo "unknown argument: $1" >&2; exit 2 ;;
  esac
done
[ -n "$prompts" ] && [ -f "$prompts" ] || { echo "--prompts file required" >&2; exit 2; }
[ "${#arms[@]}" -ge 1 ] || { echo "at least one --arm name=dir required" >&2; exit 2; }
command -v claude >/dev/null || { echo "claude CLI not on PATH" >&2; exit 2; }

resolved=()
for a in "${arms[@]}"; do
  dir="${a#*=}"
  [ -f "$dir/.claude-plugin/plugin.json" ] || { echo "arm $a: no .claude-plugin/plugin.json in $dir" >&2; exit 2; }
  resolved+=("${a%%=*}=$(cd "$dir" && pwd)")
done
arms=("${resolved[@]}")

if [ -z "$installed" ]; then
  name=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['name'])" "${arms[0]#*=}/.claude-plugin/plugin.json")
  installed="$name@$name"
fi
settings=$(python3 -c "import json,sys;print(json.dumps({'enabledPlugins':{sys.argv[1]:False},'skillListingBudgetFraction':float(sys.argv[2])}))" "$installed" "$budget")

tmp="${TMPDIR:-/tmp}"
out="${out:-$(mktemp -d "$tmp/trigger-ab.XXXXXX")}"
mkdir -p "$out"
work=$(mktemp -d "$tmp/trigger-ab-cwd.XXXXXX")
trap 'rm -rf "$work"' EXIT
timeout_cmd=$(command -v timeout || command -v gtimeout || true)
[ -n "$timeout_cmd" ] || echo "warning: no timeout or gtimeout on PATH, a hung run will block" >&2
results="$out/results.tsv"
: > "$results"

run_one() {
  local arm="$1" dir="$2" id="$3" rep="$4" text="$5" stream got
  stream=$(cd "$work" && ${timeout_cmd:+"$timeout_cmd" 240} claude -p "$text" --model "$model" --max-turns "$turns" \
      --plugin-dir "$dir" --settings "$settings" \
      --disallowedTools "Bash Edit Write NotebookEdit SendMessage ListAgents" \
      --output-format stream-json --verbose 2>/dev/null) || true
  got=$(printf '%s\n' "$stream" | python3 -c '
import json, sys
finished = False
for line in sys.stdin:
    try: d = json.loads(line)
    except ValueError: continue
    if d.get("type") == "assistant":
        for c in d["message"].get("content", []):
            if c.get("type") == "tool_use" and c.get("name") == "Skill":
                print(c["input"].get("skill", "?").split(":")[-1]); sys.exit()
    if d.get("type") == "result":
        finished = True
print("none" if finished else "error")')
  printf '%s\t%s\t%s\t%s\n' "$arm" "$id" "$rep" "$got" >> "$results"
}
export -f run_one
export work model turns settings results timeout_cmd

while IFS=$'\t' read -r id expected text || [ -n "${id:-}" ]; do
  case "${id:-}" in ""|\#*) continue ;; esac
  for a in "${arms[@]}"; do
    for rep in $(seq 1 "$runs"); do
      printf '%s\0%s\0%s\0%s\0%s\0' "${a%%=*}" "${a#*=}" "$id" "$rep" "$text"
    done
  done
done < "$prompts" | xargs -0 -n5 -P"$jobs" bash -c 'run_one "$@"' _

python3 - "$prompts" "$results" <<'PY'
import sys
from collections import defaultdict
expected = {}
for line in open(sys.argv[1]):
    parts = line.rstrip("\n").split("\t")
    if len(parts) >= 3 and not parts[0].startswith("#"):
        expected[parts[0]] = parts[1]
got = defaultdict(list)
arms = []
for line in open(sys.argv[2]):
    arm, case, _, skill = line.rstrip("\n").split("\t")
    got[(arm, case)].append(skill)
    if arm not in arms:
        arms.append(arm)
totals = {a: [0, 0] for a in arms}
errors = 0
for case in expected:
    cells = []
    differs = False
    for a in arms:
        picks = got.get((a, case), [])
        ok = sum(p == expected[case] for p in picks)
        errors += picks.count("error")
        totals[a][0] += ok
        totals[a][1] += len(picks)
        wrong = sorted({p for p in picks if p != expected[case]})
        cells.append(f"{a} {ok}/{len(picks)}" + (f" ({','.join(wrong)})" if wrong else ""))
        differs = differs or not picks or ok != len(picks)
    if differs:
        print(f"{case:>5}  {expected[case]:<24} " + " | ".join(cells))
print("totals: " + ", ".join(f"{a} {t[0]}/{t[1]}" for a, t in totals.items()))
if errors:
    print(f"{errors} runs ended without a result (crash, sign-in or timeout); they count as misses above")
PY
echo "raw results: $results"
