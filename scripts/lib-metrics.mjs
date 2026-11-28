// Shared by the comparison scripts: reading a run's raw k6 points and its timeline, and the statistics they quote.
import { createReadStream, readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { createGunzip } from 'node:zlib';

/** Every k6 Point of a run as { metric, t (ms since epoch), value, tags }. */
export async function points(dir, keep = () => true) {
  const out = [];
  const lines = createInterface({ input: createReadStream(`${dir}/metrics.json.gz`).pipe(createGunzip()) });
  for await (const line of lines) {
    if (!line.includes('"Point"')) continue;
    const { metric, data } = JSON.parse(line);
    const p = { metric, t: Date.parse(data.time), value: data.value, tags: data.tags || {} };
    if (keep(p)) out.push(p);
  }
  return out;
}

export const pct = (values, p) => {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)];
};
export const mean = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : null);
export const sd = (v) => {
  const m = mean(v);
  return v.length > 1 ? Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1)) : 0;
};
export const fmt = (v, d = 1) => (v === null || v === undefined || Number.isNaN(v) ? '–' : v.toFixed(d));

/** The timeline.csv rows of one phase, as objects of numbers. */
export function timelineRows(dir, phase) {
  const [head, ...rows] = readFileSync(`${dir}/timeline.csv`, 'utf8').trim().split('\n');
  const cols = head.split(',');
  return rows
    .map((r) => Object.fromEntries(r.split(',').map((v, i) => [cols[i], i === 1 ? v : v === '' ? null : Number(v)])))
    .filter((r) => !phase || r.phase === phase);
}

/** The mean of one timeline column over some rows, skipping empty cells. */
export const colMean = (rows, col) => mean(rows.map((r) => r[col]).filter((v) => v !== null));

export const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
