// Renders a tool site's pages into _site/: the documentation from content/*.md, and the family frame
// (header, footer, link preview) around the vendored tool page. Node built-ins only.
// Written by conductor.tools@AgentiCCells.dinis, 2026-12-01, from the tools hub's scripts/pages.mjs.
// Apache-2.0; page text CC BY 4.0.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';

const cfg = JSON.parse(readFileSync('site.config.json', 'utf8'));
const hub = JSON.parse(readFileSync('hub.json', 'utf8'));
const origin = `https://${cfg.domain}`;
const repo = hub.repository;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const PROMISE = 'No tracking, no analytics, no third-party scripts, no cookies, no ads. This site makes no requests to other hosts.';

// Pages, read from content/*.md. Each starts with a front matter block: title, description, path, nav (menu label).
const pages = readdirSync('content').filter((f) => f.endsWith('.md')).sort().map((f) => {
  const src = readFileSync(join('content', f), 'utf8');
  const m = src.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`content/${f}: no front matter`);
  const meta = Object.fromEntries(m[1].split('\n').map((l) => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
  for (const k of ['title', 'description', 'path', 'nav', 'order']) if (!meta[k]) throw new Error(`content/${f}: front matter needs ${k}`);
  return { ...meta, order: Number(meta.order), body: m[2], file: f };
}).sort((a, b) => a.order - b.order);

const navItems = [...pages.map((p) => [p.path, p.nav]).slice(0, 1), [cfg.tool_page, 'Use the tool'], ...pages.slice(1).map((p) => [p.path, p.nav])];
const navHtml = (cls) => `<header class="${cls}"><div class="wrap"><a class="brand" href="/">${esc(cfg.name)}</a><nav>${navItems.slice(1).map(([h, t]) => `<a href="${h}">${esc(t)}</a>`).join('')}${cfg.hub ? `<a href="${cfg.hub}/">All tools</a>` : ''}</nav></div></header>`;
const footHtml = (cls) => `<footer class="${cls}"><div class="wrap">
<p>${PROMISE} <a href="/how-to-check/">How to check</a>.</p>
<p>${cfg.hub ? `Part of <a href="${cfg.hub}/">Tools</a>, a family of single-purpose browser tools. ` : ''}Version __VERSION__ · <a href="${repo}">Source</a> · Code Apache-2.0, text CC BY 4.0 · The tool is from <a href="${cfg.upstream.source}">SGraph-AI__Tools</a> (Apache-2.0) at commit <code>${cfg.upstream.commit.slice(0, 7)}</code>; <a href="${repo}/blob/dev/vendor/MANIFEST.json">every change we made</a>.</p>${(cfg.libraries || []).length ? `
<p>Libraries served from this site: ${cfg.libraries.map((l) => `<a href="${l.href}">${esc(l.name)}</a> (${esc(l.licence)})`).join(', ')}.</p>` : ''}
</div></footer>`;
const metaHtml = (path, title, description) => `<link rel="canonical" href="${origin}${path}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${origin}${path}">
<meta property="og:image" content="${origin}/assets/share-card.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(cfg.name)}: ${esc(cfg.card_line)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${origin}/assets/share-card.png">`;

// A small Markdown subset: headings (# is the page's h1), lists, paragraphs, fenced code, code spans, bold, links.
export function md(src, base = 1) {
  const inline = (s) => esc(s).split(/(`[^`]+`)/).map((part) => part.length > 1 && part.startsWith('`') && part.endsWith('`')
    ? `<code>${part.slice(1, -1)}</code>`
    : part.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\(((?:https:\/\/|\/)[^)\s]*)\)/g, '<a href="$2">$1</a>')).join('');
  const out = []; let list = null, para = [], items = [], inCode = false;
  const flush = () => {
    if (para.length) out.push(`<p>${inline(para.join(' '))}</p>`);
    para = [];
    if (list) out.push(`<${list}>${items.map((i) => `<li>${inline(i)}</li>`).join('')}</${list}>`);
    list = null; items = [];
  };
  for (const line of src.split('\n')) {
    if (/^```/.test(line)) { flush(); inCode = !inCode; out.push(inCode ? '<pre><code>' : '</code></pre>'); continue; }
    if (inCode) { out.push(esc(line)); continue; }
    const h = line.match(/^(#{1,4})\s+(.*)/), li = line.match(/^\s*[-*]\s+(.*)/), ol = line.match(/^\s*\d+\.\s+(.*)/);
    if (h) { flush(); const n = Math.min(h[1].length + base - 1, 6); out.push(`<h${n}>${inline(h[2])}</h${n}>`); }
    else if (li || ol) { if (para.length) { out.push(`<p>${inline(para.join(' '))}</p>`); para = []; } const t = li ? 'ul' : 'ol'; if (list && list !== t) flush(); list = t; items.push((li || ol)[1]); }
    else if (!line.trim()) flush();
    else if (list && /^\s+/.test(line)) items[items.length - 1] += ' ' + line.trim();
    else { if (list) flush(); para.push(line.trim()); }
  }
  flush();
  return out.join('\n');
}

// Every change from upstream, for {{CHANGES}} on How it works: the vendor edits (vendor/vendor.json and
// vendor/MANIFEST.json), what the build adds to the tool page (below), and this site's CSS fixes (site.config.json).
export const FRAME_CHANGES = [
  'The build replaces the tool page title (upstream names tools.sgraph.ai) with this site\'s own.',
  'The build adds this site\'s header, footer, link-preview tags and /assets/frame.css to the tool page.',
  'This site writes its own _common/js/build-info.js (the version line the tool page shows); upstream makes that file at deploy time.',
];
function changesHtml() {
  const vj = JSON.parse(readFileSync('vendor/vendor.json', 'utf8'));
  const vm = JSON.parse(readFileSync('vendor/MANIFEST.json', 'utf8'));
  const dashes = vm.files.reduce((n, f) => n + f.changes.reduce((m, c) => m + (Number((c.match(/^(\d+) em dash/) || [])[1]) || 0), 0), 0);
  const items = [
    ...(vj.edits || []).map((e) => `In <code>${esc(e.file)}</code>: ${esc(e.why)}.`),
    ...(vj.libraries || []).map((l) => `Served from this site instead of a CDN: ${esc(l.name)} ${esc(l.version)} (${esc(l.licence)}).`),
    ...(dashes ? [`${dashes} em dashes in the code and text are shown as " - ".`] : []),
    ...FRAME_CHANGES.map(esc),
    ...(cfg.css_fixes || []).map((f) => `In /assets/frame.css, loaded only on the tool page: ${esc(f)}.`),
  ];
  return `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul><p>Each vendored file's hash before and after is in <a href="${repo}/blob/dev/vendor/MANIFEST.json">vendor/MANIFEST.json</a>; the validator checks them on every build.</p>`;
}
const tokens = (t) => t.replaceAll('{{DOMAIN}}', cfg.domain).replaceAll('{{REPO}}', repo).replaceAll('{{HUB}}', cfg.hub || '');

// The request list recorded by scripts/privacy-check.mjs, for the How to check page.
function requestsHtml() {
  if (!existsSync('data/requests.json')) return '<p>Not yet recorded.</p>';
  const req = JSON.parse(readFileSync('data/requests.json', 'utf8'));
  return `<p>Recorded on ${esc(req.date)} by ${esc(req.how)}. Allowed: requests to this site's own address only.</p>
${req.pages.map((p) => `<h3>${esc(p.label || p.page)}: ${p.ok ? 'pass' : 'FAIL'}</h3><div class="scroll"><table><thead><tr><th>Method</th><th>URL</th><th>Type</th></tr></thead><tbody>${p.requests.map((r) => `<tr><td>${esc(r.method)}</td><td><code>${esc(r.url)}</code></td><td>${esc(r.type)}</td></tr>`).join('')}</tbody></table></div><p class="muted">Cookies set: ${p.cookies}. Other origins contacted: ${p.foreign}.</p>`).join('\n')}`;
}

for (const p of pages) {
  const body = md(tokens(p.body).replace('{{REQUESTS}}', '\u0000REQ\u0000').replace('{{CHANGES}}', '\u0000CHG\u0000'))
    .replace(/<p>\u0000REQ\u0000<\/p>/, requestsHtml()).replace(/<p>\u0000CHG\u0000<\/p>/, changesHtml());
  if (/\{\{[A-Z]+\}\}/.test(body)) throw new Error(`content/${p.file}: unknown {{...}} marker`);
  const html = `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
<link rel="stylesheet" href="/assets/site.css">
<link rel="icon" type="image/svg+xml" href="/_common/favicon.svg">
${metaHtml(p.path, p.title, p.description)}
</head>
<body>
${navHtml('top')}
<main><div class="wrap">
${body}
</div></main>
${footHtml('bottom')}
</body>
</html>
`;
  const out = join('_site', p.path, 'index.html');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
}

// Frame the vendored tool page: link preview in the head, the family header after <body>, footer before </body>.
const toolFile = join('_site', cfg.tool_page, 'index.html');
let tool = readFileSync(toolFile, 'utf8');
const once = (s, re, fn) => { const m = s.match(re); if (!m) throw new Error(`tool page: cannot find ${re}`); return s.replace(re, fn); };
// The link preview uses this site's own line, not the upstream page's description (reviewer, round 3).
const toolDesc = cfg.card_line;
tool = once(tool, /<title[^>]*>[^<]*<\/title>/, () => `<title>${esc(cfg.name)}: the tool</title>`);
tool = once(tool, /<\/head>/, () => `<link rel="stylesheet" href="/assets/frame.css">\n${metaHtml(cfg.tool_page, cfg.name, toolDesc)}\n</head>`);
tool = once(tool, /<body([^>]*)>/, (m) => `${m}\n${navHtml('acc-top')}`);
tool = once(tool, /<\/body>/, () => `${footHtml('acc-bottom')}\n</body>`);
writeFileSync(toolFile, tool);
console.log(`rendered ${pages.length} pages and framed ${cfg.tool_page} for ${origin}`);
