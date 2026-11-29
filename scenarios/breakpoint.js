// BREAKPOINT: where is the ceiling? An open-model ramp of catalogue reads (lib/reads.js), from startRate up to maxRate
// per second, that aborts as soon as the read SLO or the error budget is broken. Open model (arrival rate), so a slow
// server cannot slow the arrivals down and hide its own saturation (no coordinated omission).
// The run stops on the API's latency or errors, not on k6: p95 and the error rate abort it, while dropped iterations
// (k6 fell behind) are only reported. The cumulative p95 the abort uses lags the moment of breaking; the capacity
// figure is the first 5-second bucket where p95 crossed the SLO (scripts/timeline.mjs → timeline.json, null when it
// never did), next to docker stats for the same seconds. scripts/run.sh then runs `recovery` straight after.
import { SLO } from '../lib/config.js';
import { perRoute, SUMMARY_TREND_STATS } from '../lib/options.js';
import { seconds, tagPhase } from '../lib/phases.js';
import { BREAKPOINT, MAX_DROPPED_ITERATIONS } from '../lib/profiles.js';
import { catalogueRead } from '../lib/reads.js';
import { catalogueIds } from '../lib/setup.js';
import { summaryFor } from '../lib/summary.js';

const { startRate, step, stepDuration, maxRate, maxVUs, preAllocatedVUs } = BREAKPOINT;
// One stage per step: +step reads per second every stepDuration. ramping-arrival-rate interpolates linearly between stage targets, so this
// is a linear ramp (+50/s per 20 s), not a staircase of flat steps, up to maxRate.
const stages = [];
for (let rate = startRate + step; rate <= maxRate; rate += step) stages.push({ duration: stepDuration, target: rate });
// Abort only after the ramp has run this long, so start-up noise in the first seconds cannot end the test.
const ABORT_GRACE = '30s';
// The run is over once errors pass this share: at that point it measures failures, not latency.
const BREAK_ERROR_RATE = 0.05;

export const options = {
  scenarios: {
    breakpoint: { executor: 'ramping-arrival-rate', startRate, timeUnit: '1s', preAllocatedVUs, maxVUs, stages },
  },
  thresholds: {
    'http_req_duration{kind:read}': [{ threshold: `p(95)<${SLO.readP95}`, abortOnFail: true, delayAbortEval: ABORT_GRACE }],
    unexpected_status: [{ threshold: `rate<${BREAK_ERROR_RATE}`, abortOnFail: true, delayAbortEval: ABORT_GRACE }],
    // Dropped iterations mean the generator fell behind the planned rate (k6 or the local machine, not the API). Reported and
    // failing the run, but NOT the stop condition: the first run ended here and measured k6, not the API.
    dropped_iterations: [`count<${MAX_DROPPED_ITERATIONS}`],
    ...perRoute(),
  },
  summaryTrendStats: SUMMARY_TREND_STATS,
};

export const setup = () => ({ productIds: catalogueIds() });

export default function (ctx) {
  tagPhase('ramp');
  catalogueRead(ctx);
}

export const handleSummary = summaryFor(
  'breakpoint',
  `Breakpoint: reads ramped from ${startRate} to ${maxRate}/s (+${step} every ${seconds(stepDuration)} s), aborted when p95 > ${SLO.readP95} ms or errors > ${BREAK_ERROR_RATE * 100}%; dropped iterations (k6 behind) are reported, not a stop condition.`,
);
