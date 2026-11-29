#!/usr/bin/env bash
# The breakpoint test and the recovery check right after it, on a freshly reseeded stack.
# The breakpoint run is meant to end by crossing its thresholds (k6 exit code 99, "aborted by threshold"): that is the
# ceiling it looks for, or the harness limit it hits first; the message says which condition stopped it, read from the
# run's summary.json. Any other non-zero code is a real failure. Exit 0 means no ceiling below BREAKPOINT.maxRate.
set -euo pipefail
cd "$(dirname "$0")/.."
scripts/toolshop.sh reseed
# Which condition stopped the run: the failed thresholds of the newest results/breakpoint/* run (ids sort by time).
stop_reason() {
  local newest
  # shellcheck disable=SC2012 # run ids are timestamps, no odd characters
  newest="$(ls -1d results/breakpoint/*/ 2>/dev/null | sort | tail -n 1)"
  if [[ -z "$newest" || ! -f "${newest}summary.json" ]]; then
    echo "stopped by an unknown condition (no summary.json found)"
    return 0
  fi
  node -e '
    const m = JSON.parse(require("node:fs").readFileSync(process.argv[1], "utf8")).metrics;
    const failed = [];
    for (const [name, v] of Object.entries(m)) {
      for (const [expr, t] of Object.entries(v.thresholds || {})) if (t.ok === false) failed.push([name, expr]);
    }
    const has = (n) => failed.some(([name]) => name.startsWith(n));
    const read = failed.find(([n]) => n === "http_req_duration{kind:read}");
    const parts = [];
    if (read) parts.push("read p95 > " + /<\s*(\d+)/.exec(read[1])[1] + " ms (the API'"'"'s latency ceiling)");
    if (has("unexpected_status")) parts.push("the error rate (the API failing requests)");
    if (has("dropped_iterations")) parts.push("dropped iterations (k6 fell behind; not an API ceiling)");
    for (const [n, e] of failed) if (!["http_req_duration{kind:read}", "unexpected_status", "dropped_iterations"].includes(n)) parts.push(n + " " + e);
    console.log(parts.length ? "stopped by " + parts.join(" and ") : "stopped with no failed threshold recorded");
  ' "${newest}summary.json"
}
set +e
scripts/run.sh breakpoint
code=$?
set -e
stopped_by=""
if [[ "$code" == 99 ]]; then stopped_by="$(stop_reason)"; fi
case "$code" in
  0) echo "breakpoint: no ceiling below the profile's maxRate" ;;
  99) echo "breakpoint: run aborted as designed (k6 exit 99); ${stopped_by}" ;;
  *) echo "breakpoint: failed with exit code $code" >&2; exit "$code" ;;
esac
# Recovery only means something after an overload: the breakpoint must have stopped on the read p95 threshold.
# Otherwise there is nothing to recover from, and a "recovered" verdict would be vacuous.
case "$stopped_by" in
  *"read p95"*) ;;
  *)
    reason="${stopped_by:-reached the maxRate without stopping}"
    echo "recovery skipped: the breakpoint did not overload the API (${reason}), so there is nothing to recover from" >&2
    exit 4
    ;;
esac
# No reseed in between: recovery is about the stack exactly as the overload left it.
SKIP_LOAD_GUARD=1 scripts/run.sh recovery -e AFTER_OVERLOAD=1
