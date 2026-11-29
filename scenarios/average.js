// AVERAGE LOAD: does the shop meet its SLO under the traffic it is sized for? AVERAGE_VUS shoppers run the weighted
// journey mix (lib/mix.js) with think time: a closed model, like real visitors who wait for a page before the next.
// Only the steady phase is judged; the ramp-up is where caches and php-fpm workers warm up.
import { shopperVisit } from '../lib/mix.js';
import { perRoute, sloThresholds, SUMMARY_TREND_STATS } from '../lib/options.js';
import { phasedStages } from '../lib/phases.js';
import { AVERAGE, peakVus, RAMP_DOWN_GRACE, SETUP_TIMEOUT, TEARDOWN_TIMEOUT } from '../lib/profiles.js';
import { deleteCustomers, shopperSetup } from '../lib/setup.js';
import { signInAdmin } from '../lib/session.js';
import { summaryFor } from '../lib/summary.js';

const plan = phasedStages(AVERAGE);

export const options = {
  scenarios: { average: { executor: 'ramping-vus', startVUs: 0, stages: plan.stages, gracefulRampDown: RAMP_DOWN_GRACE } },
  // The full SLO, no slack: this is the load the SLO is written for.
  thresholds: { ...sloThresholds({ phase: 'steady' }), ...perRoute() },
  summaryTrendStats: SUMMARY_TREND_STATS,
  setupTimeout: SETUP_TIMEOUT,
  teardownTimeout: TEARDOWN_TIMEOUT,
};

export const setup = () => shopperSetup(peakVus(AVERAGE));

export default function (ctx) {
  plan.tagPhase(ctx.startedAt);
  shopperVisit(ctx);
}

export const teardown = (ctx) => deleteCustomers(signInAdmin(), ctx.customers);

export const handleSummary = summaryFor('average', 'Average load: the journey mix at the traffic the shop is sized for, judged on the steady phase.');
