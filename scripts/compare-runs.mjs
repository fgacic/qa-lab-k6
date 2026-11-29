// Repeatability: the same scenario run several times, each on a freshly reseeded stack, and how much the results move.
// Reports, for one phase, each run's read p50/p95/p99, request rate and errors, then the mean, standard deviation and
// coefficient of variation (sd / mean) across runs: the noise floor any single result has to be read against.
// usage: node scripts/compare-runs.mjs <phase> <output dir> <run dir> <run dir> [...]
//   MIN_CLEAN=3   fail unless at least this many runs were clean (default 2); repeat.sh callers asking for 3 runs set it to 3
import { mkdirSync, writeFileSync } from 'node:fs';
import { fmt, mean, readJson, sd } from './lib-metrics.mjs';

const [phase, outDir, ...dirs] = process.argv.slice(2);
if (dirs.length < 2) throw new Error('usage: node scripts/compare-runs.mjs <phase> <output dir> <run dir> <run dir> [...]');

const runs = dirs.map((dir) => {
  const p = readJson(`${dir}/timeline.json`).phases[phase];
  if (!p) throw new Error(`${dir} has no phase "${phase}"`);
  const t = readJson(`${dir}/timeline.json`);
  return { dir, load1_at_start: readJson(`${dir}/meta.json`).load1_at_start, peak_host_load1: t.peak_host_load1, noisy: Boolean(t.noisy), ...p };
});
// A run with no host-load sample (a very short run) has a null peak: shown as an en dash, never 0, and not noisy.
const peakText = (r) => (r.peak_host_load1 === null || r.peak_host_load1 === undefined ? '–' : r.peak_host_load1);
const loadText = (r) => `${r.load1_at_start} / ${peakText(r)}${peakText(r) === '–' ? ' (no samples)' : ''}`;
// Runs where another job competed for the CPU are listed but left out of the spread: they measure the neighbour.
const clean = runs.filter((r) => !r.noisy);
const minClean = Number(process.env.MIN_CLEAN ?? 2);
if (!Number.isInteger(minClean) || minClean < 2) throw new Error(`MIN_CLEAN must be an integer of at least 2, got "${process.env.MIN_CLEAN}"`);
if (clean.length < minClean) {
  const noisy = runs.filter((r) => r.noisy).map((r) => `${r.dir} (peak load ${peakText(r)})`).join(', ') || 'none';
  throw new Error(`only ${clean.length} clean run(s) of ${runs.length}, need ${minClean}; noisy: ${noisy}. Rerun on a quiet machine`);
}
const cols = [
  ['read_p50_ms', 'read p50 (ms)'],
  ['read_p95_ms', 'read p95 (ms)'],
  ['read_p99_ms', 'read p99 (ms)'],
  ['req_per_s', 'requests/s'],
];
const stat = (key) => {
  const v = clean.map((r) => r[key]);
  const m = mean(v);
  return { mean: m, sd: sd(v), cv: m ? (sd(v) / m) * 100 : null, min: Math.min(...v), max: Math.max(...v) };
};
const summary = Object.fromEntries(cols.map(([k]) => [k, stat(k)]));
const md = `# Repeatability: ${runs.length} runs (${clean.length} clean), phase "${phase}"

| run | host load at start / peak | ${cols.map(([, l]) => l).join(' | ')} | unexpected |
|---|---|${cols.map(() => '---').join('|')}|---|
${runs.map((r) => `| \`${r.dir}\`${r.noisy ? ' (noisy, left out)' : ''} | ${loadText(r)} | ${cols.map(([k]) => fmt(r[k])).join(' | ')} | ${r.unexpected} |`).join('\n')}

| across the ${clean.length} clean runs | ${cols.map(([, l]) => l).join(' | ')} |
|---|${cols.map(() => '---').join('|')}|
| mean | ${cols.map(([k]) => fmt(summary[k].mean)).join(' | ')} |
| standard deviation | ${cols.map(([k]) => fmt(summary[k].sd)).join(' | ')} |
| coefficient of variation | ${cols.map(([k]) => `${fmt(summary[k].cv)}%`).join(' | ')} |
| range (min–max) | ${cols.map(([k]) => `${fmt(summary[k].min)}–${fmt(summary[k].max)}`).join(' | ')} |
`;
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/repeatability.md`, md);
writeFileSync(`${outDir}/repeatability.json`, `${JSON.stringify({ phase, runs, summary }, null, 2)}\n`);
console.log(md);
