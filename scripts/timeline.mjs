// Lines k6's raw metrics (metrics.json.gz) up with the server samples (docker-stats.csv, mariadb.csv, host.csv) in
// fixed buckets, and works out what the README quotes from a run:
//   timeline.csv   one row per bucket: VUs, request rate, read p50/p95, errors, sign-ins, API/DB/web CPU, DB queries/s, host load
//   timeline.json  the same per `phase` tag (warm-up, measure, spike, recovery, …) and, where p95 crossed the read SLO
//                  for two buckets in a row, the load at that point: the capacity answer of the breakpoint test.
// usage: node scripts/timeline.mjs <results dir>
import { createReadStream, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { createGunzip } from 'node:zlib';

const dir = process.argv[2];
if (!dir) throw new Error('usage: node scripts/timeline.mjs <results dir>');
const BUCKET_S = Number(process.env.BUCKET_S ?? 5);
// Host load above this during a run means another job on the machine competed for the CPU: the run is flagged noisy.
// Committed peaks of the 1-minute load on this 12-core laptop: our own heavy runs reach 6.55 (soak) to 11.56 (breakpoint,
// results/breakpoint/20261129T131723Z); stress 11.25, recovery 11.2, spike 10.6; the average run about 4.7. The round-0
// breakpoint probe kept as history (results/breakpoint/20261128T234303Z) peaked at 12.6. The round-0 run that reported a
// 364 reads/s ceiling peaked at 16.61 while a neighbour job ran (git history, bd50ea3,
// results/breakpoint/20261129T000901Z/timeline.json): it stayed under the old limit of 20, and its ceiling was not
// reproduced on a quiet host (read p95 crossed the SLO at about 1,022 reads/s, results/breakpoint/20261129T131723Z).
// 14 sits above our own peaks (12.6 at most) and below that contaminated run.
// (A neighbour's heavy job lifted the load past 60 once; README "What broke".)
const NOISY_LOAD = Number(process.env.NOISY_LOAD ?? 14);
// A gap this long between two server samples (taken every 2 s) means the machine slept or froze during the run.
const MAX_SAMPLE_GAP_S = 30;
// The read SLO is defined once, in lib/config.js; read it from there rather than repeating the number.
const READ_P95_SLO = Number(/readP95:\s*(\d+)/.exec(readFileSync(new URL('../lib/config.js', import.meta.url), 'utf8'))[1]);

const pct = (values, p) => {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)];
};
const round = (v, d = 1) => (v === null || v === undefined || Number.isNaN(v) ? '' : Number(v.toFixed(d)));

// --- k6 points, streamed (a soak run is about a million lines) ---
const buckets = new Map();
const phases = new Map();
let t0 = Infinity;
const bucketOf = (sec) => {
  const key = Math.floor(sec / BUCKET_S) * BUCKET_S;
  if (!buckets.has(key)) buckets.set(key, { read: [], all: [], write: [], reqs: 0, unexpected: 0, iterations: 0, vus: 0, signins: 0, phase: {} });
  return buckets.get(key);
};
const phaseOf = (name) => {
  if (!phases.has(name)) phases.set(name, { read: [], reqs: 0, unexpected: 0, checks: 0, first: Infinity, last: 0 });
  return phases.get(name);
};

const lines = createInterface({ input: createReadStream(`${dir}/metrics.json.gz`).pipe(createGunzip()) });
const points = [];
for await (const line of lines) {
  if (!line.includes('"Point"')) continue;
  const { metric, data } = JSON.parse(line);
  const sec = Date.parse(data.time) / 1000;
  if (sec < t0) t0 = sec;
  points.push([metric, sec, data.value, data.tags || {}]);
}
for (const [metric, sec, value, tags] of points) {
  const b = bucketOf(sec - t0);
  const ph = tags.phase ? phaseOf(tags.phase) : null;
  if (metric === 'vus') b.vus = Math.max(b.vus, value);
  else if (metric === 'iterations') b.iterations += 1;
  else if (metric === 'unexpected_status' && value === 1) {
    b.unexpected += 1;
    if (ph) ph.unexpected += 1;
  } else if (metric === 'http_req_duration') {
    b.reqs += 1;
    b.all.push(value);
    if (tags.kind === 'read') b.read.push(value);
    if (tags.kind === 'write' || tags.kind === 'checkout') b.write.push(value);
    // Sign-ins are bcrypt-heavy; counted per bucket so a latency burst can be checked against them.
    if (tags.name && tags.name.startsWith('POST /users/login')) b.signins += 1;
    if (tags.phase) b.phase[tags.phase] = (b.phase[tags.phase] || 0) + 1;
    if (ph) {
      ph.reqs += 1;
      if (tags.kind === 'read') ph.read.push(value);
      ph.first = Math.min(ph.first, sec - t0);
      ph.last = Math.max(ph.last, sec - t0);
    }
  }
}

// --- server samples, averaged per bucket ---
const readCsv = (file) => {
  if (!existsSync(`${dir}/${file}`)) return [];
  const [head, ...rows] = readFileSync(`${dir}/${file}`, 'utf8').trim().split('\n');
  const cols = head.split(',');
  return rows.map((r) => Object.fromEntries(r.split(',').map((v, i) => [cols[i], v])));
};
const server = new Map();
const addServer = (sec, key, value) => {
  if (!Number.isFinite(value) || sec < t0) return;
  const k = Math.floor((sec - t0) / BUCKET_S) * BUCKET_S;
  if (!server.has(k)) server.set(k, {});
  (server.get(k)[key] ||= []).push(value);
};
for (const r of readCsv('docker-stats.csv')) addServer(+r.ts, `${r.container.replace(/-1$/, '')}_cpu`, +r.cpu_pct);
for (const r of readCsv('cache.csv')) addServer(+r.ts, 'cache_files', +r.cache_files);
for (const r of readCsv('host.csv')) {
  addServer(+r.ts, 'load1', +r.load1);
  addServer(+r.ts, 'k6_cpu', +r.k6_cpu_pct);
}
const db = readCsv('mariadb.csv').filter((r) => r.questions);
for (let i = 1; i < db.length; i++) {
  const dt = db[i].ts - db[i - 1].ts;
  if (dt > 0) addServer(+db[i].ts, 'db_qps', (db[i].questions - db[i - 1].questions) / dt);
}
const avg = (k, key) => {
  const v = server.get(k)?.[key];
  return v ? v.reduce((a, b) => a + b, 0) / v.length : null;
};

// --- timeline.csv ---
const keys = [...buckets.keys()].sort((a, b) => a - b);
const header = 't_s,phase,vus,iter_per_s,req_per_s,read_p50_ms,read_p95_ms,write_p95_ms,all_p95_ms,unexpected,signins,api_cpu_pct,db_cpu_pct,web_cpu_pct,db_queries_per_s,cache_files,host_load1,k6_cpu_pct';
const rows = keys.map((k) => {
  const b = buckets.get(k);
  const phase = Object.entries(b.phase).sort((x, y) => y[1] - x[1])[0]?.[0] ?? '';
  return [k, phase, b.vus, round(b.iterations / BUCKET_S), round(b.reqs / BUCKET_S), round(pct(b.read, 50)), round(pct(b.read, 95)),
    round(pct(b.write, 95)), round(pct(b.all, 95)), b.unexpected, b.signins, round(avg(k, 'laravel-api_cpu')), round(avg(k, 'mariadb_cpu')),
    round(avg(k, 'web_cpu')), round(avg(k, 'db_qps')), round(avg(k, 'cache_files'), 0), round(avg(k, 'load1'), 2), round(avg(k, 'k6_cpu'))].join(',');
});
writeFileSync(`${dir}/timeline.csv`, `${header}\n${rows.join('\n')}\n`);

// --- timeline.json: per phase, peaks, and the first sustained breach of the read SLO ---
const perPhase = Object.fromEntries([...phases].map(([name, p]) => {
  const span = Math.max(BUCKET_S, p.last - p.first);
  return [name, { seconds: round(span, 0), requests: p.reqs, req_per_s: round(p.reqs / span), read_p50_ms: round(pct(p.read, 50)),
    read_p95_ms: round(pct(p.read, 95)), read_p99_ms: round(pct(p.read, 99)), unexpected: p.unexpected }];
}));
let breach = null;
for (let i = 1; i < keys.length && !breach; i++) {
  const [a, b] = [buckets.get(keys[i - 1]), buckets.get(keys[i])];
  if (pct(a.read, 95) > READ_P95_SLO && pct(b.read, 95) > READ_P95_SLO && a.read.length >= 10) {
    breach = { t_s: keys[i - 1], vus: a.vus, iter_per_s: round(a.iterations / BUCKET_S), req_per_s: round(a.reqs / BUCKET_S),
      read_p95_ms: round(pct(a.read, 95)), api_cpu_pct: round(avg(keys[i - 1], 'laravel-api_cpu')), db_cpu_pct: round(avg(keys[i - 1], 'mariadb_cpu')),
      k6_cpu_pct: round(avg(keys[i - 1], 'k6_cpu')) };
  }
}
const hostTs = readCsv('host.csv').map((r) => +r.ts).filter(Number.isFinite);
const longestGap = hostTs.slice(1).reduce((gap, ts, i) => Math.max(gap, ts - hostTs[i]), 0);
// A peak is null when there is no sample in the run window (a 3-second run can finish before the first host sample),
// never 0: 0 would read as a measured load.
const peak = (key) => {
  const v = keys.map((k) => avg(k, key)).filter((x) => x !== null);
  return v.length ? Math.max(...v) : null;
};
const nullable = (v, d = 1) => (v === null ? null : round(v, d));
const loadPeak = peak('load1');
const noLoadSamples = loadPeak === null;
const summary = {
  bucket_s: BUCKET_S,
  read_p95_slo_ms: READ_P95_SLO,
  duration_s: keys.length ? keys[keys.length - 1] + BUCKET_S : 0,
  peak_req_per_s: round(Math.max(0, ...keys.map((k) => buckets.get(k).reqs / BUCKET_S))),
  peak_cpu_pct: { api: nullable(peak('laravel-api_cpu')), db: nullable(peak('mariadb_cpu')), web: nullable(peak('web_cpu')), k6: nullable(peak('k6_cpu')) },
  peak_host_load1: nullable(loadPeak, 2),
  // false when no host sample falls in the run window (nothing to judge: see noisy_reason), never a silent "clean"
  noisy: (!noLoadSamples && loadPeak > NOISY_LOAD) || longestGap > MAX_SAMPLE_GAP_S,
  noisy_reason: noLoadSamples ? 'no host load samples in the run window' : null,
  longest_sample_gap_s: longestGap,
  noisy_load_limit: NOISY_LOAD,
  first_read_slo_breach: breach,
  phases: perPhase,
};
writeFileSync(`${dir}/timeline.json`, `${JSON.stringify(summary, null, 2)}\n`);
if (longestGap > MAX_SAMPLE_GAP_S) console.warn(`timeline: the server samples stop for ${longestGap} s: the machine slept or froze mid-run; treat this run as noisy`);
if (summary.noisy) console.warn(`timeline: host load reached ${round(loadPeak, 2)} (> ${NOISY_LOAD}): another job competed for the CPU; treat this run as noisy`);
console.log(`timeline: ${keys.length} buckets → ${dir}/timeline.csv; ${breach ? `read p95 first over ${READ_P95_SLO} ms at ${breach.req_per_s} req/s` : 'read p95 stayed inside the SLO'}`);
