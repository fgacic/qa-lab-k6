// Where the load goes, and the numbers every scenario shares. One place, so no threshold or VU count is a magic number.

import { isOwnHost } from './guard.js';

// The lab's own Docker stack (docker-compose.yml). CI and local runs both use it; nothing else is ever a target.
const DEFAULT_BASE_URL = 'http://127.0.0.1:8093';
// Hosts we run ourselves: the loopback addresses, and the compose service name when k6 runs inside the network.
const OWN_HOSTS = ['127.0.0.1', 'localhost', 'web'];

export const BASE_URL = (__ENV.BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');

// Hard rule of the lab: never send load to a site we don't run (practicesoftwaretesting.com, QuickPizza, …).
// Refused at init, before a single request, so a typo in BASE_URL can never turn into an unsanctioned load test.
// The parsing is strict and lives in lib/guard.js (userinfo, paths and look-alike hosts are all refused).
if (!isOwnHost(BASE_URL, OWN_HOSTS)) {
  throw new Error(`BASE_URL ${BASE_URL} is not this lab's own Docker stack (${OWN_HOSTS.join(', ')}, no userinfo, no path); refusing to send load`);
}

// Service-level objectives, the thresholds every scenario is judged by. Set from baselines measured on this stack on a
// quiet local machine (2026-11-29): read p95 ~9 ms at average load (up to ~30 ms per smoke route), sign-in 86-94 ms
// (bcrypt). Each limit is a deliberately loose service level, not a tight regression bound: the read limit is ~11x the
// steady p95 so laptop noise never trips it, near enough that a lost cache or a saturated worker pool still does.
export const SLO = {
  readP95: 100, // ms, catalogue reads (list, filter, search, detail, related)
  readP99: 250, // ms
  writeP95: 300, // ms, cart writes, sign-in and sign-out
  checkoutP95: 500, // ms, POST /invoices: the heaviest write a shopper makes
  errorRate: 0.01, // share of requests with an unexpected status
  checksRate: 0.99, // share of checks that pass
};

// Think time between a user's steps, in seconds: drawn uniformly from this range on every step.
export const THINK = { min: 1, max: 3 };

// How long a per-VU sign-in is reused. Toolshop's JWT lives 5 minutes (config/jwt.php ttl); renewing at 4 keeps every
// request on a valid token without signing in on every iteration.
export const TOKEN_REUSE_MS = 4 * 60 * 1000;

// Customers are registered in setup(), one per peak VU up to ACCOUNT_POOL_CAP (lib/profiles.js), never the seeded accounts: three
// failed sign-ins lock an account, and no scenario fails a sign-in on purpose.

// The seeded admin, used by setup() and by the single API-09 writer only.
export const ADMIN = { email: 'admin@practicesoftwaretesting.com', password: 'welcome01' };

// Where handleSummary writes; scripts/run.sh points it at results/<scenario>/<run id>/.
export const RESULTS_DIR = (__ENV.RESULTS_DIR || 'results/latest').replace(/\/+$/, '');
