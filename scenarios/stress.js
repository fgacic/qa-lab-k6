// STRESS: what happens well past average load? Ramps from average to STRESS_VUS (3.75× average, about 330 requests/s;
// measured 356-359 req/s) and holds it, to see whether latency settles at a higher level or
// keeps climbing, and whether errors appear. Thresholds allow STRESS_SLACK× the SLO on latency (degrading is expected) but
// no more errors than normal: a stressed shop may be slow, it must not fail.
import { SLO } from '../lib/config.js';
import { shopperVisit } from '../lib/mix.js';
import { perRoute, sloThresholds, SUMMARY_TREND_STATS } from '../lib/options.js';
import { phasedStages } from '../lib/phases.js';
import { peakVus, RAMP_DOWN_GRACE, SETUP_TIMEOUT, STRESS, TEARDOWN_TIMEOUT } from '../lib/profiles.js';
import { deleteCustomers, shopperSetup } from '../lib/setup.js';
import { signInAdmin } from '../lib/session.js';
import { summaryFor } from '../lib/summary.js';

// 3×: read p95 < 300 ms, set before the runs. One 450-shopper run (round 1, host load peaking at 11.3) had single
// 5-second buckets at 177-415 ms with the API at 486% CPU; a later quiet one (round 3, peak 6.3) held read p95 at
// 9.2 ms with the API at 186%. Near the ceiling the tail can queue, so 3× the SLO is the bound for "degrades but holds".
// Errors stay at the plain 1%.
const STRESS_SLACK = 3;
const plan = phasedStages(STRESS);

export const options = {
  scenarios: { stress: { executor: 'ramping-vus', startVUs: 0, stages: plan.stages, gracefulRampDown: RAMP_DOWN_GRACE } },
  thresholds: {
    ...sloThresholds({ slack: STRESS_SLACK, phase: 'stressed' }),
    // The warm-up at average load must still meet the plain SLO: proves the stack was healthy before the stress.
    'http_req_duration{kind:read,phase:warm-up}': [`p(95)<${SLO.readP95}`],
    ...perRoute(),
  },
  summaryTrendStats: SUMMARY_TREND_STATS,
  setupTimeout: SETUP_TIMEOUT,
  teardownTimeout: TEARDOWN_TIMEOUT,
};

export const setup = () => shopperSetup(peakVus(STRESS));

export default function (ctx) {
  plan.tagPhase(ctx.startedAt);
  shopperVisit(ctx);
}

export const teardown = (ctx) => deleteCustomers(signInAdmin(), ctx.customers);

export const handleSummary = summaryFor('stress', `Stress: the journey mix at 3.75× average, latency allowed ${STRESS_SLACK}× the SLO, errors not.`);
