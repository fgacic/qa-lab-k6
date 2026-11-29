// REGRESSION (CI): a short, light run on every push that catches a change making the API clearly slower or broken.
// A steady arrival rate of catalogue reads plus a few shoppers running the whole journey mix: a 30-second warm-up that
// is not judged, then two minutes that are (phase `steady`). The stack was just reseeded, so the first seconds hit a
// cold cache and every shopper signs in at once; the warm-up keeps that out of the verdict.
// The GitHub runner is shared and k6 runs on the same 4 vCPUs as the stack, so the limits are explicit
// (REGRESSION_LIMITS in lib/profiles.js: read p95 75 ms, ~5x the local machine's measured ~15 ms), not the SLO times a
// factor. They are PROVISIONAL: recalibrate from the first CI runs recorded by scripts/trend.mjs. Small regressions
// are the job of the trend drift check, not of this hard gate, which only catches a clear break.
import { shopperVisit } from '../lib/mix.js';
import { perRoute, sloThresholds, SUMMARY_TREND_STATS } from '../lib/options.js';
import { phasedStages } from '../lib/phases.js';
import { MAX_DROPPED_ITERATIONS, REGRESSION, REGRESSION_LIMITS, SETUP_TIMEOUT, TEARDOWN_TIMEOUT } from '../lib/profiles.js';
import { catalogueRead } from '../lib/reads.js';
import { deleteCustomers, shopperSetup } from '../lib/setup.js';
import { signInAdmin } from '../lib/session.js';
import { summaryFor } from '../lib/summary.js';

const { readRate, shoppers, duration, maxVUs, preAllocatedVUs } = REGRESSION;
// Long enough for the cache to fill and the shoppers' first sign-ins to pass; short enough for a CI job.
const WARMUP = '30s';
// The shoppers hold `shoppers` VUs through both phases (one sign-in each, reused), so their phase follows the clock
// like the other shopper scenarios; the reads are two arrival-rate scenarios, one per phase.
const plan = phasedStages([
  { duration: WARMUP, target: shoppers, phase: 'warm-up' },
  { duration, target: shoppers, phase: 'steady' },
]);
const reads = (phase, startTime, phaseDuration) => ({
  executor: 'constant-arrival-rate',
  exec: 'read',
  rate: readRate,
  timeUnit: '1s',
  duration: phaseDuration,
  startTime,
  preAllocatedVUs,
  maxVUs,
  tags: { phase },
});

export const options = {
  scenarios: {
    warmupReads: reads('warm-up', '0s', WARMUP),
    steadyReads: reads('steady', WARMUP, duration),
    shoppers: { executor: 'ramping-vus', exec: 'shop', startVUs: shoppers, stages: plan.stages },
  },
  thresholds: {
    // Only the steady phase is judged; the warm-up is measured and shown, not held to a limit.
    ...sloThresholds({ limits: REGRESSION_LIMITS, phase: 'steady' }),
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
  catalogueRead(ctx); // its phase is the scenario's tag
}

export function shop(ctx) {
  plan.tagPhase(ctx.startedAt);
  shopperVisit(ctx);
}

export const teardown = (ctx) => deleteCustomers(signInAdmin(), ctx.customers);

export const handleSummary = summaryFor('regression', `CI regression: ${readRate} reads/s plus ${shoppers} shoppers for ${duration} after a ${WARMUP} warm-up (not judged); read p95 limit ${REGRESSION_LIMITS.readP95} ms (provisional, see lib/profiles.js).`);
