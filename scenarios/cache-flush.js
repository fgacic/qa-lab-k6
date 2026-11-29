// API-09 EXPERIMENT: what does "every product write empties the whole API cache" cost the readers?
// Run twice on a freshly reseeded stack (npm run api09 does both): WRITES=0 (reads only, the baseline) and WRITES=1
// (the same reads plus one admin product write every API09.writeEverySeconds). Everything else is identical:
//   warm-up  1 minute of the same reads, not judged, so every page is in the cache before measuring;
//   measure  a constant arrival rate of catalogue reads (open model: the rate cannot drop when the server slows);
//   writer   WRITES=1 only, from the start of the measure phase;
//   probe    a signed-out token every 5 s, counting how often the API forgets the sign-out (API-43).
// Hypothesis: with writes, read p95/p99 and DB queries per second rise, and slow reads cluster in the seconds after
// each write. scripts/compare-api09.mjs puts the two runs side by side, with the reads just after each write apart.
import { SLO } from '../lib/config.js';
import { probeRevokedToken, writeProduct, writerTarget } from '../lib/api09.js';
import { perRoute, sloThresholds, SUMMARY_TREND_STATS } from '../lib/options.js';
import { seconds } from '../lib/phases.js';
import { API09, MAX_DROPPED_ITERATIONS, SETUP_TIMEOUT, TEARDOWN_TIMEOUT } from '../lib/profiles.js';
import { catalogueRead } from '../lib/reads.js';
import { signInAdmin } from '../lib/session.js';
import { catalogueIds, deleteCustomers, registerCustomers } from '../lib/setup.js';
import { summaryFor } from '../lib/summary.js';

const WRITES = __ENV.WRITES === '1';
const { readRate, warmup, measure, writeEverySeconds, maxVUs, preAllocatedVUs, sideVUs, sideRate } = API09;
// The probe's pace: often enough to see each flush (writes come every 15 s), rare enough to add no load.
const PROBE_EVERY = '5s';
// Writes the count threshold may fall short by: the writer ticks every writeEverySeconds from the start of the measure
// phase, so the last tick can land after the window ends (or be cut by it); one missing write is timing, two is a writer that stopped.
const WRITES_ALLOWED_TO_MISS = 1;

const reads = (duration, startTime, phase) => ({
  executor: 'constant-arrival-rate',
  exec: 'read',
  rate: readRate,
  timeUnit: '1s',
  duration,
  startTime,
  preAllocatedVUs,
  maxVUs,
  tags: { phase },
});
const everyMeasure = (exec, timeUnit) => ({
  executor: 'constant-arrival-rate',
  exec,
  rate: sideRate,
  timeUnit,
  duration: measure,
  startTime: warmup,
  preAllocatedVUs: sideVUs,
  maxVUs: sideVUs,
  tags: { phase: 'measure' },
});

export const options = {
  scenarios: {
    warmup: reads(warmup, '0s', 'warm-up'),
    measure: reads(measure, warmup, 'measure'),
    probe: everyMeasure('probe', PROBE_EVERY),
    ...(WRITES ? { writer: everyMeasure('write', `${writeEverySeconds}s`) } : {}),
  },
  thresholds: {
    // The plain read SLO in the measured window, for both runs. It is loose (measured read p95 is ~7 ms), so its exit
    // code carries little: the effect of the writes is read from scripts/compare-api09.mjs. The known-defect pins
    // below are what make the with-writes exit code mean something.
    // Reads only: the scenario sends no cart writes or checkouts, so no such limit may pass on zero samples.
    ...sloThresholds({ phase: 'measure', kinds: ['read'] }),
    // A run that could not start its planned reads would compare two different loads, not the cost of the writes.
    dropped_iterations: [`count<${MAX_DROPPED_ITERATIONS}`],
    // Without writes nothing may flush the cache, so a signed-out token must never be accepted. With writes the pin is
    // inverted, like the sister lab qa-lab-api's known-defect tests: API-43 (a flush forgets the sign-out) is still
    // observed, so the with-writes run exits 0 only while API-09/API-43 still reproduce. The day the bug is fixed this
    // pin fails and the run says so.
    revoked_token_accepted: [WRITES ? 'count>0' : 'count==0'],
    // Proves the writer really wrote: a "with writes" run with no writes would compare two baselines.
    ...(WRITES ? { product_writes: [`count>=${Math.floor(seconds(measure) / writeEverySeconds) - WRITES_ALLOWED_TO_MISS}`] } : {}),
    'http_req_duration{name:PATCH /products/{id}}': ['max>=0'],
    ...perRoute(),
  },
  summaryTrendStats: SUMMARY_TREND_STATS,
  setupTimeout: SETUP_TIMEOUT,
  teardownTimeout: TEARDOWN_TIMEOUT,
};

export function setup() {
  const productIds = catalogueIds();
  return { productIds, target: writerTarget(productIds[0]), probeAccount: registerCustomers(1)[0] };
}

// The probe account has no orders, so the admin can delete it (the same helper the shopper scenarios use).
export const teardown = (ctx) => deleteCustomers(signInAdmin(), [ctx.probeAccount]);

export const read = (ctx) => catalogueRead(ctx);
export const write = (ctx) => writeProduct(ctx.target);
export const probe = (ctx) => probeRevokedToken(ctx.probeAccount);

export const handleSummary = summaryFor(
  `cache-flush (API-09), ${WRITES ? `with a product write every ${writeEverySeconds} s` : 'reads only'}`,
  `${readRate} catalogue reads/s for ${seconds(measure)} s after a ${seconds(warmup)} s warm-up; read SLO p95 < ${SLO.readP95} ms.`,
);
