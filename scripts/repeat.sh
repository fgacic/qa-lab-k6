#!/usr/bin/env bash
# Repeatability: runs one scenario N times (default 3), reseeding before each, then states the spread.
# usage: scripts/repeat.sh <scenario> <phase to compare> [N]      e.g. scripts/repeat.sh average steady 3
set -euo pipefail
cd "$(dirname "$0")/.."
scenario="${1:?usage: scripts/repeat.sh <scenario> <phase> [N]}"
phase="${2:?usage: scripts/repeat.sh <scenario> <phase> [N]}"
n="${3:-3}"
stamp="$(date -u +%Y%m%dT%H%M%SZ)"
failed=0
for i in $(seq 1 "$n"); do
  scripts/toolshop.sh reseed
  # A failed run is still a data point (and may be the noisy one); keep going and report it at the end.
  RUN_LABEL="repeat-$stamp-$i" scripts/run.sh "$scenario" || failed=$((failed + 1))
done
# shellcheck disable=SC2046 # one directory per run, no spaces in the names
node scripts/compare-runs.mjs "$phase" "results/repeatability/$scenario-$stamp" $(ls -d results/"$scenario"/*-repeat-"$stamp"-*)
echo "repeat: $failed of $n runs crossed a threshold"
[[ "$failed" == 0 ]]
