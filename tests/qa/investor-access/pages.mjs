// The investor page and the director's "Investor access" box in a real browser, on the real functions with made-up data.
//   node scripts/build.mjs && NODE_PATH=<folder with playwright> CHROME=<chromium> OUT=/tmp/shots node --import ./tests/qa/investor-access/register.mjs tests/qa/investor-access/pages.mjs
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'), OUT = process.env.OUT || '/tmp/investor-access'; mkdirSync(OUT, { recursive: true });
const B = globalThis.__B = {}, put = (n, k, v) => (B[n] = B[n] || new Map()).set(k, JSON.stringify(v));
const school = (await import('../../../netlify/functions/school-api.mjs')).default, { makeQr } = await import('../../../netlify/lib/tgauth.mjs');
console.error = () => {};
put('ielts', 'u/fx-director/profile', { role: 'admin', teacherId: 't-abdoulie', name: 'FX Director' }); put('ielts', 'u/fx-manager/profile', { role: 'admin', teacherId: 't-fx-m', name: 'FX Manager' });
put('ielts', 'directory', {}); put('school', 'teachers', [{ id: 't-abdoulie', name: 'FX Director', uid: 'fx-director' }, { id: 't-fx-m', name: 'FX Manager', uid: 'fx-manager' }]); put('school', 'classes', []);
const now = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 7), P = {}, E = {}, St = {}; let i = 0;
for (let k = 0; k < 9; k++) St['fx' + k] = { n: 'FX Learner ' + k, st: 'active', g: 'fxg', gs: ['fxg'] };
for (let m = '2026-09'; m <= now; m = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 1)).toISOString().slice(0, 7), i++) { P[m] = { rows: Object.fromEntries(Object.keys(St).slice(0, 4 + i).map(id => [id, { due: 10000, paid: 9000 }])) }; E[m] = { items: { a: { cat: 'Rent', amt: 9000 }, b: { cat: 'Salaries', amt: 12000 }, c: { cat: 'Investor repayment', amt: 2000 } } }; }
put('ifadmin', 'c/students', St); put('ifadmin', 'c/payments', P); put('ifadmin', 'c/expenses', E); put('ifadmin', 'c/groups', { fxg: { n: 'FX Group' } });
const cookieFor = async uid => 'if_dev=' + await makeQr(uid, '', 'FX', '/me/');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' }, seen = [];
const srv = createServer(async (q, r) => {
  const u = new URL(q.url, 'http://localhost');
  if (u.pathname.startsWith('/api/school/')) {
    const body = []; for await (const c of q) body.push(c);
    const x = await school(new Request(u, { method: q.method, headers: { cookie: q.headers.cookie || '', 'content-type': 'application/json' }, body: q.method === 'GET' ? undefined : Buffer.concat(body) })); seen.push([q.method, u.pathname, x.status]);
    r.writeHead(x.status, { ...Object.fromEntries(x.headers), 'set-cookie': (x.headers.get('set-cookie') || '').replace('; Secure', '') }); return r.end(Buffer.from(await x.arrayBuffer()));
  }
  if (u.pathname.startsWith('/api/') || u.pathname.startsWith('/.netlify/')) { r.writeHead(404, { 'content-type': 'application/json' }); return r.end('{}'); }
  try { const p = join('dist', decodeURIComponent(u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname)); const d = await readFile(p); r.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); }
}).listen(0); await new Promise(z => srv.once('listening', z)); const BASE = 'http://localhost:' + srv.address().port;

// the page's chart library comes from a CDN: CHARTJS=<chart.umd.js> draws the charts, otherwise a stand-in is used
const CHARTS = process.env.CHARTJS ? await readFile(process.env.CHARTJS, 'utf8') : 'window.Chart=function(e,c){Object.assign(this,c);this.update=this.destroy=function(){}};Chart.defaults={font:{}};';
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--no-sandbox'] } : {});
const open = async (cookie, w = 1280, h = 900) => { const c = await browser.newContext({ viewport: { width: w, height: h }, locale: 'en-GB' }); await c.route(x => !x.href.startsWith(BASE) , z => { const q = z.request().url(); return /chart\.umd/.test(q) ? z.fulfill({ contentType: 'text/javascript', body: CHARTS }) : /^http/.test(q) ? z.abort() : z.continue(); }); if (cookie) { const [name, value] = cookie.split('='); await c.addCookies([{ name, value, url: BASE }]); } const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); return p; };

// the director makes an account in Admin → Accounts
const d = await open(await cookieFor('fx-director')); await d.goto(BASE + '/me/#/admin/accounts'); await d.waitForSelector('#invf', { state: 'attached', timeout: 20000 });
await d.click('#invacc summary'); await d.fill('#invn', 'FX Investor'); await d.fill('#inve', 'fx-investor@example.invalid'); await d.selectOption('#invs', { index: 2 }); await d.locator('#invacc').screenshot({ path: OUT + '/admin-form.png' });
await d.click('#invf button'); await d.waitForSelector('#invacc td'); const box = await d.innerText('#invacc'); ok(/will not be shown again/.test(box) && /fx-investor@example/.test(box), 'director: account made, password shown once'); await d.locator('#invacc').screenshot({ path: OUT + '/admin-made.png' });
await d.reload(); await d.waitForSelector('#invacc td'); ok(!/will not be shown again/.test(await d.innerText('#invacc')), 'the password is gone after a reload');
const m = await open(await cookieFor('fx-manager')); await m.goto(BASE + '/me/#/admin/accounts'); await m.waitForSelector('#msf', { state: 'attached', timeout: 20000 }); ok(await m.locator('#invacc').count() === 0, 'manager: no investor box');

// the investor
const uid = JSON.parse(B.school.get('investors'))[0], ck = await cookieFor(uid);
for (const [w, h] of [[1280, 900], [390, 844]]) {
  const p = await open(ck, w, h); seen.length = 0; await p.goto(BASE + '/me/'); await p.waitForURL('**/investor/', { timeout: 20000 }); await p.waitForSelector('#share', { timeout: 20000 }); await p.waitForTimeout(900);
  const t = await p.innerText('body'); ok(/%/.test(await p.innerText('#share')) && !/Groups|Teachers:|FX Group|FX Learner|one-off/i.test(t), `investor ${w}px: summary only`); ok(!p.errs.length, `no page errors ${w}px ` + p.errs);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'fits the screen ' + w); await p.screenshot({ path: `${OUT}/investor-${w}.png`, fullPage: true });
  if (w === 390) { await p.click('#signout'); await p.waitForURL('**/me/#/login'); await p.goto(BASE + '/investor/'); await p.waitForSelector('.center .btn'); ok(/sign in/i.test(await p.innerText('#app')), 'signed out: figures are gone'); }
}
{ const p = await open(await cookieFor('fx-director')); await p.goto(BASE + '/investor/'); await p.waitForSelector('#teach table', { timeout: 20000 }); await p.waitForTimeout(500); ok(/Groups/.test(await p.innerText('body')) && !p.errs.length && await p.locator('#signout').isHidden(), 'director: full dashboard as before ' + p.errs); await p.screenshot({ path: OUT + '/director.png', fullPage: true }); }
{ const p = await open(); await p.goto(BASE + '/investor/'); await p.waitForSelector('.center .btn'); ok(true, 'signed out: asked to sign in'); }
await browser.close(); srv.close(); console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
