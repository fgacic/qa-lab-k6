// SMOKE: does every journey work at all, with almost no load? One VU walks all six journeys in turn for a minute.
// It runs first in every gate and on every CI push: if it fails, a bigger test would only measure a broken script.
// Thresholds are the full SLO with no slack, because one user on an idle stack should be well inside it.
import { account, browse, cart, checkoutOrder, productDetail, search } from '../lib/journeys.js';
import { SETUP_TIMEOUT, SMOKE, TEARDOWN_TIMEOUT } from '../lib/profiles.js';
import { perRoute, sloThresholds, SUMMARY_TREND_STATS } from '../lib/options.js';
import { billingAddress, catalogueIds, deleteCustomers, registerCustomers } from '../lib/setup.js';
import { signInAdmin } from '../lib/session.js';
import { summaryFor } from '../lib/summary.js';
import { think } from '../lib/think.js';

export const options = {
  scenarios: {
    smoke: { executor: 'constant-vus', vus: SMOKE.vus, duration: SMOKE.duration },
  },
  thresholds: {
    ...sloThresholds(),
    // Every journey must have run without an unexpected answer, not just most of them.
    unexpected_status: ['rate==0'],
    ...perRoute(),
  },
  summaryTrendStats: SUMMARY_TREND_STATS,
  setupTimeout: SETUP_TIMEOUT,
  teardownTimeout: TEARDOWN_TIMEOUT,
};

export function setup() {
  return { productIds: catalogueIds(), address: billingAddress(), customers: registerCustomers(SMOKE.customers) };
}

export default function (ctx) {
  for (const journey of [browse, search, productDetail, cart, account, checkoutOrder]) {
    journey(ctx);
    think();
  }
}

// The checkout journey leaves an order, so the API keeps its customer (409, has an order) and a reseed clears it.
export function teardown(ctx) {
  deleteCustomers(signInAdmin(), ctx.customers);
}

export const handleSummary = summaryFor('smoke', 'One VU, every journey in turn: the scripts and the stack work.');
