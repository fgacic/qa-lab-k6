// The load profile of every test type, in one place: VUs, arrival rates, stages and durations, each with the reason it
// was chosen. Calibrated against this stack on an local machine (12 cores; Docker given 12 CPUs, 8 GB) with a probe
// breakpoint run on 2026-11-29: see README "Results". Shoppers (VUs) run lib/mix.js with think time; rates are
// catalogue reads per second (lib/reads.js), one request per iteration.

// Smoke: one user is enough to prove each journey works; a minute covers several passes through all six.
export const SMOKE = { vus: 1, duration: '1m', customers: 1 };

// Shared executor settings, named once so no scenario carries a bare number.
// How long a shopper VU may finish its iteration after the ramp lowers the target: a journey with think time takes up
// to ~20 s, so 30 s lets it end cleanly instead of being cut mid-request (which would count as an error).
export const RAMP_DOWN_GRACE = '30s';
// The spike drops 480 shoppers in 10 s; a short grace keeps the drop sharp, so the recovery is measured from a real drop.
export const SPIKE_RAMP_DOWN_GRACE = '10s';
// Registering a customer costs about 0.27 s (bcrypt, measured: the spike's setup registered 600 accounts in ~160 s,
// 88% of a 3-minute limit), and deleting them takes about as long. k6's default of 60 s is far too tight; 5 minutes
// covers the capped pool (ACCOUNT_POOL_CAP, ~80 s to register) with room for a busy host.
export const SETUP_TIMEOUT = '5m';
export const TEARDOWN_TIMEOUT = '5m';
// The most accounts a scenario registers. 300 accounts take ~80 s at 0.27 s each. Above 300 VUs an account is shared
// by several VUs (lib/session.js signs in as account vu % pool), each VU holding its OWN token: module state is per VU
// in k6, so nothing mutable is shared. The same account signing in from a few VUs is harmless to the API.
export const ACCOUNT_POOL_CAP = 300;
// Open-model scenarios: VUs allocated up front (k6 starts more, up to maxVUs, when answers are slow). Enough for the
// start rate at normal latency, so allocation never happens mid-measurement at the quiet end of a run.
// The breakpoint pre-allocates 200 so k6 never lags behind the arrival rate: the round-1 run ended on dropped
// iterations with only 75 of 1000 VUs ever started, because 50 pre-allocated VUs could not be topped up fast enough.
export const BREAKPOINT_PREALLOCATED_VUS = 200;
export const RECOVERY_PREALLOCATED_VUS = 20;
export const API09_PREALLOCATED_VUS = 20;
export const REGRESSION_PREALLOCATED_VUS = 10;
// Iterations k6 could not start because every VU was busy. A few at the edge are noise; more means the run did not
// send the load it planned (k6 or the laptop fell behind, not necessarily the API).
export const MAX_DROPPED_ITERATIONS = 10;

/** The most VUs a stage list asks for. */
export const peakVus = (stages) => Math.max(...stages.map((s) => s.target));
/** How many accounts to register for a peak of `vus` VUs: one each, up to ACCOUNT_POOL_CAP. */
export const accountsFor = (vus) => Math.min(vus, ACCOUNT_POOL_CAP);

// Measured on 2026-11-29 (local machine, quiet host, results/ at af0fa5e): one shopper running the journey mix sends
// about 0.74 requests/s, and catalogue reads alone reached ~1,040/s with the API container at 481-493% CPU (php-fpm
// pm.max_children = 5, all busy) before read p95 left single digits (65 ms in the last full bucket). The mix is heavier
// per request than reads: sign-ins are bcrypt (~86-94 ms) and checkouts and cart writes hit MariaDB. The shopper
// profiles below are sized from those figures; each registers accounts through accountsFor(peakVus).

// Average load: the traffic the shop is sized for. 120 shoppers send about 90 requests/s (measured 96 req/s, read p95 8.8 ms over three
// clean runs), ~9% of the reads-only ceiling: a normal busy hour. A one-minute ramp lets caches and php-fpm workers warm before the steady phase is judged.
export const AVERAGE_VUS = 120;
export const AVERAGE = [
  { duration: '1m', target: AVERAGE_VUS, phase: 'ramp-up' },
  { duration: '5m', target: AVERAGE_VUS, phase: 'steady' },
  { duration: '30s', target: 0, phase: 'ramp-down' },
];

// Stress: 450 shoppers, 3.75× average: about 330 requests/s (450 × 0.74), held four minutes to see whether latency
// settles at a higher level or keeps climbing. Against reads alone that is a third of the ceiling, but the mix is
// heavier per request. Two runs at 450 shoppers: round 1 (host load peak 11.3) 356 req/s, read p95 59 ms with 5-second
// buckets up to 415 ms and the API at 486% CPU; round 3 (quiet, peak 6.3) 359 req/s, read p95 9.2 ms, API at 186%.
// (An earlier 300 shoppers sent only 239/s, read p95 16.8 ms: still on the flat part of the curve, so it stressed nothing.)
export const STRESS_VUS = 450;
export const STRESS = [
  { duration: '1m', target: AVERAGE_VUS, phase: 'warm-up' },
  { duration: '2m', target: STRESS_VUS, phase: 'ramp-up' },
  { duration: '4m', target: STRESS_VUS, phase: 'stressed' },
  { duration: '1m', target: 0, phase: 'ramp-down' },
];

// Spike: from average to 1000 shoppers (about 8×) in 10 seconds (a flash sale or a link on a big site). At 0.74 req/s
// each that is ~740 req/s: about twice the rate where the mix showed tail spikes under stress, and ~70% of the
// reads-only ceiling. The first spike run (600 shoppers, 443 req/s) stayed at read p95 15.7 ms, so it tested nothing;
// this size was chosen from that result and the limits in scenarios/spike.js were fixed before the run.
// One minute ramp-up to average and one minute at average before the surge (a baseline measured without the ramp in it),
// held one minute, dropped as fast, then two minutes at average: does it recover by itself?
export const SPIKE_VUS = 1000;
export const SPIKE = [
  { duration: '1m', target: AVERAGE_VUS, phase: 'ramp-up' }, // not judged: caches and workers warm up
  { duration: '1m', target: AVERAGE_VUS, phase: 'baseline' }, // judged: the read SLO, so 'recovered' compares like with like
  { duration: '10s', target: SPIKE_VUS, phase: 'spike' },
  { duration: '1m', target: SPIKE_VUS, phase: 'spike' },
  { duration: '10s', target: AVERAGE_VUS, phase: 'drop' },
  { duration: '30s', target: AVERAGE_VUS, phase: 'settling' },
  { duration: '2m', target: AVERAGE_VUS, phase: 'recovered' },
];

// Soak: average load for 25 minutes, five token lifetimes, long enough for leaks, a growing cache or log to show.
// Judged in an early and a late window, so a slow drift fails the run even if the overall p95 still looks fine.
export const SOAK = [
  { duration: '1m', target: AVERAGE_VUS, phase: 'ramp-up' },
  { duration: '5m', target: AVERAGE_VUS, phase: 'early' },
  { duration: '14m', target: AVERAGE_VUS, phase: 'middle' },
  { duration: '5m', target: AVERAGE_VUS, phase: 'late' },
  { duration: '30s', target: 0, phase: 'ramp-down' },
];

// Breakpoint: an open-model ramp of catalogue reads, 50 more per second every 20 seconds (~10 minutes), until the
// read SLO breaks (the run then aborts) or maxRate is reached. Catalogue reads alone reached ~1,040/s in the first run
// (read p95 6-9 ms in most buckets up to ~1,000/s, 65 ms in the last full bucket, API at 481-493% CPU, MariaDB <= 2%)
// but that run ended on k6's dropped iterations, so the ceiling was partly k6's. The ramp now starts at 100/s and goes
// to 1600/s, well past where latency began to climb, with enough pre-allocated VUs for k6 to keep up. With it, the
// round-2 run (results/breakpoint/20261129T131723Z) stopped on latency: read p95 crossed the SLO at ~1,022 reads/s
// (302 ms in that bucket), API at 494% CPU, MariaDB at 0%.
export const BREAKPOINT = {
  startRate: 100,
  step: 50,
  stepDuration: '20s',
  maxRate: 1600,
  maxVUs: 1000,
  preAllocatedVUs: BREAKPOINT_PREALLOCATED_VUS,
};

// Recovery after the breakpoint: the average-load request rate (90/s) straight after the breakpoint run, which is meant
// to push reads past the SLO this time; the shop has 30 seconds to settle, then must be inside the SLO again.
export const RECOVERY = { rate: 90, settle: '30s', recovered: '2m', maxVUs: 200, preAllocatedVUs: RECOVERY_PREALLOCATED_VUS };

// API-09: a steady read rate of 120/s, ~12% of the reads-only ceiling (so any change comes from the writes, not from saturation), a warm-up
// that puts every read in the cache, and one admin product write every WRITE_EVERY seconds in the second run.
export const API09 = {
  readRate: 120,
  warmup: '1m',
  measure: '5m',
  writeEverySeconds: 15,
  maxVUs: 200,
  preAllocatedVUs: API09_PREALLOCATED_VUS,
  // The writer and the probe each fire one iteration per tick (every 15 s, every 5 s): a single VU is all they need.
  sideVUs: 1,
  sideRate: 1,
};

// Cache effect: one VU makes three passes over ~140 reads (~1 s each at these latencies); five minutes is a generous cap
// that only ends a run that hung.
export const CACHE_MAX_DURATION = '5m';

// CI regression: a short steady read rate with a few shoppers on a shared 4-vCPU runner. The limits below are explicit,
// not the SLO times a slack factor: SLO x 3 was ~19x the 15.8 ms read p95 measured on the laptop at this load
// (a round-2 laptop run; the current one is results/regression/20261129T141657Z at 15.5 ms), so only a collapse could fail it.
// 75 ms is ~5x the laptop's 15.8 ms: headroom for a slower shared 4-vCPU runner that also runs k6. PROVISIONAL until
// the first CI runs, whose numbers the trend history (scripts/trend.mjs) records; recalibrate from them. Small
// regressions are the job of the trend drift check, not of this hard gate, which only catches a clear break.
export const REGRESSION_READ_P95_MS = 75; // scripts/trend-chart.mjs reads this name for the Pages caption
export const REGRESSION_LIMITS = {
  readP95: REGRESSION_READ_P95_MS, // ms
  readP99: 200, // ms
  writeP95: 200, // ms
  checkoutP95: 300, // ms
  errorRate: 0.01,
  checksRate: 0.99,
};
export const REGRESSION = { readRate: 20, shoppers: 5, duration: '2m', maxVUs: 50, preAllocatedVUs: REGRESSION_PREALLOCATED_VUS };
