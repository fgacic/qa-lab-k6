// Options every scenario shares: which latency percentiles the summary keeps, and the per-request sub-metrics that
// make the summary show one latency row per route (a threshold on a tag is what makes k6 report that sub-metric).
import { SLO } from './config.js';

export const SUMMARY_TREND_STATS = ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'];

// The routes reported one by one, and unexpected answers by class. A `max>=0` / `count>=0` threshold always passes:
// it only asks k6 to keep that sub-metric, so the summary can show it. A route a scenario never sends has no samples
// and lib/summary.js leaves its row out.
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
  'GET /carts/{id}',
  'PUT /carts/{id}/product/quantity',
  'DELETE /carts/{id}/product/{id}',
  'GET /invoices',
  'GET /invoices/{id}',
  'GET /favorites',
  'GET /users/logout',
];
// The classes lib/http.js sorts unexpected answers into; each one gets its own row in the summary.
const ERROR_CLASSES = ['network', '5xx', 'throttled', 'locked', 'auth', '4xx', '3xx', 'other'];
export const perRoute = () => ({
  ...Object.fromEntries(ROUTES.map((r) => [`http_req_duration{name:${r}}`, ['max>=0']])),
  ...Object.fromEntries(ERROR_CLASSES.map((c) => [`http_errors{class:${c}}`, ['count>=0']])),
});

/**
 * The service-level thresholds, each failing the run with a non-zero exit.
 * @param {object} [opts]
 * @param {number} [opts.slack=1] widens the latency limits, for scenarios that push past normal load on purpose
 *   (stress, spike) or run on a noisy shared CI runner
 * @param {string} [opts.phase] judges only that phase of the run (e.g. 'steady'), so a ramp is not held to the SLO
 * @param {object} [opts.limits=SLO] the limits to judge by; the CI regression passes its own explicit REGRESSION_LIMITS
 * @param {string[]} [opts.kinds] which request kinds get a latency limit (default all three). A reads-only scenario
 *   passes ['read'], so no write or checkout limit can pass on zero samples.
 */
export function sloThresholds({ slack = 1, phase, limits: slo = SLO, kinds = ['read', 'write', 'checkout'] } = {}) {
  const only = phase ? `,phase:${phase}` : '';
  const limits = {
    read: [`p(95)<${slo.readP95 * slack}`, `p(99)<${slo.readP99 * slack}`],
    write: [`p(95)<${slo.writeP95 * slack}`],
    checkout: [`p(95)<${slo.checkoutP95 * slack}`],
  };
  return {
    ...Object.fromEntries(kinds.map((k) => [`http_req_duration{kind:${k}${only}}`, limits[k]])),
    [phase ? `unexpected_status{phase:${phase}}` : 'unexpected_status']: [`rate<${slo.errorRate}`],
    checks: [`rate>${slo.checksRate}`],
  };
}
