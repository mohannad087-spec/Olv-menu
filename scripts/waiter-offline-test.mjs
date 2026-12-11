// فحص وضع "بدون إنترنت" لصفحة الويتر: node scripts/waiter-offline-test.mjs
// يفتح الصفحة أونلاين، يقطع النت، يعيد فتحها، يرسل طلب (ينحفظ)، يرجّع النت ويتأكد انبعت مرة وحدة.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/node-tools/node_modules/playwright')); }
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const posted = [];
const srv = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x');
  const j = (o) => { r.setHeader('content-type', 'application/json'); r.end(JSON.stringify(o)); };
  if (u.pathname === '/api/orders' && q.method === 'POST') { let b = ''; q.on('data', (c) => b += c); q.on('end', () => { posted.push(JSON.parse(b)); j({ ok: true, order: { id: 'o' + posted.length } }); }); return; }
  if (u.pathname === '/api/orders') return j({ ok: true, orders: [] });
  if (u.pathname === '/api/table-requests') return j({ ok: true, requests: [] });
  if (u.pathname.startsWith('/api/')) return j({ ok: false });
  let f = path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end('nf'); }
  r.setHeader('content-type', MIME[path.extname(f)] || 'application/octet-stream');
  fs.createReadStream(f).pipe(r);
});
await new Promise((ok) => srv.listen(0, ok));
const base = 'http://localhost:' + srv.address().port;
const b = await chromium.launch({ executablePath: fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined });
const ctx = await b.newContext();
await ctx.addInitScript(() => { if (!localStorage.getItem('olv-staff-key')) { localStorage.setItem('olv-waiter-name', 'تجربة'); localStorage.setItem('olv-staff-key', 'staff:1:1234'); } });
const page = await ctx.newPage();
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
await page.goto(base + '/waiter.html');
await page.waitForSelector('#grid .card');
await page.evaluate(() => navigator.serviceWorker.ready);
await page.reload(); await page.waitForSelector('#grid .card'); // الآن تحت سيطرة الـSW
await page.waitForTimeout(1500);
await ctx.setOffline(true);
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForSelector('#grid .card', { timeout: 8000 }).then(() => ok(true, 'الصفحة والمنيو فتحوا بدون نت'), () => ok(false, 'الصفحة والمنيو فتحوا بدون نت'));
await page.evaluate(() => window.dispatchEvent(new Event('offline')));
await page.click('#grid .card .add:not([disabled])');
await page.evaluate(() => { openCart(); document.getElementById('tableNum').value = '5'; });
await page.evaluate(() => submitOrder());
await page.waitForTimeout(500);
ok(await page.evaluate(() => JSON.parse(localStorage.getItem('olv-offline-orders') || '[]').length) === 1, 'الطلب انحفظ بالطابور');
ok(await page.isVisible('#offBar'), 'شريط بدون نت ظاهر');
await ctx.setOffline(false);
await page.evaluate(() => window.dispatchEvent(new Event('online')));
await page.waitForTimeout(1500);
ok(posted.length === 1 && posted[0].table === '5', 'الطلب انبعت عند رجوع النت (مرة وحدة)');
ok(await page.evaluate(() => JSON.parse(localStorage.getItem('olv-offline-orders') || '[]').length) === 0, 'الطابور فضي');
await b.close(); srv.close();
process.exit(fails ? 1 : 0);
