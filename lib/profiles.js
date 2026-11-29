// The load profile of every test type, in one place: VUs, arrival rates, stages and durations, each with the reason it
// was chosen. Calibrated against this stack on an local machine (12 cores; Docker given 12 CPUs, 8 GB) with a probe
// breakpoint run on 2026-11-29: see README "Results". Shoppers (VUs) run lib/mix.js with think time; rates are
// catalogue reads per second (lib/reads.js), one request per iteration.

// Smoke: one user is enough to prove each journey works; a minute covers several passes through all six.
export const SMOKE = { vus: 1, duration: '1m', customers: 1 };

// Measured on 2026-11-29: catalogue reads break the read SLO at about 360/s (php-fpm's 5 workers saturated), and one
// shopper running the journey mix sends about 0.74 requests/s. The shopper profiles below are sized from those two.

// Average load: the traffic the shop is sized for. 120 shoppers send about 90 requests/s, a quarter of the read
// capacity: a normal busy hour. A one-minute ramp lets caches and php-fpm workers warm before the steady phase is judged.
export const AVERAGE_VUS = 120;
export const AVERAGE = [
  { duration: '1m', target: AVERAGE_VUS, phase: 'ramp-up' },
  { duration: '5m', target: AVERAGE_VUS, phase: 'steady' },
  { duration: '30s', target: 0, phase: 'ramp-down' },
];

// Stress: 2.5× average (about 220 requests/s, sign-ins and checkouts included), close to the measured ceiling and held
// four minutes, to see whether latency settles at a higher level or keeps climbing.
export const STRESS_VUS = 300;
export const STRESS = [
  { duration: '1m', target: AVERAGE_VUS, phase: 'warm-up' },
  { duration: '2m', target: STRESS_VUS, phase: 'ramp-up' },
  { duration: '4m', target: STRESS_VUS, phase: 'stressed' },
  { duration: '1m', target: 0, phase: 'ramp-down' },
];

// Spike: from average to 5× in 10 seconds (a flash sale or a link on a big site): about 440 requests/s, past the
// measured ceiling on purpose. Held one minute, dropped as fast, then two minutes at average: does it recover by itself?
export const SPIKE_VUS = 600;
export const SPIKE = [
  { duration: '1m', target: AVERAGE_VUS, phase: 'baseline' },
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

// Breakpoint: an open-model ramp of catalogue reads, 25 more per second every 20 seconds, until the read SLO breaks
// (the run then aborts) or maxRate is reached. A first probe to 400/s found no ceiling (p95 10.6 ms, API at 3.3 cores of
// php-fpm's 5 workers), so the ramp goes to 1200/s, well past the ~600/s those 5 workers can serve at ~8 ms each.
export const BREAKPOINT = { startRate: 50, step: 25, stepDuration: '20s', maxRate: 1200, maxVUs: 1000 };

// Recovery after the breakpoint: the average-load request rate (90/s) straight after the breakpoint run; the shop has 30 seconds to
// settle, then must be inside the SLO again.
export const RECOVERY = { rate: 90, settle: '30s', recovered: '2m', maxVUs: 200 };

// API-09: a steady read rate of a third of the read capacity (so any change comes from the writes, not from saturation), a warm-up
// that puts every read in the cache, and one admin product write every WRITE_EVERY seconds in the second run.
export const API09 = { readRate: 120, warmup: '1m', measure: '5m', writeEverySeconds: 15, maxVUs: 200 };

// CI regression: a short steady read rate with a few shoppers on a shared 4-vCPU runner. Thresholds get CI_SLACK
// headroom because the runner is noisy and k6 shares it with the stack.
export const REGRESSION = { readRate: 20, shoppers: 5, duration: '2m', maxVUs: 50 };
export const CI_SLACK = 3;
