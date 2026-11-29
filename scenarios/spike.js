// SPIKE: a sudden surge (a flash sale) from average to SPIKE_VUS in ten seconds, held a minute, dropped as fast, then
// average load again. The question is less "is it fast during the spike" than "does it recover by itself": the
// `recovered` phase, after 30 seconds to settle, must meet the plain SLO again. During the spike, latency may degrade
// (see SPIKE_SLACK) but the shop must not start failing requests.
import { CUSTOMER_POOL, SLO } from '../lib/config.js';
import { shopperVisit } from '../lib/mix.js';
import { perRoute, sloThresholds, SUMMARY_TREND_STATS } from '../lib/options.js';
import { phasedStages } from '../lib/phases.js';
import { SPIKE } from '../lib/profiles.js';
import { deleteCustomers, shopperSetup } from '../lib/setup.js';
import { signInAdmin } from '../lib/session.js';
import { summaryFor } from '../lib/summary.js';

// The spike goes past the measured ceiling, so queueing is expected: a shopper may wait up to 2 s (20× the read SLO)
// during the surge, but must not be refused.
const SPIKE_SLACK = 20;
// Errors allowed during the spike itself: a surge may cost a few timeouts, never a broken shop.
const SPIKE_ERROR_RATE = 0.05;
const plan = phasedStages(SPIKE);

export const options = {
  scenarios: { spike: { executor: 'ramping-vus', startVUs: 0, stages: plan.stages, gracefulRampDown: '10s' } },
  thresholds: {
    // Recovery: back inside the plain SLO once the surge is gone.
    ...sloThresholds(1, 'recovered'),
    // The baseline before the surge met the SLO too, so "recovered" compares like with like.
    'http_req_duration{kind:read,phase:baseline}': [`p(95)<${SLO.readP95}`],
    'http_req_duration{kind:read,phase:spike}': [`p(95)<${SLO.readP95 * SPIKE_SLACK}`],
    'unexpected_status{phase:spike}': [`rate<${SPIKE_ERROR_RATE}`],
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

export const handleSummary = summaryFor('spike', `Spike: average → 5× in 10 s and back; the recovered phase must meet the SLO again.`);
