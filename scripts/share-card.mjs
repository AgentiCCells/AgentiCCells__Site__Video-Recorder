// Makes the 1200x630 link-preview card, src/assets/share-card.png, from site.config.json (name, card_line,
// domain). Re-run after changing the domain. Needs Playwright with Chromium (a build tool, not part of the site).
// Written by conductor.tools@AgentiCCells.dinis (for the designer), 2026-12-01. CC BY 4.0 for the image.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const cfg = JSON.parse(readFileSync('site.config.json', 'utf8'));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;width:1200px;height:630px;background:#fbf8f2;font-family:system-ui,"DejaVu Sans",sans-serif;color:#1f1d1a;display:flex}
.b{border-left:24px solid #1f6f5c;padding:80px;display:flex;flex-direction:column;justify-content:center}
.k{font-size:30px;color:#5f5a52;margin:0 0 18px}h1{font-size:86px;line-height:1.05;margin:0 0 28px}p{font-size:40px;margin:0;color:#3d3a35;line-height:1.3}
.s{font-size:30px;color:#1f6f5c;margin-top:40px}</style></head><body><div class="b"><div class="k">Tools · runs in your browser</div>
<h1>${esc(cfg.name)}</h1><p>${esc(cfg.card_line)}</p><div class="s">${esc(cfg.domain)}</div></div></body></html>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await p.setContent(html);
await p.screenshot({ path: 'src/assets/share-card.png' });
await b.close();
console.log('wrote src/assets/share-card.png');
