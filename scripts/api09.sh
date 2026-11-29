#!/usr/bin/env bash
# The API-09 experiment end to end: two runs of scenarios/cache-flush.js on identical starting points, then the
# comparison. Each run gets a fresh reseed (same data, empty cache) and its own one-minute warm-up.
# The with-writes run is expected to be able to fail its read SLO (that is the question it asks), so its exit code is
# reported, not fatal; the reads-only baseline must pass, or the comparison would rest on a broken baseline.
set -euo pipefail
cd "$(dirname "$0")/.."
stamp="$(date -u +%Y%m%dT%H%M%SZ)"

scripts/toolshop.sh reseed
RUN_LABEL="reads-only-$stamp" WRITES=0 scripts/run.sh cache-flush -e WRITES=0
scripts/toolshop.sh reseed
set +e
RUN_LABEL="with-writes-$stamp" scripts/run.sh cache-flush -e WRITES=1
writes_code=$?
set -e
echo "with-writes run: k6 exit code $writes_code (99 = its thresholds were crossed)"

# The comparison exits non-zero when the defect no longer reproduces (see compare-api09.mjs); that must not stop the
# exit-code file from being written, so its code is kept and returned last.
set +e
node scripts/compare-api09.mjs "$(ls -d results/cache-flush/*-reads-only-"$stamp")" \
  "$(ls -d results/cache-flush/*-with-writes-"$stamp")" "results/api09/$stamp"
compare_code=$?
set -e
echo "$writes_code" > "results/api09/$stamp/with-writes-exit-code"
exit "$compare_code"
