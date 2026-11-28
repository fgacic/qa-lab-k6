# Review rubrics (fixed; every round is scored with exactly these)

## Score 1: script quality, 1–10 per k6 script, averaged

Deduct for each issue found.

**Critical** (a script with any of these is at most 6):
- no thresholds, or thresholds that cannot fail the run;
- no `check()` on responses;
- fixed `sleep()` used as synchronisation instead of think time;
- a hard-coded host instead of a BASE_URL env var;
- shared mutable state between VUs that skews the results;
- load sent to a host we don't run.

**Warning:**
- no request tags or names, so URLs with ids blow up the metric cardinality;
- no `group()` around user journeys;
- test data inline instead of in shared data or a SharedArray;
- magic numbers without named constants (VUs, durations, thresholds);
- a scenario that doesn't match its stated test type (e.g. a "stress" test that never passes the expected load);
- no warm-up or ramp where the measurement needs one;
- per-iteration sign-ins where a per-VU token would do;
- errors not classified by status;
- no end-of-test summary or report output;
- scripts over about 150 lines that should be split into lib/ helpers.

**Info:**
- no comments on why the stages and thresholds were chosen;
- no `setup()` and `teardown()` for test data;
- think time not randomised.

Scale:
- **9–10:** follows Grafana's k6 best practices (grafana.com/docs/k6/latest: test types, thresholds, scenarios, tags, checks), with nothing above left.
- **7–8:** minor warnings.
- **5–6:** functional but has warnings plus a critical.
- **Below 5:** misleading results.

## Score 2: load-test coverage, a percentage of this fixed catalogue, divided by 10

Each item counts 1 when done and its results are committed and explained, and 0.5 when it runs but is unexplained or
has no committed results. 18 items, so 100% is reachable and is the target:

**Test types (6):** smoke, average load, stress, breakpoint, spike, soak.

**Journeys under load (6):**
- anonymous browse (list, filter, paginate);
- search;
- product detail plus related products;
- cart (create, add, change quantity, remove);
- sign in plus account reads;
- checkout (an invoice from a cart).

**Questions answered (6):**
- **Capacity:** at what load does p95 cross its threshold?
- **The first bottleneck:** API, database or laptop, shown with docker stats.
- **The API-09 cost:** read latency with and without product writes.
- **Cache effect:** cold vs warm, and the max_age=120 behaviour.
- **Recovery:** after the spike and after the breakpoint.
- **Repeatability:** the same scenario 3×, with the variance stated.

Kept out of the load mix on purpose (each needs one sentence in the README saying why; none counts against coverage):
- the seven reports (throttled at 60/min);
- admin catalogue writes, apart from the single API-09 writer (each flushes the whole cache);
- failed sign-ins (they lock accounts);
- TOTP and the PDF endpoints (no meaningful load path).
