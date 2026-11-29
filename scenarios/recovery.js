// RECOVERY: run straight after a breakpoint that overloaded the API (scripts/breakpoint.sh sets AFTER_OVERLOAD=1 only when
// the breakpoint stopped on read p95), so there is something to recover from (the round-1 breakpoint never exceeded 65 ms p95, so its recovery proved nothing). Does
// the shop come back by itself once the overload stops? Average read rate; 30 seconds to settle (not judged), then two minutes that must meet the plain SLO.
import { fail } from 'k6';
import { perRoute, sloThresholds, SUMMARY_TREND_STATS } from '../lib/options.js';
import { seconds } from '../lib/phases.js';
import { MAX_DROPPED_ITERATIONS, RECOVERY } from '../lib/profiles.js';
import { catalogueRead } from '../lib/reads.js';
import { catalogueIds } from '../lib/setup.js';
import { summaryFor } from '../lib/summary.js';

const { rate, settle, recovered, maxVUs, preAllocatedVUs } = RECOVERY;
const steady = (duration, startTime, phase) => ({
  executor: 'constant-arrival-rate',
  rate,
  timeUnit: '1s',
  duration,
  startTime,
  preAllocatedVUs,
  maxVUs,
  tags: { phase },
});

export const options = {
  scenarios: { settling: steady(settle, '0s', 'settling'), recovered: steady(recovered, settle, 'recovered') },
  thresholds: {
    // Reads only: this scenario sends no writes or checkouts, so no such limit may pass on zero samples.
    ...sloThresholds({ phase: 'recovered', kinds: ['read'] }),
    // A recovery run that could not start its reads would look like a recovered shop; it must not.
    dropped_iterations: [`count<${MAX_DROPPED_ITERATIONS}`],
    ...perRoute(),
  },
  summaryTrendStats: SUMMARY_TREND_STATS,
};

// A recovery check after a run that never overloaded the API proves nothing: the shop was never down, so "it is back" is
// vacuous. Refuse to run unless the breakpoint says it really pushed reads past the SLO.
export function setup() {
  if (__ENV.AFTER_OVERLOAD !== '1') {
    fail('recovery: AFTER_OVERLOAD=1 is not set. Run it through scripts/breakpoint.sh, which sets it only when the breakpoint stopped on read p95; after a run that never overloaded the API a recovery check proves nothing.');
  }
  return { productIds: catalogueIds() };
}

export default function (ctx) {
  catalogueRead(ctx);
}

export const handleSummary = summaryFor(
  'recovery',
  `Recovery after the breakpoint: ${rate} reads/s; ${seconds(settle)} s to settle, then ${seconds(recovered)} s held to the SLO.`,
);
