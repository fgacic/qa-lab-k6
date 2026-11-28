// SOAK: average load for 25 minutes (five JWT lifetimes). Looks for what only time shows: memory that grows, a cache
// or log that fills, tokens that expire mid-run, latency that drifts. The early and the late window are both held to
// the plain SLO, so a slow drift fails the run even when the overall p95 still looks healthy; scripts/timeline.mjs
// shows the trend and the API's memory from docker stats next to it.
import { CUSTOMER_POOL } from '../lib/config.js';
import { shopperVisit } from '../lib/mix.js';
import { perRoute, sloThresholds, SUMMARY_TREND_STATS } from '../lib/options.js';
import { phasedStages } from '../lib/phases.js';
import { SOAK } from '../lib/profiles.js';
import { deleteCustomers, shopperSetup } from '../lib/setup.js';
import { signInAdmin } from '../lib/session.js';
import { summaryFor } from '../lib/summary.js';

const plan = phasedStages(SOAK);

export const options = {
  scenarios: { soak: { executor: 'ramping-vus', startVUs: 0, stages: plan.stages, gracefulRampDown: '30s' } },
  thresholds: {
    ...sloThresholds(1, 'early'),
    ...sloThresholds(1, 'middle'),
    ...sloThresholds(1, 'late'),
    ...perRoute(),
  },
  summaryTrendStats: SUMMARY_TREND_STATS,
};

export const setup = () => shopperSetup(CUSTOMER_POOL);

export default function (ctx) {
  plan.tagPhase(ctx.startedAt);
  shopperVisit(ctx);
}

export const teardown = (ctx) => deleteCustomers(signInAdmin(), ctx.customers);

export const handleSummary = summaryFor('soak', 'Soak: average load for 25 minutes; early, middle and late windows each held to the SLO.');
