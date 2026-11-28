#!/usr/bin/env bash
# The breakpoint test and the recovery check right after it, on a freshly reseeded stack.
# The breakpoint run is meant to end by crossing its thresholds (k6 exit code 99, "aborted by threshold"): that is the
# ceiling it looks for. Any other non-zero code is a real failure. Exit 0 means no ceiling below BREAKPOINT.maxRate.
set -euo pipefail
cd "$(dirname "$0")/.."
scripts/toolshop.sh reseed
set +e
scripts/run.sh breakpoint
code=$?
set -e
case "$code" in
  0) echo "breakpoint: no ceiling below the profile's maxRate" ;;
  99) echo "breakpoint: ceiling found (thresholds crossed, run aborted as designed)" ;;
  *) echo "breakpoint: failed with exit code $code" >&2; exit "$code" ;;
esac
# No reseed in between: recovery is about the stack exactly as the overload left it.
SKIP_LOAD_GUARD=1 scripts/run.sh recovery
