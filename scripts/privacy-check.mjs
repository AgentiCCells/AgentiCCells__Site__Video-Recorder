// The privacy reviewer's gate: serve _site/ on a local origin, load every page in headless Chromium, use the
// tool once (scripts/use-tool.mjs), and record every network request and cookie. Fails if any request goes to
// another origin or any cookie is set. Other origins are blocked, never reached, so a failure leaks nothing.
// Writes data/requests.json with --write (shown on /how-to-check/). Needs Playwright with Chromium (a check
// tool only, not part of the site). Written by conductor.tools@AgentiCCells.dinis (for the privacy reviewer),
// 2026-12-01, from the tools hub's copy. Apache-2.0.
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, writeFileSync, readdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import { createRequire } from 'node:module';
import use from './use-tool.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const cfg = JSON.parse(readFileSync('site.config.json', 'utf8'));
const pages = readdirSync('content').filter((f) => f.endsWith('.md')).sort()
  .map((f) => readFileSync(join('content', f), 'utf8').match(/^path:\s*(\S+)/m)[1]);
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.jpg': 'image/jpeg', '.heic': 'image/heic' };
const server = createServer((q, r) => {
  let p = join('_site', decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
  if (!existsSync(p)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); r.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const local = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
const runs = [...pages.map((p) => ({ page: p, label: p })), { page: cfg.tool_page, label: `${cfg.tool_page} (the tool page)` }, { page: cfg.tool_page, label: 'The tool, used once', use: true }];
const out = []; let bad = 0;
for (const run of runs) {
  const ctx = await browser.newContext({ acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
  const requests = [], foreign = [];
  await ctx.route('**/*', (route) => { const u = route.request().url(); if (u.startsWith(local) || /^(data|blob):/.test(u)) return route.continue(); foreign.push(u); return route.abort(); });
  const page = await ctx.newPage();
  page.on('request', (q) => requests.push({ method: q.method(), url: q.url(), type: q.resourceType() }));
  await page.goto(local + run.page, { waitUntil: 'networkidle' });
  let note = '';
  if (run.use) { const before = requests.length; note = await use(page, local); await page.waitForTimeout(500); run.during = requests.length - before; }
  await page.waitForTimeout(300);
  const cookies = (await ctx.cookies()).length;
  const ok = foreign.length === 0 && cookies === 0 && !requests.some((q) => !q.url.startsWith(local) && !/^(data|blob):/.test(q.url));
  if (!ok) { bad++; console.error(`${run.label}: ${foreign.length} request(s) to other origins, ${cookies} cookie(s)`); foreign.forEach((u) => console.error(`  ${u}`)); }
  out.push({ page: run.page, label: run.label + (run.use ? `: ${note}; ${run.during} request(s) while using it` : ''), ok, cookies, foreign: foreign.length,
    requests: requests.filter((q) => !/^(data|blob):/.test(q.url)).map((q) => ({ ...q, url: q.url.replace(local, `https://${cfg.domain}`) })) });
  await ctx.close();
}
await browser.close(); server.close();
if (process.argv.includes('--write')) writeFileSync('data/requests.json', JSON.stringify({ date: new Date().toISOString().slice(0, 10), how: 'scripts/privacy-check.mjs (headless Chromium, a fresh profile per page, the built site served locally and shown here with its live address; requests to any other host are blocked and counted)', pages: out }, null, 2) + '\n');
if (bad) { console.error(`FAILED (${bad} of ${runs.length})`); process.exit(1); }
console.log(`OK (${runs.length} loads including one use of the tool; only same-origin requests, no cookies)`);
