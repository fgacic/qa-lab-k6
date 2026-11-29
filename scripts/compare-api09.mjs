// The API-09 verdict: the reads-only run and the with-writes run side by side, over the measured phase only.
//   - read latency (p50/p95/p99/max) in each run;
//   - in the with-writes run, reads that started within AFTER_WRITE_S of a product write versus all the others:
//     if the flush costs anything, it shows here first, because the cost is concentrated right after each flush;
//   - server side per run: API and DB CPU, DB queries per second, the cache's entry count (docker stats, MariaDB);
//   - errors by status, and how often a signed-out token was accepted again (API-43).
// Known-defect pin: the files are written first, then the script exits 1 if API-09 or API-43 no longer reproduces
// (see MIN_QUERY_AMPLIFICATION), so a silent fix upstream is noticed rather than reported as a normal result.
// usage: node scripts/compare-api09.mjs <reads-only dir> <with-writes dir> <output dir>
import { mkdirSync, writeFileSync } from 'node:fs';
import { colMean, fmt, pct, points, readJson, timelineRows } from './lib-metrics.mjs';

const [baseDir, writesDir, outDir] = process.argv.slice(2);
if (!outDir) throw new Error('usage: node scripts/compare-api09.mjs <reads-only dir> <with-writes dir> <output dir>');
// How long after a write a read counts as "just after the flush". The cache is rebuilt by the first reads of each key,
// which at the experiment's read rate takes about this long.
const AFTER_WRITE_S = 3;
// API-09 flushes the whole cache on every product write, so the with-writes run asks MariaDB for many more queries per
// second than the reads-only run. Measured 14x and 19x on two runs; 5x leaves room for noise and still fails the day
// the flush stops happening.
const MIN_QUERY_AMPLIFICATION = 5;

async function analyse(dir) {
  const all = await points(dir, (p) => p.tags.phase === 'measure');
  const reads = all.filter((p) => p.metric === 'http_req_duration' && p.tags.kind === 'read');
  const writes = all.filter((p) => p.metric === 'http_req_duration' && p.tags.name === 'PATCH /products/{id}').map((p) => p.t);
  const errors = {};
  for (const p of all.filter((x) => x.metric === 'http_errors')) errors[`${p.tags.status} ${p.tags.name}`] = (errors[`${p.tags.status} ${p.tags.name}`] || 0) + 1;
  const count = (m) => all.filter((p) => p.metric === m).reduce((a, p) => a + p.value, 0);
  // A read "follows" a write if it ended within AFTER_WRITE_S after the write ended (k6 stamps a point at the end).
  const follows = (t) => writes.some((w) => t >= w && t - w <= AFTER_WRITE_S * 1000);
  const after = reads.filter((p) => follows(p.t)).map((p) => p.value);
  const other = reads.filter((p) => !follows(p.t)).map((p) => p.value);
  const rows = timelineRows(dir, 'measure');
  const stats = (v) => ({ n: v.length, p50: pct(v, 50), p95: pct(v, 95), p99: pct(v, 99), max: v.length ? Math.max(...v) : null });
  return {
    dir,
    meta: readJson(`${dir}/meta.json`),
    reads: stats(reads.map((p) => p.value)),
    afterWrite: stats(after),
    otherReads: stats(other),
    writes: writes.length,
    revokedAccepted: count('revoked_token_accepted'),
    revokedRefused: count('revoked_token_refused'),
    errors,
    server: {
      api_cpu: colMean(rows, 'api_cpu_pct'),
      db_cpu: colMean(rows, 'db_cpu_pct'),
      db_qps: colMean(rows, 'db_queries_per_s'),
      cache_files: colMean(rows, 'cache_files'),
      cache_files_min: Math.min(...rows.map((r) => r.cache_files ?? Infinity)),
    },
  };
}

const base = await analyse(baseDir);
const wr = await analyse(writesDir);
const ratio = (a, b) => (a && b ? `${(b / a).toFixed(2)}×` : '–');
const row = (label, a, b, d = 1) => `| ${label} | ${fmt(a, d)} | ${fmt(b, d)} | ${ratio(a, b)} |`;
const errs = (e) => (Object.keys(e).length ? Object.entries(e).map(([k, v]) => `${v}× ${k}`).join(', ') : 'none');

const md = `# API-09 experiment: reads with and without product writes

Runs: \`${base.dir}\` (reads only) and \`${wr.dir}\` (with writes), ${base.meta.started_utc.slice(0, 10)}, ${base.meta.machine},
${base.meta.host}; host load at start ${base.meta.load1_at_start} and ${wr.meta.load1_at_start}. Measured phase only (after the warm-up).

| measured phase | reads only | with writes | change |
|---|---|---|---|
| reads | ${base.reads.n} | ${wr.reads.n} | |
| product writes | ${base.writes} | ${wr.writes} | |
${row('read p50 (ms)', base.reads.p50, wr.reads.p50)}
${row('read p95 (ms)', base.reads.p95, wr.reads.p95)}
${row('read p99 (ms)', base.reads.p99, wr.reads.p99)}
${row('read max (ms)', base.reads.max, wr.reads.max)}
${row('API CPU (% of a core)', base.server.api_cpu, wr.server.api_cpu)}
${row('DB CPU (% of a core)', base.server.db_cpu, wr.server.db_cpu)}
${row('DB queries per second', base.server.db_qps, wr.server.db_qps)}
${row('cache entries (mean)', base.server.cache_files, wr.server.cache_files, 0)}
| cache entries (lowest sample) | ${base.server.cache_files_min} | ${wr.server.cache_files_min} | |
| signed-out token accepted (API-43) | ${base.revokedAccepted} of ${base.revokedAccepted + base.revokedRefused} | ${wr.revokedAccepted} of ${wr.revokedAccepted + wr.revokedRefused} | |
| unexpected answers | ${errs(base.errors)} | ${errs(wr.errors)} | |

Inside the with-writes run, reads that ended within ${AFTER_WRITE_S} s of a write against all other reads:

| with-writes run | reads | p50 (ms) | p95 (ms) | p99 (ms) | max (ms) |
|---|---|---|---|---|---|
| within ${AFTER_WRITE_S} s after a write | ${wr.afterWrite.n} | ${fmt(wr.afterWrite.p50)} | ${fmt(wr.afterWrite.p95)} | ${fmt(wr.afterWrite.p99)} | ${fmt(wr.afterWrite.max)} |
| all other reads | ${wr.otherReads.n} | ${fmt(wr.otherReads.p50)} | ${fmt(wr.otherReads.p95)} | ${fmt(wr.otherReads.p99)} | ${fmt(wr.otherReads.max)} |
`;
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/comparison.md`, md);
writeFileSync(`${outDir}/comparison.json`, `${JSON.stringify({ afterWriteSeconds: AFTER_WRITE_S, readsOnly: base, withWrites: wr }, null, 2)}\n`);
console.log(md);

// --- known-defect pin ---
const problems = [];
const amplification = base.server.db_qps ? wr.server.db_qps / base.server.db_qps : null;
if (amplification === null || !(amplification >= MIN_QUERY_AMPLIFICATION)) {
  problems.push(`API-09 did not reproduce: DB queries per second with writes were ${amplification === null ? 'not measurable' : `${amplification.toFixed(1)}x`} the reads-only run, expected at least ${MIN_QUERY_AMPLIFICATION}x`);
}
if (!(wr.revokedAccepted > 0)) {
  problems.push('API-43 did not reproduce: no signed-out token was accepted in the with-writes run');
}
if (problems.length) {
  console.error(`compare-api09: known defect no longer reproduces (the comparison files above were still written):\n  - ${problems.join('\n  - ')}\nIf the API was fixed, update the README and this pin; otherwise check the runs.`);
  process.exit(1);
}
