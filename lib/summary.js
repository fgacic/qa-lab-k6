// End-of-test output for every scenario: the full k6 summary as JSON and a short Markdown table of thresholds and
// latencies, both under RESULTS_DIR (scripts/run.sh sets results/<scenario>/<run id>/), plus the same table on stdout.
import { RESULTS_DIR } from './config.js';

const ms = (v) => (v === undefined ? '–' : `${v.toFixed(1)} ms`);

function thresholdRows(metrics) {
  const rows = [];
  for (const [name, m] of Object.entries(metrics)) {
    for (const [expr, t] of Object.entries(m.thresholds || {})) {
      if (expr === 'max>=0' || expr === 'count>=0') continue; // lib/options.js keep-alive thresholds, not limits
      rows.push(`| ${t.ok ? 'pass' : '**FAIL**'} | \`${name}\` | \`${expr}\` |`);
    }
  }
  return rows;
}

function latencyRows(metrics) {
  return Object.entries(metrics)
    // A sub-metric with no samples reports zeros (k6 keeps what a threshold named); a real request never takes exactly
    // 0 ms, so max > 0 means "measured". Skipping the rest keeps routes this scenario never sends out of the table.
    .filter(([name, m]) => m.type === 'trend' && name.startsWith('http_req_duration{') && m.values.max > 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, m]) => {
      const v = m.values;
      return `| ${name.slice('http_req_duration{'.length, -1)} | ${ms(v.med)} | ${ms(v['p(95)'])} | ${ms(v['p(99)'])} | ${ms(v.max)} |`;
    });
}

function errorRows(metrics) {
  return Object.entries(metrics)
    .filter(([name, m]) => name.startsWith('http_errors{') && m.values.count > 0)
    .map(([name, m]) => `| ${name.slice('http_errors{class:'.length, -1)} | ${m.values.count} |`);
}

// Counters and gauges a scenario records as its own evidence (the cache verdict), listed under the tables.
function evidenceRows(metrics) {
  return Object.entries(metrics)
    .filter(([name]) => name.startsWith('cache_'))
    .map(([name, m]) => `| \`${name}\` | ${m.values.count ?? m.values.value} |`);
}

/** Builds handleSummary for a scenario. `notes` is one line on what the run measures, written at the top. */
export function summaryFor(scenario, notes) {
  return function handleSummary(data) {
    const m = data.metrics;
    const reqs = m.http_reqs ? m.http_reqs.values : { count: 0, rate: 0 };
    const md = [
      `# ${scenario}`,
      '',
      notes,
      '',
      `Requests: ${reqs.count} (${reqs.rate.toFixed(1)}/s). Unexpected status: ${
        m.unexpected_status ? (m.unexpected_status.values.rate * 100).toFixed(2) : '0.00'
      }%. Checks passed: ${m.checks ? (m.checks.values.rate * 100).toFixed(2) : '–'}%.`,
      '',
      '| result | metric | threshold |',
      '|---|---|---|',
      ...thresholdRows(m),
      '',
      '| requests | median | p95 | p99 | max |',
      '|---|---|---|---|---|',
      ...latencyRows(m),
      '',
      ...(evidenceRows(m).length ? ['| recorded evidence | value |', '|---|---|', ...evidenceRows(m), ''] : []),
      ...(errorRows(m).length ? ['| unexpected answers by class | count |', '|---|---|', ...errorRows(m), ''] : []),
    ].join('\n');
    return {
      stdout: `\n${md}\n`,
      [`${RESULTS_DIR}/summary.json`]: JSON.stringify(data, null, 2),
      [`${RESULTS_DIR}/summary.md`]: md,
    };
  };
}
