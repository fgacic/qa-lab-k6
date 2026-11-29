// Builds the GitHub Pages site: an index of k6 HTML reports (latency, throughput and VUs over time), the latest CI
// run's first, then the headline runs committed under results/ (from the local machine, with their date and what each run is).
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

const metaOf = (r) => (existsSync(join(r.dir, 'meta.json')) ? JSON.parse(readFileSync(join(r.dir, 'meta.json'), 'utf8')) : {});

/**
 * What a run is, in words, so a reader sees why a test appears more than once: one of a repeatability set, one half of
 * the API-09 comparison, or history (a run from an earlier version of the scripts that the README cites).
 */
function role(r, list, current) {
  const repeat = /-repeat-(\d{8}T\d{6}Z)-(\d+)$/.exec(r.id);
  if (repeat) {
    const set = list.filter((o) => o.scenario === r.scenario && o.id.includes(`-repeat-${repeat[1]}-`)).length;
    if (metaOf(r).lab_commit === current) return `repeatability run ${repeat[2]} of ${set}`;
  }
  if (r.id.includes('-reads-only-')) return 'API-09 baseline: reads only';
  if (r.id.includes('-with-writes-')) return 'API-09: the same reads plus a product write every 15 s';
  if (metaOf(r).lab_commit !== current) return 'history: an earlier version of the scripts, cited in the README';
  if (r.scenario === 'smoke') {
    // Every gate runs smoke three times in a row: one green run could be luck, three show the scripts and stack work.
    const smokes = list.filter((o) => o.scenario === 'smoke').map((o) => o.id).sort();
    if (smokes.length > 1) return `smoke run ${smokes.indexOf(r.id) + 1} of ${smokes.length} (each gate runs smoke three times)`;
  }
  return '';
}

function section(title, list, prefix) {
  if (list.length === 0) return `<h2>${esc(title)}</h2><p>None.</p>`;
  // The scripts version most runs came from; a run from another version is history.
  const counts = {};
  for (const r of list) counts[metaOf(r).lab_commit] = (counts[metaOf(r).lab_commit] || 0) + 1;
  const current = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
  const items = list.map((r) => {
    const target = join(prefix, r.scenario, r.id);
    cpSync(r.dir, join(site, target), { recursive: true, filter: (f) => !f.endsWith('.json.gz') });
    const meta = metaOf(r);
    const what = role(r, list, current);
    const summary = existsSync(join(r.dir, 'summary.md')) ? readFileSync(join(r.dir, 'summary.md'), 'utf8') : '';
    return `<details><summary><a href="${esc(target)}/report.html">${esc(r.scenario)} · ${esc(r.id)}</a>
      <small>${esc([what, meta.host].filter(Boolean).join(' · '))}</small></summary><pre>${esc(summary)}</pre></details>`;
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
<p>Each link opens k6's HTML report: latency, throughput and virtual users over time; click a row to see its pass/fail
table first. Numbers from a shared CI runner or a local machine are relative, not absolute capacity. What each section
holds and how to read a report: <a href="https://github.com/fgacic/qa-lab-k6#the-live-report">the README</a>.</p>
${historyFile && existsSync(historyFile) ? renderTrend(history(historyFile)) : ''}
${section('Latest CI run (shared GitHub runner)', runs(ciDir), 'ci')}
${section('Headline runs (local machine, committed)', runs(committedDir), 'runs')}
</body></html>
`,
);
writeFileSync(join(site, '.nojekyll'), '');
console.log(`site: ${site}/index.html`);
