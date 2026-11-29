// What setup() gathers before the load starts: the ids of the seeded catalogue, a checkout address, and fresh customer
// accounts. Read from the running shop rather than hard-coded, because a reseed gives every product a new id.
import { fail } from 'k6';
import { checkout, singleUnitProducts } from './data.js';
import { accountsFor } from './profiles.js';
import { del, field, get, post } from './http.js';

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

/**
 * Registers `count` new customers with addresses unique to this run, so no scenario ever signs in to the seeded
 * accounts in a loop or risks locking them.
 */
export function registerCustomers(count) {
  const run = `${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
  const { customer } = checkout;
  const pool = [];
  for (let i = 0; i < count; i++) {
    const email = `k6-${run}-${i}@example.test`;
    const res = post('/users/register', {
      name: 'POST /users/register',
      expect: [201],
      body: {
        first_name: customer.firstName,
        last_name: customer.lastName,
        dob: customer.dob,
        phone: customer.phone,
        email,
        password: customer.password,
      },
      ...SETUP,
    });
    if (res.status === 201) pool.push({ id: field(res, 'id'), email, password: customer.password });
  }
  if (pool.length === 0) fail('setup: no customer could be registered');
  return pool;
}

/** teardown(): the admin deletes the customers this run registered. One with orders is kept by the API (409). */
export function deleteCustomers(adminToken, pool) {
  let kept = 0;
  for (const c of pool) {
    const res = del(`/users/${c.id}`, {
      name: 'DELETE /users/{id}',
      token: adminToken,
      expect: [204, 409],
      tags: { phase: 'teardown' },
    });
    if (res.status === 409) kept++;
  }
  console.log(`teardown: removed ${pool.length - kept} of ${pool.length} customers (${kept} have orders; a reseed clears them)`);
}

/**
 * Everything the shopper scenarios need: catalogue ids, a billing address, a customer pool, and the start clock.
 * `peakVUs` accounts are registered up to ACCOUNT_POOL_CAP; beyond it VUs share accounts, each with its own token.
 */
export function shopperSetup(peakVUs) {
  return { productIds: catalogueIds(), address: billingAddress(), customers: registerCustomers(accountsFor(peakVUs)), startedAt: Date.now() };
}
