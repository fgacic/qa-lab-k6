// STRESS: what happens well past average load? Ramps from average to STRESS_VUS (3.75× average, about 360 requests/s;
// measured 356-359 req/s) and holds it, to see whether latency settles at a higher level or keeps climbing, and whether
// errors appear. It asserts one thing: at 3.75× average the shop still meets the plain SLO (read p95 < 100 ms, p99 <
// 250 ms, writes and checkout as the SLO, errors 1%). Where it stops meeting it is the breakpoint's question, not this one's.
import { SLO } from '../lib/config.js';
import { shopperVisit } from '../lib/mix.js';
import { perRoute, sloThresholds, SUMMARY_TREND_STATS } from '../lib/options.js';
import { phasedStages } from '../lib/phases.js';
import { peakVus, RAMP_DOWN_GRACE, SETUP_TIMEOUT, STRESS, TEARDOWN_TIMEOUT } from '../lib/profiles.js';
import { deleteCustomers, shopperSetup } from '../lib/setup.js';
import { signInAdmin } from '../lib/session.js';
import { summaryFor } from '../lib/summary.js';

// The plain SLO, no slack. An earlier 3× limit (300 ms) was 32× the measured 9.2 ms, so the run could not bend. The
// two 450-shopper runs: round 1 (noisy host, load peaking at 11.3) read p95 59 ms with single 5-second buckets at
// 177-415 ms and the API at 486% CPU; round 3 (quiet host, peak 6.3) read p95 9.2 ms with the API at 186%. Both are
// inside 100 ms, so the plain SLO is a fair bound that the noisy run came closest to.
const plan = phasedStages(STRESS);

export const options = {
  scenarios: { stress: { executor: 'ramping-vus', startVUs: 0, stages: plan.stages, gracefulRampDown: RAMP_DOWN_GRACE } },
  thresholds: {
    ...sloThresholds({ phase: 'stressed' }),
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

export const handleSummary = summaryFor('stress', `Stress: the journey mix at 3.75× average, held to the plain SLO.`);
