// Removes the local filesystem path from k6 HTML reports before they are committed or published. k6's web dashboard
// export embeds its data (gzip + base64 inside <script id="data">), including "scriptPath": "file:///<home>/…/scenarios/
// <name>.js", which would publish the user name and folder layout of whatever machine ran the test. The path is rewritten
// to the repo-relative "scenarios/<name>.js"; nothing else in the data changes.
// usage: node scripts/scrub-report.mjs <report.html> [...]
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';

const DATA = /(<script id="data" type="application\/json; charset=utf-8; gzip; base64">)([\s\S]*?)(<\/script>)/;
// Any absolute file URL that ends in this repo's scenarios/ folder, on macOS, Linux (CI runner) or Windows.
const ABSOLUTE_SCRIPT = /"file:\/\/[^"]*?\/(scenarios\/[^"/]+\.js)"/g;

export function scrub(html) {
  const m = DATA.exec(html);
  if (!m) return { html, changed: 0 };
  const json = gunzipSync(Buffer.from(m[2].replace(/\s+/g, ''), 'base64')).toString('utf8');
  let changed = 0;
  const clean = json.replace(ABSOLUTE_SCRIPT, (_, rel) => {
    changed += 1;
    return `"${rel}"`;
  });
  if (!changed) return { html, changed };
  const body = gzipSync(Buffer.from(clean, 'utf8')).toString('base64');
  return { html: html.replace(DATA, `$1${body}$3`), changed };
}

for (const file of process.argv.slice(2)) {
  const { html, changed } = scrub(readFileSync(file, 'utf8'));
  if (changed) writeFileSync(file, html);
  console.log(`scrub-report: ${file}: ${changed ? `${changed} local path(s) removed` : 'nothing to remove'}`);
}
