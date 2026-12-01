#!/usr/bin/env bash
# Compare which skill each request reaches under two or more copies of a plugin.
#
# Usage:
#   trigger-ab.sh --prompts cases.tsv --arm old=/path/to/copyA --arm new=/path/to/copyB \
#                 [--model sonnet] [--runs 3] [--jobs 6] [--installed name@marketplace] [--out DIR]
#
# cases.tsv: one case per line, tab-separated: id <TAB> expected-skill <TAB> request text.
# expected-skill is the bare skill name (no plugin prefix); write "none" when no skill should fire.
# Each arm is a plugin directory (a git worktree at the old commit, a copy of the working tree).
# The installed copy of the plugin is switched off for every run, so only the arm's copy loads.
# Runs happen in an empty temporary folder with Bash, Edit, Write and NotebookEdit disallowed.

set -euo pipefail

prompts="" model="sonnet" runs=3 jobs=6 installed="" out=""
arms=()
while [ $# -gt 0 ]; do
  case "$1" in
    --prompts) prompts="$2"; shift 2 ;;
    --arm) arms+=("$2"); shift 2 ;;
    --model) model="$2"; shift 2 ;;
    --runs) runs="$2"; shift 2 ;;
    --jobs) jobs="$2"; shift 2 ;;
    --installed) installed="$2"; shift 2 ;;
    --out) out="$2"; shift 2 ;;
    *) echo "unknown argument: $1" >&2; exit 2 ;;
  esac
done
[ -n "$prompts" ] && [ -f "$prompts" ] || { echo "--prompts file required" >&2; exit 2; }
[ "${#arms[@]}" -ge 1 ] || { echo "at least one --arm name=dir required" >&2; exit 2; }
command -v claude >/dev/null || { echo "claude CLI not on PATH" >&2; exit 2; }

first_dir="${arms[0]#*=}"
if [ -z "$installed" ]; then
  name=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['name'])" "$first_dir/.claude-plugin/plugin.json")
  installed="$name@$name"
fi
settings=$(python3 -c "import json,sys;print(json.dumps({'enabledPlugins':{sys.argv[1]:False},'skillListingBudgetFraction':0.01}))" "$installed")

out="${out:-$(mktemp -d -t trigger-ab)}"
mkdir -p "$out"
work=$(mktemp -d -t trigger-ab-cwd)
to=$(command -v timeout || command -v gtimeout || true)
results="$out/results.tsv"
: > "$results"

run_one() {
  local arm="$1" dir="$2" id="$3" rep="$4" text="$5" got
  got=$(cd "$work" && ${to:+$to 240} claude -p "$text" --model "$model" --max-turns 3 \
      --plugin-dir "$dir" --settings "$settings" \
      --disallowedTools "Bash Edit Write NotebookEdit" \
      --output-format stream-json --verbose 2>/dev/null | python3 -c '
import json, sys
for line in sys.stdin:
    try: d = json.loads(line)
    except ValueError: continue
    if d.get("type") == "assistant":
        for c in d["message"].get("content", []):
            if c.get("type") == "tool_use" and c.get("name") == "Skill":
                print(c["input"].get("skill", "?").split(":")[-1]); sys.exit()
print("none")') || got="error"
  printf '%s\t%s\t%s\t%s\n' "$arm" "$id" "$rep" "$got" >> "$results"
}
export -f run_one
export work model settings results to

while IFS=$'\t' read -r id expected text; do
  [ -z "${id:-}" ] && continue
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
    if len(parts) >= 3:
        expected[parts[0]] = parts[1]
got = defaultdict(list)
arms = []
for line in open(sys.argv[2]):
    arm, case, rep, skill = line.rstrip("\n").split("\t")
    got[(arm, case)].append(skill)
    if arm not in arms:
        arms.append(arm)
totals = {a: [0, 0] for a in arms}
for case in expected:
    cells = []
    differs = False
    for a in arms:
        picks = got.get((a, case), [])
        ok = sum(p == expected[case] for p in picks)
        totals[a][0] += ok
        totals[a][1] += len(picks)
        wrong = sorted(set(p for p in picks if p != expected[case]))
        cells.append(f"{a} {ok}/{len(picks)}" + (f" ({','.join(wrong)})" if wrong else ""))
        differs = differs or ok != len(picks)
    if differs:
        print(f"{case:>5}  {expected[case]:<24} " + " | ".join(cells))
print("totals: " + ", ".join(f"{a} {t[0]}/{t[1]}" for a, t in totals.items()))
PY
echo "raw results: $results"
rm -rf "$work"
