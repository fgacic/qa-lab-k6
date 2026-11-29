// REGRESSION (CI): a short, light run on every push that catches a change making the API clearly slower or broken.
// A steady arrival rate of catalogue reads plus a few shoppers running the whole journey mix, for two minutes.
// The GitHub runner is shared and k6 runs on the same 4 vCPUs as the stack, so the limits are explicit
// (REGRESSION_LIMITS in lib/profiles.js: read p95 75 ms, ~5x the laptop's measured 15.8 ms), not the SLO times a
// factor. They are PROVISIONAL: recalibrate from the first CI runs recorded by scripts/trend.mjs. Small regressions
// are the job of the trend drift check, not of this hard gate, which only catches a clear break.
import { shopperVisit } from '../lib/mix.js';
import { perRoute, sloThresholds, SUMMARY_TREND_STATS } from '../lib/options.js';
import { tagPhase } from '../lib/phases.js';
import { MAX_DROPPED_ITERATIONS, REGRESSION, REGRESSION_LIMITS, SETUP_TIMEOUT, TEARDOWN_TIMEOUT } from '../lib/profiles.js';
import { catalogueRead } from '../lib/reads.js';
import { deleteCustomers, shopperSetup } from '../lib/setup.js';
import { signInAdmin } from '../lib/session.js';
import { summaryFor } from '../lib/summary.js';

const { readRate, shoppers, duration, maxVUs, preAllocatedVUs } = REGRESSION;

export const options = {
  scenarios: {
    reads: { executor: 'constant-arrival-rate', exec: 'read', rate: readRate, timeUnit: '1s', duration, preAllocatedVUs, maxVUs },
    shoppers: { executor: 'constant-vus', exec: 'shop', vus: shoppers, duration },
  },
  thresholds: {
    ...sloThresholds({ limits: REGRESSION_LIMITS }),
    // If the runner cannot even start the planned reads, the run did not test what it claims.
    dropped_iterations: [`count<${MAX_DROPPED_ITERATIONS}`],
    ...perRoute(),
  },
  summaryTrendStats: SUMMARY_TREND_STATS,
  setupTimeout: SETUP_TIMEOUT,
  teardownTimeout: TEARDOWN_TIMEOUT,
};

export const setup = () => shopperSetup(shoppers);

export function read(ctx) {
  tagPhase('steady');
  catalogueRead(ctx);
}

export function shop(ctx) {
  tagPhase('steady');
  shopperVisit(ctx);
}

export const teardown = (ctx) => deleteCustomers(signInAdmin(), ctx.customers);

export const handleSummary = summaryFor('regression', `CI regression: ${readRate} reads/s plus ${shoppers} shoppers for ${duration}; read p95 limit ${REGRESSION_LIMITS.readP95} ms (provisional, see lib/profiles.js).`);
