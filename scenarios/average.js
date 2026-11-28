// AVERAGE LOAD: does the shop meet its SLO under the traffic it is sized for? AVERAGE_VUS shoppers run the weighted
// journey mix (lib/mix.js) with think time: a closed model, like real visitors who wait for a page before the next.
// Only the steady phase is judged; the ramp-up is where caches and php-fpm workers warm up.
import { CUSTOMER_POOL } from '../lib/config.js';
import { shopperVisit } from '../lib/mix.js';
import { perRoute, sloThresholds, SUMMARY_TREND_STATS } from '../lib/options.js';
import { phasedStages } from '../lib/phases.js';
import { AVERAGE } from '../lib/profiles.js';
import { deleteCustomers, shopperSetup } from '../lib/setup.js';
import { signInAdmin } from '../lib/session.js';
import { summaryFor } from '../lib/summary.js';

const plan = phasedStages(AVERAGE);

export const options = {
  scenarios: { average: { executor: 'ramping-vus', startVUs: 0, stages: plan.stages, gracefulRampDown: '30s' } },
  // The full SLO, no slack: this is the load the SLO is written for.
  thresholds: { ...sloThresholds(1, 'steady'), ...perRoute() },
  summaryTrendStats: SUMMARY_TREND_STATS,
};

export const setup = () => shopperSetup(CUSTOMER_POOL);

export default function (ctx) {
  plan.tagPhase(ctx.startedAt);
  shopperVisit(ctx);
}

export const teardown = (ctx) => deleteCustomers(signInAdmin(), ctx.customers);

export const handleSummary = summaryFor('average', 'Average load: the journey mix at the traffic the shop is sized for, judged on the steady phase.');
