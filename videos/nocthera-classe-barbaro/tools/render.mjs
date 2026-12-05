// node tools/render.mjs <outdir> <WxH> <seconds> [fps]: every frame on the film's fixed clock (restart(); step(1/fps)
// per frame, HTML titles included: page screenshots), then the audio stems the harness renders (paper + score).
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PW || '/opt/node22/lib/node_modules/playwright');
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [out, size, secs, fpsArg] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number), fps = Number(fpsArg || 30), N = Math.round(Number(secs) * fps);
fs.mkdirSync(path.join(out, 'frames'), { recursive: true });
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png' };
const srv = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ headless: true });
const pg = await b.newPage({ viewport: { width: W, height: H } });
pg.on('pageerror', (e) => console.log('pageerror', e.message));
await pg.goto(`http://localhost:${srv.address().port}/?capture&size=${W}x${H}`);
await pg.waitForFunction(() => window.__papercraft && window.__papercraft.ready, null, { timeout: 900000, polling: 500 });
await pg.evaluate(() => { window.__papercraft.step(1 / 30, 30); window.__papercraft.restart(); });
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  await pg.evaluate((dt) => window.__papercraft.step(dt, 1 / dt), 1 / fps);   // frame i shows the film at (i + 1) / fps
  await pg.screenshot({ path: path.join(out, 'frames', `f_${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 95 });
  if (i % 60 === 0) console.log(`frame ${i}/${N} ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
const au = await pg.evaluate((s) => window.__papercraft.renderAudio(s, { from: 0 }), Number(secs));
if (au.paperWavB64) fs.writeFileSync(path.join(out, 'paper.wav'), Buffer.from(au.paperWavB64, 'base64'));
if (au.musicWavB64) fs.writeFileSync(path.join(out, 'music.wav'), Buffer.from(au.musicWavB64, 'base64'));
console.log('audio', au.flapCount, 'flaps', !!au.musicWavB64 ? 'music ok' : 'no music', 'done in', ((Date.now() - t0) / 1000).toFixed(0), 's');
await b.close(); srv.close();
