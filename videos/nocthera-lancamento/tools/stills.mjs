// node tools/stills.mjs <outdir> <WxH> <t1> <t2> ...  : film stills (restart(); step(T) on the 30 fps clock)
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PW || '/opt/node22/lib/node_modules/playwright');
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [out, size, ...times] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
fs.mkdirSync(out, { recursive: true });
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png' };
const srv = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ headless: true });
const pg = await b.newPage({ viewport: { width: W, height: H } });
pg.on('console', (m) => { const t = m.text(); if ((m.type() === 'error' || m.type() === 'warning' || t.includes('[nl]')) && !/GPU stall|willReadFrequently|GL Driver/.test(t)) console.log(m.type() + ':', t.slice(0, 500)); });
pg.on('pageerror', (e) => console.log('pageerror', e.message));
const t0 = Date.now();
await pg.goto(`http://localhost:${srv.address().port}/?capture&size=${W}x${H}`);
await pg.waitForFunction(() => window.__papercraft && window.__papercraft.ready, null, { timeout: 900000, polling: 500 });
await pg.evaluate(() => window.__papercraft.step(1 / 30, 30));
console.log('built in', (Date.now() - t0) / 1000, 's; pieces', await pg.evaluate(() => window.__papercraft.pieces), JSON.stringify(await pg.evaluate(() => window.__papercraft.printStats(5))));
for (const T of times) {
  const t = Date.now();
  await pg.evaluate((T) => { window.__papercraft.restart(); window.__papercraft.step(Number(T), 30); }, T);
  await pg.screenshot({ path: path.join(out, `t${String(T).padStart(5, '0')}.png`) });
  console.log('t=', T, (Date.now() - t) / 1000, 's');
}
await b.close(); srv.close();
