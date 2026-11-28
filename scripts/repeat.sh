#!/usr/bin/env bash
# Repeatability: runs one scenario N times (default 3), reseeding before each, then states the spread.
# usage: scripts/repeat.sh <scenario> <phase to compare> [N]      e.g. scripts/repeat.sh average steady 3
set -euo pipefail
cd "$(dirname "$0")/.."
scenario="${1:?usage: scripts/repeat.sh <scenario> <phase> [N]}"
phase="${2:?usage: scripts/repeat.sh <scenario> <phase> [N]}"
n="${3:-3}"
stamp="$(date -u +%Y%m%dT%H%M%SZ)"
for i in $(seq 1 "$n"); do
  scripts/toolshop.sh reseed
  RUN_LABEL="repeat-$stamp-$i" scripts/run.sh "$scenario"
done
# shellcheck disable=SC2046 # one directory per run, no spaces in the names
node scripts/compare-runs.mjs "$phase" "results/repeatability/$scenario-$stamp" $(ls -d results/"$scenario"/*-repeat-"$stamp"-*)
