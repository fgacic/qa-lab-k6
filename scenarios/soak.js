// SOAK: average load for 25 minutes (five JWT lifetimes). Looks for what only time shows: memory that grows, a cache
// or log that fills, tokens that expire mid-run, latency that drifts. Every window is held to
// the plain SLO, and the middle and late windows also to SOAK_DRIFT_LIMIT_MS, so a slow drift fails the run long before
// the absolute SLO; scripts/timeline.mjs shows the trend and the API's memory from docker stats next to it.
import { shopperVisit } from '../lib/mix.js';
import { perRoute, sloThresholds, SUMMARY_TREND_STATS } from '../lib/options.js';
import { phasedStages } from '../lib/phases.js';
import { peakVus, RAMP_DOWN_GRACE, SETUP_TIMEOUT, SOAK, TEARDOWN_TIMEOUT } from '../lib/profiles.js';
import { deleteCustomers, shopperSetup } from '../lib/setup.js';
import { signInAdmin } from '../lib/session.js';
import { summaryFor } from '../lib/summary.js';

// Read p95 the middle and late windows must stay under: ~3x the measured steady read p95 (soak early/middle/late 9.1 /
// 11.5 / 9.2 ms, average load 8.8 ms). A leak or a filling cache that slowly triples the latency fails here, at 30 ms,
// instead of passing quietly until it reaches the 100 ms SLO. The early window is the baseline, held to the SLO only.
const SOAK_DRIFT_LIMIT_MS = 30;
/** The SLO thresholds of one window; with `drift`, its read p95 also gets the drift limit (same metric, one more limit). */
function window(phase, drift = false) {
  const t = sloThresholds({ phase });
  const key = `http_req_duration{kind:read,phase:${phase}}`;
  return drift ? { ...t, [key]: [...t[key], `p(95)<${SOAK_DRIFT_LIMIT_MS}`] } : t;
}
const plan = phasedStages(SOAK);

export const options = {
  scenarios: { soak: { executor: 'ramping-vus', startVUs: 0, stages: plan.stages, gracefulRampDown: RAMP_DOWN_GRACE } },
  thresholds: {
    ...window('early'),
    ...window('middle', true),
    ...window('late', true),
    ...perRoute(),
  },
  summaryTrendStats: SUMMARY_TREND_STATS,
  setupTimeout: SETUP_TIMEOUT,
  teardownTimeout: TEARDOWN_TIMEOUT,
};

export const setup = () => shopperSetup(peakVus(SOAK));

export default function (ctx) {
  plan.tagPhase(ctx.startedAt);
  shopperVisit(ctx);
}

export const teardown = (ctx) => deleteCustomers(signInAdmin(), ctx.customers);

export const handleSummary = summaryFor('soak', `Soak: average load for 25 minutes; early, middle and late windows held to the SLO, middle and late also to the ${SOAK_DRIFT_LIMIT_MS} ms drift limit.`);
