// Options every scenario shares: which latency percentiles the summary keeps, and the per-request sub-metrics that
// make the summary show one latency row per route (a threshold on a tag is what makes k6 report that sub-metric).
import { SLO } from './config.js';

export const SUMMARY_TREND_STATS = ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'];

// The routes reported one by one, and unexpected answers by class. A `max>=0` / `count>=0` threshold always passes:
// it only asks k6 to keep that sub-metric, so the summary can show it.
const ROUTES = [
  'GET /products',
  'GET /products?filter',
  'GET /products/search',
  'GET /products/{id}',
  'GET /products/{id}/related',
  'GET /categories/tree',
  'GET /brands',
  'POST /carts',
  'POST /carts/{id}',
  'GET /users/me',
  'POST /users/login',
  'POST /invoices',
];
// The classes lib/http.js sorts unexpected answers into; each one gets its own row in the summary.
const ERROR_CLASSES = ['network', '5xx', 'throttled', 'locked', 'auth', '4xx', '3xx'];
export const perRoute = () => ({
  ...Object.fromEntries(ROUTES.map((r) => [`http_req_duration{name:${r}}`, ['max>=0']])),
  ...Object.fromEntries(ERROR_CLASSES.map((c) => [`http_errors{class:${c}}`, ['count>=0']])),
});

/**
 * The service-level thresholds, each failing the run with a non-zero exit.
 * @param {number} [slack=1] widens the latency limits, for scenarios that push past normal load on purpose (stress,
 *   spike) or run on a noisy shared CI runner
 * @param {string} [phase] judges only that phase of the run (e.g. 'steady'), so a ramp is not held to the SLO
 */
export function sloThresholds(slack = 1, phase) {
  const only = phase ? `,phase:${phase}` : '';
  return {
    [`http_req_duration{kind:read${only}}`]: [`p(95)<${SLO.readP95 * slack}`, `p(99)<${SLO.readP99 * slack}`],
    [`http_req_duration{kind:write${only}}`]: [`p(95)<${SLO.writeP95 * slack}`],
    [`http_req_duration{kind:checkout${only}}`]: [`p(95)<${SLO.checkoutP95 * slack}`],
    [phase ? `unexpected_status{phase:${phase}}` : 'unexpected_status']: [`rate<${SLO.errorRate}`],
    checks: [`rate>${SLO.checksRate}`],
  };
}
