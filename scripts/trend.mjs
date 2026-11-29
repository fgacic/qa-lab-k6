// Performance trend across CI runs: the fixed thresholds only fail a run that is far too slow, so this keeps one row
// per CI regression run in history.jsonl (published on GitHub Pages) and warns when reads drift slower over time,
// long before the hard gate fails.
//   node scripts/trend.mjs record <run dir> <history in> <history out>   append this run, keep the last N
//   node scripts/trend.mjs check  <run dir> <history in>                 warn on drift (never fails)
// <run dir> is one regression run, or results/regression itself: then its newest run (run ids sort by time).
// The history in may be missing (the first run, or Pages not published yet). Numbers come from a shared GitHub runner:
// one run says little, so drift is judged against the median of recent runs, not against the previous run.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

// Drift = this run's read p95 above DRIFT_RATIO × the median of the last DRIFT_WINDOW runs. 1.3: the shared runner's
// run-to-run noise on read p95 is well under that on the local machine (CV 7.6% over three runs); a 30% jump is a change.
const DRIFT_WINDOW = 10;
const DRIFT_RATIO = 1.3;
// Fewer earlier runs than this and there is no baseline to drift from yet.
const MIN_HISTORY = 3;
// Rows kept: about a year of pushes to main, a few hundred kilobytes.
const KEEP = 400;

const [command, runDir, historyIn, historyOut] = process.argv.slice(2);
if (!['record', 'check'].includes(command) || !runDir || !historyIn || (command === 'record' && !historyOut)) {
  throw new Error('usage: trend.mjs record <run dir> <history in> <history out> | trend.mjs check <run dir> <history in>');
}

const json = (file) => JSON.parse(readFileSync(file, 'utf8'));
const round = (v) => (typeof v === 'number' ? Number(v.toFixed(2)) : null);

/** One history row from a regression run: read latency, per-route p95, rate and correctness, and where it ran. */
function entry(dir) {
  const { metrics } = json(`${dir}/summary.json`);
  const meta = json(`${dir}/meta.json`);
  // Regression judges only its steady phase (after the warm-up), so that is the read latency the trend follows; older
  // runs, from before the warm-up existed, only have the whole-run metric.
  const readMetric = ['http_req_duration{kind:read,phase:steady}', 'http_req_duration{kind:read}'].find((m) => metrics[m]);
  const read = readMetric && metrics[readMetric].values;
  if (!read) throw new Error(`${dir}/summary.json has no read latency (http_req_duration{kind:read[,phase:steady]})`);
  const routes = Object.fromEntries(
    Object.entries(metrics)
      .filter(([name]) => name.startsWith('http_req_duration{name:'))
      .map(([name, m]) => [name.slice('http_req_duration{name:'.length, -1), round(m.values['p(95)'])]),
  );
  return {
    date: meta.started_utc,
    commit: (process.env.GITHUB_SHA || meta.lab_commit || '').slice(0, 7),
    ref: process.env.GITHUB_REF_NAME || null,
    run_id: meta.run_id,
    host: meta.host,
    read_p50_ms: round(read.med),
    read_p95_ms: round(read['p(95)']),
    read_p99_ms: round(read['p(99)']),
    req_per_s: round(metrics.http_reqs.values.rate),
    unexpected_rate: round(metrics.unexpected_status?.values.rate ?? 0),
    checks_rate: round(metrics.checks?.values.rate ?? 0),
    route_p95_ms: routes,
  };
}

/** Earlier rows; unreadable lines are skipped so one bad publish cannot break every later run. */
function history(file) {
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8')
    .split('\n')
    .filter(Boolean)
    .flatMap((line) => {
      try {
        return [JSON.parse(line)];
      } catch {
        return [];
      }
    });
}

const median = (v) => {
  const s = [...v].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

/** The drift verdict for `current` against the last DRIFT_WINDOW rows. */
function drift(rows, current) {
  const recent = rows.slice(-DRIFT_WINDOW).map((r) => r.read_p95_ms).filter((v) => typeof v === 'number');
  if (recent.length < MIN_HISTORY) return { status: 'no-baseline', runs: recent.length };
  const baseline = median(recent);
  const limit = baseline * DRIFT_RATIO;
  return { status: current.read_p95_ms > limit ? 'drift' : 'ok', runs: recent.length, baseline, limit, ratio: DRIFT_RATIO };
}

/** The run directory itself, or the newest run inside a scenario's results directory. */
function resolveRun(dir) {
  if (existsSync(join(dir, 'summary.json'))) return dir;
  const runs = readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(dir, d.name, 'summary.json')))
    .map((d) => d.name)
    .sort();
  if (runs.length === 0) throw new Error(`${dir} holds no run with a summary.json`);
  return join(dir, runs[runs.length - 1]);
}

const rows = history(historyIn);
const current = entry(resolveRun(runDir));
const verdict = drift(rows, current);
const line =
  verdict.status === 'no-baseline'
    ? `trend: read p95 ${current.read_p95_ms} ms; only ${verdict.runs} earlier run(s), no baseline yet`
    : `trend: read p95 ${current.read_p95_ms} ms against a median of ${verdict.baseline.toFixed(1)} ms over the last ${verdict.runs} runs (drift limit ${verdict.limit.toFixed(1)} ms)`;

if (verdict.status === 'drift') {
  // A GitHub annotation, not a failure: the run already passed its thresholds; this says it is trending the wrong way.
  console.log(`::warning title=Read latency drifting::${line}`);
} else {
  console.log(line);
}

if (command === 'record') {
  mkdirSync(dirname(historyOut), { recursive: true });
  const kept = [...rows, { ...current, drift: verdict.status }].slice(-KEEP);
  writeFileSync(historyOut, `${kept.map((r) => JSON.stringify(r)).join('\n')}\n`);
  console.log(`trend: ${kept.length} run(s) in ${historyOut}`);
}
