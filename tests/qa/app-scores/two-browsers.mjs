// The real IF App in two browsers of one made-up learner. Both have work that the account does not have, and both save at the same moment.
// The first two saves are held until both have arrived, so they reach the server together. LIVE=1 uses the save of the live site.
//   node scripts/build.mjs && PLAYWRIGHT=<playwright/index.mjs> node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/app-scores/two-browsers.mjs
import http from 'node:http'; import { existsSync, readFileSync, statSync, writeFileSync, rmSync } from 'node:fs'; import { join, extname } from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright').then(m => m.chromium ? m : m.default);
process.env.IFADMIN_SYNC_KEY = 'fx'.repeat(20);
const ROOT = new URL('../../../', import.meta.url).pathname, FN = ROOT + 'netlify/functions/', B = globalThis.__B = {}, put = (n, k, v) => (B[n] ||= new Map()).set(k, JSON.stringify(v)), rec = () => JSON.parse(B.ielts.get('u/fx-a/ifx') || '{}');
let pass = 0, fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (c) pass++; else fail++; };
put('ielts', 'u/fx-a/profile', { name: 'FX Learner', approved: true, role: 'student', track: 'if', study: ['ge-b1'] }); for (const k of ['classes', 'students', 'teachers']) put('school', k, []); globalThis.__USER = { id: 'fx-a', email: 'fx-a@example.invalid' };
put('ielts', 'u/fx-a/ifx', { done: { 'ge-b1/u1/v': { score: 90, at: 10 } }, xp: 50, streak: 1, last: '2026-12-01', at: 10 });
let api; if (process.env.LIVE) { const T = FN + '_two.tmp.mjs'; writeFileSync(T, readFileSync(FN + 'school-api.mjs', 'utf8').replace(/    const \{ saveProgress \}[^]*?fail\(503, 'busy'\); \}.*\n/, () => readFileSync(new URL('./live-save.txt', import.meta.url), 'utf8'))); try { api = (await import(T)).default; } finally { rmSync(T); } } else api = (await import(FN + 'school-api.mjs')).default;
// both devices' first saves arrive together, and each storage read takes a moment, as it does in the real one
let held = [], down = 0; const together = () => new Promise(r => { held.push(r); if (held.length === 2) held.splice(0).forEach(f => f()); }); let puts = 0;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' };
const srv = http.createServer(async (q, s) => { const u = new URL(q.url, 'http://x'); try {
  if (u.pathname.startsWith('/api/school/')) { const c = []; for await (const x of q) c.push(x); const isPut = u.pathname.endsWith('app/progress') && q.method === 'PUT'; if (isPut) { puts++; if (down > 0) { down--; s.writeHead(503); return s.end('{}'); } if (puts <= 2) await together(); }
    const r = await api(new Request('https://fx.invalid' + q.url, { method: q.method, body: c.length ? Buffer.concat(c) : undefined })); s.writeHead(r.status, { 'content-type': 'application/json' }); return s.end(Buffer.from(await r.arrayBuffer())); }
  if (u.pathname.startsWith('/api/') || u.pathname.startsWith('/.netlify/')) { s.writeHead(404); return s.end('{}'); }
  let f = join(ROOT, 'dist', decodeURIComponent(u.pathname)); if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html'); if (!existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': T[extname(f)] || 'application/octet-stream' }); s.end(readFileSync(f)); } catch (e) { s.writeHead(500); s.end(String(e)); } }).listen(0);
await new Promise(r => srv.on('listening', r)); const URL_ = `http://localhost:${srv.address().port}/app/`, b = await chromium.launch(), KEY = process.env.KEY || /KEY = '([^']+)'/.exec(readFileSync(ROOT + 'app/ifx.js', 'utf8'))[1];
const dev = async (done, xp, size) => { const c = await b.newContext({ viewport: size, serviceWorkers: 'block' }), errs = []; await c.addInitScript(([k, d, xp]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ lang: 'en', done: d, xp, streak: 1, last: '2026-12-02', words: {}, today: { d: '', xp: 0 }, study: ['ge-b1'], who: 'me' })); }, [KEY, done, xp]); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(URL_); return { p, errs }; };
const wait = async (f, ms = 25000) => { for (let t = 0; t < ms; t += 100) { if (f()) return true; await new Promise(r => setTimeout(r, 100)); } return false; };
const one = await dev({ 'ge-b1/u1/g': { score: 71, at: 100 } }, 60, { width: 1280, height: 800 }), two = await dev({ 'ge-b1/u1/r': { score: 82, at: 101 } }, 64, { width: 390, height: 844 });
ok(await wait(() => puts >= 2), 'both devices have sent their progress'); await new Promise(r => setTimeout(r, 700)); let d = rec().done;
const both = !!d['ge-b1/u1/g'] && !!d['ge-b1/u1/r'];
if (process.env.LIVE) ok(!both, 'the live version: one device’s score is missing: ' + Object.keys(d)); else {
  ok(both && d['ge-b1/u1/v'].score === 90 && d['ge-b1/u1/g'].score === 71 && d['ge-b1/u1/r'].score === 82 && rec().xp === 64, 'the account has the scores of both devices and its own earlier one: ' + JSON.stringify(rec()));
  await one.p.reload(); await one.p.waitForTimeout(3500); const s = await one.p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY); ok(Object.keys(s.done).length === 3 && s.xp === 64, 'the first device shows all three after it is opened again');
  down = 1; const n = puts; await two.p.reload(); ok(await wait(() => puts >= n + 2, 20000), 'the server was busy once, and the phone-size browser sent its progress again by itself'); await new Promise(r => setTimeout(r, 400)); ok(Object.keys(rec().done).length === 3 && rec().xp === 64, 'sending it again changed nothing');
  ok(!one.errs.length && !two.errs.length, 'no errors on the pages ' + one.errs.concat(two.errs)); }
await b.close(); srv.close(); console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
