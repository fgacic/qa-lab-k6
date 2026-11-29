// SPIKE: a sudden surge (a flash sale) from average to SPIKE_VUS in ten seconds, held a minute, dropped as fast, then
// average load again. The question is less "is it fast during the spike" than "does it recover by itself": the
// `recovered` phase, after 30 seconds to settle, must meet the plain SLO again. The `baseline` minute at average load
// (after a separate, unjudged `ramp-up` minute) is judged too, so recovery is compared with a real steady state. During the spike, latency may degrade
// (see SPIKE_SLACK) but the shop must not start failing requests.
import { SLO } from '../lib/config.js';
import { shopperVisit } from '../lib/mix.js';
import { perRoute, sloThresholds, SUMMARY_TREND_STATS } from '../lib/options.js';
import { phasedStages } from '../lib/phases.js';
import { peakVus, SETUP_TIMEOUT, SPIKE, SPIKE_VUS, SPIKE_RAMP_DOWN_GRACE, TEARDOWN_TIMEOUT } from '../lib/profiles.js';
import { deleteCustomers, shopperSetup } from '../lib/setup.js';
import { signInAdmin } from '../lib/session.js';
import { summaryFor } from '../lib/summary.js';

// Limits fixed BEFORE the run, from the stress measurements. 1000 shoppers send ~800 req/s (733 measured over the run, ramps
// included), about twice the stress rate (~360 req/s, where one run showed 177-415 ms tail buckets), so queueing is expected. Read p95 may degrade to 5x the SLO
// (500 ms) during the surge, but the shop must not start failing. (The first spike, 600 shoppers / 443 req/s, measured
// 15.7 ms, so its old 2 s limit could not fail and nothing was tested.)
const SPIKE_SLACK = 5;
// Errors allowed during the spike itself: a surge may cost a few timeouts, never a broken shop.
const SPIKE_ERROR_RATE = 0.05;
const plan = phasedStages(SPIKE);

export const options = {
  scenarios: { spike: { executor: 'ramping-vus', startVUs: 0, stages: plan.stages, gracefulRampDown: SPIKE_RAMP_DOWN_GRACE } },
  thresholds: {
    // Recovery: back inside the plain SLO once the surge is gone.
    ...sloThresholds({ phase: 'recovered' }),
    // The steady minute before the surge (not the ramp-up) must meet the SLO too, so "recovered" compares like with like.
    'http_req_duration{kind:read,phase:baseline}': [`p(95)<${SLO.readP95}`],
    'http_req_duration{kind:read,phase:spike}': [`p(95)<${SLO.readP95 * SPIKE_SLACK}`],
    'unexpected_status{phase:spike}': [`rate<${SPIKE_ERROR_RATE}`],
    ...perRoute(),
  },
  summaryTrendStats: SUMMARY_TREND_STATS,
  setupTimeout: SETUP_TIMEOUT,
  teardownTimeout: TEARDOWN_TIMEOUT,
};

export const setup = () => shopperSetup(peakVus(SPIKE));

export default function (ctx) {
  plan.tagPhase(ctx.startedAt);
  shopperVisit(ctx);
}

export const teardown = (ctx) => deleteCustomers(signInAdmin(), ctx.customers);

export const handleSummary = summaryFor('spike', `Spike: average → ${SPIKE_VUS} shoppers (~8×) in 10 s and back; read p95 limit ${SLO.readP95 * SPIKE_SLACK} ms during the surge, the recovered phase must meet the plain SLO.`);
