// STRESS: what happens well past average load? Ramps from average to STRESS_VUS (2.5× average) and holds it, to see
// whether latency settles at a higher level or keeps climbing, and whether errors appear. Thresholds allow
// STRESS_SLACK× the SLO on latency (degrading is expected) but no more errors than normal: a stressed shop may be
// slow, it must not fail.
import { CUSTOMER_POOL, SLO } from '../lib/config.js';
import { shopperVisit } from '../lib/mix.js';
import { perRoute, sloThresholds, SUMMARY_TREND_STATS } from '../lib/options.js';
import { phasedStages } from '../lib/phases.js';
import { STRESS } from '../lib/profiles.js';
import { deleteCustomers, shopperSetup } from '../lib/setup.js';
import { signInAdmin } from '../lib/session.js';
import { summaryFor } from '../lib/summary.js';

const STRESS_SLACK = 4;
const plan = phasedStages(STRESS);

export const options = {
  scenarios: { stress: { executor: 'ramping-vus', startVUs: 0, stages: plan.stages, gracefulRampDown: '30s' } },
  thresholds: {
    ...sloThresholds(STRESS_SLACK, 'stressed'),
    // The warm-up at average load must still meet the plain SLO: proves the stack was healthy before the stress.
    'http_req_duration{kind:read,phase:warm-up}': [`p(95)<${SLO.readP95}`],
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

export const handleSummary = summaryFor('stress', `Stress: the journey mix at 2.5× average, latency allowed ${STRESS_SLACK}× the SLO, errors not.`);
