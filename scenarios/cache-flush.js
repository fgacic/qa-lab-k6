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
import { API09 } from '../lib/profiles.js';
import { catalogueRead } from '../lib/reads.js';
import { catalogueIds, registerCustomers } from '../lib/setup.js';
import { summaryFor } from '../lib/summary.js';

const WRITES = __ENV.WRITES === '1';
const { readRate, warmup, measure, writeEverySeconds, maxVUs } = API09;
// The probe's pace: often enough to see each flush (writes come every 15 s), rare enough to add no load.
const PROBE_EVERY = '5s';

const reads = (duration, startTime, phase) => ({
  executor: 'constant-arrival-rate',
  exec: 'read',
  rate: readRate,
  timeUnit: '1s',
  duration,
  startTime,
  preAllocatedVUs: 20,
  maxVUs,
  tags: { phase },
});
const everyMeasure = (exec, timeUnit) => ({
  executor: 'constant-arrival-rate',
  exec,
  rate: 1,
  timeUnit,
  duration: measure,
  startTime: warmup,
  preAllocatedVUs: 1,
  maxVUs: 1,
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
    // The read SLO in the measured window. Expected to hold in the baseline; whether it holds with writes is the
    // experiment's question, so that run's exit code is part of its result.
    ...sloThresholds(1, 'measure'),
    // Without writes nothing may flush the cache, so a signed-out token must never be accepted.
    ...(WRITES ? {} : { revoked_token_accepted: ['count==0'] }),
    // Proves the writer really wrote: a "with writes" run with no writes would compare two baselines.
    ...(WRITES ? { product_writes: [`count>=${Math.floor(seconds(measure) / writeEverySeconds) - 1}`] } : {}),
    'http_req_duration{name:PATCH /products/{id}}': ['max>=0'],
    ...perRoute(),
  },
  summaryTrendStats: SUMMARY_TREND_STATS,
};

export function setup() {
  const productIds = catalogueIds();
  return { productIds, target: writerTarget(productIds[0]), probeAccount: registerCustomers(1)[0] };
}

export const read = (ctx) => catalogueRead(ctx);
export const write = (ctx) => writeProduct(ctx.target);
export const probe = (ctx) => probeRevokedToken(ctx.probeAccount);

export const handleSummary = summaryFor(
  `cache-flush (API-09), ${WRITES ? `with a product write every ${writeEverySeconds} s` : 'reads only'}`,
  `${readRate} catalogue reads/s for ${seconds(measure)} s after a ${seconds(warmup)} s warm-up; read SLO p95 < ${SLO.readP95} ms.`,
);
