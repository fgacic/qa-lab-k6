// SOAK: average load for 25 minutes (five JWT lifetimes). Looks for what only time shows: memory that grows, a cache
// or log that fills, tokens that expire mid-run, latency that drifts. The early and the late window are both held to
// the plain SLO, so a slow drift fails the run even when the overall p95 still looks healthy; scripts/timeline.mjs
// shows the trend and the API's memory from docker stats next to it.
import { shopperVisit } from '../lib/mix.js';
import { perRoute, sloThresholds, SUMMARY_TREND_STATS } from '../lib/options.js';
import { phasedStages } from '../lib/phases.js';
import { peakVus, RAMP_DOWN_GRACE, SETUP_TIMEOUT, SOAK, TEARDOWN_TIMEOUT } from '../lib/profiles.js';
import { deleteCustomers, shopperSetup } from '../lib/setup.js';
import { signInAdmin } from '../lib/session.js';
import { summaryFor } from '../lib/summary.js';

const plan = phasedStages(SOAK);

export const options = {
  scenarios: { soak: { executor: 'ramping-vus', startVUs: 0, stages: plan.stages, gracefulRampDown: RAMP_DOWN_GRACE } },
  thresholds: {
    ...sloThresholds({ phase: 'early' }),
    ...sloThresholds({ phase: 'middle' }),
    ...sloThresholds({ phase: 'late' }),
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

export const handleSummary = summaryFor('soak', 'Soak: average load for 25 minutes; early, middle and late windows each held to the SLO.');
