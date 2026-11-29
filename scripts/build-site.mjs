// Builds the GitHub Pages site: an index of k6 HTML reports (latency, throughput and VUs over time), the latest CI
// run's first, then the headline runs committed under results/ (from the laptop, with their date and machine).
// usage: node scripts/build-site.mjs <site dir> <ci results dir> <committed results dir> [history.jsonl]
// With a history file (scripts/trend.mjs record), the page opens with the read-latency trend across CI runs.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderTrend, THEME_STYLE } from './trend-chart.mjs';

const [site, ciDir, committedDir, historyFile] = process.argv.slice(2);
if (!committedDir) throw new Error('usage: node scripts/build-site.mjs <site dir> <ci results dir> <committed results dir>');
mkdirSync(site, { recursive: true });

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** The trend rows (scripts/trend.mjs); unreadable lines are skipped. */
function history(file) {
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

/** Every run directory (results/<scenario>/<run id>) that has a report.html, newest first per scenario. */
function runs(root) {
  if (!existsSync(root)) return [];
  return readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((s) =>
      readdirSync(join(root, s.name), { withFileTypes: true })
        .filter((r) => r.isDirectory() && existsSync(join(root, s.name, r.name, 'report.html')))
        .map((r) => ({ scenario: s.name, id: r.name, dir: join(root, s.name, r.name) })),
    )
    .sort((a, b) => a.scenario.localeCompare(b.scenario) || b.id.localeCompare(a.id));
}

function section(title, list, prefix) {
  if (list.length === 0) return `<h2>${esc(title)}</h2><p>None.</p>`;
  const items = list.map((r) => {
    const target = join(prefix, r.scenario, r.id);
    cpSync(r.dir, join(site, target), { recursive: true, filter: (f) => !f.endsWith('.json.gz') });
    const meta = existsSync(join(r.dir, 'meta.json')) ? JSON.parse(readFileSync(join(r.dir, 'meta.json'), 'utf8')) : {};
    const summary = existsSync(join(r.dir, 'summary.md')) ? readFileSync(join(r.dir, 'summary.md'), 'utf8') : '';
    return `<details><summary><a href="${esc(target)}/report.html">${esc(r.scenario)} · ${esc(r.id)}</a>
      <small>${esc(meta.host ?? '')}, ${esc(meta.machine ?? '')}</small></summary><pre>${esc(summary)}</pre></details>`;
  });
  return `<h2>${esc(title)}</h2>${items.join('\n')}`;
}

writeFileSync(
  join(site, 'index.html'),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>qa-lab-k6 reports</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:60rem;margin:2rem auto;padding:0 1rem}pre{overflow:auto;background:#f4f4f4;padding:.75rem}
small{color:#555;margin-left:.5rem}details{margin:.4rem 0}</style>${THEME_STYLE}</head><body class="viz-root">
<h1>k6 load tests of a self-hosted Toolshop API</h1>
<p>Each link opens k6's HTML report: latency, throughput and virtual users over time. Numbers from a shared CI runner or a
laptop are relative, not absolute capacity. Source and write-up:
<a href="https://github.com/fgacic/qa-lab-k6">github.com/fgacic/qa-lab-k6</a>.</p>
${historyFile && existsSync(historyFile) ? renderTrend(history(historyFile)) : ''}
${section('Latest CI run (shared GitHub runner)', runs(ciDir), 'ci')}
${section('Headline runs (laptop, committed)', runs(committedDir), 'runs')}
</body></html>
`,
);
writeFileSync(join(site, '.nojekyll'), '');
console.log(`site: ${site}/index.html`);
