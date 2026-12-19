// Builds one HTML artboard per Works page (desktop 1440 + phone 390) from the running dev server.
// Usage: node scripts/works-artboards.mjs <outDir> [baseUrl]   (Refs DecodedOps/delivery#872)
import fs from 'node:fs'; import path from 'node:path';
const out = process.argv[2]; const base = process.argv[3] || 'http://localhost:8765';
if (!out) throw new Error('outDir required');
const css = fs.readFileSync('components/works/works-site.css', 'utf8');
const g = fs.readFileSync('app/globals.css', 'utf8');
const tokens = (g.match(/:root\s*\{[\s\S]*?\n\}/) || [''])[0];
fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
const src = fs.readFileSync('data/works-2027.ts', 'utf8');
const paths = [...src.matchAll(/path: '(\/works[^']*)'/g)].map((m) => m[1]);
const fonts = '<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@500;600;700&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet">';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const index = [];
for (const p of paths) {
  const html = await (await fetch(base + p)).text();
  const m = html.match(/<div class="wk">[\s\S]*?<\/main><\/div>/);
  if (!m) { console.error('no wk block', p); continue; }
  let body = m[0];
  for (const im of new Set([...body.matchAll(/src="(\/images\/site\/screens\/[^"]+)"/g)].map((x) => x[1]))) {
    const f = path.basename(im); fs.copyFileSync('public' + im, path.join(out, 'assets', f));
    body = body.split(im).join('assets/' + f);
  }
  const doc = (w) => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=${w}">${fonts}<style>${tokens}\n:root{--font-outfit:'Outfit';--font-dm-sans:'DM Sans'}body{margin:0}${css}</style></head><body>${body}</body></html>`;
  const slug = p === '/works' ? 'home' : p.replace(/^\/works\//, '').replace(/\//g, '-');
  // assets resolve relative to the artboard file, so iframes use srcdoc with absolute-from-file base
  const page = `<!doctype html><html><head><meta charset="utf-8"><title>${slug}</title><base href="./"><style>body{margin:0;background:#dfe8ec;font-family:system-ui;padding:24px}h1{font-size:18px}.row{display:flex;gap:32px;align-items:flex-start}iframe{border:1px solid #8ECAE6;background:#fff}</style></head><body><h1>Works website artboard: ${p}</h1><div class="row"><div><p>Desktop 1440</p><iframe width="1440" height="3400" srcdoc="${esc(doc(1440))}"></iframe></div><div><p>Phone 390</p><iframe width="390" height="6000" srcdoc="${esc(doc(390))}"></iframe></div></div></body></html>`;
  fs.writeFileSync(path.join(out, `${slug}.html`), page); index.push([slug, p]);
}
fs.writeFileSync(path.join(out, 'index.html'), `<!doctype html><meta charset="utf-8"><title>Works website artboards</title><body style="font-family:system-ui;padding:24px"><h1>Works website artboards (delivery#872)</h1><ul>${index.map(([s, p]) => `<li><a href="${s}.html">${p}</a></li>`).join('')}</ul>`);
console.log(index.length, 'artboards');
