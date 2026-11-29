// What setup() gathers before the load starts: the ids of the seeded catalogue, a checkout address, and fresh customer
// accounts. Read from the running shop rather than hard-coded, because a reseed gives every product a new id.
import { fail } from 'k6';
import { checkout, singleUnitProducts } from './data.js';
import { batch, field, get } from './http.js';

const SETUP = { tags: { phase: 'setup' } };
// A SharedArray has no includes(); a Set answers the lookup, built once per setup VU.
const singleUnit = new Set(singleUnitProducts);

/**
 * Every product id for sale (not rentals, in stock, not a one-per-cart product), read page by page. `query` changes
 * the cache key the reads land on: the cache experiment passes one its cold pass never measures, so setup does not
 * warm what it is about to time.
 */
export function catalogueIds(query = '') {
  const list = (page) => get(`/products?${query}${query ? '&' : ''}page=${page}`, { name: 'GET /products', ...SETUP });
  const first = list(1);
  const lastPage = field(first, 'last_page');
  if (!lastPage) fail(`setup: GET /products answered ${first.status}; is the stack up (npm run toolshop:up)?`);
  const ids = [];
  for (let page = 1; page <= lastPage; page++) {
    const res = page === 1 ? first : list(page);
    for (const p of field(res, 'data') || []) {
      if (!p.is_rental && p.in_stock && !singleUnit.has(p.name)) ids.push(p.id);
    }
  }
  if (ids.length === 0) fail('setup: the shop lists no product for sale; reseed it (npm run toolshop:reseed)');
  return ids;
}

/** The billing fields for an order: the API checks city and state against the postcode, so they are looked up. */
export function billingAddress() {
  const res = get(`/postcode-lookup?country=${checkout.country}&postcode=${checkout.postcode}`, {
    name: 'GET /postcode-lookup',
    ...SETUP,
  });
  const city = field(res, 'city');
  if (!city) fail(`setup: postcode lookup answered ${res.status}`);
  return {
    billing_street: checkout.street,
    billing_city: city,
    billing_state: field(res, 'state'),
    billing_country: checkout.country,
    billing_postal_code: checkout.postcode,
  };
}

// Accounts registered, or deleted, per http.batch. Toolshop hashes a password on a php-fpm worker (bcrypt, ~70 ms) and
// has 5 workers, so a batch keeps them busy: measured 200 accounts in 11.4 s (~57 ms each, 2026-11-29), so 1,000 take
// about a minute instead of ~4.5 min one at a time. k6 sends at most 6 of a batch at once to one host (batchPerHost), which
// is why it is ~57 ms, not 70 / 5 = 14 ms. 10 is two requests per worker, enough to keep
// the queue full without a burst that could time out.
const BATCH_SIZE = 10;
const chunks = (items) => Array.from({ length: Math.ceil(items.length / BATCH_SIZE) }, (_, i) => items.slice(i * BATCH_SIZE, (i + 1) * BATCH_SIZE));

/** The register request for account number `i` of this run: [path, opts] for lib/http.js batch(). */
export function registerRequest(run, i) {
  const { customer } = checkout;
  const email = `k6-${run}-${i}@example.test`;
  const body = { first_name: customer.firstName, last_name: customer.lastName, dob: customer.dob, phone: customer.phone, email, password: customer.password };
  return { email, request: ['/users/register', { name: 'POST /users/register', expect: [201], body, ...SETUP }] };
}

/**
 * Registers `count` new customers with addresses unique to this run, so no scenario ever signs in to the seeded
 * accounts in a loop or risks locking them. Every one must succeed: a missing account would make two VUs share one,
 * which the one-account-per-VU design exists to avoid.
 */
export function registerCustomers(count) {
  const run = `${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
  const accounts = Array.from({ length: count }, (_, i) => registerRequest(run, i));
  const pool = [];
  for (const group of chunks(accounts)) {
    const responses = batch('POST', group.map((a) => a.request));
    responses.forEach((res, i) => {
      if (res.status === 201) pool.push({ id: field(res, 'id'), email: group[i].email, password: checkout.customer.password });
    });
  }
  if (pool.length < count) fail(`setup: registered ${pool.length} of ${count} customers; the rest would share accounts (see the unexpected answers above)`);
  return pool;
}

/** teardown(): the admin deletes the customers this run registered. One with orders is kept by the API (409). */
export function deleteCustomers(adminToken, pool) {
  let kept = 0;
  for (const group of chunks(pool)) {
    const requests = group.map((c) => [`/users/${c.id}`, { name: 'DELETE /users/{id}', token: adminToken, expect: [204, 409], tags: { phase: 'teardown' } }]);
    kept += batch('DELETE', requests).filter((res) => res.status === 409).length;
  }
  console.log(`teardown: removed ${pool.length - kept} of ${pool.length} customers (${kept} have orders; a reseed clears them)`);
}

/**
 * Everything the shopper scenarios need: catalogue ids, a billing address, a customer pool, and the start clock.
 * One account is registered per peak VU, so no two VUs ever share an account (or its invoices and favourites).
 */
export function shopperSetup(peakVUs) {
  return { productIds: catalogueIds(), address: billingAddress(), customers: registerCustomers(peakVUs), startedAt: Date.now() };
}
