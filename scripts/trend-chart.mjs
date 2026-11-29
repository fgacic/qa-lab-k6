import { readFileSync } from 'node:fs';

// The trend section of the GitHub Pages index: read p95 and p99 of every CI regression run on main, one point per
// run, with the drift limit drawn as a reference line, a hover readout, and the same numbers as a table.
// Plain inline SVG, no chart library: the page must stay a static file. Series colours are the dataviz reference
// palette's first two slots (validated for colour-blind separation in light and dark); p99 is also dashed, and both
// lines are labelled at their end, so identity never rests on colour alone.

const W = 760;
const H = 280;
const PAD = { top: 20, right: 64, bottom: 40, left: 52 };
// Same window and ratio as scripts/trend.mjs, for the reference line.
const DRIFT_WINDOW = 10;
const DRIFT_RATIO = 1.3;
const Y_TICKS = 4;
// The CI hard gate on read p95: the read SLO (lib/config.js) times the CI slack (lib/profiles.js), read from those
// files so the caption can never disagree with what CI enforces.
const source = (file) => readFileSync(new URL(`../lib/${file}`, import.meta.url), 'utf8');
const CI_READ_GATE_MS =
  Number(/readP95:\s*(\d+)/.exec(source('config.js'))[1]) * Number(/CI_SLACK\s*=\s*(\d+)/.exec(source('profiles.js'))[1]);

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const median = (v) => {
  const s = [...v].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

const STYLE = `<style>
.viz-root{color-scheme:light;--surface-1:#fff;--text-primary:#191919;--text-secondary:#666;--grid:#e6e6e6;--series-1:#257de0;--series-2:#f47230;--ref:#8a8a8a}
@media (prefers-color-scheme:dark){:root:where(:not([data-theme="light"])) .viz-root{color-scheme:dark;--surface-1:#191919;--text-primary:#efefef;--text-secondary:#9c9c9c;--grid:#333;--series-1:#338ced;--series-2:#e76624;--ref:#8a8a8a}}
.viz-root{background:var(--surface-1);color:var(--text-primary)}
#trend{position:relative}
body.viz-root a{color:var(--series-1)}
body.viz-root pre{background:var(--grid)!important;color:var(--text-primary)}
body.viz-root small{color:var(--text-secondary)!important}
.viz-root svg{width:100%;height:auto;display:block}
.viz-root .axis{fill:var(--text-secondary);font-size:11px}
.viz-root .legend{display:flex;gap:1.25rem;font-size:13px;color:var(--text-secondary);margin:.25rem 0 .5rem}
.viz-root .key{display:inline-block;width:18px;height:0;border-top:2px solid;vertical-align:middle;margin-right:.35rem}
.viz-root .tip{position:absolute;pointer-events:none;background:var(--surface-1);border:1px solid var(--grid);border-radius:6px;padding:.4rem .6rem;font-size:12px;box-shadow:0 2px 8px #0002;display:none;white-space:nowrap}
.viz-root .tip strong{font-variant-numeric:tabular-nums}
.viz-root table{border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums}
.viz-root td,.viz-root th{padding:.2rem .6rem;border-bottom:1px solid var(--grid);text-align:right}
.viz-root td:first-child,.viz-root th:first-child{text-align:left}
</style>`;

/** The colour tokens, light and dark; build-site.mjs puts them on <body> too, so page and chart share one theme. */
export const THEME_STYLE = STYLE;

/** The trend section as HTML, from history rows (oldest first). */
export function renderTrend(rows) {
  const runs = rows.filter((r) => typeof r.read_p95_ms === 'number');
  if (runs.length < 2) {
    return `<h2>Read latency across CI runs</h2><p>The trend appears once main has two CI runs (${runs.length} so far).</p>`;
  }
  const recent = runs.slice(-DRIFT_WINDOW).map((r) => r.read_p95_ms);
  const limit = median(recent) * DRIFT_RATIO;
  const top = Math.max(limit, ...runs.map((r) => r.read_p99_ms ?? r.read_p95_ms)) * 1.15;
  const x = (i) => PAD.left + (runs.length === 1 ? 0 : (i * (W - PAD.left - PAD.right)) / (runs.length - 1));
  const y = (v) => H - PAD.bottom - (v / top) * (H - PAD.top - PAD.bottom);
  const path = (key) => runs.map((r, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(r[key]).toFixed(1)}`).join('');
  const ticks = Array.from({ length: Y_TICKS + 1 }, (_, i) => (top / Y_TICKS) * i);
  const last = runs.length - 1;
  const xLabels = [0, Math.floor(last / 2), last].filter((v, i, a) => a.indexOf(v) === i);
  // The end labels anchor inwards so the first and last dates are never cut off at the chart's edges.
  const anchor = (i) => (i === 0 ? 'start' : i === last ? 'end' : 'middle');

  const svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Read p95 and p99 per CI run, in milliseconds">
${ticks.map((t) => `<line x1="${PAD.left}" x2="${W - PAD.right}" y1="${y(t)}" y2="${y(t)}" stroke="var(--grid)"/><text class="axis" x="${PAD.left - 8}" y="${y(t) + 4}" text-anchor="end">${t.toFixed(0)}</text>`).join('\n')}
<text class="axis" x="${PAD.left - 8}" y="${PAD.top - 6}" text-anchor="end">ms</text>
${xLabels.map((i) => `<text class="axis" x="${x(i)}" y="${H - PAD.bottom + 18}" text-anchor="${anchor(i)}">${esc(runs[i].date?.slice(0, 10))} ${esc(runs[i].commit)}</text>`).join('\n')}
<line x1="${PAD.left}" x2="${W - PAD.right}" y1="${y(limit)}" y2="${y(limit)}" stroke="var(--ref)" stroke-dasharray="2 4"/>
<text class="axis" x="${PAD.left + 4}" y="${y(limit) - 6}">drift limit ${limit.toFixed(1)} ms (1.3× the median of the last ${recent.length} runs)</text>
<path d="${path('read_p99_ms')}" fill="none" stroke="var(--series-2)" stroke-width="2" stroke-dasharray="6 4"/>
<path d="${path('read_p95_ms')}" fill="none" stroke="var(--series-1)" stroke-width="2"/>
${runs.map((r, i) => `<circle cx="${x(i)}" cy="${y(r.read_p95_ms)}" r="4" fill="var(--series-1)" stroke="var(--surface-1)" stroke-width="2"/>`).join('')}
<text class="axis" x="${x(last) + 8}" y="${y(runs[last].read_p95_ms) + 4}">p95</text>
<text class="axis" x="${x(last) + 8}" y="${y(runs[last].read_p99_ms) + 4}">p99</text>
<line id="trend-cross" y1="${PAD.top}" y2="${H - PAD.bottom}" stroke="var(--text-secondary)" stroke-width="1" visibility="hidden"/>
<rect id="trend-hit" x="${PAD.left}" y="${PAD.top}" width="${W - PAD.left - PAD.right}" height="${H - PAD.top - PAD.bottom}" fill="transparent"/>
</svg>`;

  const table = `<details><summary>Table view (${runs.length} runs)</summary><table>
<tr><th>run</th><th>commit</th><th>read p50</th><th>read p95</th><th>read p99</th><th>req/s</th><th>unexpected</th></tr>
${[...runs].reverse().map((r) => `<tr><td>${esc(r.date?.slice(0, 16).replace('T', ' '))}</td><td>${esc(r.commit)}</td><td>${r.read_p50_ms}</td><td>${r.read_p95_ms}</td><td>${r.read_p99_ms}</td><td>${r.req_per_s}</td><td>${((r.unexpected_rate ?? 0) * 100).toFixed(2)}%</td></tr>`).join('\n')}
</table></details>`;

  // Hover: a crosshair snapping to the nearest run, one readout with both series. Built with textContent only.
  const script = `<script>(() => {
const runs = ${JSON.stringify(runs.map((r) => ({ d: r.date?.slice(0, 16).replace('T', ' '), c: r.commit, p95: r.read_p95_ms, p99: r.read_p99_ms })))};
const root = document.getElementById('trend'), svg = root.querySelector('svg'), cross = document.getElementById('trend-cross'), tip = root.querySelector('.tip');
const L = ${PAD.left}, R = ${W - PAD.right}, step = runs.length > 1 ? (R - L) / (runs.length - 1) : 0;
const row = (label, value) => { const p = document.createElement('div'); const s = document.createElement('strong'); s.textContent = value + ' ms'; p.append(s, ' ' + label); return p; };
document.getElementById('trend-hit').addEventListener('pointermove', (e) => {
  const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const v = pt.matrixTransform(svg.getScreenCTM().inverse());
  const i = Math.max(0, Math.min(runs.length - 1, Math.round((v.x - L) / (step || 1)))), run = runs[i], cx = L + i * step;
  cross.setAttribute('x1', cx); cross.setAttribute('x2', cx); cross.setAttribute('visibility', 'visible');
  const head = document.createElement('div'); head.textContent = run.d + ' · ' + run.c;
  tip.replaceChildren(head, row('read p95', run.p95), row('read p99', run.p99)); tip.style.display = 'block';
  const box = root.getBoundingClientRect(); tip.style.left = Math.min(e.clientX - box.left + 12, box.width - 180) + 'px'; tip.style.top = (e.clientY - box.top - 60) + 'px';
});
document.getElementById('trend-hit').addEventListener('pointerleave', () => { cross.setAttribute('visibility', 'hidden'); tip.style.display = 'none'; });
})();</script>`;

  return `<h2>Read latency across CI runs</h2>
<p>The CI regression run on every push to main: 20 catalogue reads per second plus 5 shoppers for two minutes, on a shared GitHub runner (relative numbers). The hard gate fails a run only above ${CI_READ_GATE_MS} ms read p95; the dotted line is the earlier warning: a run above it is flagged as drifting.</p>
<div class="viz-root" id="trend"><div class="legend"><span><span class="key" style="border-color:var(--series-1)"></span>read p95</span><span><span class="key" style="border-color:var(--series-2);border-top-style:dashed"></span>read p99</span></div>
${svg}<div class="tip" role="status"></div></div>
${table}
${script}`;
}
