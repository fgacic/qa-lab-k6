// CACHE EFFECT: how much does the API's server-side cache save, and what does Cache-Control: public, max_age=120 buy?
// Needs a cold cache, so npm run cache reseeds first (migrate:fresh + cache:clear). One VU, no think time, three
// passes over the same bounded set of reads (every catalogue page, filter, search, product and related list):
//   cold         first request for each: the API builds it from MariaDB and stores it (file cache, 5-minute TTL)
//   warm         the same requests again: served from the file cache
//   revalidated  the same again with the ETag from the warm pass: a browser revalidating after max_age expired
// One VU so the passes measure the cache, not contention. The comparison is in the summary per phase, and the
// verdict check fails the run if warm reads are not clearly faster than cold ones.
import { SLO } from '../lib/config.js';
import { categorySlugs, pages, searchTerms, sorts } from '../lib/data.js';
import { check } from 'k6';
import { Counter, Gauge } from 'k6/metrics';
import { get } from '../lib/http.js';
import { SUMMARY_TREND_STATS } from '../lib/options.js';
import { tagPhase } from '../lib/phases.js';
import { CACHE_MAX_DURATION } from '../lib/profiles.js';
import { catalogueIds } from '../lib/setup.js';
import { summaryFor } from '../lib/summary.js';

// What the API promises on every catalogue read (routes/api.php: cache.headers:public;max_age=120;etag).
const PUBLIC = 'public';
const MAX_AGE = 'max-age=120';
// Warm reads must be at least this much faster than cold at the median, or the cache has stopped working. Measured
// 1.4x (cold medians 6.2-6.4 ms, warm 4.4-4.6 ms over three runs) on the seeded shop: most of a request is Laravel booting, not the query the cache
// saves, so the bar sits below that.
const WARM_SPEEDUP = 1.15;
// The cold pass is only cold if the cache really was empty. Per key, cold must be slower than warm; a few keys can tie
// or flip on noise at ~5 ms, so 80% of keys must show it. Below that the pass was warmed already and the speed-up
// means nothing.
const COLD_SLOWER_SHARE = 0.8;
// The verdict as metrics, so it lands in summary.json (committed with the run) and not only in the console.
const keysTotal = new Counter('cache_keys_total');
const keysColdSlower = new Counter('cache_keys_cold_slower');
const medianColdMs = new Gauge('cache_median_cold_ms');
const medianWarmMs = new Gauge('cache_median_warm_ms');
const medianRevalidatedMs = new Gauge('cache_median_revalidated_ms');
// Reads whose warm answer had no ETag, so they could not be revalidated: counted and failed in the revalidated phase.
const missingEtags = new Counter('cache_missing_etags');
const SETUP_LIST_QUERY = 'sort=name,asc';

export const options = {
  scenarios: { passes: { executor: 'per-vu-iterations', vus: 1, iterations: 1, maxDuration: CACHE_MAX_DURATION } },
  thresholds: {
    // Each pass must answer correctly; the latency comparison is the result, not a pass/fail limit, except that warm
    // and revalidated reads must stay inside the read SLO.
    'checks{phase:cold}': ['rate==1'],
    'checks{phase:warm}': ['rate==1'],
    'checks{phase:revalidated}': ['rate==1'],
    'http_req_duration{phase:cold}': ['max>=0'],
    'checks{phase:verdict}': ['rate==1'],
    'http_req_duration{phase:warm}': [`p(95)<${SLO.readP95}`],
    'http_req_duration{phase:revalidated}': [`p(95)<${SLO.readP95}`],
  },
  summaryTrendStats: SUMMARY_TREND_STATS,
};

/** Every distinct read the shopper scenarios can make: the bounded key space of the server cache. */
export function setup() {
  // Sorted by name: a list key none of the passes below reads, so the cold pass starts truly cold.
  const ids = catalogueIds(SETUP_LIST_QUERY);
  const paths = [
    ...[...pages].map((p) => [`/products?page=${p}`, 'GET /products']),
    ...[...categorySlugs].flatMap((c) => [...sorts].map((s) => [`/products?by_category_slug=${c}&sort=${s}&page=1`, 'GET /products?filter'])),
    ...[...searchTerms].map((q) => [`/products/search?q=${q}`, 'GET /products/search']),
    ...ids.map((id) => [`/products/${id}`, 'GET /products/{id}']),
    ...ids.map((id) => [`/products/${id}/related`, 'GET /products/{id}/related']),
    ['/categories/tree', 'GET /categories/tree'],
    ['/brands', 'GET /brands'],
  ];
  return { paths };
}

const cacheable = {
  'Cache-Control is public': (r) => (r.headers['Cache-Control'] || '').includes(PUBLIC),
  'Cache-Control max-age=120': (r) => (r.headers['Cache-Control'] || '').includes(MAX_AGE),
  'an ETag': (r) => Boolean(r.headers.Etag),
};
const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

/** One pass over every read. With `etags`, each request revalidates and must get 304 Not Modified. */
function pass(phase, paths, etags) {
  tagPhase(phase);
  const durations = [];
  const byPath = {};
  const seen = {};
  for (const [path, name] of paths) {
    if (etags && !etags[path]) {
      // Sending `If-None-Match: undefined` would test nothing. The warm pass already checks for an ETag; this fails the
      // revalidated phase too (checks{phase:revalidated} must be 1) instead of sending a request that proves nothing.
      missingEtags.add(1);
      check(null, { [`${name}: the warm answer had an ETag to revalidate with`]: () => false });
      continue;
    }
    const res = etags
      ? get(path, { name, headers: { 'If-None-Match': etags[path] }, expect: [304], tags: { kind: 'read' } })
      : get(path, { name, checks: cacheable, tags: { kind: 'read' } });
    durations.push(res.timings.duration);
    byPath[path] = res.timings.duration;
    seen[path] = res.headers.Etag;
  }
  return { median: median(durations), byPath, etags: seen };
}

export default function (ctx) {
  const cold = pass('cold', ctx.paths);
  const warm = pass('warm', ctx.paths);
  const revalidated = pass('revalidated', ctx.paths, warm.etags);
  tagPhase('verdict');
  const speedup = cold.median / warm.median;
  console.log(
    `cache: ${ctx.paths.length} reads; median cold ${cold.median.toFixed(1)} ms, warm ${warm.median.toFixed(1)} ms ` +
      `(${speedup.toFixed(2)}x), revalidated 304 ${revalidated.median.toFixed(1)} ms`,
  );
  const slower = ctx.paths.filter(([path]) => cold.byPath[path] > warm.byPath[path]).length;
  const share = slower / ctx.paths.length;
  console.log(`cache: cold slower than warm for ${slower} of ${ctx.paths.length} keys (${(share * 100).toFixed(0)}%)`);
  keysTotal.add(ctx.paths.length);
  keysColdSlower.add(slower);
  medianColdMs.add(cold.median);
  medianWarmMs.add(warm.median);
  medianRevalidatedMs.add(revalidated.median);
  check(null, { [`cold slower than warm for at least ${COLD_SLOWER_SHARE * 100}% of keys (the cold pass was cold)`]: () => share >= COLD_SLOWER_SHARE });
  check(null, { [`warm reads at least ${WARM_SPEEDUP}x faster than cold`]: () => speedup >= WARM_SPEEDUP });
}

export const handleSummary = summaryFor('cache', 'Cache effect: every distinct read cold, warm, and revalidated with its ETag (304), one VU.');
