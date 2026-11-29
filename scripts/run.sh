#!/usr/bin/env bash
# Runs one scenario with everything a result needs, into results/<scenario>/<run id>/:
#   summary.json, summary.md  k6's end-of-test summary (handleSummary in lib/summary.js)
#   report.html               k6's web dashboard export: latency, throughput and VUs over time (not written for runs too short to chart)
#   docker-stats.csv, mariadb.csv, host.csv   the server side, sampled during the run (scripts/sample-server.sh)
#   timeline.csv, timeline.json               k6 and the server lined up in 5-second buckets (scripts/timeline.mjs)
#   meta.json                 when, on what machine, at which load (start and end, and the load guard's verdict), with which
#                             lab commit ("-dirty" if uncommitted changes), and whether report.html exists
# Exits with k6's own code, so a breached threshold fails the caller (CI, npm run, the gate).
#
# usage: scripts/run.sh <scenario> [extra k6 args]      e.g. scripts/run.sh average
#   MAX_LOAD=4      heavy scenarios wait until the host's 1-minute load is below this (other jobs share the machine)
#   LOAD_WAIT_MIN   how long to wait for that, in awake minutes (default 60), before giving up with exit code 3
#   RUN_LABEL       appended to the run id, e.g. RUN_LABEL=with-writes
set -euo pipefail
cd "$(dirname "$0")/.."

scenario="${1:?usage: scripts/run.sh <scenario> [extra k6 args]}"
shift
script="scenarios/${scenario}.js"
[[ -f "$script" ]] || { echo "no such scenario: $script" >&2; exit 2; }

# Light scenarios run whatever the load; everything else measures capacity and would measure the neighbours instead.
case "$scenario" in smoke|regression|cache) heavy=0 ;; *) heavy=1 ;; esac
# The guard's verdict goes into meta.json, so a result says whether the host was checked before it ran.
if [[ "$heavy" == 0 ]]; then
  load_guard="not applied: light scenario"
elif [[ "${SKIP_LOAD_GUARD:-0}" == 1 ]]; then
  load_guard="skipped: recovery runs straight after the breakpoint"
else
  load_guard="passed"
fi
if [[ "$load_guard" == passed ]]; then
  max="${MAX_LOAD:-4}"
  # Counted in checks, not wall-clock time: if the Mac sleeps, the clock jumps and a deadline would expire unseen.
  checks_left=$(( ${LOAD_WAIT_MIN:-60} * 2 ))
  until awk -v l="$(scripts/load1.sh)" -v m="$max" 'BEGIN { exit !(l < m) }'; do
    checks_left=$(( checks_left - 1 ))
    if (( checks_left <= 0 )); then
      echo "host load stayed at or above $max; not running $scenario (its numbers would measure the other jobs)" >&2
      exit 3
    fi
    echo "host 1-minute load $(scripts/load1.sh) >= $max; waiting before ${scenario}…"
    sleep 30
  done
fi

run_id="$(date -u +%Y%m%dT%H%M%SZ)${RUN_LABEL:+-$RUN_LABEL}"
dir="results/${scenario}/${run_id}"
mkdir -p "$dir"

# shellcheck source=scripts/write-meta.sh
source scripts/write-meta.sh
write_meta "$dir" "$@"

scripts/sample-server.sh "$dir" &
sampler=$!
trap 'kill "$sampler" 2>/dev/null || true' EXIT

echo "running $scenario → $dir"
set +e
# On macOS, caffeinate keeps the machine from idle-sleeping while k6 runs: a sleep mid-run would freeze k6 and the
# stack together and leave a gap that reads like a result. On Linux (CI) there is nothing to prevent.
awake=(); command -v caffeinate >/dev/null && awake=(caffeinate -i)
RESULTS_DIR="$dir" K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_PORT=-1 K6_WEB_DASHBOARD_EXPORT="$dir/report.html" \
  ${awake[@]+"${awake[@]}"} k6 run --out "json=$dir/metrics.json.gz" "$@" "$script"
code=$?
set -e
kill "$sampler" 2>/dev/null || true
wait "$sampler" 2>/dev/null || true

# The HTML report embeds the script's absolute path (the machine's user name and folders): rewrite it before anything
# commits or publishes the report.
[[ -f "$dir/report.html" ]] && node scripts/scrub-report.mjs "$dir/report.html"
node scripts/timeline.mjs "$dir" || echo "timeline: could not build $dir/timeline.csv" >&2
finish_meta "$dir" || echo "meta: could not finish $dir/meta.json" >&2
echo "k6 exit code $code; results in $dir"
exit "$code"
