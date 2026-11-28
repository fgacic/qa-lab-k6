// RECOVERY: run straight after the breakpoint (npm run breakpoint). Does the shop come back by itself once the
// overload stops? Average read rate; 30 seconds to settle (not judged), then two minutes that must meet the plain SLO.
import { perRoute, sloThresholds, SUMMARY_TREND_STATS } from '../lib/options.js';
import { seconds } from '../lib/phases.js';
import { RECOVERY } from '../lib/profiles.js';
import { catalogueRead } from '../lib/reads.js';
import { catalogueIds } from '../lib/setup.js';
import { summaryFor } from '../lib/summary.js';

const { rate, settle, recovered, maxVUs } = RECOVERY;
const steady = (duration, startTime, phase) => ({
  executor: 'constant-arrival-rate',
  rate,
  timeUnit: '1s',
  duration,
  startTime,
  preAllocatedVUs: 20,
  maxVUs,
  tags: { phase },
});

export const options = {
  scenarios: { settling: steady(settle, '0s', 'settling'), recovered: steady(recovered, settle, 'recovered') },
  thresholds: { ...sloThresholds(1, 'recovered'), ...perRoute() },
  summaryTrendStats: SUMMARY_TREND_STATS,
};

export const setup = () => ({ productIds: catalogueIds() });

export default function (ctx) {
  catalogueRead(ctx);
}

export const handleSummary = summaryFor(
  'recovery',
  `Recovery after the breakpoint: ${rate} reads/s; ${seconds(settle)} s to settle, then ${seconds(recovered)} s held to the SLO.`,
);
